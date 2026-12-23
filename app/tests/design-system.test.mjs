// Keeps both pages on one design system. If this fails, change core design/systems/my-jazz-hands/README.md first, then the foundations, then the page.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const at = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), bare = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '');
const BASE = bare(at('system/1-foundations.css')), REST = ['system/2-parts.css', 'system/3-frame.css', 'practice.css', 'melody/melody.css'], css = Object.fromEntries(REST.map((f) => [f, bare(at(f))]));
const defined = new Set([...BASE.matchAll(/(--[\w-]+):/g)].map((m) => m[1])), own = new Set(['--sticky-h', '--kh', '--gut', '--k']);
const rules = (s) => [...s.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => [m[1].trim(), m[2]]);
test('raw colours exist only in the foundations', () => { for (const f of REST) assert.doesNotMatch(css[f], /#[0-9a-f]{3,8}\b(?![^{]*\{)|rgba?\(|hsla?\(/i, f); });
test('every value a page uses is defined, and every defined value is used', () => {
  const used = new Set(); for (const f of [...REST, 'src/app.js', 'src/keyboard.js', 'src/chart.js', 'melody/page.js']) for (const m of (css[f] ?? at(f)).matchAll(/(?:var\(|css\('|size\(')(--[\w-]+)/g)) { used.add(m[1]); assert.ok(defined.has(m[1]) || own.has(m[1]), `${f}: ${m[1]} is not a foundation`); }
  assert.deepEqual([...defined].filter((d) => !used.has(d)), []);
});
test('type sizes and corners come from the scale', () => { for (const f of REST) for (const [sel, body] of rules(css[f])) { for (const m of body.matchAll(/font-size:\s*([^;]+)/g)) assert.match(m[1], /var\(--fs-|em\b/, `${f} ${sel}`); for (const m of body.matchAll(/font:\s*([^;]+)/g)) assert.match(m[1], /var\(--fs-|^inherit/, `${f} ${sel}`); for (const m of body.matchAll(/border-radius:\s*([^;]+)/g)) assert.match(m[1], /^(0|50%|var\(--corner\))$/, `${f} ${sel}`); } });
test('one colour, one meaning: lime is only time, pink only melody, chord-tone colours only on keys and their legend', () => {
  const only = (name, ok) => { for (const f of REST) for (const [sel, body] of rules(css[f])) if (body.includes(`var(${name}`)) for (const s of sel.split(',')) assert.match(s, ok, `${f}: ${name} used by "${s.trim()}"`); };
  only('--now', /play|beats|bigcount|zhead|zflash|\.bar\.current|\.bt\.on/); only('--melody', /mel|role-M|lg-M|\.n\.playing/); for (const t of [1, 3, 5, 7, 9]) only(`--tone-${t}`, /role-|\.sw|\.pill/); only('--wrong', /wrong|bad|broken|probs|unreachable|recording|\.off/);
});
test('page styles do not restyle shared parts', () => { const parts = ['.play', '.choice', '.switch', '.link', '.main', '.beats', '.zmap', '.bar', '.head', '.info', '.stage', '.ctl', '.place', '.section', '.label']; for (const f of ['practice.css', 'melody/melody.css']) for (const [sel] of rules(css[f])) for (const s of sel.split(',')) assert.ok(!parts.includes(s.trim()), `${f} restyles ${s.trim()}`); });
test('both pages have the same frame, in the same order', () => {
  const order = (h) => ['class="place"', 'id="play"', 'id="stop"', 'id="bpmdown"', 'id="bpmnum"', 'id="bpmup"', 'data-loop=', 'id="ctl2"', 'class="stage', 'id="chordname"', 'id="zoneline"', 'id="beats"', 'id="zmap"', 'class="chartcol"', 'id="chart"', 'class="info"'].map((k) => { const i = h.indexOf(k); assert.ok(i >= 0, k); return i; });
  for (const p of ['index.html', 'melody/index.html']) { const o = order(at(p)); assert.deepEqual(o, [...o].sort((a, b) => a - b), p); }
  const links = (p) => [...at(p).matchAll(/href="(?:\.\.\/)?(system\/[^"]+)"/g)].map((m) => m[1]); assert.deepEqual(links('index.html'), links('melody/index.html')); assert.equal(links('index.html').length, 3);
});
test('text is readable: 4.5 to 1 or better on every ground it sits on', () => {
  const v = Object.fromEntries([...BASE.matchAll(/(--[\w-]+):\s*(#[0-9A-F]{6})/gi)].map((m) => [m[1], m[2]])), lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0), ratio = (a, b) => { const [x, y] = [lum(v[a]), lum(v[b])].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  for (const g of ['--ground', '--here', '--fill']) for (const i of ['--ink', '--ink-2', '--ink-3']) assert.ok(ratio(i, g) >= 4.5, `${i} on ${g}: ${ratio(i, g).toFixed(1)}`);
  for (const c of ['--now', '--melody', '--wrong', '--tone-1', '--tone-3', '--tone-5', '--tone-7', '--tone-9', '--ink', '--ink-2']) assert.ok(ratio('--on-light', c) >= 4.5, c);
});

test('no drawn shape borrows the name of a frame place', () => {
  // A notehead once shared the class "head" with the page header and vanished on narrow screens.
  const places = ['head', 'place', 'ctl', 'stage', 'map', 'work', 'info', 'chartcol'];
  for (const f of ['../melody/page.js', '../src/keyboard.js', '../src/chart.js']) {
    const src = readFileSync(new URL(f, import.meta.url), 'utf8');
    for (const [, cls] of src.matchAll(/class: '([^']+)'/g)) for (const c of cls.trim().split(/\s+/)) assert.ok(!places.includes(c), `${f} draws a "${c}"`);
  }
});
test('weights come from the three in the type system, and labels are never capitals', () => { for (const f of REST) for (const [sel, body] of rules(css[f])) { for (const m of body.matchAll(/font-weight:\s*([^;]+)/g)) assert.match(m[1], /^var\(--w-/, `${f} ${sel}`); assert.doesNotMatch(body, /text-transform/, `${f} ${sel}`); } });
test('only time moves: nothing in the look slides or fades, except the lime mark at a new key center', () => { for (const f of REST) for (const [sel, body] of rules(css[f])) if (!/^\.zflash/.test(sel.trim())) for (const m of body.matchAll(/(?:transition|animation):\s*([^;]+)/g)) assert.match(m[1], /^none/, `${f} ${sel}`); });
test('the app has the current copy of the design from its one source', async (t) => { const src = new URL('../../core design/systems/my-jazz-hands/sync.mjs', import.meta.url); const { existsSync } = await import('node:fs'); if (!existsSync(src)) return t.skip('design folder not here'); const { sync } = await import(src); assert.deepEqual(sync({ check: true }), []); });
test('a sign is never wider than the room it reserves, in any weight', async (t) => { const { existsSync, readFileSync } = await import('node:fs'), f = new URL('../system/fonts/coverage.json', import.meta.url); if (!existsSync(f)) return t.skip(); const m = JSON.parse(readFileSync(new URL('../system/fonts/bearings.json', import.meta.url))); for (const [k, [l, r]] of Object.entries(m)) assert.ok(l >= 30 && r >= 30, `${k}: ${l} ${r}`); });
