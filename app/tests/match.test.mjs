import test from 'node:test';
import assert from 'node:assert/strict';
import { matchState } from '../src/match.js';

const C = [60, 64, 67]; // C4 E4 G4

test('exact notes: all right, ok', () => {
  const r = matchState(C, new Set([60, 64, 67]));
  assert.equal(r.ok, true);
  for (const m of C) assert.equal(r.perKey.get(m), 'right');
});
test('any octave counts by default; the displaced note is marked octave (amber)', () => {
  const r = matchState(C, new Set([60, 64, 79])); // G5 instead of G4
  assert.equal(r.ok, true);
  assert.equal(r.perKey.get(79), 'octave');
  assert.equal(r.perKey.get(60), 'right');
});
test('exactOctave: another octave is wrong and the card does not tick', () => {
  const r = matchState(C, new Set([60, 64, 79]), { exactOctave: true });
  assert.equal(r.ok, false);
  assert.equal(r.perKey.get(79), 'wrong');
  assert.equal(matchState(C, new Set(C), { exactOctave: true }).ok, true);
});
test('non-chord tone is wrong but extra notes do not block the match (as V1)', () => {
  const r = matchState(C, new Set([60, 64, 67, 62]));
  assert.equal(r.ok, true);
  assert.equal(r.perKey.get(62), 'wrong');
  assert.equal(matchState(C, new Set([60, 64, 67, 62]), { exactOctave: true }).ok, true);
});
test('missing a chord tone, nothing pressed, no target', () => {
  assert.equal(matchState(C, new Set([60, 64])).ok, false);
  assert.equal(matchState(C, new Set()).ok, false);
  assert.equal(matchState([], new Set([60])).ok, false);
  assert.equal(matchState(C, new Set([60, 64, 67 + 12 * 3])).ok, true); // G7 far above: still the pitch class
});
test('out-of-range pressed notes are classified too (edge chips use it)', () => {
  const r = matchState(C, new Set([36, 96, 61]));
  assert.equal(r.perKey.get(36), 'octave');  // C2 is a C
  assert.equal(r.perKey.get(96), 'octave');  // C7
  assert.equal(r.perKey.get(61), 'wrong');
  assert.equal(r.ok, false);
});

// ---- lowest-note rule (level 7: the inversion; level 8: the bass root). The caller passes the pitch class; levels 0-6 pass null.
test('lowest: level 7 inversion must be the lowest pressed note (any octave)', () => {
  const firstInv = [64, 67, 72];                        // E4 G4 C5: C major, 3rd in the bass
  const t = (pressed, o) => matchState(firstInv, new Set(pressed), { lowest: 4, ...o });
  assert.equal(t([64, 67, 72]).ok, true);
  assert.equal(t([52, 55, 60]).ok, true);               // same inversion an octave lower
  const root = t([60, 64, 67]);                         // root position: all pitch classes, wrong inversion
  assert.equal(root.ok, false); assert.equal(root.lowestOk, false);
  assert.equal(matchState(firstInv, new Set([60, 64, 67]), { lowest: null }).ok, true); // levels 0-6: not checked
  assert.equal(t([40, 64, 67, 72]).ok, true);           // an extra bass E is still an E
  assert.equal(t([36, 64, 67, 72]).ok, false);          // an extra C below makes C the lowest
});
test('lowest: level 8 needs the bass root as lowest note; a rootless voicing alone does not tick', () => {
  const shape = [46, 57, 60, 63, 65];                   // B♭ bass, then A-type rootless voicing
  const root = 10;
  assert.equal(matchState(shape, new Set(shape), { lowest: root }).ok, true);
  assert.equal(matchState(shape, new Set([57, 60, 63, 65]), { lowest: root }).ok, false);  // no bass: pitch class B♭ missing anyway
  assert.equal(matchState(shape, new Set([45, 57, 60, 63, 65, 46]), { lowest: root }).ok, false); // A below the bass
  // m7b5 shape whose upper voicing already holds the root: no bass played -> lowest is not the root
  const m7b5 = [46, 56, 58, 61, 64];                    // B♭ bass + A♭ B♭ D♭ E (♭7 R ♭3 ♭5)
  assert.equal(matchState(m7b5, new Set([56, 58, 61, 64]), { lowest: 10 }).ok, false);
  assert.equal(matchState(m7b5, new Set(m7b5), { lowest: 10 }).ok, true);
});
test('lowest: exactOctave overrides the lowest rule', () => {
  const t = [64, 67, 72];
  assert.equal(matchState(t, new Set([64, 67, 72]), { exactOctave: true, lowest: 0 }).ok, true);
  assert.equal(matchState(t, new Set([64, 67, 72]), { exactOctave: true, lowest: 0 }).lowestOk, true);
});
