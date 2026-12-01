/* Pins down the Loomy credit model: the daily gift is the only dated batch,
   the session expiry is NOT a credit deadline, and a single PARTIAL batch is
   still worth the "其中 X 积分今天到期" sentence.

   The functions live inside the plugin factory's closure and cannot be
   imported, so the two contiguous helper regions are lifted out of client.js
   and evaluated together. Everything the lifted region touches that is not in
   it — `t`, `sourceKeyOf` — is stubbed below. */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const source = readFileSync(join(root, 'client.js'), 'utf8');

function slice(startAnchor, endAnchor) {
  const start = source.indexOf(startAnchor);
  const end = source.indexOf(endAnchor);
  if (start === -1) throw new Error('missing anchor: ' + startAnchor);
  if (end === -1 || end <= start) throw new Error('missing end anchor: ' + endAnchor);
  return source.slice(start, end);
}

/* Date arithmetic and formatting (pad2 … formatNum), then the batch/status
   helpers (liveLots … lotNoteText). */
const lifted = [
  slice('    function pad2(value) {', '    function formatSyncTime(value) {'),
  slice('    function liveLots(entry) {', '    /* Brand marks, shipped as PNGs'),
].join('\n');

const factory = new Function(
  't',
  'sourceKeyOf',
  lifted + '\nreturn { statusOf, badgeText, urgentLotOf, soonCreditsOf, liveLots, dueOf };'
);

function sourceKeyOf(entry) {
  const key = entry && entry.sourceKey;
  if (typeof key !== 'string' || key === '') return null;
  const at = key.indexOf(':');
  return at === -1 ? key : key.slice(0, at);
}
function t(key, params) {
  return params === undefined ? key : key + '(' + JSON.stringify(params) + ')';
}

const api = factory(t, sourceKeyOf);

const results = [];
function check(name, run) {
  try {
    run();
    results.push('  \u2713 ' + name);
  } catch (error) {
    results.push('  \u2717 ' + name + '\n      ' + error.message);
    process.exitCode = 1;
  }
}
function ok(value, message) {
  if (!value) throw new Error(message);
}
function eq(actual, expected, message) {
  if (actual !== expected) throw new Error(message + ' — expected ' + JSON.stringify(expected) + ', got ' + JSON.stringify(actual));
}

function pad(n) {
  return n < 10 ? '0' + n : String(n);
}
function dayOffset(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
}

const loomy = (lots) => ({
  sourceKey: 'loomy:261130171654064358',
  service: 'Loomy',
  credits: 9991,
  expiresAt: null,
  lots: lots,
  note: 'loomy session note',
});

/* 1. The daily gift is dated today, so the card is urgent today — not on the
      session's 13-day horizon. */
check('a Loomy daily lot expiring today makes the card urgent today', () => {
  const entry = loomy([{ credits: 4991, expiresAt: dayOffset(0) }]);
  eq(api.statusOf(entry), 'warn', 'status is not warn');
  eq(api.badgeText(entry, t), 'badgeToday', 'badge is not 今天到期');
  eq(api.soonCreditsOf(entry, 7), 4991, 'the 7-day total does not count the daily gift');
});

/* 2. A single batch that covers only part of the balance still gets the
      callout — this is the regression the fix is about. */
check('a single partial batch is still called out', () => {
  const entry = loomy([{ credits: 4991, expiresAt: dayOffset(0) }]);
  const urgent = api.urgentLotOf(entry);
  ok(urgent !== null, 'no urgent batch for a partial daily lot');
  eq(urgent.credits, 4991, 'the wrong batch was called out');
});

/* 3. Same-dated batches are not "partial": there is nothing to separate them
      from, and a callout would be noise. */
check('two batches on the same day are not called out', () => {
  const entry = loomy([
    { credits: 100, expiresAt: dayOffset(3) },
    { credits: 200, expiresAt: dayOffset(3) },
  ]);
  ok(api.urgentLotOf(entry) === null, 'a same-dated pair produced a callout');
});

check('a partial batch a few days out produces the partial badge', () => {
  const entry = loomy([{ credits: 1000, expiresAt: dayOffset(3) }]);
  ok(api.badgeText(entry, t).startsWith('badgePartial'), 'badge is not 部分 N 天后到期');
});

/* 4. With the gift empty there is NO date at all. The row must not borrow the
      待补充 badge — it is a complete record whose source publishes no deadline
      — and it must not fall back to the session date either. */
check('a Loomy row without a batch is not 待补充', () => {
  const entry = loomy([]);
  eq(api.statusOf(entry), 'idle', 'status is not idle');
  eq(api.badgeText(entry, t), 'badgeNoDate', 'badge is not 未提供到期日');
  eq(api.dueOf(entry), null, 'a due date appeared out of nowhere');
});

/* 5. A manual row missing its date is still an incomplete record: the new
      "no date" escape hatch is source-scoped, not global. */
check('a manual row without a date stays 待补充', () => {
  const entry = { sourceKey: null, service: 'Manual', credits: 100, expiresAt: null, lots: [] };
  eq(api.statusOf(entry), 'draft', 'manual row left 待补充');
  eq(api.badgeText(entry, t), 'badgeDraft', 'manual row lost the 待补充 badge');
});

/* 6. A batch that already lapsed is not live, so it cannot decide urgency. */
check('an expired batch is not live', () => {
  const entry = loomy([{ credits: 4991, expiresAt: dayOffset(-1) }]);
  eq(api.liveLots(entry).length, 0, 'an expired batch is still live');
});

/* 7. The source mapping itself: syncLoomy must not hand the session expiry to
      `expiresAt`, and must derive the batch from daily_balance. */
check('syncLoomy keeps the session date out of expiresAt', () => {
  ok(/expiresAt: null,\s*\n\s*lots: dailyCredits > 0/.test(source),
    'syncLoomy no longer nulls expiresAt next to the daily batch');
  ok(source.includes("const daily = asNumber(row.daily_balance);"),
    'syncLoomy does not read daily_balance');
  ok(source.includes("const LOOMY_RESET_ZONE = 'Asia/Shanghai';"),
    'the reset zone constant is gone');
});

console.log('\n\u2713 Loomy credit model (' + results.length + ' checks)');
console.log(results.join('\n'));