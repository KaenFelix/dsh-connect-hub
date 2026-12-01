/* Guards the dialog's own token scope.

   The update dialog is rendered as a sibling of .cr-page, not inside it, so
   the `--cr-*` custom properties defined on .cr-page do not reach it. Missing
   them does not throw: `background: var(--cr-card)` simply computes to
   transparent, and the page shows through the dialog — a styling bug only a
   screenshot catches. This test checks the invariant instead: every `--cr-*`
   the stylesheet reads is defined in the block that also scopes the scrim. */

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const source = readFileSync(join(root, 'client.js'), 'utf8');

const start = source.indexOf('const CSS = `');
assert.notEqual(start, -1, 'client.js still keeps its page stylesheet in CSS');
const from = start + 'const CSS = `'.length;
const to = source.indexOf('\n`;', from);
assert.notEqual(to, -1, 'the CSS template literal is closed');
const css = source.slice(from, to);

/* The block that carries the tokens must name the scrim, because that is the
   outermost element the dialog renders. */
const scope = css.indexOf('.cr-page, .cr-modal-scrim {');
assert.notEqual(scope, -1, 'the token block scopes both the page and the dialog');

const scopeEnd = css.indexOf('}', scope);
const defined = new Set(
  [...css.slice(scope, scopeEnd).matchAll(/(--cr-[a-z0-9-]+)\s*:/g)].map((match) => match[1])
);
const used = new Set([...css.matchAll(/var\((--cr-[a-z0-9-]+)/g)].map((match) => match[1]));
const missing = [...used].filter((name) => !defined.has(name)).sort();
assert.deepEqual(missing, [], 'every --cr-* read by the stylesheet is defined in the dialog scope');

/* A transparent dialog was the actual failure: the surface must name a
   background, and the recessed steps panel its own. */
function rule(selector) {
  const at = css.indexOf('\n' + selector + ' {');
  assert.notEqual(at, -1, `rule ${selector} exists`);
  return css.slice(at, css.indexOf('}', at));
}
assert.match(rule('.cr-modal'), /background:\s*var\(--cr-card\);/);
assert.match(rule('.cr-modal-steps'), /background:\s*var\(--cr-card2\);/);

console.log(`✓ update dialog styling (${defined.size} tokens scoped, ${used.size} used)`);
