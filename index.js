/**
 * Host half of dsh-connect-hub.
 *
 * The feature is a Client page: sidebar entry, local storage, and read-only
 * HTTP reads from connector plugins. This half answers the two things the
 * Client cannot see for itself:
 *
 *   - which connectors are installed, and which of those are switched on, so
 *     the panel can tell "not installed" from "installed but off"; and
 *   - installing or switching one on through the profile's own plugin manager,
 *     so the panel can offer the action its row actually needs.
 */

import { randomUUID } from 'node:crypto';

/* Loader fiber states, mirrored from Cordis (FiberState). A connector counts as
   usable only when its fiber is ACTIVE: a disabled row has no fiber at all, and
   a failed one has a fiber that never got its routes mounted. */
const FIBER_ACTIVE = 2;

/* The connectors this panel reads. `module` is the exact specifier the Loader
   entry carries; `package` is what the registry installs. They are the same
   string for every entry here, but keeping both means an entry that mounts a
   subpath still reports and installs its package.

   This list is the ONLY set of packages the install route will ever touch. The
   route takes a connector KEY, never a package spec, so a compromised page (or
   a crafted request) cannot turn this into an arbitrary package installer. */
const CONNECTORS = [
  /* Loomy is served by a gateway plugin rather than a desktop-client shim: the
     kit owns the Python gateway, the account pool and the credits route, and
     this hub only reads its `/state`. Same key/package contract as the other
     five, so install / enable / disable work through the ordinary manager
     path and never accept a package name from the page. */
  { key: 'loomy', module: 'dsh-connect-loomy-kit', package: 'dsh-connect-loomy-kit' },
  { key: 'trae', module: 'dsh-connect-trae', package: 'dsh-connect-trae' },
  { key: 'workbuddy', module: 'dsh-connect-workbuddy', package: 'dsh-connect-workbuddy' },
  { key: 'meoo', module: 'dsh-connect-meoo', package: 'dsh-connect-meoo' },
  { key: 'madao', module: '@yzdys/dsh-connect-madao', package: '@yzdys/dsh-connect-madao' },
  { key: 'qoder', module: '@dmh2002/dsh-connect-qoder', package: '@dmh2002/dsh-connect-qoder' }
];

const STATE_ROUTE = '/plugins/dsh-connect-hub/connectors';
const INSTALL_ROUTE = '/plugins/dsh-connect-hub/install';
/* One route for both directions: `{ key, enabled }`. Kept at the old `enable`
   path so a page loaded before this change keeps working. */
const SWITCH_ROUTE = '/plugins/dsh-connect-hub/enable';
/* Version checks and the update itself. A check runs `pnpm view` a few times
   per package, so its answer is cached; the update streams the Host's own
   `plugin-manager/update-state` steps back as one JSON object per line, which
   is what lets the dialog show "停止并移除" before "安装" instead of guessing. */
const UPDATES_ROUTE = '/plugins/dsh-connect-hub/updates';
const UPDATE_ROUTE = '/plugins/dsh-connect-hub/update';
const UPDATE_CHECK_TTL_MS = 10 * 60 * 1000;
const UPDATE_CHECK_RETRY_MS = 60 * 1000;

/** Read the Loader's live entries. Returns `undefined` when there is no Loader. */
function readEntries(ctx) {
  const loader = ctx.get('loader');
  if (!loader || typeof loader.entries !== 'function') return undefined;
  try {
    return [...loader.entries()];
  } catch (error) {
    return undefined;
  }
}

/**
 * The Loader's view of one module: how many rows carry it, whether one of them
 * is switched on, and whether one of them reached ACTIVE.
 *
 * `entry.disabled` is a getter that evaluates a `!!js` expression, so a row
 * whose condition cannot be evaluated throws; that row is treated as unusable
 * rather than guessed at, matching how the market reads the same field.
 */
