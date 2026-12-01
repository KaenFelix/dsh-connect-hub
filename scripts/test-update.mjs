/* Exercises the update routes in index.js against a stand-in plugin manager.
   
   The routes are the contract the panel relies on: a listing that says
   "checking" before it says "available", and a stream whose steps follow the
   Host's own `plugin-manager/update-state` events. A fake manager is enough to
   check both without installing anything, and it keeps the test honest about
   what the Host is asked for (listVersions, updateBundle with a requestId). */

import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { apply } from '../index.js';

const UPDATES_ROUTE = '/plugins/dsh-connect-hub/updates';
const UPDATE_ROUTE = '/plugins/dsh-connect-hub/update';

/* --- stand-ins for the Host ------------------------------------------------ */

function fakeResponse() {
  return {
    statusCode: 0,
    headers: null,
    chunks: [],
    writableEnded: false,
    destroyed: false,
    writeHead(status, headers) {
      this.statusCode = status;
      this.headers = headers || null;
    },
    write(chunk) {
      this.chunks.push(String(chunk));
      return true;
    },
    end(chunk) {
      if (chunk !== undefined) this.chunks.push(String(chunk));
      this.writableEnded = true;
    },
    text() {
      return this.chunks.join('');
    },
    json() {
      return JSON.parse(this.text());
    },
    lines() {
      return this.text().split('\n').filter(Boolean).map((line) => JSON.parse(line));
    }
  };
}

function fakeRequest(method, body) {
  const emitter = new EventEmitter();
  const request = {
    method,
    headers: {},
    on: (event, listener) => emitter.on(event, listener),
    destroy: () => {}
  };
  queueMicrotask(() => {
    if (body !== undefined) emitter.emit('data', Buffer.from(JSON.stringify(body)));
    emitter.emit('end');
  });
  return request;
}

/** Mount the plugin's routes and return them with the manager's call log. */
function mount(options = {}) {
  const routes = new Map();
  const listeners = new Map();
  const calls = { listBundles: 0, listVersions: 0, updateBundle: [], rootListeners: 0, ownListeners: 0 };
  const bundlesOf = options.bundles || defaultBundles;

  const manager = options.manager || {
    async listBundles() {
      calls.listBundles += 1;
      return bundlesOf();
    },
    async listVersions(name) {
      calls.listVersions += 1;
      return options.versions ? options.versions(name) : defaultVersions(name);
    },
    async updateBundle(name, version, opts) {
      calls.updateBundle.push({ name, version, requestId: opts && opts.requestId });
      const emit = (step) => {
        for (const listener of listeners.get('plugin-manager/update-state') || []) {
          listener({ requestId: opts && opts.requestId, step });
        }
      };
      emit('checking');
      emit('removing');
      emit('installing');
      /* The same step twice: the dialog shows one row per step, so the relay
         must not emit it twice. */
      emit('installing');
      if (options.update) return options.update(name, version);
      return {
        from: '4.18.8',
        to: version,
        step: 'install',
        result: { changed: true, application: 'applied', stage: 'install', target: version }
      };
    }
  };

  const server = {
    register(route) {
      routes.set(route.path, route);
      return () => {};
    }
  };

  const ctx = {
    get(name) {
      if (name === 'pluginManager') return options.manager === null ? undefined : manager;
      if (name === 'webServer') return server;
      /* An empty Loader is enough: the bundle inventory alone then answers
         `installed`, which is the path a de-selected connector takes. */
      if (name === 'loader') return { entries: () => [] };
      return undefined;
    },
    inject(_keys, fn) {
      fn(ctx);
    },
    effect(fn) {
      fn();
      return () => {};
    },
    on(event, listener) {
      calls.ownListeners += 1;
      return rawOn(event, listener);
    }
  };

  function rawOn(event, listener) {
    const list = listeners.get(event) || [];
    list.push(listener);
    listeners.set(event, list);
    return () => {
      const at = list.indexOf(listener);
      if (at !== -1) list.splice(at, 1);
    };
  }

  /* The route subscribes on the root so a profile reload midway through the
     update cannot dispose its listener; the fake root forwards to the same
     emitter and is counted separately. */
  ctx.root = {
    on(event, listener) {
      calls.rootListeners += 1;
      return rawOn(event, listener);
    }
  };

  apply(ctx);
  assert.ok(routes.has(UPDATES_ROUTE), 'updates route registered');
  assert.ok(routes.has(UPDATE_ROUTE), 'update route registered');
  return { routes, calls };
}

function defaultBundles() {
  return [
    {
      name: 'dsh-connect-trae',
      installed: true,
      availability: 'profile',
      enabled: true,
      version: '4.18.8',
      update: 'registry'
    },
    {
      name: 'dsh-connect-workbuddy',
      installed: true,
      availability: 'profile',
      enabled: true,
      version: '5.31.2',
      update: 'registry'
    },
    {
      /* A workspace link: no published version to compare with. */
      name: 'dsh-connect-loomy-kit',
      installed: true,
      availability: 'profile',
      enabled: false,
      version: '0.1.0'
    },
    {
      /* Installed but switched off: still updatable. */
      name: 'dsh-connect-meoo',
      installed: true,
      availability: 'profile',
      enabled: false,
      version: '0.0.6',
      update: 'registry'
    }
  ];
}

