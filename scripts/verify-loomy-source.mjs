/**
 * End-to-end check of the hub's Loomy source against REAL gateway data.
 *
 * Mounts the hub's `Page`, lets its auto-sync run against a stubbed Host, and
 * then reads the entries it persisted to localStorage. This exercises the real
 * `syncLoomy()` path (registration, mapping, merge, storage) rather than a
 * re-implementation of it.
 */
import { JSDOM } from '/tmp/loomy-probe/node_modules/jsdom/lib/api.js';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>', {
  url: 'http://127.0.0.1:62530/',
  pretendToBeVisual: true,
});
global.window = dom.window;
global.document = dom.window.document;
Object.defineProperty(global, 'navigator', { value: dom.window.navigator, configurable: true });
global.HTMLElement = dom.window.HTMLElement;
global.Element = dom.window.Element;
global.localStorage = dom.window.localStorage;

const requireFromProbe = createRequire('/tmp/loomy-probe/package.json');
const React = requireFromProbe('react');
const ReactDOMClient = requireFromProbe('react-dom/client');

/* Read the kit's live /state when the gateway is up; a saved snapshot keeps
   the check runnable offline, but the live route is what the plugin really
   calls, so it wins. */
const PORT = process.env.DSH_WEB_PORT || '58123';
const KIT_STATE_URL = 'http://127.0.0.1:' + PORT + '/plugins/dsh-connect-loomy-kit/state';
/* `LOOMY_STATE_FILE` forces a saved snapshot — that is how the "gateway just
   started, balances not read yet" case gets exercised without racing a real
   boot. */
const forced = process.env.LOOMY_STATE_FILE;
let loomyState;
if (forced) {
  loomyState = JSON.parse(readFileSync(forced, 'utf8'));
  console.log('state 来源: 快照 ' + forced);
} else {
  try {
    const res = await fetch(KIT_STATE_URL, {
      headers: { accept: 'application/json', origin: 'http://127.0.0.1:' + PORT },
    });
    loomyState = await res.json();
    console.log('state 来源: live ' + KIT_STATE_URL);
  } catch (error) {
    try {
      loomyState = JSON.parse(readFileSync('/tmp/loomy-state.json', 'utf8'));
      console.log('state 来源: /tmp/loomy-state.json（网关未启动）');
    } catch {
      console.error('无法取得 Loomy /state：网关没起，也没有离线快照。');
      process.exit(1);
    }
  }
}

const requests = [];
global.fetch = async (url, opts) => {
  const method = (opts && opts.method) || 'GET';
  requests.push(method + ' ' + url);
  if (url === '/plugins/dsh-connect-loomy-kit/state') {
    return { ok: true, status: 200, json: async () => loomyState };
  }
  // Every other connector is switched off in this harness: their routes 404,
  // which is the honest "this source is not answering" case.
  return { ok: false, status: 404, json: async () => null };
};

let loaded = null;
window.__ModuleLoader__ = { load(m) { loaded = m; } };

const loader = (name) => {
  if (name === 'react') return React;
  if (name === 'react-dom') return requireFromProbe('react-dom');
  throw new Error('unexpected require: ' + name);
};

const src = readFileSync(new URL('./client.js', import.meta.url) && '/Users/felix/Code/Felix/dsh-credit-radar/client.js', 'utf8');
new Function('window', 'document', 'require', src)(window, document, loader);

if (!loaded) { console.error('FAIL: client.js did not register a module'); process.exit(1); }
const mod = loaded.factory(loader);

const registrations = [];
const fakeCtx = {
  effect(fn) { const d = fn(); return () => (typeof d === 'function' ? d() : undefined); },
  get() { return undefined; },
  /* Mirrors the Host's `t` contract: look the key up and replace `{name}`
     placeholders. A stub that returns the key unchanged cannot tell a correct
     interpolation from a missing one. */
  locale: {
    register: () => () => {},
    bind: () => (key, vars) => {
      const dict = {
        loomySessionNote: '登录态 {n} 天后失效，需在 Loomy 客户端重新登录',
        loomySessionNoteExpired: '登录态已过期，需在 Loomy 客户端重新登录',
      };
      let text = Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : key;
      if (vars) for (const name in vars) text = text.split('{' + name + '}').join(String(vars[name]));
      return text;
    },
  },
  slots: {
    inject(name, cb) { const d = cb(); registrations.push({ name, d }); return d; },
    register(desc, comp) { return { desc, comp }; },
  },
};
mod.apply(fakeCtx);

