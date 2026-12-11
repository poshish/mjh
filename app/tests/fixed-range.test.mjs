import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KEYS, keyById } from '../src/theory.js';
import { loadSong } from '../src/song.js';
import { buildPlan, LEVELS, RANGE } from '../src/voicing.js';
import { edgeOf, targetOctave, KB_LOW, KB_HIGH } from '../src/keyboard.js';

const song = loadSong(JSON.parse(readFileSync(new URL('../songs/all-the-things-you-are.json', import.meta.url))));

test('keyboard range is fixed at the engine range 48-84', () => {
  assert.equal(KB_LOW, RANGE.low); assert.equal(KB_HIGH, RANGE.high);
  assert.equal(KB_LOW, 48); assert.equal(KB_HIGH, 84);
});

// Snapshot (docs/v2/DECISIONS.md item 1): the ONLY plan notes outside 48-84 are level-8 bass notes at B2 (47).
// Format: key|level|event index|shape index|midi. 13 keys x 9 levels, 34 notes.
const KNOWN_OUT = ['C|8|6|0|47', 'C|8|16|0|47', 'C|8|17|0|47', 'C|8|20|0|47', 'C|8|21|0|47', 'D|8|0|0|47', 'D|8|10|0|47', 'D|8|26|0|47', 'Eb|8|24|0|47',
  'E|8|2|0|47', 'E|8|12|0|47', 'E|8|28|0|47', 'E|8|35|0|47', 'F|8|5|0|47', 'F|8|19|0|47', 'F#|8|4|0|47', 'F#|8|30|0|47', 'F#|8|31|0|47',
  'Gb|8|4|0|47', 'Gb|8|30|0|47', 'Gb|8|31|0|47', 'G|8|7|0|47', 'G|8|8|0|47', 'G|8|9|0|47', 'G|8|32|0|47', 'A|8|1|0|47', 'A|8|11|0|47',
  'A|8|27|0|47', 'A|8|34|0|47', 'Bb|8|18|0|47', 'B|8|3|0|47', 'B|8|13|0|47', 'B|8|29|0|47', 'B|8|36|0|47'];

test('48-84 holds every plan note for 13 keys x levels 0-8, except the known level-8 B2 bass notes', () => {
  assert.equal(KEYS.length, 13);
  assert.deepEqual(LEVELS.map((l) => l.id), [0, 1, 2, 3, 4, 5, 6, 7, 8]);
  const outside = [], flagged = [];
  for (const k of KEYS) for (const L of LEVELS) {
    buildPlan(song.events, keyById(k.id), L.id).forEach((p, i) => p.shapes.forEach((s, j) => {
      // the edge logic the keyboard uses on exactly these notes
      const e = edgeOf(s.notes.map((n) => n.midi));
      for (const m of [...e.below, ...e.above]) flagged.push(`${k.id}|${L.id}|${i}|${j}|${m}`);
      for (const n of s.notes) if (n.midi < 48 || n.midi > 84) outside.push(`${k.id}|${L.id}|${i}|${j}|${n.midi}`);
    }));
  }
  assert.deepEqual(outside, KNOWN_OUT);
  assert.deepEqual(flagged, KNOWN_OUT, 'edge chips must cover exactly the notes that fall off the keyboard');
  assert.ok(outside.every((x) => x.split('|')[1] === '8' && x.endsWith('|47')));
});

test('edgeOf and targetOctave', () => {
  assert.deepEqual(edgeOf([36, 48, 60, 84, 96, 96]), { below: [36], above: [96] });
  assert.deepEqual(edgeOf([48, 84]), { below: [], above: [] });
  assert.equal(targetOctave([47, 55, 62]), 3);   // B2 is off the keyboard: the lowest note ON it decides
  assert.equal(targetOctave([62, 69]), 4);
  assert.equal(targetOctave([84]), 5);           // C6 sits in the C5 band
  assert.equal(targetOctave([30]), null);
});
