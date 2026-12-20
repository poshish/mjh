import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { selectMelodySource } from '../src/melody-source.js';

const song = JSON.parse(readFileSync(new URL('../songs/all-the-things-you-are.json', import.meta.url)));

test('draft melody events have valid bounds and remain unavailable as score guidance', () => {
  const mel = song.melody;
  assert.ok(Array.isArray(mel));
  assert.ok(mel.length > 0);
  assert.deepEqual(selectMelodySource(song), []);
  const bars = new Set();
  for (const n of mel) {
    assert.ok(Number.isInteger(n.bar) && n.bar >= 1 && n.bar <= 36, `bar out of range: ${JSON.stringify(n)}`);
    assert.ok(n.beat >= 1 && n.beat <= 4.5, `beat out of range: ${JSON.stringify(n)}`); // beat may be fractional (eighth notes, e.g. 2.5)
    if (n.rest === true) assert.equal(n.midi, undefined, `rest event must not carry a midi: ${JSON.stringify(n)}`);
    else assert.ok(Number.isInteger(n.midi) && n.midi >= 0 && n.midi <= 127, `midi out of range: ${JSON.stringify(n)}`);
    assert.ok(Number.isFinite(n.dur) && n.dur > 0, `dur must be positive: ${JSON.stringify(n)}`);
    assert.ok(['verified', 'convention', 'guess', 'recorded'].includes(n.conf), `unknown conf: ${JSON.stringify(n)}`);
    bars.add(n.bar);
  }
  // Bar 36 is a notated whole rest, now encoded as an explicit { rest: true } event (2026-12-20:
  // the independent musician's receipt flagged the prior silent gap as missing rest coverage).
  for (let b = 1; b <= 36; b++) {
    assert.ok(bars.has(b), `bar ${b} has no melody entry`);
  }
  const bar36 = mel.filter((n) => n.bar === 36);
  assert.equal(bar36.length, 1);
  assert.deepEqual(bar36[0], { bar: 36, beat: 1, dur: 4, conf: 'verified', rest: true });
});

test('draft melody retains explicit confidence labels without treating counts as proof', () => {
  const mel = song.melody;
  const verified = mel.filter((n) => n.conf === 'verified');
  const guess = mel.filter((n) => n.conf === 'guess');
  assert.ok(guess.length > 0);
  assert.equal(verified.length + guess.length, mel.length);
});

// The old "A1/A2 transpose down a perfect 4th, bar for bar" test is gone on purpose: the v4 primary-source
// re-transcription found this isn't actually true of the real tune (bar 2's Bb3-rooted figure does NOT
// reappear a P4 down in bar 10 - bar 10 instead mirrors bar 1/9's scale-degree role, the b3 of the local
// ii chord). That finding was independently confirmed twice (the critique agent, then the lead, both
// re-measuring bar 10 from scratch against the raw staff-line pixel coordinates). Only bar 1 -> bar 9 is
// actually a confirmed like-for-like P4-down transposition (both the verified b3-of-the-local-ii-chord
// downbeat); that is the one relationship worth locking in a test against.
test('melody: bar 1 and bar 9 (both verified) are a confirmed P4-down transposition of each other - this is the one specific pair the primary-source re-check actually confirmed, not a general A1/A2 rule', () => {
  const mod12 = (n) => ((n % 12) + 12) % 12;
  const byBarBeat = new Map(song.melody.map((n) => [`${n.bar}:${n.beat}`, n.midi]));
  const bar1 = byBarBeat.get('1:1');
  const bar9 = byBarBeat.get('9:1');
  assert.equal(mod12(mod12(bar1) - mod12(bar9)), 5);
});

