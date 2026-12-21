import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadSong } from '../src/song.js';
import { reviewedMelodyComplete } from '../src/melody-source.js';
import { KEYS, keyById } from '../src/theory.js';
import { buildPlan, LEVEL } from '../src/voicing.js';
import { twoHandAt, leftHandShell, leftHandReachability, sliderRange } from '../src/two-hand.js';

const song = loadSong(JSON.parse(readFileSync(new URL('../songs/all-the-things-you-are.json', import.meta.url))));
const rows = JSON.parse(readFileSync(new URL('../../docs/research/two-hand-audit-data.json', import.meta.url)));

test('89 source events each map to the chord active at their precise beat, including split bars', () => {
  // 2026-12-21: regenerated after the independent two-reader + adjudicator re-verification replaced the
  // melody data wholesale (see melody.test.mjs for the full story). 90 total events in song.melody, one of
  // which is bar 36's explicit { rest: true } (no pitch, excluded from this chord-tone audit) - 89 playable.
  const playable = song.melody.filter((n) => n.rest !== true);
  assert.equal(rows.length, playable.length);
  assert.equal(new Set(rows.map((r) => `${r.bar}:${r.beat}:${r.melMidi}`)).size, 89); // bar 31 triplet has successive onsets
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
  // 2026-12-21: the re-verification found a different, more carefully evidenced set of unresolved beats
  // (bars 4, 16, 17 and 30) than the prior pass (bars 30, 32 and 34) - see melody.test.mjs. A same-day
  // reconciliation against pre-existing Jazz/ and docs/receipts/ evidence then restored bar 31's twice-
  // independently-confirmed (but pitch-unconfirmed) rhythm as "guess", and downgraded bar 34 from
  // "verified" to "guess" on a newly-surfaced third conflicting pitch reading - see melody.test.mjs.
  assert.deepEqual(guesses.map((n) => [n.bar, n.beat]), [
    [4, 3], [10, 4], [14, 2.5], [16, 2], [16, 3], [16, 4], [17, 1], [17, 1.5], [17, 2], [18, 1], [18, 3], [18, 4], [20, 3], [22, 2], [23, 1], [30, 1], [30, 4], [31, 1], [31, 2], [31, 3], [31, 3 + 2 / 3], [31, 3 + 4 / 3], [34, 1],
  ]);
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
  // 2026-12-21: the re-verified melody genuinely crosses the LH shell at these 4 specific beats at the
  // home key (see the crossingsByKey note below for why) - everywhere else, still zero, as before.
  const knownCrossings = new Set(['13:3', '13:4', '14:1', '22:2']);
  let shared = 0, rootConflicts = 0;
  for (const n of verifiedNotes) {
    const at = (n.bar - 1) * 4 + n.beat - 1;
    const h = twoHandAt(song, song.songKey, at, take);
    const expectedCrossings = knownCrossings.has(`${n.bar}:${n.beat}`) ? 1 : 0;
    assert.equal(h.crossings.length, expectedCrossings, `crossing at bar ${n.bar} beat ${n.beat}`);
    shared += h.unisons.some((u) => u.midi === n.midi) ? 1 : 0;
    rootConflicts += h.rootConflicts.some((u) => u.midi === n.midi) ? 1 : 0;
  }
  assert.equal(shared, 11);
  assert.equal(rootConflicts, 3);
  const crossingsByKey = Object.fromEntries(KEYS.map((key) => [key.id, verifiedNotes.reduce((sum, n) =>
    sum + twoHandAt(song, key, (n.bar - 1) * 4 + n.beat - 1, take).crossings.length, 0)]));
  // 2026-12-21 FINDING (not a bug - locking in the measured reality after re-verification): the corrected
  // melody is genuinely written in a low bass-clef register (e.g. bar 13 dips to Bb2/midi46), which now
  // overlaps the two-hand LH shell's own low register far more than the prior, higher-registered draft did.
  // In the remaining verified-only research fixture this produces 3 home-key crossings;
  // not 0 as the prior (incorrectly-registered) melody data had implied. This is a genuine two-hand-mode UX
  // question for a future round (out of this round's declared scope), not a transcription error - it stays
  // here as an honest regression guard on the measured number, not a claim that 4 is the "right" amount.
  // 2026-12-21 reconciliation: bar 31 (now "guess") and bar 34 (downgraded to "guess") drop out of
  // verifiedNotes entirely. Further disputed bars 10/14/16/18/20/22/23 are also excluded here;
  // counts describe this provisional fixture only, not a reviewed score or playable RH line.
  // Ten disputed source pitches are now excluded from this research-only fixture; no score RH cue is enabled.
  assert.equal(crossingsByKey.Ab, 3);
  assert.deepEqual([crossingsByKey.D, crossingsByKey.Eb, crossingsByKey.E, crossingsByKey.F], [8, 8, 8, 6]);
});
