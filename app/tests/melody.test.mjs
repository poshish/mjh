import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const song = JSON.parse(readFileSync(new URL('../songs/all-the-things-you-are.json', import.meta.url)));

test('melody: 39 note-events across all 36 bars, each a valid {bar,beat,midi,dur,conf}', () => {
  const mel = song.melody;
  assert.ok(Array.isArray(mel));
  assert.equal(mel.length, 39);
  const bars = new Set();
  for (const n of mel) {
    assert.ok(Number.isInteger(n.bar) && n.bar >= 1 && n.bar <= 36, `bar out of range: ${JSON.stringify(n)}`);
    assert.ok(Number.isInteger(n.beat) && n.beat >= 1 && n.beat <= 4, `beat out of range: ${JSON.stringify(n)}`);
    assert.ok(Number.isInteger(n.midi) && n.midi >= 0 && n.midi <= 127, `midi out of range: ${JSON.stringify(n)}`);
    assert.ok(Number.isFinite(n.dur) && n.dur > 0, `dur must be positive: ${JSON.stringify(n)}`);
    assert.ok(['verified', 'convention', 'guess', 'recorded'].includes(n.conf), `unknown conf: ${JSON.stringify(n)}`);
    bars.add(n.bar);
  }
  for (let b = 1; b <= 36; b++) assert.ok(bars.has(b), `bar ${b} has no melody entry`);
});

test('melody: per docs/research/v3-melody.md, exactly 6 entries are verified and the rest unverified (guess) - none presented as fact beyond what was sourced', () => {
  const mel = song.melody;
  const verified = mel.filter((n) => n.conf === 'verified');
  const guess = mel.filter((n) => n.conf === 'guess');
  assert.equal(verified.length, 6, 'verified count must match the research doc (bar 6 beat 3, bars 7, 8, 23, 24, 25 - bar 1 is a convention-tier single-source guess, folded into "guess" like the other convention findings, not verified)');
  assert.equal(guess.length, 33, 'everything else is a labelled chord-tone guess, not a claim of fact');
  assert.equal(verified.length + guess.length, mel.length);
});

test('melody: the A1 (bars 1-8) and A2 (bars 9-16) sections carry the same pitch-class contour, a P4 lower (verified, S1+S3 independently) - octave is chosen per bar for a singable range, so pitch class is what must match', () => {
  const mod12 = (n) => ((n % 12) + 12) % 12;
  const byBarBeat = new Map(song.melody.map((n) => [`${n.bar}:${n.beat}`, n.midi]));
  const checkP4Down = (a1, a2) => assert.equal(mod12(mod12(a1) - mod12(a2)), 5);
  for (let bar = 1; bar <= 8; bar++) {
    const a1 = byBarBeat.get(`${bar}:1`);
    const a2 = byBarBeat.get(`${bar + 8}:1`);
    if (a1 === undefined || a2 === undefined) continue; // bar 6 has a second beat-3 entry too, checked separately
    checkP4Down(a1, a2);
  }
  checkP4Down(byBarBeat.get('6:3'), byBarBeat.get('14:3'));
});
