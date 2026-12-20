import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadSong } from '../src/song.js';
import { reviewedMelodyComplete } from '../src/melody-source.js';
import { KEYS, keyById } from '../src/theory.js';
import { buildPlan, LEVEL } from '../src/voicing.js';
import { twoHandAt, leftHandShell, sliderRange } from '../src/two-hand.js';

const song = loadSong(JSON.parse(readFileSync(new URL('../songs/all-the-things-you-are.json', import.meta.url))));
const rows = JSON.parse(readFileSync(new URL('../../docs/research/two-hand-audit-data.json', import.meta.url)));

test('91 source events each map to the chord active at their precise beat, including split bars', () => {
  // 2026-12-20: bar 36 is now an explicit { rest: true } event (92nd entry in song.melody);
  // it carries no pitch, so the chord-tone audit (lhNotes/collisions/perSlider) excludes it -
  // rows stays at the original 91 playable-note count.
  const playable = song.melody.filter((n) => n.rest !== true);
  assert.equal(rows.length, playable.length);
  assert.equal(new Set(rows.map((r) => `${r.bar}:${r.beat}:${r.melMidi}`)).size, 91); // bar 31 triplet has successive onsets
  for (let i = 0; i < rows.length; i++) {
    const n = playable[i], r = rows[i], at = (n.bar - 1) * song.bpb + n.beat - 1;
    const ev = song.eventAtBeat(at);
    assert.equal(r.chordEvent, ev.idx, `bar ${n.bar} beat ${n.beat}`);
    assert.equal(r.chordBeat, ev.beat0);
    assert.equal(r.melMidi, n.midi);
    assert.equal(r.confidence, n.conf);
  }
  for (const bar of [6, 14]) {
    const subset = rows.filter((r) => r.bar === bar);
    assert.equal(new Set(subset.map((r) => r.chordEvent)).size, 2);
  }
});

test('two-hand shell and RH source are bounded across all bars, keys, and slider positions', () => {
  const guesses = song.melody.filter((n) => n.conf === 'guess');
  assert.deepEqual(guesses.map((n) => [n.bar, n.beat]), [[30, 1], [30, 4], [32, 1], [32, 4], [34, 1]]);
  for (const key of KEYS) for (let beat = 0; beat < song.totalBeats; beat += 0.5) {
    const result = twoHandAt(song, key, beat);
    const current = song.eventAtBeat(beat);
    assert.equal(result.ev.idx, current.idx);
    assert.deepEqual(result.lh.map((n) => n.role), ['R', '3']);
    assert.ok(result.lh[0].midi >= 36 && result.lh[1].midi <= 51);
    assert.deepEqual(result.rh, [], `draft RH leaked at ${key.id}, beat ${beat}`);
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

test('LH shell hand-fit research uses a personal fixture, not the gated draft', () => {
  // bar 36's explicit rest (2026-12-20) is 'verified' but carries no pitch - excluded from every
  // filter below, same as the chord-tone audit above; it is not a note to voice-lead against.
  const verifiedNotes = song.melody.filter((n) => n.conf === 'verified' && n.rest !== true);
  const take = verifiedNotes.map((n) => ({ at: (n.bar - 1) * 4 + n.beat - 1, dur: n.dur, midi: n.midi, conf: 'recorded' }));
  for (const bar of [6, 14]) {
    const a = twoHandAt(song, song.songKey, (bar - 1) * 4, take);
    const b = twoHandAt(song, song.songKey, (bar - 1) * 4 + 2, take);
    assert.notEqual(a.ev.idx, b.ev.idx);
    assert.notDeepEqual(a.lh.map((n) => n.midi), b.lh.map((n) => n.midi));
  }
  let shared = 0, rootConflicts = 0;
  for (const n of verifiedNotes) {
    const at = (n.bar - 1) * 4 + n.beat - 1;
    const h = twoHandAt(song, song.songKey, at, take);
    assert.equal(h.crossings.length, 0, `crossing at bar ${n.bar} beat ${n.beat}`);
    shared += h.unisons.some((u) => u.midi === n.midi) ? 1 : 0;
    rootConflicts += h.rootConflicts.some((u) => u.midi === n.midi) ? 1 : 0;
  }
  assert.equal(shared, 12);
  assert.equal(rootConflicts, 2);
  const crossingsByKey = Object.fromEntries(KEYS.map((key) => [key.id, verifiedNotes.reduce((sum, n) =>
    sum + twoHandAt(song, key, (n.bar - 1) * 4 + n.beat - 1, take).crossings.length, 0)]));
  assert.equal(crossingsByKey.Ab, 0);
  assert.deepEqual([crossingsByKey.D, crossingsByKey.Eb, crossingsByKey.E, crossingsByKey.F], [7, 6, 6, 4]);
});
