// The tune itself is not in this repository. An earlier draft was: it was labelled mostly "verified", and compared with the photographed
// chart on 2026-12-22 only 12 of its 36 bars were right (straight guide lines had been laid over a curved page). The melody now comes
// from the learner's own file, through the Melody page. These tests cover that route.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { selectMelodySource, reviewedMelodyComplete, chartMelody, notesInBeat, isOwn } from '../src/melody-source.js';
import { twoHandAt } from '../src/two-hand.js';
import { loadSong } from '../src/song.js';

const json = JSON.parse(readFileSync(new URL('../songs/all-the-things-you-are.json', import.meta.url))), song = loadSong(json);
const file = (notes) => ({ v: 1, song: song.id, checked: 0, notes });
const N = [{ at: 0, dur: 4, midi: 60 }, { at: 4, dur: 0.5, midi: 62 }, { at: 4.5, dur: 0.5, midi: 64 }, { at: 5, dur: 2 / 3, midi: 65 }, { at: 5 + 2 / 3, dur: 2 / 3, midi: 65 }, { at: 5 + 4 / 3, dur: 2 / 3, midi: 65 }, { at: 7, dur: 5, midi: 67 }];

test('no melody is bundled, and the app offers none on its own', () => {
  assert.deepEqual(json.melody, []); assert.equal(reviewedMelodyComplete(song), false); assert.deepEqual(selectMelodySource(song), []);
});
test('the public page carries no melody notes', () => {
  const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8'); assert.match(html, /melody:\[\]|"melody":\[\]/); assert.doesNotMatch(html, /data:image\/jpeg/);
});
test('a chart melody is accepted as the learner\'s own, never as reviewed', () => {
  const m = chartMelody(file(N), song.id, song.totalBeats); assert.equal(m.length, N.length); assert.ok(m.every((n) => n.conf === 'chart') && isOwn(m)); assert.deepEqual(selectMelodySource(song, m), m); assert.equal(reviewedMelodyComplete({ ...song, melody: m }), false);
});
test('malformed or foreign melody files are ignored whole', () => {
  for (const bad of [null, {}, { ...file(N), song: 'other' }, { ...file(N), v: 2 }, file([]), file([{ at: -1, dur: 1, midi: 60 }]), file([{ at: 143, dur: 2, midi: 60 }]), file([{ at: 0, dur: 1, midi: 60.5 }]), file([...N, { at: 1 }])]) assert.deepEqual(chartMelody(bad, song.id, song.totalBeats), []);
});
test('notes start at their true place inside the beat, eighths and triplets included', () => {
  assert.deepEqual(notesInBeat(N, 4, 144).map((n) => [n.midi, n.offset, n.dur]), [[62, 0, 0.5], [64, 0.5, 0.5]]);
  const t = [5, 6].flatMap((b) => notesInBeat(N, b, 144).map((n) => b + n.offset)); assert.ok(Math.abs(t[1] - (5 + 2 / 3)) < 1e-9 && Math.abs(t[2] - (6 + 1 / 3)) < 1e-9); assert.equal(t.length, 3);
});
test('over a whole pass every note sounds once; a jump into a held note plays only what is left; the loop end cuts it', () => {
  const all = Array.from({ length: 12 }, (_, b) => notesInBeat(N, b, 144)).flat(); assert.deepEqual(all.map((n) => n.midi), N.map((n) => n.midi));
  assert.deepEqual(notesInBeat(N, 2, 144), []); assert.deepEqual(notesInBeat(N, 2, 144, true), [{ midi: 60, offset: 0, dur: 2 }]); assert.equal(notesInBeat(N, 7, 8)[0].dur, 1);
});
test('left-hand mode shows the chart melody above the left hand and names its source', () => {
  const m = chartMelody(file(N), song.id, song.totalBeats), h = twoHandAt(song, song.songKey, 4.5, m); assert.deepEqual(h.rh.map((n) => n.midi), [64]); assert.equal(h.source, 'melody from your chart');
});
