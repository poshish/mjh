// The tune and the book photo must never reach a tracked file. Needs the private files and git; skipped elsewhere.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../', import.meta.url)), local = root + 'app/melody/local/melody.json';
let files = null; try { files = execFileSync('git', ['-c', 'core.quotepath=off', 'ls-files', '-c', '-o', '--exclude-standard'], { cwd: root, encoding: 'utf8' }).split('\n').filter((f) => f && !f.startsWith('Jazz/') && existsSync(root + f)); } catch { /* no git here */ }
const skip = !files || !existsSync(local) ? 'private files or git not here' : false;
export const runsOf = (midi, n = 8) => new Set(midi.map((_, i) => midi.slice(i, i + n)).filter((r) => r.length === n && new Set(r).size > 3).map(String));
export const hits = (text, runs, n = 8) => { const v = [...text.matchAll(/(?<![\d.])\d{2}(?![\d.])/g)].map((m) => +m[0]); return v.filter((_, i) => runs.has(String(v.slice(i, i + n)))).length; };
test('no tracked file holds the photo or a recording', { skip }, () => assert.deepEqual(files.filter((f) => /\.(jpe?g|heic|mov|mp4|mid)$/i.test(f)), []));
test('no tracked file spells out the tune', { skip }, () => {
  const midi = []; (function walk(x) { if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') { if (Number.isInteger(x.midi)) midi.push(x.midi); Object.values(x).forEach(walk); } })(JSON.parse(readFileSync(local, 'utf8')));
  const runs = runsOf(midi); assert.ok(runs.size > 10, 'the check itself has nothing to look for');
  assert.deepEqual(files.filter((f) => hits(readFileSync(root + f, 'utf8'), runs)), []);
});
test('the check finds a planted tune', () => { const r = runsOf([60, 62, 64, 65, 67, 69, 71, 72, 74]); assert.equal(hits('{"midi":60},{"midi":62},{"midi":64},{"midi":65},{"midi":67},{"midi":69},{"midi":71},{"midi":72}', r), 1); assert.equal(hits('60 62 64', r), 0); });
