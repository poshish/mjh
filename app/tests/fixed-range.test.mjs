import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KEYS, keyById } from '../src/theory.js';
import { loadSong } from '../src/song.js';
import { buildPlan, LEVELS, RANGE } from '../src/voicing.js';
import { edgeOf, targetOctave, KB_LOW, KB_HIGH } from '../src/keyboard.js';

const song = loadSong(JSON.parse(readFileSync(new URL('../songs/all-the-things-you-are.json', import.meta.url))));

test('keyboard range is fixed at the engine range, and both default to the Reface factory octave slider position', () => {
  // 2026-12-21: moved from C3-C6 (48-84, Reface slider position +1) to C2-C5 (36-72, the Reface CS's
  // factory default, slider position 0) - see docs/HANDOVER.md's 2026-12-21 addendum. The two ranges
  // (engine RANGE and the keyboard's drawn window KB_LOW/KB_HIGH) must still be the same value as each
  // other; which value that is can change (app.js keeps both in sync with the shared Reface-slider
  // setting), but they must never independently drift.
  assert.equal(KB_LOW, RANGE.low); assert.equal(KB_HIGH, RANGE.high);
  assert.equal(KB_LOW, 36); assert.equal(KB_HIGH, 72);
});

// Snapshot (docs/v2/DECISIONS.md item 1, re-snapshotted 2026-12-21 for the new default range): with
// RANGE/KB at 36-72 (C2-C5), every plan note for 13 keys x levels 0-8 fits inside the window. The one
// previously-catalogued exception (level 8's low-bass option touching B2/midi 47) is now INSIDE the
// window instead of outside it, because the window itself moved down - there is no longer a known
// exception to list. This is a real, computed result (see the reconciliation work), not an assumption:
// re-run the sweep below to reproduce it from scratch at any time.
const KNOWN_OUT = [];

test('36-72 holds every plan note for 13 keys x levels 0-8 (no exceptions at this register)', () => {
  assert.equal(KEYS.length, 13);
  assert.deepEqual(LEVELS.map((l) => l.id), [0, 1, 2, 3, 4, 5, 6, 7, 8]);
  const outside = [], flagged = [];
  for (const k of KEYS) for (const L of LEVELS) {
    buildPlan(song.events, keyById(k.id), L.id).forEach((p, i) => p.shapes.forEach((s, j) => {
      // the edge logic the keyboard uses on exactly these notes
      const e = edgeOf(s.notes.map((n) => n.midi));
      for (const m of [...e.below, ...e.above]) flagged.push(`${k.id}|${L.id}|${i}|${j}|${m}`);
      for (const n of s.notes) if (n.midi < RANGE.low || n.midi > RANGE.high) outside.push(`${k.id}|${L.id}|${i}|${j}|${n.midi}`);
    }));
  }
  assert.deepEqual(outside, KNOWN_OUT);
  assert.deepEqual(flagged, KNOWN_OUT, 'edge chips must cover exactly the notes that fall off the keyboard');
});

// 2026-12-21: an independent review found the sweep above only ever ran at the default slider
// position, while the voice-led levels (4, 7, 8) still had fixed absolute registers - so "every
// level follows the slider" was true only by coincidence, at slider 0, and false everywhere else
// (e.g. slider -2 put ALL level-4 notes and nearly all level-8 notes off the drawn keyboard). Fixed
// in voicing.js by shifting those levels' constants by the same offset as RANGE. This test sweeps
// all 5 physical slider positions (not just the default) to make that claim a checked fact rather
// than an assumption, for both of level 8's bass options.
function sliderRange(position) { return { low: 36 + 12 * position, high: 72 + 12 * position }; }

test('every level follows the Reface slider at all 5 positions, not just the default (no exceptions anywhere)', () => {
  const savedLow = RANGE.low, savedHigh = RANGE.high;
  try {
    for (const position of [-2, -1, 0, 1, 2]) {
      const { low, high } = sliderRange(position);
      RANGE.low = low; RANGE.high = high;
      for (const bass of ['keyboard', 'low']) {
        const outside = [];
        for (const k of KEYS) for (const L of LEVELS) {
          const opts = L.id === 8 ? { bass } : {};
          buildPlan(song.events, keyById(k.id), L.id, opts).forEach((p, i) => p.shapes.forEach((s, j) => {
            for (const n of s.notes) if (n.midi < RANGE.low || n.midi > RANGE.high) {
              outside.push(`slider ${position}|${bass}|${k.id}|${L.id}|${i}|${j}|${n.midi}`);
            }
          }));
        }
        assert.deepEqual(outside, [], `slider position ${position}, bass '${bass}'`);
      }
    }
  } finally {
    RANGE.low = savedLow; RANGE.high = savedHigh;
  }
});

test('edgeOf and targetOctave', () => {
  assert.deepEqual(edgeOf([24, 36, 48, 72, 84, 84]), { below: [24], above: [84] });
  assert.deepEqual(edgeOf([36, 72]), { below: [], above: [] });
  assert.equal(targetOctave([35, 43, 50]), 2);   // 35 is off the keyboard (below 36): the lowest note ON it decides
  assert.equal(targetOctave([50, 57]), 3);
  assert.equal(targetOctave([72]), 4);           // the top note (72) sits in the top band
  assert.equal(targetOctave([18]), null);
});