function defaultVersions(name) {
  if (name === 'dsh-connect-trae') {
    return {
      status: 'listed',
      installed: '4.18.8',
      registry: 'https://registry.npmjs.org/',
      versions: [
        { version: '4.20.0', bundle: true, prerelease: true, tags: ['next'] },
        { version: '4.19.1', bundle: true, prerelease: false, deprecated: 'broken', tags: [] },
        {
          version: '4.19.0',
          bundle: true,
          prerelease: false,
          tags: ['latest'],
          incompatible: {
            name: 'dsh-connect-trae',
            version: '4.19.0',
            runtimeVersion: '0.2.2',
            requirements: { 'engines.dsh': '^0.3.0' }
          }
        },
        { version: '4.18.9', bundle: true, prerelease: false, tags: ['latest'] }
      ],
      attempts: [],
      omitted: 0
    };
  }
  if (name === 'dsh-connect-meoo') {
    return {
      status: 'listed',
      installed: '0.0.6',
      registry: 'https://registry.npmmirror.com/',
      versions: [{ version: '0.0.7', bundle: true, prerelease: false, tags: ['latest'] }],
      attempts: [],
      omitted: 0
    };
  }
  return {
    status: 'listed',
    installed: '5.31.2',
    registry: 'https://registry.npmjs.org/',
    versions: [],
    attempts: [],
    omitted: 0
  };
}

async function getUpdates(routes) {
  const response = fakeResponse();
  await routes.get(UPDATES_ROUTE).handler(fakeRequest('GET'), response);
  return response.json();
}

async function postUpdate(routes, key) {
  const response = fakeResponse();
  await routes.get(UPDATE_ROUTE).handler(fakeRequest('POST', { key }), response);
  return response;
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 5));

/* --- tests ---------------------------------------------------------------- */

/* 1. A Host without the update API offers no button instead of a dead one. */
{
  const { routes } = mount({ manager: { listBundles: async () => [], listVersions: async () => ({}) } });
  const document = await getUpdates(routes);
  assert.equal(document.supported, false);
  assert.deepEqual(document.connectors, []);
}

/* 2. First read: connected packages are listed as "checking", and the answer
      names them so the page knows to ask again. */
{
  const { routes, calls } = mount();
  const first = await getUpdates(routes);
  assert.equal(first.supported, true);
  assert.deepEqual(first.checking.sort(), ['meoo', 'trae', 'workbuddy']);
  const checking = first.connectors.map((row) => [row.key, row.state]);
  assert.deepEqual(checking.sort(), [['meoo', 'checking'], ['trae', 'checking'], ['workbuddy', 'checking']]);
  /* A link copy is not in the list at all: nothing to update. */
  assert.equal(first.connectors.some((row) => row.key === 'loomy'), false);

  await settle();
  const second = await getUpdates(routes);
  assert.deepEqual(second.checking, []);
  /* The newest installable version wins: prerelease, deprecated and
     incompatible versions are skipped, not offered and then refused. */
  const trae = second.connectors.find((row) => row.key === 'trae');
  assert.equal(trae.available, true);
  assert.equal(trae.latestVersion, '4.18.9');
  assert.equal(trae.installedVersion, '4.18.8');
  assert.equal(trae.source, 'https://registry.npmjs.org/');
  const workbuddy = second.connectors.find((row) => row.key === 'workbuddy');
  assert.equal(workbuddy.available, false);
  const meoo = second.connectors.find((row) => row.key === 'meoo');
  assert.equal(meoo.available, true);
  assert.equal(meoo.latestVersion, '0.0.7');
  /* One check per package: the second read was served from the cache. */
  assert.equal(calls.listVersions, 3);
}

