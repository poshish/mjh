// The harness's memory. A lesson counts only when something will stop the mistake next time.
//   node harness/learn.mjs brief [area ...]   what to know before starting (areas: design, melody, sound, harness, reporting)
//   node harness/learn.mjs check              fails when a lesson has no working guard or an instruction names a missing file
//   node harness/learn.mjs score              who catches mistakes: the aim is fewer by the owner, more by tests
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = fileURLToPath(new URL('../', import.meta.url));
export const AREAS = ['design', 'melody', 'sound', 'harness', 'reporting'], WHO = ['owner', 'test', 'self'], MAX_QUESTIONS = 8;

export function parse(text) {
  return text.split(/^## /m).slice(1).map((b) => { const l = { title: b.split('\n')[0].trim() }; for (const [, k, v] of b.matchAll(/^- ([A-Z][a-z ]+): (.*)$/gm)) l[k.toLowerCase()] = v.trim(); return l; });
}
/** Every problem with the lessons, in words. `read(path)` returns a file's text, or null when it is missing. */
export function problems(lessons, read) {
  const out = [], seen = new Set(); let questions = 0;
  for (const l of lessons) {
    const bad = (m) => out.push(`${l.title}: ${m}`);
    if (seen.has(l.title)) bad('is there twice; add to "Again" instead'); seen.add(l.title);
    for (const k of ['area', 'date', 'caught by', 'happened', 'rule', 'guard', 'again']) if (!l[k]) bad(`"${k}" is missing`);
    if (l.area && !AREAS.includes(l.area)) bad(`unknown area "${l.area}"`);
    if (l['caught by'] && !WHO.includes(l['caught by'])) bad(`"caught by" must be ${WHO.join(', ')}`);
    if (!l.guard) continue;
    if (l.guard.startsWith('ask:')) { questions++; if (Number(l.again) > 0) bad('came back although it was only a question: it needs a test now'); continue; }
    const [file, name] = l.guard.split(' | '), text = read(file);
    if (text === null) bad(`its guard file ${file} is missing`);
    else if (!name || !text.includes(`test('${name}'`) && !text.includes(`await t('${name}'`)) bad(`no test called "${name}" in ${file}`);
  }
  if (questions > MAX_QUESTIONS) out.push(`${questions} lessons are only questions (limit ${MAX_QUESTIONS}): turn one into a test or retire it`);
  return out;
}
/** Files named in the instructions that do not exist. */
export function stale(docs, exists) {
  const out = [];
  for (const [doc, text] of docs) for (const [, p] of text.matchAll(/`([\w.\/-]+\/[\w.\/-]+\.(?:md|mjs|js|css|html|json|sh|py))`/g)) if (![p, 'app/' + p, 'harness/' + p, join(dirname(doc), p)].some(exists)) out.push(`${doc} names ${p}, which does not exist`);
  return out;
}
const read = (p) => (existsSync(ROOT + p) ? readFileSync(ROOT + p, 'utf8') : null), dir = (d) => (existsSync(ROOT + d) ? readdirSync(ROOT + d) : []);
export const lessons = () => parse(read('harness/LESSONS.md'));
export const instructions = () => ['CLAUDE.md', 'docs/HARNESS.md', 'core design/systems/my-jazz-hands/README.md', 'docs/PUBLISHING.md', 'harness/ROSTER.md', 'harness/modes.md', 'harness/LESSONS.md', ...dir('harness/roles').map((f) => 'harness/roles/' + f), ...dir('harness/skills').map((f) => 'harness/skills/' + f), ...dir('.claude/skills').map((f) => `.claude/skills/${f}/SKILL.md`)].filter((f) => f.endsWith('.md') && read(f)).map((f) => [f, read(f)]);
export const audit = () => [...problems(lessons(), read), ...stale(instructions(), (p) => existsSync(ROOT + p))];

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [cmd = 'brief', ...want] = process.argv.slice(2), all = lessons();
  if (cmd === 'check') { const p = audit(); console.log(p.length ? p.join('\n') : `${all.length} lessons, all guarded`); process.exitCode = p.length ? 1 : 0; }
  else if (cmd === 'score') {
    const tested = all.filter((l) => !l.guard.startsWith('ask:')).length; console.log(`${all.length} lessons: ${tested} guarded by a test, ${all.length - tested} by a question. ${all.filter((l) => +l.again).length} came back at least once.`);
    for (const d of [...new Set(all.map((l) => l.date))].sort()) console.log(d, WHO.map((w) => `${w} ${all.filter((l) => l.date === d && l['caught by'] === w).length}`).join(' · '));
  } else if (cmd === 'brief') for (const l of all.filter((x) => !want.length || want.includes(x.area))) console.log(`[${l.area}] ${l.rule}${l.guard.startsWith('ask:') ? ' ' + l.guard.replace('ask:', 'Ask:') : ''}`);
  else { console.log('Use: brief [area ...] | check | score'); process.exitCode = 2; }
}