function loaderStateOf(entries, moduleName) {
  const rows = entries.filter(function (entry) {
    const name = entry && entry.options ? entry.options.name : undefined;
    if (typeof name !== 'string') return false;
    /* A subpath entry mounts `pkg/sub`, and its package is up with it. */
    return name === moduleName || name.startsWith(moduleName + '/');
  });
  let enabled = false;
  let active = false;
  rows.forEach(function (entry) {
    let disabled = true;
    try {
      disabled = entry.disabled === true;
    } catch (error) {
      disabled = true;
    }
    if (!disabled) enabled = true;
    const fiber = entry.fiber;
    if (!disabled && fiber !== undefined && fiber.state === FIBER_ACTIVE) active = true;
  });
  return { rows: rows.length, enabled: enabled, active: active };
}

/**
 * Read the profile's bundle inventory, which is the only place a connector that
 * is installed but NOT switched on still appears.
 *
 * This is the difference the Loader cannot show: a profile dependency that was
 * installed and then deselected (`dsh.profile.bundles` no longer names it) has
 * no Loader row at all, so a panel reading only the Loader calls it "not
 * installed" and offers to install what is already on disk. `listBundles` also
 * reports `availability`, which distinguishes files that are readable from a
 * catalog entry that is merely installable.
 *
 * Returns `undefined` when there is no manager (a Host that cannot manage
 * plugins): that is "unknown", not "nothing installed".
 */
async function readBundles(ctx) {
  const manager = ctx.get('pluginManager');
  if (!manager || typeof manager.listBundles !== 'function') return undefined;
  try {
    const rows = await manager.listBundles();
    if (!Array.isArray(rows)) return undefined;
    return new Map(rows
      .filter(function (row) { return row && typeof row.name === 'string'; })
      .map(function (row) { return [row.name, row]; }));
  } catch (error) {
    return undefined;
  }
}

/* --- updates -------------------------------------------------------------
 *
 * A connector is a published bundle, so "is there a newer one" is a question
 * the Host's plugin manager can already answer: `listBundles` marks a package
 * `update: 'registry'` when it came from a registry, and `listVersions` reads
 * the versions published after the installed one. Neither is free (each check
 * runs `pnpm view` a few times), so answers are cached per package and an
 * in-flight check is shared by every reader.
 */

/** Both halves of the update API exist: newer Hosts answer, older ones do not. */
function updateCheckUsable(manager) {
  return !!manager
    && typeof manager.listVersions === 'function'
    && typeof manager.updateBundle === 'function';
}

/**
 * The newest published version that may replace the installed one.
 *
 * A version without a bundle patch cannot be mounted here, a prerelease is not
 * what "更新" means by default, a deprecated build should not be installed, and
 * one whose `engines.dsh` or peers reject this DSH would be refused by the
 * manager after the old version was already removed. Skipping all four here is
 * what keeps the offered version the one the update will accept.
 */
function newestInstallable(answer) {
  if (!answer || answer.status !== 'listed' || !Array.isArray(answer.versions)) return null;
  return answer.versions.find(function (version) {
    return !!version
      && version.bundle === true
      && version.prerelease !== true
      && version.deprecated === undefined
      && version.incompatible === undefined;
  }) || null;
}

/**
 * Per-mount caches: `checks` answers by package name (`state: 'failed'`
 * entries are retried sooner), `runs` keeps two readers from starting two
 * `pnpm view` runs for the same package. Keyed by the plugin's context so a
 * reload starts with no stale answer.
 */
const updateStates = new WeakMap();

function updateStateOf(ctx) {
  let state = updateStates.get(ctx);
  if (state === undefined) {
    state = { checks: new Map(), runs: new Map() };
    updateStates.set(ctx, state);
  }
  return state;
}

function freshUpdate(state, connector) {
  const entry = state.checks.get(connector.package);
  if (!entry) return null;
  const ttl = entry.state === 'failed' ? UPDATE_CHECK_RETRY_MS : UPDATE_CHECK_TTL_MS;
  return Date.now() - entry.checkedAt < ttl ? entry : null;
}

/**
 * Check one package's published versions.
 *
 * The promise resolves to the cached entry; its rejection is swallowed by the
 * caller-owned copy below, because this is started in the background by the
 * listing route and nobody awaits that particular run.
 */