const main = registrations.find((r) => r.name === 'main');
if (!main) { console.error('FAIL: no main slot registration'); process.exit(1); }
const Page = main.d.comp;

const root = ReactDOMClient.createRoot(document.getElementById('root'));
root.render(React.createElement(Page, main.d.desc && main.d.desc.inject ? main.d.desc.inject() : {}));

// Auto-sync boots 1.2s after mount; give it room, then poll for the stored rows.
await new Promise((r) => setTimeout(r, 2600));

const raw = dom.window.localStorage.getItem('dsh-connect-hub:v1');
let failures = 0;
const check = (label, cond, extra) => {
  if (cond) console.log('  PASS', label);
  else { console.log('  FAIL', label, extra === undefined ? '' : JSON.stringify(extra).slice(0, 300)); failures += 1; }
};

console.log('== 同步请求 ==');
const asked = requests.filter((r) => r.includes('dsh-connect-loomy-kit'));
check('向 kit 的 /state 发过请求', asked.length > 0, requests.slice(0, 5));

console.log('\n== 落库的条目 ==');
check('localStorage 里有记录', raw !== null, raw);
if (raw !== null) {
  const store = JSON.parse(raw);
  const entries = Array.isArray(store.entries) ? store.entries : (Array.isArray(store) ? store : []);
  const loomy = entries.filter((e) => e && e.sourceKey && e.sourceKey.startsWith('loomy:'));
  check('有 Loomy 来源的条目', loomy.length > 0, entries.map((e) => e && e.sourceKey));
  if (loomy.length > 0) {
    const e = loomy[0];
    const expect = loomyState.data.accounts[0];
    check('service 是 Loomy', e.service === 'Loomy', e.service);
    /* When the gateway has not read balances yet, `available` is null and the
       row must still exist — that is the whole point of the fix. */
    check('credits 等于 available', e.credits === expect.available, [e.credits, expect.available]);
    check('余额未读到时条目仍然存在', expect.available !== null || e.credits === null, [e.credits, expect.available]);
    check('total 为 null（无可靠分母）', e.total === null, e.total);
    /* The session expiry (`expire_at`) is not a credit deadline and must not be
       passed off as one: it lives in `note` only. */
    check('expiresAt 为 null（登录态不冒充积分到期）', e.expiresAt === null, e.expiresAt);
    /* The daily gift is the only dated bucket; it is dated TODAY (the day it
       lapses), not the session's 13-day horizon. */
    const today = (() => {
      const d = new Date();
      const p = (n) => (n < 10 ? '0' + n : String(n));
      return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
    })();
    const lots = Array.isArray(e.lots) ? e.lots : [];
    const daily = typeof expect.daily_balance === 'number' ? expect.daily_balance : 0;
    if (daily > 0 && expect.available !== null) {
      check('每日赠送成为一条今天到期的批次', lots.length === 1 && lots[0].expiresAt === today, lots);
      check('批次积分取 daily_balance（不超过 available）', lots[0] && lots[0].credits === Math.min(daily, expect.available), [lots[0], daily, expect.available]);
    } else {
      check('每日额度为空时没有批次（不编日期）', lots.length === 0, lots);
    }
    check('note 说明了登录态', typeof e.note === 'string' && e.note.includes('登录态'), e.note);
    check('note 里的天数被插值替换（没有残留 {n}）', !/\{n\}/.test(e.note || ''), e.note);
    check('account 用掩码手机号', /^\d{3}\*{4}\d+$/.test(e.account || ''), e.account);
    console.log('\n  条目内容：');
    console.log('   ', JSON.stringify({
      sourceKey: e.sourceKey, service: e.service, account: e.account,
      plan: e.plan, credits: e.credits, total: e.total, expiresAt: e.expiresAt, lots: e.lots, note: e.note,
    }, null, 1).replace(/\n/g, '\n    '));
  }
}

console.log(failures === 0 ? '\n=== E2E PASS ===' : `\n=== ${failures} FAILED ===`);
process.exit(failures === 0 ? 0 : 1);
