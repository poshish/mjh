import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadSong } from '../src/song.js';
import { reviewedMelodyComplete } from '../src/melody-source.js';
import { KEYS, keyById } from '../src/theory.js';
import { buildPlan, LEVEL } from '../src/voicing.js';
import { twoHandAt, leftHandShell, leftHandReachability, sliderRange } from '../src/two-hand.js';

const song = loadSong(JSON.parse(readFileSync(new URL('../songs/all-the-things-you-are.json', import.meta.url))));

test('two-hand shell and RH source are bounded across all bars, keys, and slider positions', () => {
  for (const key of KEYS) for (let beat = 0; beat < song.totalBeats; beat += 0.5) {
    const result = twoHandAt(song, key, beat);
    const current = song.eventAtBeat(beat);
    assert.equal(result.ev.idx, current.idx);
    assert.deepEqual(result.lh.map((n) => n.role), ['R', '3']);
    assert.ok(result.lh[0].midi >= 36 && result.lh[1].midi <= 51);
    assert.deepEqual(result.rh, [], `a melody note appeared with no melody loaded, at ${key.id}, beat ${beat}`);
    assert.equal(result.blockedDraft, true);
    for (const pos of [-2, -1, 0, 1, 2]) assert.equal(sliderRange(pos).high - sliderRange(pos).low, 36);
  }
  const rootless = buildPlan(song.events, song.songKey, LEVEL.ROOTLESS);
  assert.equal(rootless.length, song.events.length); // existing level retained
});

test('basic two-hand LH choice follows engine chord roles in every bar and key without leaking draft RH', () => {
  for (const key of KEYS) for (const ev of song.events) for (const role of ['R', '3', '5', '7']) {
    const shape = leftHandShell(ev, key, role);
    const hands = twoHandAt(song, key, ev.beat0, null, role);
    assert.deepEqual(shape.map((n) => n.role), role === 'R' ? ['R'] : ['R', role]);
    assert.deepEqual(hands.lh, shape);
    assert.deepEqual(hands.rh, []);
    assert.ok(shape.every((n) => Number.isInteger(n.midi) && n.name && n.display && n.label));
    assert.ok(shape.every((n, i) => i === 0 || n.midi > shape[0].midi));
  }
  assert.throws(() => leftHandShell(song.events[0], song.songKey, '9'), RangeError);
});

test('exact LH positions report physical reachability across every slider, role, key, and chord', () => {
  let unreachable = 0;
  for (const position of [-2, -1, 0, 1, 2]) for (const role of ['R', '3', '5', '7'])
    for (const key of KEYS) for (const ev of song.events) {
      const notes = leftHandShell(ev, key, role);
      const state = leftHandReachability(notes, position);
      assert.equal(state.playable, state.outside.length === 0);
      assert.deepEqual(state.outside, notes.filter((n) => n.midi < state.low || n.midi > state.high));
      assert.equal(state.high - state.low, 36);
      if (!state.playable) unreachable++;
    }
  assert.ok(unreachable > 0, 'some exact LH pitches are unreachable at nondefault slider positions');
  const home = song.events.flatMap((ev) => leftHandShell(ev, song.songKey, '3'));
  assert.equal(home.length, 78);
  assert.deepEqual([-2, -1, 0, 1, 2].map((position) => leftHandReachability(home, position).outside.length), [6, 0, 0, 66, 78]);
});

test('draft cannot bypass the complete-transcription gate, but a recorded take can', () => {
  assert.equal(reviewedMelodyComplete(song), false);
  const first = twoHandAt(song, song.songKey, 0);
  assert.deepEqual(first.rh, []);
  assert.match(first.source, /score melody withheld pending independent review/);
  const relabelledDraft = { ...song, melodyStatus: 'transcribed', melodyReview: { source: 'claim', reviewer: 'claim' } };
  assert.equal(reviewedMelodyComplete(relabelledDraft), false);
  assert.deepEqual(twoHandAt(relabelledDraft, song.songKey, 0).rh, []);
  const take = [{ at: 0, dur: 1, midi: 56, conf: 'recorded' }];
  const own = twoHandAt(song, song.songKey, 0, take);
  assert.deepEqual(own.rh.map((n) => n.midi), [56]);
  assert.match(own.source, /your recorded take/);
  assert.deepEqual(twoHandAt(song, song.songKey, 1, take).rh, []);

  const complete = { ...song, melodyStatus: 'transcribed', melodyReview: { source: 'independent full score', reviewer: 'musician' },
    melody: Array.from({ length: song.barCount }, (_, i) => i === 0
      ? { bar: 1, beat: 1, dur: 4, midi: 56, conf: 'verified' }
      : { bar: i + 1, beat: 1, dur: 4, rest: true, conf: 'verified' }) };
  assert.equal(reviewedMelodyComplete(complete), true);
  assert.deepEqual(twoHandAt(complete, complete.songKey, 0).rh.map((n) => n.midi), [56]);
  assert.deepEqual(twoHandAt(complete, complete.songKey, 4).rh, []);
  assert.deepEqual(twoHandAt({ ...complete, melodyReview: null }, complete.songKey, 0).rh, []);
});

test('split bars change the left hand on beat 3, and melody notes below or on the left hand are reported', () => {
  for (const bar of [6, 14]) { const [a, b] = [0, 2].map((x) => twoHandAt(song, song.songKey, (bar - 1) * 4 + x)); assert.notEqual(a.ev.idx, b.ev.idx); assert.notDeepEqual(a.lh.map((n) => n.midi), b.lh.map((n) => n.midi)); }
  const lh = twoHandAt(song, song.songKey, 0).lh.map((n) => n.midi), at = (midi) => twoHandAt(song, song.songKey, 0, [{ at: 0, dur: 1, midi, conf: 'chart' }]);
  assert.equal(at(lh[1] - 1).crossings.length, 1); assert.equal(at(lh[1]).unisons.length, 1); assert.equal(at(lh[0]).rootConflicts.length, 1); assert.equal(at(lh[1] + 5).crossings.length, 0);
});