function startUpdateCheck(state, manager, connector, installedVersion) {
  const running = state.runs.get(connector.package);
  if (running !== undefined) return running;
  const run = (async function () {
    let entry;
    try {
      const answer = await manager.listVersions(connector.package, {});
      /* A check that never reached the registry is not a "no update" answer:
         recording it as one would hide the update for the whole cache
         lifetime, so it takes the failed path (and its shorter lifetime). */
      if (!answer || answer.status !== 'listed') {
        const problem = answer && typeof answer.problem === 'string' ? answer.problem : 'check-failed';
        const refusal = new Error(answer && typeof answer.reason === 'string' ? answer.reason : problem);
        refusal.code = problem;
        throw refusal;
      }
      const candidate = newestInstallable(answer);
      entry = {
        key: connector.key,
        package: connector.package,
        installedVersion: installedVersion,
        latestVersion: candidate === null ? null : candidate.version,
        available: candidate !== null,
        source: answer && answer.status === 'listed' && typeof answer.registry === 'string'
          ? answer.registry
          : null,
        state: 'ready',
        checkedAt: Date.now()
      };
    } catch (error) {
      entry = {
        key: connector.key,
        package: connector.package,
        installedVersion: installedVersion,
        latestVersion: null,
        available: false,
        source: null,
        /* A registry that was briefly unreachable must not hide an update for
           ten minutes, so a failure carries a shorter lifetime. */
        state: 'failed',
        code: error && typeof error.code === 'string' ? error.code : 'check-failed',
        checkedAt: Date.now()
      };
    }
    state.checks.set(connector.package, entry);
    return entry;
  })();
  state.runs.set(connector.package, run);
  run.catch(function () {
    /* Cached above; this only keeps a background run from rejecting. */
  }).finally(function () {
    state.runs.delete(connector.package);
  });
  return run;
}

/**
 * The update inventory the panel reads.
 *
 * Only installed registry bundles are listed: a `link:` or `git` copy has no
 * published version to compare with, and a package that is not installed has
 * nothing to update. Connectors still being checked are returned as
 * `state: 'checking'` with `checking: [key]`, so the page can ask again
 * instead of waiting on a request that would sit here for half a minute.
 */
async function updatesDocument(ctx) {
  const manager = ctx.get('pluginManager');
  if (!updateCheckUsable(manager)) {
    return { supported: false, checkedAt: null, connectors: [], checking: [] };
  }
  const state = updateStateOf(ctx);
  const bundles = await readBundles(ctx);
  /* No bundle inventory: this Host cannot tell a registry copy from a link, so
     it offers no update rather than guessing. */
  if (bundles === undefined) {
    return { supported: true, checkedAt: null, connectors: [], checking: [] };
  }
  const connectors = [];
  const checking = [];
  CONNECTORS.forEach(function (connector) {
    const row = bundles.get(connector.package);
    if (!row || row.installed !== true || row.availability === 'missing') return;
    if (row.update !== 'registry' || typeof row.version !== 'string') return;
    const cached = freshUpdate(state, connector);
    if (cached !== null) {
      connectors.push(cached);
      return;
    }
    checking.push(connector);
    startUpdateCheck(state, manager, connector, row.version);
    connectors.push({
      key: connector.key,
      package: connector.package,
      installedVersion: row.version,
      latestVersion: null,
      available: false,
      source: null,
      state: 'checking'
    });
  });
  return {
    supported: true,
    checkedAt: Date.now(),
    connectors: connectors,
    checking: checking.map(function (connector) { return connector.key; })
  };
}

/**
 * What the update route needs to start one: the installed version, the target
 * version, and the registry that listed it. A code instead means "nothing to
 * do", which is answered as JSON without opening a stream.
 */
async function resolveUpdate(ctx, manager, connector) {
  const state = updateStateOf(ctx);
  const bundles = await readBundles(ctx);
  const row = bundles === undefined ? undefined : bundles.get(connector.package);
  if (!row || row.installed !== true || row.availability === 'missing') return { code: 'not-installed' };
  if (row.update !== 'registry' || typeof row.version !== 'string') return { code: 'not-updatable' };
  let entry = freshUpdate(state, connector);
  /* A version that changed since the check (an update from another surface)
     makes the cached target stale; ask again in that case. */
  if (entry === null || entry.installedVersion !== row.version) {
    try {
      entry = await startUpdateCheck(state, manager, connector, row.version);
    } catch (error) {
      return { code: 'check-failed' };
    }
  }
  if (!entry || entry.available !== true || typeof entry.latestVersion !== 'string') {
    return { code: entry && entry.state === 'failed' ? 'check-failed' : 'up-to-date' };
  }
  return { from: row.version, to: entry.latestVersion, source: entry.source };
}

