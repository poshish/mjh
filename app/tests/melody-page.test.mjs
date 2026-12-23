// The tune lives in app/melody/local/, which is not in the repository. Without it these tests are skipped.
import nodeTest from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import '../melody/logic.js';
const L = globalThis.MJHLogic, at = (f) => new URL('../melody/local/' + f, import.meta.url), have = existsSync(at('review-seed.json'));
const SEED = have ? JSON.parse(readFileSync(at('review-seed.json'), 'utf8')) : null;
const T = (name, a, b) => nodeTest(name, { skip: !have || (b && a.skip) }, b || a);
/* the reading as it was before the owner answered: three open questions, printed without a natural */
const QS = ['b16-2', 'b16-4', 'b17-1'], asked = () => { const r = fresh(); for (const id of QS) { const n = r.bars[+id.slice(1, 3) - 1].notes.find((x) => x.id === id); n.alter = -1; n.source = 'photo'; n.question.answer = null; } return r; };
const fresh = () => L.clone(SEED), note = (r, b, i) => L.sorted(r.bars[b - 1])[i - 1], names = (r, b) => L.sorted(r.bars[b - 1]).map((n) => `${L.nameOf(n)}:${n.dur}`).join(' ');

/* An independent MIDI reader, so the export is not judged by the code that wrote it. */
function readMidi(b) {
  const s = (i, n) => String.fromCharCode(...b.slice(i, i + n)); assert.equal(s(0, 4), 'MThd'); assert.equal(s(14, 4), 'MTrk');
  const tpb = b[12] * 256 + b[13], end = 22 + (b[18] * 2 ** 24 + b[19] * 65536 + b[20] * 256 + b[21]); assert.equal(end, b.length);
  let i = 22, t = 0; const on = {}, out = []; const vl = () => { let v = 0, c; do { c = b[i++]; v = v * 128 + (c & 127); } while (c & 128); return v; };
  while (i < end) { t += vl(); const k = b[i++]; if (k === 255) { const type = b[i++], n = vl(); i += n; if (type === 47) return { tpb, notes: out, length: t, open: Object.keys(on).length }; continue; } const m = b[i++], v = b[i++]; if (k === 144 && v) { assert.ok(!(m in on), 'note restarted before it ended'); on[m] = t; } else { out.push({ on: on[m], dur: t - on[m], midi: m }); delete on[m]; } }
  assert.fail('no end of track');
}
const same = (r) => { const json = JSON.parse(JSON.stringify(L.toMelody(r))), m = readMidi(L.toMidi(json, 120)); assert.equal(m.tpb, 480); assert.equal(m.open, 0); assert.equal(m.length, 36 * 1920); assert.deepEqual(m.notes.sort((a, b) => a.on - b.on), L.sounding(json).map(({ on, dur, midi }) => ({ on, dur, midi }))); return { json, m }; };

