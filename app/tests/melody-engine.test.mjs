// Generic, song-independent coverage of the melody-verification engine: measure coverage, rests, ties,
// tuplets, transposition and the 37-key range chip mechanism. These use synthetic fixtures (not this
// song's actual pitches - see melody.test.mjs for the value-pinned regression tests on the real chart) so
// the next song's transcription work can reuse this file as-is to sanity-check its own engine behavior.
import test from 'node:test';
import assert from 'node:assert/strict';
import { reviewedMelodyComplete } from '../src/melody-source.js';
import { edgeOf, KB_LOW, KB_HIGH } from '../src/keyboard.js';
import { shiftFor } from '../src/song.js';
import { KEYS, keyById } from '../src/theory.js';

function baseSong(melody, overrides = {}) {
  return {
    bpb: 4,
    barCount: 2,
    melodyStatus: 'transcribed',
    melodyReview: { source: 'test fixture', reviewer: 'test' },
    melody,
    ...overrides,
  };
}

test('reviewedMelodyComplete: a fully-covered two-bar song (no rests) passes', () => {
  const mel = [
    { bar: 1, beat: 1, dur: 2, midi: 60, conf: 'verified' },
    { bar: 1, beat: 3, dur: 2, midi: 62, conf: 'verified' },
    { bar: 2, beat: 1, dur: 4, midi: 64, conf: 'verified' },
  ];
  assert.equal(reviewedMelodyComplete(baseSong(mel)), true);
});

test('reviewedMelodyComplete: rests must be explicit events, not silent gaps', () => {
  const withRest = [
    { bar: 1, beat: 1, dur: 2, midi: 60, conf: 'verified' },
    { bar: 1, beat: 3, dur: 2, rest: true, conf: 'verified' },
    { bar: 2, beat: 1, dur: 4, midi: 64, conf: 'verified' },
  ];
  assert.equal(reviewedMelodyComplete(baseSong(withRest)), true, 'an explicit rest event satisfies coverage');

  const silentGap = [
    { bar: 1, beat: 1, dur: 2, midi: 60, conf: 'verified' },
    // beat 3-4 of bar 1 has no event at all - not the same as an explicit rest
    { bar: 2, beat: 1, dur: 4, midi: 64, conf: 'verified' },
  ];
  assert.equal(reviewedMelodyComplete(baseSong(silentGap)), false, 'a silent gap must fail, even though a human might read it as "rest"');
});

test('reviewedMelodyComplete: a note tied across the barline is two same-pitch consecutive events, not a special flag', () => {
  // bar 1 beat 3 ties into bar 2 beat 1: represented as two ordinary events sharing a pitch, each covering
  // its own bar's beats in full - this is the actual convention this codebase already uses (see bar 19/20
  // and bar 15/16 in melody.test.mjs). The gate doesn't need a "tie" field to be structurally correct.
  const tied = [
    { bar: 1, beat: 1, dur: 2, midi: 58, conf: 'verified' },
    { bar: 1, beat: 3, dur: 2, midi: 60, conf: 'verified' }, // the tied note, sounding through the barline
    { bar: 2, beat: 1, dur: 4, midi: 60, conf: 'verified' }, // same pitch, continuing in bar 2
  ];
  assert.equal(reviewedMelodyComplete(baseSong(tied)), true);
  assert.equal(tied[1].midi, tied[2].midi, 'a tie is encoded as matching pitch across the barline boundary');
});

test('reviewedMelodyComplete: tuplet (triplet) beat positions with fractional onsets are handled, not just integer beats', () => {
  // A triplet across beats 3-4 of a 4/4 bar: three equal onsets each 2/3 beat long.
  const triplet = [
    { bar: 1, beat: 1, dur: 2, midi: 60, conf: 'verified' },
    { bar: 1, beat: 3, dur: 2 / 3, midi: 62, conf: 'verified' },
    { bar: 1, beat: 3 + 2 / 3, dur: 2 / 3, midi: 64, conf: 'verified' },
    { bar: 1, beat: 3 + 4 / 3, dur: 2 / 3, midi: 65, conf: 'verified' },
    { bar: 2, beat: 1, dur: 4, midi: 67, conf: 'verified' },
  ];
  assert.equal(reviewedMelodyComplete(baseSong(triplet)), true);

  // one triplet onset shaved slightly short leaves a gap before the next - must fail, not get rounded away.
  const gappyTriplet = JSON.parse(JSON.stringify(triplet));
  gappyTriplet[1].dur = 0.6; // was 2/3 ≈ 0.667 - now leaves a ~0.067-beat gap, well above the 1e-6 tolerance
  assert.equal(reviewedMelodyComplete(baseSong(gappyTriplet)), false);
});