/** `applied`, `restart-required` and `overridden` all mean the change was kept. */
const UPDATE_KEPT = ['applied', 'restart-required', 'overridden'];

/**
 * One update outcome as the dialog words it.
 *
 * `installedVersion` is read back from the bundle inventory rather than taken
 * from the manager's answer: pnpm's release-age policy can install a different
 * build than the one asked for, and the dialog should not claim a version that
 * is not on disk.
 */
function updateReport(outcome, connector, target, installedVersion) {
  const body = outcome && outcome.result ? outcome.result : null;
  const application = body && typeof body.application === 'string' ? body.application : 'failed';
  const restore = body && body.restore ? body.restore : null;
  return {
    ok: UPDATE_KEPT.indexOf(application) !== -1,
    key: connector.key,
    package: connector.package,
    from: target.from,
    to: target.to,
    installedVersion: installedVersion,
    application: application,
    step: outcome && typeof outcome.step === 'string' ? outcome.step : null,
    restartReason: body && typeof body.restartReason === 'string' ? body.restartReason : null,
    /* The manager installs the old version back when the new one fails; saying
       so is friendlier than a bare "failed". */
    restored: !!(restore && restore.application === 'applied'),
    code: body && body.error && typeof body.error.code === 'string' ? body.error.code : null,
    diagnostic: body && body.error && typeof body.error.diagnostic === 'string'
      ? body.error.diagnostic.slice(0, 400)
      : null
  };
}

/**
 * Decide one connector's state from both answers.
 *
 * The two switches are independent in DSH: a bundle can be selected while its
 * row is disabled (the per-plugin switch), and a package can be installed while
 * its bundle is deselected (the per-bundle switch). "Off" is either of them, so
 * `enabled` is the conjunction; `available` is still only the Loader's ACTIVE
 * fiber, because a selected bundle whose layer failed to load has no rows at
 * all and must read as broken rather than off.
 */
function stateOf(entries, bundles, moduleName, packageName) {
  const loader = loaderStateOf(entries, moduleName);
  const bundle = bundles === undefined ? undefined : bundles.get(packageName);
  /* `availability: 'missing'` is a catalog entry with no files: not installed. */
  const bundleInstalled = bundle !== undefined
    && bundle.installed === true
    && bundle.availability !== 'missing';
  const installed = loader.rows > 0 || bundleInstalled;
  /* No manager: the Loader is the only switch there is. With one, the bundle
     selection is authoritative and the row state can only narrow it. */
  const selected = bundle === undefined || bundle.installed !== true
    ? loader.enabled
    : bundle.enabled === true && (loader.rows === 0 || loader.enabled);
  return { installed: installed, enabled: selected, available: loader.active };
}

function json(res, status, body) {
  if (res.writableEnded || res.destroyed) return;
  const text = JSON.stringify(body);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store'
  });
  res.end(text);
}

/** Read a small JSON request body. Returns undefined for malformed input. */
function readBody(req, limit) {
  return new Promise(function (resolve) {
    let total = 0;
    const chunks = [];
    req.on('data', function (chunk) {
      total += chunk.length;
      if (total > limit) {
        req.destroy();
        resolve(undefined);
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', function () {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch (error) {
        resolve(undefined);
      }
    });
    req.on('error', function () {
      resolve(undefined);
    });
  });
}

/**
 * Accept only requests a local page could have made.
 *
 * The route changes the profile, so a cross-origin page must not be able to
 * drive it: an absent Origin is a same-origin navigation or a non-browser
 * caller, and a present one has to be this machine's loopback origin.
 */
