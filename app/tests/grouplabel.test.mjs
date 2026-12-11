import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KEYS, keyById } from '../src/theory.js';
import { loadSong, chordNameIn, zoneName, groupChords, groupMode, groupRoles, groupTarget, guideTones, centerMove } from '../src/song.js';
import { groupLabel } from '../src/chart.js';

const song = loadSong(JSON.parse(readFileSync(new URL('../songs/all-the-things-you-are.json', import.meta.url))));
const evAt = (bar) => song.events.find((e) => e.bar === bar);

test('groupLabel: turnaround labels name the real target chord in every key (never a fixed "Fm7")', () => {
  const t24 = song.groups.find((g) => g.start === 24), t36 = song.groups.find((g) => g.start === 36);
  for (const k of KEYS) {
    const key = keyById(k.id);
    const want24 = chordNameIn(evAt(25), key), want36 = chordNameIn(evAt(1), key); // the song resolves to its first chord (vi-7 of the home key)
    assert.equal(groupLabel(song, t24, key), `V+7/vi → ${want24}`, k.id);
    assert.equal(groupLabel(song, t36, key), `turnaround → ${want36}`, k.id);
    assert.equal(groupLabel(song, t24, key, true), `V+7/vi → ${want24}`, k.id);
    if (k.id !== 'Ab') { assert.ok(!groupLabel(song, t24, key).includes('Fm7'), k.id); assert.ok(!groupLabel(song, t36, key).includes('Fm7'), k.id); }
  }
  assert.equal(groupLabel(song, t24, keyById('Ab')), 'V+7/vi → Fm7');
  assert.equal(groupLabel(song, t36, keyById('C')), 'turnaround → Am7');
});

test('groupLabel: ii-V-I labels use the zone key spelled in the current key', () => {
  for (const k of KEYS) {
    const key = keyById(k.id);
    for (const g of song.groups.filter((x) => x.type === 'ii-V-I')) {
      const z = zoneName(song.zoneOf(g.end), key);
      assert.equal(groupLabel(song, g, key, true), `ii–V–I · ${z}`);
      assert.equal(groupLabel(song, g, key), `ii–V–I in ${z}`);
    }
  }
});

test('info helpers: chord names, major/minor, roles all derived from the chords', () => {
  const key = keyById('Ab');
  const g2 = song.groups.find((g) => g.start === 2), g14 = song.groups.find((g) => g.start === 14), g21 = song.groups.find((g) => g.start === 21), g17 = song.groups.find((g) => g.start === 17);
  assert.deepEqual(groupChords(song, g2, key).map((c) => c.name), ['B♭m7', 'E♭7', 'A♭Maj7']);
  assert.deepEqual(groupChords(song, g17, key).map((c) => c.name), ['Am7', 'D7', 'GMaj7']); // repeated GMaj7 merged
  assert.equal(groupMode(song, g2), 'major'); assert.equal(groupMode(song, g14), 'minor-to-major'); assert.equal(groupMode(song, g21), 'minor-to-major');
  assert.deepEqual(groupRoles(groupChords(song, g2, key), g2), ['ii', 'V', 'I']);
  assert.equal(groupTarget(song, g2, key), 'DbMaj7'.replace('Db', 'D♭'));
  // same chords, other key
  assert.deepEqual(groupChords(song, g2, keyById('C')).map((c) => c.name), ['Dm7', 'G7', 'CMaj7']);
});

test('guide tones: 3rd, 7th and the computed half-step fall to the next 3rd', () => {
  const key = keyById('Ab');
  const nm = (n) => 'CDEFGAB'[n.letter] + (n.acc < 0 ? '♭'.repeat(-n.acc) : '♯'.repeat(n.acc));
  const ii = evAt(2), v = evAt(3), i = evAt(4); // B♭m7, E♭7, A♭Maj7
  const g1 = guideTones(ii, v, key);
  assert.equal(nm(g1.third), 'D♭'); assert.equal(nm(g1.seventh), 'A♭');
  assert.equal(nm(g1.fall.from), 'A♭'); assert.equal(nm(g1.fall.to), 'G'); assert.equal(g1.fall.chord, 'E♭7');
  const g2 = guideTones(v, i, key);
  assert.equal(nm(g2.third), 'G'); assert.equal(nm(g2.seventh), 'D♭'); assert.equal(nm(g2.fall.to), 'C');
  assert.equal(guideTones(i, evAt(5), key).fall, null); // A♭Maj7 -> D♭Maj7: 7th G stays/doesn't fall a half step onto a 3rd (G -> F)
  // transposes: in C the same fall is computed again
  const c = guideTones(evAt(2), evAt(3), keyById('C'));
  assert.equal(nm(c.seventh), 'C'); assert.equal(nm(c.fall.to), 'B');
});

test('centerMove names the interval between key centers', () => {
  assert.equal(centerMove(8, 0), 'up a major third'); // A♭ -> C
  assert.equal(centerMove(7, 4), 'down a minor third'); // G -> E
  assert.equal(centerMove(4, 8), 'up a major third');
});

test('groupMode: minor-to-major for bars 14-16 and 21-23, minor for the bar-36 turnaround, major elsewhere', () => {
  const g = (b) => song.groups.find((x) => x.start === b);
  assert.equal(groupMode(song, g(14)), 'minor-to-major');
  assert.equal(groupMode(song, g(21)), 'minor-to-major');
  assert.equal(groupMode(song, g(24)), 'major');   // C+7 turnaround: no m7b5
  assert.equal(groupMode(song, g(33)), 'major');   // Dm7 G7 CMaj7
  assert.equal(groupMode(song, g(36)), 'minor');   // Gm7b5 C7b9 -> Fm7: a true minor ii-V
  for (const b of [2, 6, 10, 17, 26]) assert.equal(groupMode(song, g(b)), 'major', 'bar ' + b);
});