/* 3. The update stream follows the Host's steps in order and ends with the
      version read back from the inventory. */
{
  let version = '4.18.8';
  const { routes, calls } = mount({
    bundles: () => defaultBundles().map((row) => (
      row.name === 'dsh-connect-trae' ? { ...row, version } : row
    )),
    update: async (name, to) => {
      version = to;
      return {
        from: '4.18.8',
        to,
        step: 'install',
        result: { changed: true, application: 'applied', stage: 'install', target: to }
      };
    }
  });
  await getUpdates(routes);
  await settle();
  const response = await postUpdate(routes, 'trae');
  assert.equal(response.statusCode, 200);
  assert.match(response.headers['content-type'], /x-ndjson/);
  const events = response.lines();
  assert.equal(events[0].type, 'start');
  assert.deepEqual(events.filter((event) => event.type === 'step').map((event) => event.step),
    ['checking', 'removing', 'installing']);
  const result = events.find((event) => event.type === 'result');
  assert.equal(result.ok, true);
  assert.equal(result.installedVersion, '4.18.9');
  assert.equal(result.installedVersion, version);
  assert.equal(result.from, '4.18.8');
  assert.equal(result.to, '4.18.9');
  /* The manager was asked with the exact version and a requestId, which is
     what makes the step events above belong to this run. */
  assert.equal(calls.updateBundle.length, 1);
  assert.equal(calls.updateBundle[0].name, 'dsh-connect-trae');
  assert.equal(calls.updateBundle[0].version, '4.18.9');
  assert.equal(typeof calls.updateBundle[0].requestId, 'string');
  assert.ok(calls.updateBundle[0].requestId.length > 10);
  /* The subscription belongs to the root context, which survives the profile
     reload that removing a bundle can cause. */
  assert.equal(calls.rootListeners, 1);
  assert.equal(calls.ownListeners, 0);
}

/* 4. A failed install reports the code, and the restored version when the
      manager put the old one back. */
{
  const { routes } = mount({
    update: async () => ({
      from: '4.18.8',
      to: '4.18.9',
      step: 'install',
      result: {
        changed: false,
        application: 'failed',
        stage: 'install',
        target: '4.18.9',
        error: { code: 'not-bundle' },
        restore: { application: 'applied' }
      }
    })
  });
  await getUpdates(routes);
  await settle();
  const response = await postUpdate(routes, 'trae');
  const result = response.lines().find((event) => event.type === 'result');
  assert.equal(result.ok, false);
  assert.equal(result.code, 'not-bundle');
  assert.equal(result.restored, true);
}

/* 5. Refusals are plain JSON: nothing is streamed, and no update starts. */
{
  const { routes, calls } = mount();
  await getUpdates(routes);
  await settle();

  const unknown = await postUpdate(routes, 'not-a-connector');
  assert.equal(unknown.statusCode, 400);
  assert.equal(unknown.json().code, 'unknown-connector');

  const link = await postUpdate(routes, 'loomy');
  assert.equal(link.json().code, 'not-updatable');

  const current = await postUpdate(routes, 'workbuddy');
  assert.equal(current.json().code, 'up-to-date');

  const wrongMethod = fakeResponse();
  await routes.get(UPDATE_ROUTE).handler(fakeRequest('GET'), wrongMethod);
  assert.equal(wrongMethod.statusCode, 405);

  const foreign = fakeResponse();
  const request = fakeRequest('POST', { key: 'trae' });
  request.headers.origin = 'https://example.com';
  await routes.get(UPDATE_ROUTE).handler(request, foreign);
  assert.equal(foreign.statusCode, 403);

  assert.equal(calls.updateBundle.length, 0);
}

/* 6. Newer calls for the same package between reads are coalesced: the page
      polls, and polling must not start a second set of pnpm lookups. */
{
  const { routes, calls } = mount({
    versions: (name) => new Promise((resolve) => {
      setTimeout(() => resolve(defaultVersions(name)), 5);
    })
  });
  await getUpdates(routes);
  await getUpdates(routes);
  await settle();
  await getUpdates(routes);
  assert.equal(calls.listVersions, 3);
}

/* 7. The connectors document names the version on disk, so a card keeps
      showing "v4.18.8" after an update removes the update offer. */
{
  const { routes } = mount();
  const response = fakeResponse();
  await routes.get('/plugins/dsh-connect-hub/connectors').handler(fakeRequest('GET'), response);
  const document = response.json();
  assert.equal(document.known, true);
  const trae = document.connectors.find((row) => row.key === 'trae');
  assert.equal(trae.installed, true);
  assert.equal(trae.version, '4.18.8');
  const loomy = document.connectors.find((row) => row.key === 'loomy');
  assert.equal(loomy.version, '0.1.0');
  /* A connector with no bundle row has no version to claim. */
  const absent = document.connectors.find((row) => row.key === 'qoder');
  assert.equal(absent.version, null);
}

/* 8. A registry that cannot be reached reads as a failed check — with the
      manager's own code — instead of "no update", so the answer is retried
      after a minute rather than cached for ten. */
{
  const { routes } = mount({
    versions: (name) => (name === 'dsh-connect-trae'
      ? { status: 'refused', problem: 'network', reason: 'registry unreachable', attempts: [] }
      : { status: 'listed', installed: '5.31.2', registry: null, versions: [], attempts: [], omitted: 0 })
  });
  await getUpdates(routes);
  await settle();
  const document = await getUpdates(routes);
  const trae = document.connectors.find((row) => row.key === 'trae');
  assert.equal(trae.state, 'failed');
  assert.equal(trae.code, 'network');
  assert.equal(trae.available, false);
  assert.equal(trae.latestVersion, null);
  /* A refused check is still an answer: the page must not keep polling. */
  assert.deepEqual(document.checking, []);
}

console.log('✓ update routes: listing, streamed steps, result, and refusals');