function loopbackOrigin(req) {
  const origin = req.headers.origin;
  if (origin === undefined) return true;
  return /^https?:\/\/127\.0\.0\.1(:\d+)?$/.test(origin)
    || /^https?:\/\/localhost(:\d+)?$/.test(origin)
    || /^https?:\/\/\[::1\](:\d+)?$/.test(origin);
}

/**
 * Collect the state document shared by every route.
 *
 * A Loader-less Host still answers `known: false` so the panel can fall back to
 * trying each source rather than hiding all of them. When there IS a Loader but
 * no plugin manager, the Loader alone answers: `installed` then means "the
 * profile mounted a row for it", which is the most that Host can know.
 */
async function snapshot(ctx) {
  const entries = readEntries(ctx);
  if (entries === undefined) return { known: false, connectors: [] };
  const bundles = await readBundles(ctx);
  return {
    known: true,
    /* Diagnostic: whether `installed` reflects the profile's package list
       rather than merely "a Loader row exists". Rows are worded from their own
       three flags, so the panel does not need this; it is here for a reader
       trying to tell a degraded Host from one that really sees everything. */
    managed: bundles !== undefined,
    connectors: CONNECTORS.map(function (connector) {
      const state = stateOf(entries, bundles, connector.module, connector.package);
      const bundle = bundles === undefined ? undefined : bundles.get(connector.package);
      return {
        key: connector.key,
        module: connector.module,
        package: connector.package,
        installed: state.installed,
        enabled: state.enabled,
        available: state.available,
        /* Read-only, for the card's "v4.18.8": which build is on disk. The
           update route reports the target; this is what is actually installed. */
        version: bundle && typeof bundle.version === 'string' ? bundle.version : null
      };
    })
  };
}

/**
 * Turn a plugin manager outcome into what the panel should say.
 *
 * `applied` is live; `restart-required` needs the app quit and reopened;
 * `overridden`/`failed` carry the manager's own code, which the panel turns
 * into a sentence rather than showing a bare enum.
 */
function installReport(result) {
  if (!result || typeof result !== 'object') return { ok: false, state: 'failed', code: 'operation-error' };
  const code = result.error && typeof result.error.code === 'string' ? result.error.code : null;
  return {
    ok: result.application === 'applied',
    state: result.application || 'failed',
    code: code,
    version: typeof result.version === 'string' ? result.version : null,
    restartReason: typeof result.restartReason === 'string' ? result.restartReason : null,
    warnings: Array.isArray(result.warnings) ? result.warnings : [],
    /* The manager's pnpm tail is long; the panel only needs the first lines. */
    diagnostic: result.error && typeof result.error.diagnostic === 'string'
      ? result.error.diagnostic.slice(0, 400)
      : null,
    pendingBuilds: Array.isArray(result.pendingBuilds) ? result.pendingBuilds : []
  };
}

/**
 * Select an already-installed bundle, which is what actually mounts it.
 *
 * A package can stay a profile dependency while `dsh.profile.bundles` no longer
 * names it: the files are on disk and the row is simply gone from the Loader.
 * Reporting that as "not installed" is wrong, and installing it again answers
 * `already-installed` without contributing anything — so the panel's action has
 * to be this call. It is idempotent for a live bundle.
 *
 * Returns null when the manager cannot select bundles at all.
 */
function selectBundle(manager, packageName) {
  if (typeof manager.setBundleEnabled !== 'function') return Promise.resolve(null);
  return manager.setBundleEnabled(packageName, true);
}

/**
 * Read the request body and resolve the connector it names, or answer for us.
 *
 * Returns `{ connector, body }` so a route that takes a direction (enable vs
 * disable) can read it from the same body, without parsing the request twice.
 */
async function connectorRequest(req, res) {
  if (req.method !== 'POST') {
    res.writeHead(405, { allow: 'POST' });
    res.end();
    return null;
  }
  if (!loopbackOrigin(req)) {
    json(res, 403, { ok: false, state: 'failed', code: 'forbidden' });
    return null;
  }
  const body = await readBody(req, 64 * 1024);
  const key = body && typeof body.key === 'string' ? body.key : null;
  /* The key has to name one of OUR connectors. Anything else stops here,
     before a package spec could reach the manager. */
  const connector = key === null ? undefined : CONNECTORS.find(function (item) {
    return item.key === key;
  });
  if (connector === undefined) {
    json(res, 400, { ok: false, state: 'failed', code: 'unknown-connector' });
    return null;
  }
  return { connector: connector, body: body };
}

