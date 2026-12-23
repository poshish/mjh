import test from 'node:test';
import assert from 'node:assert/strict';
import { keyById, melodyName, noteName } from '../src/theory.js';
const nm = (letter, alter, home, key) => noteName(melodyName({ letter, alter, midi: 60 }, keyById(home), keyById(key)));
test('D♭ in A♭ is the fourth degree, and stays the fourth in every key', () => { assert.equal(nm('D', -1, 'Ab', 'Ab'), 'D♭'); assert.equal(nm('D', -1, 'Ab', 'C'), 'F'); assert.equal(nm('D', -1, 'Ab', 'F#'), 'B'); assert.equal(nm('D', -1, 'Ab', 'Db'), 'G♭'); });
test('G♯, the third of E, becomes the third of A♭ when E major moves there', () => assert.equal(nm('G', 1, 'E', 'Ab'), 'C'));
test('a note without a printed spelling follows the key: flats in flat keys, sharps in sharp keys', () => { const free = (key) => noteName(melodyName({ midi: 61 }, keyById('Ab'), keyById(key))); assert.equal(free('Ab'), 'D♭'); assert.equal(free('E'), 'C♯'); });