// 19 December 2026: a different-provider independent adjudication (docs/research/2026-12-19-melody-adjudication.md)
// disputed bars 19, 23, 29 and 34. The lead re-measured each directly against freshly calibrated per-system
// staff-line pixel coordinates (not inferred from the chords) - see docs/research/2026-12-19-bar-adjudication.md
// for the full method and evidence. This locks in the result so a future edit can't silently drift from it.
test('melody: bars 19, 23, 29 and 34 match the 2026-12-19 independent pixel re-adjudication', () => {
  const byBar = (b) => song.melody.filter((n) => n.bar === b).sort((a, b2) => a.beat - b2.beat);

  // bar 19: one whole note, Bb3, tied into bar 20 beat 1 - not the old two-onset split that left beat 4 uncovered.
  const b19 = byBar(19);
  assert.equal(b19.length, 1);
  assert.deepEqual(b19[0], { bar: 19, beat: 1, midi: 58, dur: 4, conf: 'verified' });

  // bar 23: re-confirmed G#3/Ab3 (midi 56) whole note - a third measurement against a fresh staff-line
  // calibration, ruling out the A#3 lean an earlier, less carefully calibrated pass had flagged.
  const b23 = byBar(23);
  assert.equal(b23.length, 1);
  assert.equal(b23[0].midi, 56);
  assert.equal(b23[0].conf, 'verified');

  // bar 29: the notehead is real (an earlier "nothing visible" finding was a mis-cropped x-range that
  // actually showed the system's clef and key signature, not bar 29 itself). F3, confirmed.
  const b29 = byBar(29);
  assert.equal(b29.length, 1);
  assert.deepEqual(b29[0], { bar: 29, beat: 1, midi: 53, dur: 4, conf: 'verified' });

  // bar 34: note 1 (F4) stays a guess - a genuine ledger-line-count ambiguity remains between E4 and F4 -
  // but the measurement rules out both the original Db4 guess and the adjudication's C4 guess. Note 2's
  // centroid is in the G3 space, not on the F3 line as previously eyeballed.
  const b34 = byBar(34);
  assert.equal(b34.length, 2);
  assert.deepEqual(b34[0], { bar: 34, beat: 1, midi: 65, dur: 2, conf: 'guess' });
  assert.deepEqual(b34[1], { bar: 34, beat: 3, midi: 55, dur: 2, conf: 'verified' });
});

test('melody: 2026-12-19 full-chart re-transcription pass resolves bars 5,10,14,15,16,17,18,20,22,31', () => {
  const byBar = (b) => song.melody.filter((n) => n.bar === b).sort((a, b2) => a.beat - b2.beat);

  // bar5: all four beats F3, now verified (was guess)
  const b5 = byBar(5);
  assert.equal(b5.length, 4);
  for (const n of b5) { assert.equal(n.midi, 53); assert.equal(n.conf, 'verified'); }

  // bar15/16 beat1: corrected from A3(57) to B2(47); beat1 is a tie continuation of bar15
  assert.deepEqual(byBar(15)[0], { bar: 15, beat: 1, midi: 47, dur: 4, conf: 'verified' });
  assert.equal(byBar(16)[0].midi, 47);

  // bar16 beats 2-4, corrected via fresh on-line/in-space centroid measurement
  const b16 = byBar(16);
  assert.deepEqual(b16.map((n) => n.midi), [47, 49, 53, 62]);
  for (const n of b16) assert.equal(n.conf, 'verified');

  // bar17/18: chromatic C4-Cb4-C4 figure tied into bar18, confirmed via visible tie slur
  const b17 = byBar(17);
  assert.deepEqual(b17.map((n) => n.midi), [60, 59, 60]);
  const b18 = byBar(18);
  assert.deepEqual(b18.map((n) => n.midi), [60, 52, 52, 60]);

  // bar20: beat1 tied from bar19 (Bb3), beat3 corrected from F3 to G3
  const b20 = byBar(20);
  assert.equal(b20[0].midi, 58);
  assert.equal(b20.find((n) => n.beat === 3).midi, 55);

  // bar22 beat2: corrected from C3(48) to B2(47)
  assert.equal(byBar(22).find((n) => n.beat === 2).midi, 47);

  // bar31: all five notes (2 + triplet of 3) share one pitch, G3 - corrected from a mismeasured Eb3,
  // and confirmed NOT a duplicate-entry data bug
  const b31 = byBar(31);
  assert.equal(b31.length, 5);
  for (const n of b31) { assert.equal(n.midi, 55); assert.equal(n.conf, 'verified'); }
  assert.deepEqual(b31.map((n) => n.beat), [1, 2, 3, 3 + 2 / 3, 3 + 4 / 3]);
  for (let i = 0; i < b31.length - 1; i++)
    assert.ok(Math.abs(b31[i].beat + b31[i].dur - b31[i + 1].beat) < 1e-6, `bar 31 onset ${i + 1} overlaps or leaves a gap`);
  assert.ok(Math.abs(b31.at(-1).beat + b31.at(-1).dur - 5) < 1e-6);

  // exactly 5 events remain unresolved after this pass (bars 30 x2, 32 x2, 34 beat1):
  // source-image chord-label text overlap (bars 30/32) or residual ledger-line ambiguity (bar 34)
  // prevented a confident reading, so they stay guess rather than being forced to verified.
  const guesses = song.melody.filter((n) => n.conf === 'guess');
  assert.equal(guesses.length, 5);
  assert.deepEqual(
    guesses.map((n) => `${n.bar}:${n.beat}`).sort(),
    ['30:1', '30:4', '32:1', '32:4', '34:1']
  );
});