/** Answer one failed manager call without inventing an outcome. */
function failedChange(res, connector, error) {
  const code = error && typeof error.code === 'string' ? error.code : null;
  json(res, 200, {
    ok: false,
    state: 'failed',
    package: connector.package,
    key: connector.key,
    code: code || 'operation-error',
    diagnostic: error instanceof Error ? error.message.slice(0, 400) : String(error).slice(0, 400)
  });
}

/** The manager service, or a reply that says why this Host cannot change it. */
function managerOrRefusal(ctx, res, connector) {
  const manager = ctx.get('pluginManager');
  if (manager && typeof manager.installBundle === 'function') return manager;
  /* A read-only or non-management Host: say so instead of offering a button
     that could never work. */
  json(res, 200, {
    ok: false,
    state: 'unavailable',
    code: 'management-required',
    package: connector.package,
    key: connector.key
  });
  return null;
}

/**
 * The Loader rows this connector owns.
 *
 * A row is matched by module specifier, and a subpath row (`pkg/sub`) belongs to
 * the same package. Rows the manager cannot address carry `readOnlyReason`;
 * they are filtered out here so neither direction retries them forever.
 */
async function connectorRows(manager, connector) {
  if (typeof manager.listPlugins !== 'function') return [];
  const rows = await manager.listPlugins();
  if (!Array.isArray(rows)) return [];
  return rows.filter(function (row) {
    if (!row || typeof row.moduleName !== 'string') return false;
    const name = row.moduleName;
    const mine = name === connector.module || name.startsWith(connector.module + '/');
    return mine && row.readOnlyReason === undefined;
  });
}

/**
 * Switch one connector on, whichever of the two DSH switches is off.
 *
 * A connector can be off in two independent ways, and the panel cannot tell
 * them apart from the state document alone:
 *
 *   - its bundle is not selected (the package is installed, no Loader row); or
 *   - its bundle is selected but its row is disabled (a per-plugin switch).
 *
 * Selecting the bundle is the first fix and is idempotent. If rows still exist
 * and are disabled afterwards, the second fix is `setPluginEnabled` on each of
 * them — which is what the Plugins page's own toggle does.
 */
async function enableConnector(manager, connector) {
  let result = null;
  if (typeof manager.setBundleEnabled === 'function') {
    result = await manager.setBundleEnabled(connector.package, true);
    /* Selected name with no files: nothing to mount, so install instead. */
    if (result && result.application === 'failed'
      && result.error && result.error.code === 'not-bundle') {
      return manager.installBundle(connector.package, { enabled: true });
    }
    if (result && result.application === 'failed') return result;
  }
  const rows = await connectorRows(manager, connector);
  for (const row of rows) {
    if (row.enabled === true || typeof manager.setPluginEnabled !== 'function') continue;
    const changed = await manager.setPluginEnabled(row.entryId, true);
    if (changed && changed.application === 'failed') return changed;
    result = changed || result;
  }
  return result;
}

/**
 * Switch one connector off, keeping its package installed.
 *
 * Deselecting the bundle is the right operation and it is reversible: the
 * dependency stays in `package.json`, so the row turns into "installed · off"
 * and "switch on" brings it back without a download. Disabling the Loader rows
 * instead would leave the bundle selected, which is the other shape of off and
 * is used only when the name is not a bundle at all.
 */
async function disableConnector(manager, connector) {
  if (typeof manager.setBundleEnabled === 'function') {
    const result = await manager.setBundleEnabled(connector.package, false);
    /* Not a bundle row (a plain plugin): fall through to the row switch. */
    if (!(result && result.application === 'failed'
      && result.error && result.error.code === 'not-bundle')) {
      return result;
    }
  }
  let result = null;
  const rows = await connectorRows(manager, connector);
  for (const row of rows) {
    if (row.enabled !== true || typeof manager.setPluginEnabled !== 'function') continue;
    const changed = await manager.setPluginEnabled(row.entryId, false);
    if (changed && changed.application === 'failed') return changed;
    result = changed || result;
  }
  return result;
}