test('reviewedMelodyComplete: a single non-"verified" event (e.g. "guess") withholds the WHOLE song, not just that bar', () => {
  const mostlyVerified = [
    { bar: 1, beat: 1, dur: 4, midi: 60, conf: 'verified' },
    { bar: 2, beat: 1, dur: 4, midi: 64, conf: 'guess' }, // one ambiguous beat, rest of the song is fine
  ];
  assert.equal(reviewedMelodyComplete(baseSong(mostlyVerified)), false,
    'this is the all-or-nothing design: one unresolved symbol keeps ambiguous readings out of every teaching cue, song-wide');
});

test('shiftFor: transposition preserves every interval in the melody (pitch-class differences are invariant), for all 12 home/target key pairs', () => {
  const melody = [
    { bar: 1, beat: 1, midi: 60 }, // C4
    { bar: 1, beat: 2, midi: 63 }, // Eb4 - a minor 3rd above
    { bar: 1, beat: 3, midi: 67 }, // G4 - a perfect 5th above the first note
  ];
  for (const homeKey of KEYS) {
    const song = { songKey: homeKey };
    for (const targetKey of KEYS) {
      const sh = shiftFor(song, targetKey);
      assert.ok(sh >= -6 && sh <= 5, `shift ${sh} out of the documented -6..5 range for ${homeKey.id} -> ${targetKey.id}`);
      const shifted = melody.map((n) => n.midi + sh);
      // the relative intervals between notes must be unchanged by a uniform semitone shift
      assert.equal(shifted[1] - shifted[0], melody[1].midi - melody[0].midi, `minor-3rd interval preserved (${homeKey.id} -> ${targetKey.id})`);
      assert.equal(shifted[2] - shifted[0], melody[2].midi - melody[0].midi, `perfect-5th interval preserved (${homeKey.id} -> ${targetKey.id})`);
    }
  }
});

test('shiftFor: transposing to the song\'s own key is always a no-op shift', () => {
  for (const key of KEYS) {
    assert.equal(shiftFor({ songKey: key }, key), 0, `${key.id} -> ${key.id} should be shift 0`);
  }
});

test('edgeOf (37-key range, C2-C5/MIDI 36-72): notes outside the Reface range are classified below/above, never silently dropped', () => {
  // 2026-12-21: KB_LOW/KB_HIGH's default moved from C3-C6 (48-84, Reface slider +1) to C2-C5
  // (36-72, the Reface factory default, slider 0) - see docs/HANDOVER.md's 2026-12-21 addendum.
  assert.equal(KB_LOW, 36);
  assert.equal(KB_HIGH, 72);
  const { below, above } = edgeOf([28, 36, 48, 72, 78]);
  assert.deepEqual(below, [28], 'a note below C2 is flagged "below", not clamped into range');
  assert.deepEqual(above, [78], 'a note above C5 is flagged "above", not clamped into range');
  // edge values themselves (exactly 36 and 72) are in-range, not edge cases
  assert.ok(!below.includes(36) && !above.includes(72));
});

test('edgeOf: a transposed melody that runs off the Reface range at some keys is still fully reported (regression guard for the next song)', () => {
  // A wide-register synthetic melody (spans more than two octaves before any transposition) - realistic for
  // a song that, unlike this one, might not fit comfortably inside 37 keys at every key centre.
  const wideMelody = [KB_LOW + 2, KB_LOW + 14, KB_LOW + 30]; // low, mid, high within range at shift 0
  for (let sh = -6; sh <= 5; sh++) {
    const shifted = wideMelody.map((m) => m + sh);
    const { below, above } = edgeOf(shifted);
    // whatever the shift, every note is accounted for in exactly one of: in-range, below, or above - none vanish
    const inRange = shifted.filter((m) => m >= KB_LOW && m <= KB_HIGH);
    assert.equal(inRange.length + below.length + above.length, shifted.length);
  }
});
