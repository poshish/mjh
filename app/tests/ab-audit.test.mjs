// "All the Things You Are" in its home key, checked against an answer key written out by hand from the chart's printed chord symbols.
// Nothing here uses the app's chord formulas: the notes of each chord are spelled in full below.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadSong, chordNameIn, zoneName, guideTones, groupChords, groupRoles } from '../src/song.js';
import { buildPlan, LEVEL, LEVELS, displayNote } from '../src/voicing.js';
import { leftHandShell } from '../src/two-hand.js';
import { keyById, noteName } from '../src/theory.js';
const song = loadSong(JSON.parse(readFileSync(new URL('../songs/all-the-things-you-are.json', import.meta.url)))), Ab = keyById('Ab');
const PC = { C: 0, 'D♭': 1, 'C♯': 1, D: 2, 'D♯': 3, 'E♭': 3, E: 4, 'F♭': 4, F: 5, 'F♯': 6, 'G♭': 6, G: 7, 'A♭': 8, 'G♯': 8, A: 9, 'A♯': 10, 'B♭': 10, B: 11, 'C♭': 11 };
/* symbol: root, 3rd, 5th, 7th, 9th (13th where the rootless voicing uses it instead of the 5th) */
const T = {
  Fm7: 'F A♭ C E♭ G', 'B♭m7': 'B♭ D♭ F A♭ C', 'E♭7': 'E♭ G B♭ D♭ F C', 'A♭Maj7': 'A♭ C E♭ G B♭', 'D♭Maj7': 'D♭ F A♭ C E♭', Dm7: 'D F A C E', G7: 'G B D F A E', CMaj7: 'C E G B D',
  Cm7: 'C E♭ G B♭ D', 'B♭7': 'B♭ D F A♭ C G', 'E♭Maj7': 'E♭ G B♭ D F', 'Am7♭5': 'A C E♭ G', 'D7♭9': 'D F♯ A C E♭', GMaj7: 'G B D F♯ A', Am7: 'A C E G B', D7: 'D F♯ A C E B', 'F♯m7♭5': 'F♯ A C E', 'B7♭9': 'B D♯ F♯ A C',
  EMaj7: 'E G♯ B D♯ F♯', 'C+7': 'C E G♯ B♭', 'D♭m7': 'D♭ E A♭ B E♭', 'B°7': 'B D F G♯', 'Gm7♭5': 'G B♭ D♭ F', 'C7♭9': 'C E G B♭ D♭',
};
const CHART = 'Fm7|B♭m7|E♭7|A♭Maj7|D♭Maj7|Dm7 G7|CMaj7|CMaj7|Cm7|Fm7|B♭7|E♭Maj7|A♭Maj7|Am7♭5 D7♭9|GMaj7|GMaj7|Am7|D7|GMaj7|GMaj7|F♯m7♭5|B7♭9|EMaj7|C+7|Fm7|B♭m7|E♭7|A♭Maj7|D♭Maj7|D♭m7|Cm7|B°7|B♭m7|E♭7|A♭Maj7|Gm7♭5 C7♭9'.split('|').map((b) => b.split(' '));
const tone = (sym) => { const n = T[sym].split(' ').map((x) => PC[x]); return { R: n[0], 3: n[1], 5: n[2], 7: n[3], 9: n[4], 13: n[5] }; };
const flat = CHART.flatMap((b, i) => b.map((s) => ({ s, bar: i + 1 })));