export function apply(ctx) {
  /* Both services are optional: a Host without a webserver simply never serves
     the routes, and the panel then falls back to trying every connector. */
  ctx.inject(['webServer'], function (webCtx) {
    const server = webCtx.get('webServer');
    if (!server || typeof server.register !== 'function') return;

    const stateDispose = server.register({
      kind: 'exact',
      path: STATE_ROUTE,
      handler: async function (req, res) {
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          res.writeHead(405, { allow: 'GET, HEAD' });
          res.end();
          return;
        }
        /* No Loader is not the same as "nothing installed": answer with an
           explicit false so the Client can tell "unknown" from "all off" and
           fail open instead of hiding every source. */
        let document;
        try {
          document = await snapshot(ctx);
        } catch (error) {
          document = { known: false, connectors: [] };
        }
        json(res, 200, document);
      }
    });

    /* Which installed connectors have a newer published version. Answers from
       a per-package cache; a package never checked comes back as
       `state: 'checking'` and starts its check here, so this route stays fast
       even though a check is a few `pnpm view` runs. */
    const updatesDispose = server.register({
      kind: 'exact',
      path: UPDATES_ROUTE,
      handler: async function (req, res) {
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          res.writeHead(405, { allow: 'GET, HEAD' });
          res.end();
          return;
        }
        let document;
        try {
          document = await updatesDocument(ctx);
        } catch (error) {
          document = { supported: true, checkedAt: null, connectors: [], checking: [] };
        }
        json(res, 200, document);
      }
    });

    const installDispose = server.register({
      kind: 'exact',
      path: INSTALL_ROUTE,
      handler: async function (req, res) {
        const request = await connectorRequest(req, res);
        if (request === null) return;
        const connector = request.connector;
        const manager = managerOrRefusal(ctx, res, connector);
        if (manager === null) return;
        try {
          let result = await manager.installBundle(connector.package, { enabled: true });
          /* `already-installed` means the files are here but the bundle is not
             selected; selecting it is the operation that mounts it. Without
             this the panel would offer "install" forever. */
          if (result && result.application === 'failed'
            && result.error && result.error.code === 'already-installed') {
            try {
              const selected = await selectBundle(manager, connector.package);
              if (selected !== null) {
                result = Object.assign({}, result, {
                  application: selected.application || 'applied',
                  error: selected.application === 'failed' ? selected.error : undefined
                });
              }
            } catch (error) {
              /* Keep the manager's original answer when the follow-up throws. */
            }
          }
          json(res, 200, Object.assign({ package: connector.package, key: connector.key, enabled: true }, installReport(result)));
        } catch (error) {
          failedChange(res, connector, error);
        }
      }
    });

    /* Replace one connector with its newest published version.
 
       The answer is a stream of JSON objects, one per line: the Host's own
       update steps (`checking`, `removing`, `installing`, `restoring`) as they
       happen, then one `result`. The dialog shows those steps instead of
       guessing at a sequence, and the stream leaves the request open for the
       whole pnpm run without a second polling route.
 
       A refusal (no manager, not installed, not a registry copy, nothing newer)
       is plain JSON, so the page can word it without opening the dialog. */
    const updateDispose = server.register({
      kind: 'exact',
      path: UPDATE_ROUTE,
      handler: async function (req, res) {
        const request = await connectorRequest(req, res);
        if (request === null) return;
        const connector = request.connector;
        const manager = ctx.get('pluginManager');
        if (!updateCheckUsable(manager)) {
          json(res, 200, {
            ok: false,
            state: 'unavailable',
            code: 'update-unavailable',
            package: connector.package,
            key: connector.key
          });
          return;
        }
        let target;
        try {
          target = await resolveUpdate(ctx, manager, connector);
        } catch (error) {
          failedChange(res, connector, error);
          return;
        }
        if (!target || typeof target.to !== 'string') {
          json(res, 200, {
            ok: false,
            package: connector.package,
            key: connector.key,
            code: (target && target.code) || 'up-to-date'
          });
          return;
        }
        res.writeHead(200, {
          'content-type': 'application/x-ndjson; charset=utf-8',
          'cache-control': 'no-store',
          'x-accel-buffering': 'no'
        });
        /* A page that goes away mid-update leaves a dead socket. The update
           itself keeps going and the result is still written to the profile;
           the write error just must not take the Host down with it. */
        if (typeof res.on === 'function') res.on('error', function () {});
        const send = function (message) {
          if (res.writableEnded || res.destroyed) return;
          res.write(JSON.stringify(message) + '\n');
        };
        const requestId = randomUUID();
        let disposeSteps = null;
        /* Subscribe on the root context, not this plugin's own: removing a
           bundle can reload the profile (and this plugin with it) midway
           through the update, which would dispose a listener owned by our
           fiber right before `installing` is announced. The root survives that
           reload, so the dialog keeps seeing steps. */
        const watcher = ctx.root !== undefined && typeof ctx.root.on === 'function' ? ctx.root : ctx;
        if (typeof watcher.on === 'function') {
          let lastStep = null;
          const dispose = watcher.on('plugin-manager/update-state', function (progress) {
            if (!progress || progress.requestId !== requestId) return;
            if (typeof progress.step !== 'string' || progress.step === lastStep) return;
            lastStep = progress.step;
            send({ type: 'step', step: progress.step });
          });
          if (typeof dispose === 'function') disposeSteps = dispose;
        }
        send({ type: 'start', from: target.from, to: target.to, source: target.source });
        let outcome = null;
        try {
          outcome = await manager.updateBundle(connector.package, target.to, { requestId: requestId });
        } catch (error) {
          if (disposeSteps !== null) disposeSteps();
          send({
            type: 'result',
            ok: false,
            key: connector.key,
            package: connector.package,
            from: target.from,
            to: target.to,
            code: error && typeof error.code === 'string' ? error.code : 'operation-error',
            diagnostic: error instanceof Error ? error.message.slice(0, 400) : String(error).slice(0, 400)
          });
          res.end();
          return;
        }
        if (disposeSteps !== null) disposeSteps();
        /* Read the version back from the inventory: pnpm's release-age policy
           can install an older build than the one asked for, and the dialog
           must say what is actually on disk. */
        let installedVersion = null;
        try {
          const after = await readBundles(ctx);
          const row = after === undefined ? undefined : after.get(connector.package);
          if (row && typeof row.version === 'string') installedVersion = row.version;
        } catch (error) {
          /* The outcome still stands; the version simply stays unknown. */
        }
        updateStateOf(ctx).checks.delete(connector.package);
        send(Object.assign({ type: 'result' }, updateReport(outcome, connector, target, installedVersion)));
        res.end();
      }
    });

    /* Turning an installed connector on or off. No pnpm run either way unless
       the profile's name is selected while its files are gone; normally each
       direction is one or two cheap profile writes.
 
       The body carries `{ key, enabled }`, where `enabled` defaults to true so a
       request written before this had a direction keeps switching on. */
    const switchDispose = server.register({
      kind: 'exact',
      path: SWITCH_ROUTE,
      handler: async function (req, res) {
        const request = await connectorRequest(req, res);
        if (request === null) return;
        const connector = request.connector;
        const enabled = !(request.body && request.body.enabled === false);
        const manager = managerOrRefusal(ctx, res, connector);
        if (manager === null) return;
        try {
          const result = enabled
            ? await enableConnector(manager, connector)
            : await disableConnector(manager, connector);
          json(res, 200, Object.assign({
            package: connector.package,
            key: connector.key,
            enabled: enabled
          }, installReport(result)));
        } catch (error) {
          failedChange(res, connector, error);
        }
      }
    });

    ctx.effect(function () {
      return function () {
        if (typeof stateDispose === 'function') stateDispose();
        if (typeof updatesDispose === 'function') updatesDispose();
        if (typeof installDispose === 'function') installDispose();
        if (typeof updateDispose === 'function') updateDispose();
        if (typeof switchDispose === 'function') switchDispose();
      };
    }, 'dsh-connect-hub: connector state, update, install, and switch routes');
  });
}