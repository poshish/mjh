import test from 'node:test';
import assert from 'node:assert/strict';
import { strike } from '../src/piano.js';
const v = (midi, start, end) => ({ midi, start, end });
test('different keys ring together: the piano is polyphonic', () => { const s = strike([v(44, 0, 4)], 60, 1, 2); assert.deepEqual([s.same, s.cut.length, s.end], [null, 0, 2]); });
test('a key struck again while held gets one new sound, held as long as the longer hand', () => { const a = v(60, 0, 4), s = strike([a], 60, 1, 2); assert.deepEqual(s.cut, [a]); assert.equal(s.end, 4); });
test('both hands on one key at the same moment make one sound', () => { const a = v(60, 1, 4), s = strike([a], 60, 1, 2); assert.equal(s.same, a); assert.equal(s.end, 4); });
test('repeated notes that have ended are not joined', () => { const s = strike([v(60, 0, 0.97)], 60, 1, 2); assert.deepEqual([s.same, s.cut.length, s.end], [null, 0, 2]); });