T('the generated local files match review-seed.json', async () => { assert.deepEqual(JSON.parse(readFileSync(at('melody.json'), 'utf8')), L.forApp(fresh())); });
T('the photo on disk is the one that was read', { skip: !existsSync(at('../../songs/all-the-things-you-are.jpg')) }, () => assert.equal(createHash('sha256').update(readFileSync(at('../../songs/all-the-things-you-are.jpg'))).digest('hex'), SEED.source.sha256));
T('36 bars, each exactly 4 beats, no gaps, overlaps or broken ties', () => { const r = fresh(); assert.equal(r.bars.length, 36); for (let b = 1; b <= 36; b++) assert.deepEqual(L.problems(r, b), [], 'bar ' + b); });
T('nothing in the seed is checked on the owner\'s behalf', () => assert.ok(SEED.bars.every((b) => !b.checked)));
T('the owner settled the three open notes as natural, on 22 December', () => { assert.deepEqual(SEED.bars.flatMap((b) => L.openQuestions(b)), []); for (const id of QS) { const n = SEED.bars[+id.slice(1, 3) - 1].notes.find((x) => x.id === id); assert.equal(n.alter, 0); assert.equal(n.source, 'owner'); assert.equal(n.printed, null); } });
T('an older saved file takes those answers, but an answer already in it wins', () => { const r = asked(); L.check(r, 3, true); const a = L.load(r, SEED); assert.deepEqual(a.bars.map((b) => b.notes), SEED.bars.map((b) => b.notes)); assert.ok(a.bars[2].checked); L.answer(r, 17, 'b17-1', -1); assert.equal(L.load(r, SEED).bars[16].notes[0].alter, -1); });
T('a file opens without the original reading, as on the public site', () => { const r = fresh(); L.check(r, 1, true); assert.deepEqual(L.load(r), r); });
T('the practice page gets sounding notes, or nothing while a bar is broken', () => { const r = fresh(), a = L.forApp(r); assert.equal(a.notes.length, 85); assert.equal(a.notes.reduce((s, n) => s + n.dur, 0), 140); L.edit(r, 5, 'b5-1', { dur: 240 }); assert.equal(L.forApp(r), null); });
T('accidentals worked out by the rules equal those seen on the page, for every note', () => { const S = asked(); for (let b = 1; b <= 36; b++) { const a = L.accidentals(S, b); for (const n of S.bars[b - 1].notes) assert.equal(a[n.id] ? a[n.id].sign : null, { natural: '♮', sharp: '♯', flat: '♭' }[n.printed] || null, n.id); } });
T('known readings: names and lengths', () => { const r = fresh(), e = JSON.parse(readFileSync(at('expected.json'), 'utf8')).names; assert.ok(Object.keys(e).length >= 7); for (const b in e) assert.equal(names(r, +b), e[b]); });
T('key signature positions are B2 E3 A2 D3', () => assert.deepEqual(L.KEYSIG_POS.map((p) => L.stepOf({ letter: p[0], octave: +p[1] })), [-6, -3, -7, -4]));
T('pitch, name, height and MIDI agree both ways', () => {
  for (let m = 36; m <= 74; m++) { const p = L.spell(m); assert.equal(L.midiOf(p), m); assert.deepEqual(L.parseName(L.nameOf(p)), p); assert.deepEqual(L.fromStep(L.stepOf(p)), { letter: p.letter, octave: p.octave }); }
  assert.equal(L.midiOf(L.parseName('Ab3')), 56); assert.equal(L.midiOf(L.parseName('G#3')), 56); assert.equal(L.midiOf(L.parseName('B3')), 59);
  for (const bad of ['', 'H3', 'A', 'A33', 'Ab9']) assert.equal(L.parseName(bad), null); for (const bad of [20, 99, 56.5, NaN]) assert.equal(L.spell(bad), null);
  assert.deepEqual(L.spell(56, { letter: 'G', octave: 3, alter: 1 }), { letter: 'G', octave: 3, alter: 1 }, 'a spelling that already sounds right is kept');
});
T('an edit reaches the MIDI number, the accidental and both exports', () => {
  const r = fresh(); L.edit(r, 3, 'b3-2', { alter: 1 });
  assert.equal(L.midiOf(note(r, 3, 2)), 56); const a = L.accidentals(r, 3); assert.equal(a['b3-2'].sign, '♯'); assert.equal(a['b3-3'].sign, '♮', 'the next G now needs a natural');
  const { json, m } = same(r); assert.equal(json.find((e) => e.bar === 3 && e.beat === 2).midi, 56); assert.ok(m.notes.some((n) => n.on === 2 * 1920 + 480 && n.midi === 56));
});
T('changing any part of a checked bar removes the check', () => {
  for (const p of [{ alter: 1 }, { octave: 2 }, { start: 600 }, { dur: 240 }, { rest: true }, { tie: true }]) { const r = fresh(); assert.ok(L.check(r, 3, true)); L.edit(r, 3, 'b3-2', p); assert.equal(r.bars[2].checked, false, JSON.stringify(p)); }
  for (const f of [(r) => L.remove(r, 3, 'b3-2'), (r) => { L.remove(r, 4, 'b4-1'); L.add(r, 4); }]) { const r = fresh(); L.check(r, 3, true); L.check(r, 4, true); f(r); assert.ok(!r.bars[2].checked || !r.bars[3].checked); }
  const r = fresh(); L.check(r, 3, true); L.edit(r, 3, 'b3-2', { alter: 0 }); assert.ok(r.bars[2].checked, 'an edit that changes nothing keeps the check');
});
T('editing one end of a tie moves the other and unchecks both bars', () => { const r = fresh(); L.check(r, 7, true); L.check(r, 8, true); assert.deepEqual(L.edit(r, 7, 'b7-1', { alter: -1 }), [8]); assert.equal(L.midiOf(note(r, 8, 1)), 51); assert.ok(!r.bars[6].checked && !r.bars[7].checked); });
T('deleting a tied note unchecks the bar the tie came from', () => { const r = fresh(); L.check(r, 7, true); L.check(r, 8, true); L.remove(r, 8, 'b8-1'); assert.ok(!r.bars[6].checked && !r.bars[7].checked); assert.ok(L.problems(r, 7).length); });
T('invalid or undecided bars cannot be checked', () => {
  const r = asked(); assert.equal(L.check(r, 16, true), false); L.answer(r, 16, 'b16-2', -1); L.answer(r, 16, 'b16-4', 0); assert.ok(L.check(r, 16, true)); assert.equal(names(r, 16), 'B♮2:480 D♭3:480 G3:480 D♮4:480');
  const cases = { gap: [3, { start: 600 }], overlap: [3, { dur: 960 }], short: [3, { dur: 240 }], tie: [4, { tie: true }], triplet: [31, { dur: 480, tuplet: false }] };
  for (const [k, [b, p]] of Object.entries(cases)) { const q = fresh(); L.edit(q, b, k === 'triplet' ? 'b31-4' : `b${b}-1`, p); assert.ok(L.problems(q, b).length, k); assert.equal(L.check(q, b, true), false, k); }
});
T('save and reopen keeps every note, check, answer and history line', () => { const r = asked(); L.answer(r, 16, 'b16-2', 0); L.answer(r, 16, 'b16-4', 0); L.answer(r, 17, 'b17-1', 0); L.check(r, 17, true); L.edit(r, 5, 'b5-1', { rest: true }); assert.deepEqual(L.load(JSON.parse(JSON.stringify(r)), SEED), r); });
T('a file claiming an invalid bar is checked loses that check', () => { const r = asked(); L.edit(r, 5, 'b5-1', { dur: 240 }); r.bars[4].checked = true; r.bars[15].checked = true; const q = L.load(r); assert.ok(!q.bars[4].checked && !q.bars[15].checked); });
T('wrong, old or damaged files are refused', () => { for (const d of [null, {}, { ...fresh(), version: 1 }, { ...fresh(), source: { sha256: 'x' } }, { ...fresh(), bars: [] }]) assert.throws(() => L.load(d, SEED)); });
T('MIDI and app JSON describe the same notes, including ties and the triplet', () => {
  const { json, m } = same(fresh()); assert.equal(json.length, 92); assert.equal(json.filter((e) => e.tie).length, 6); assert.equal(m.notes.length, 91 - 6);
  assert.deepEqual(m.notes.filter((n) => n.on >= 30 * 1920 && n.on < 31 * 1920).map((n) => [n.on - 30 * 1920, n.dur]), [[0, 480], [480, 480], [960, 320], [1280, 320], [1600, 320]]);
});
T('exported pitches equal a fixed list written out separately from the page', () => { const want = JSON.parse(readFileSync(at('expected.json'), 'utf8')).pitches; assert.equal(want.length, 36); const m = L.toMelody(fresh()); want.forEach((w, i) => assert.deepEqual(m.filter((e) => e.bar === i + 1).map((e) => (e.rest ? null : e.midi)), w, `bar ${i + 1}`)); });
T('after 300 random edits the two exports still agree', () => { let s = 7; const rnd = (n) => (s = (s * 1103515245 + 12345) % 2147483648) % n; const r = fresh(); for (let i = 0; i < 300; i++) { const b = 1 + rnd(36), n = r.bars[b - 1].notes[rnd(r.bars[b - 1].notes.length)]; const p = rnd(4) ? { ...L.spell(43 + rnd(24)) } : { alter: rnd(3) - 1 }; if (!n.rest && L.inRange({ ...n, ...p })) L.edit(r, b, n.id, p); if (L.canCheck(r, b) && rnd(2)) L.check(r, b, true); for (const x of r.bars) assert.ok(!x.checked || L.canCheck(r, x.bar)); } same(r); });
T('even a fully owner-checked export does not open right-hand teaching in the app', async () => {
  const { reviewedMelodyComplete } = await import('../src/melody-source.js');
  const r = fresh(); for (let b = 1; b <= 36; b++) assert.ok(L.check(r, b, true));
  const song = { beatsPerBar: 4, barCount: 36, melodyStatus: 'transcribed', melodyReview: { source: 'x', reviewer: 'y' }, melody: L.toMelody(r) };
  assert.equal(reviewedMelodyComplete(song), false); assert.equal(reviewedMelodyComplete({ ...song, melody: song.melody.map((e) => ({ ...e, conf: 'verified' })) }), true, 'only the missing independent verification keeps it shut');
});
T('melody notes keep their printed spelling on the Practice page, in every key', async () => {
  const { KEYS, keyById, melodyName, noteName, zoneKeyOf, pcOf } = await import('../src/theory.js'), { loadSong, shiftFor } = await import('../src/song.js');
  const song = loadSong(JSON.parse(readFileSync(new URL('../songs/all-the-things-you-are.json', import.meta.url)))), notes = L.forApp(fresh()).notes;
  for (const n of notes) assert.equal(noteName(melodyName(n, song.songKey, song.songKey)), n.letter + ({ '-1': '♭', 0: '', 1: '♯' })[n.alter]);
  for (const key of KEYS) for (const n of notes) { const z = song.eventAtBeat(n.at).zone.center, m = n.midi + shiftFor(song, key), s = melodyName(n, zoneKeyOf(song.songKey, z), zoneKeyOf(key, z), m); assert.equal(pcOf(s), m % 12, `${key.id} ${n.at}`); assert.ok(Math.abs(s.acc) <= 1); }
});