test('all 36 bars show the printed chords', () => {
  assert.equal(song.events.length, flat.length);
  song.events.forEach((e, i) => { assert.equal(e.bar, flat[i].bar); assert.equal(chordNameIn(e, Ab), flat[i].s, `bar ${e.bar}`); });
});
const MUST = { 0: ['R'], 1: ['R', '3'], 2: ['R', '5'], 3: ['R', '7'], 4: ['3', '7'], 5: ['R', '3', '5', '7'], 6: ['R', '3', '5', '7'], 7: ['R', '3', '7'], 8: ['R', '3', '7'] };
for (const l of LEVELS) test(`level ${l.id + 1}, ${l.name}: every note is the right chord tone, on the keyboard, and spelled to match its key`, () => {
  buildPlan(song.events, Ab, l.id).forEach((p, i) => {
    const want = tone(flat[i].s), notes = p.shapes.flatMap((s) => s.notes), at = `bar ${flat[i].bar} ${flat[i].s}`;
    for (const n of notes) { assert.equal(n.midi % 12, want[n.role], `${at}: ${n.role}`); assert.equal(PC[noteName(n.display ?? n.name)], n.midi % 12, `${at}: spelling of ${n.role}`); assert.ok(n.midi >= 36 && n.midi <= 72, `${at}: off the keyboard`); }
    for (const r of MUST[l.id]) assert.ok(notes.some((n) => n.role === r), `${at}: ${r} missing`);
    if ([LEVEL.CLOSED, LEVEL.ROOTLESS].includes(l.id) && !notes.some((n) => ['5', '13'].includes(n.role))) assert.ok(p.shapes[0].omitted?.includes('5'), `${at}: 5th missing and not marked`);
    assert.equal(p.shapes[0].from, 0); assert.equal(p.shapes[p.shapes.length - 1].to, p.ev.beats);
  });
});
test('left-hand shapes hold the right notes, root lowest', () => {
  for (const k of ['R', '3', '5', '7']) song.events.forEach((e, i) => { const s = leftHandShell(e, Ab, k), want = tone(flat[i].s); s.forEach((n) => assert.equal(n.midi % 12, want[n.role])); assert.equal(s[0].role, 'R'); assert.ok(s.every((n) => n.midi >= s[0].midi)); });
});
test('guide tones, and every claim that a 7th falls a half step to the next 3rd', () => {
  song.events.forEach((e, i) => { const nx = song.events[(i + 1) % song.events.length], g = guideTones(e, nx, Ab), a = tone(flat[i].s), b = tone(flat[(i + 1) % flat.length].s); assert.equal(PC[noteName(displayNote(g.third, Ab))], a[3]); assert.equal(PC[noteName(displayNote(g.seventh, Ab))], a[7]); assert.equal(!!g.fall, (a[7] - b[3] + 12) % 12 === 1, `bar ${e.bar}`); });
});
test('key centers, sections and the ii-V-I groups', () => {
  assert.deepEqual(song.zones.map((z) => [z.start, z.end, zoneName(z, Ab)]), [[1, 5, 'A♭'], [6, 8, 'C'], [9, 13, 'E♭'], [14, 20, 'G'], [21, 23, 'E'], [24, 36, 'A♭']]);
  assert.deepEqual(song.sections.map((s) => [s.id, s.start, s.end]), [['A1', 1, 8], ['A2', 9, 16], ['B', 17, 24], ['A3', 25, 36]]);
  const g = song.groups.filter((x) => x.type === 'ii-V-I').map((x) => { const c = groupChords(song, x, Ab); assert.deepEqual(groupRoles(c, x), ['ii', 'V', 'I']); return c.map((y) => y.name).join(' '); });
  assert.deepEqual(g, ['B♭m7 E♭7 A♭Maj7', 'Dm7 G7 CMaj7', 'Fm7 B♭7 E♭Maj7', 'Am7♭5 D7♭9 GMaj7', 'Am7 D7 GMaj7', 'F♯m7♭5 B7♭9 EMaj7', 'B♭m7 E♭7 A♭Maj7', 'B♭m7 E♭7 A♭Maj7']);
});
test('Roman numerals, read in each key center', () => assert.deepEqual(song.events.map((e) => e.rn), ['vi7', 'ii7', 'V7', 'Imaj7', 'IVmaj7', 'ii7', 'V7', 'Imaj7', 'Imaj7', 'vi7', 'ii7', 'V7', 'Imaj7', 'IVmaj7', 'iiø7', 'V7♭9', 'Imaj7', 'Imaj7', 'ii7', 'V7', 'Imaj7', 'Imaj7', 'iiø7', 'V7♭9', 'Imaj7', 'V+7/vi', 'vi7', 'ii7', 'V7', 'Imaj7', 'IVmaj7', 'iv7', 'iii7', 'vii°7 (HM)', 'ii7', 'V7', 'Imaj7', 'iiø7/vi', 'V7♭9/vi']));
