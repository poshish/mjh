import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const song = JSON.parse(readFileSync(new URL('../songs/all-the-things-you-are.json', import.meta.url)));

test('melody: 92 note-events, each a valid {bar,beat,midi,dur,conf}; bars 29 and 36 may legitimately carry zero events', () => {
  // v4: re-transcribed directly from the primary-source photo (app/songs/all-the-things-you-are.jpg),
  // replacing the old secondary-source guess. See docs/research/v4-melody-transcription.md and
  // docs/research/v4-critique-melody.md for the full bar-by-bar evidence trail. Two spots got a third,
  // independent pixel re-check by the lead before shipping: bars 21-22 (the lead's own first eyeball
  // pass said B3, but a rigorous pixel-row re-measurement then confirmed the critique's A3 reading, so
  // A3 is what shipped) and bar 29 (three independent reads disagreed - Ab3 / F3 / inconclusive-blank -
  // shipped as a flagged low-confidence guess rather than treating any one of the three as settled).
  const mel = song.melody;
  assert.ok(Array.isArray(mel));
  assert.equal(mel.length, 92);
  const bars = new Set();
  for (const n of mel) {
    assert.ok(Number.isInteger(n.bar) && n.bar >= 1 && n.bar <= 36, `bar out of range: ${JSON.stringify(n)}`);
    assert.ok(n.beat >= 1 && n.beat <= 4.5, `beat out of range: ${JSON.stringify(n)}`); // beat may be fractional (eighth notes, e.g. 2.5)
    assert.ok(Number.isInteger(n.midi) && n.midi >= 0 && n.midi <= 127, `midi out of range: ${JSON.stringify(n)}`);
    assert.ok(Number.isFinite(n.dur) && n.dur > 0, `dur must be positive: ${JSON.stringify(n)}`);
    assert.ok(['verified', 'convention', 'guess', 'recorded'].includes(n.conf), `unknown conf: ${JSON.stringify(n)}`);
    bars.add(n.bar);
  }
  // Bar 36 is a notated whole rest (confirmed on the page) and bar 29 has no legible notehead at any
  // resolution tried across three independent passes - both are deliberate absences, not oversights.
  const barsAllowedEmpty = new Set([36]);
  for (let b = 1; b <= 36; b++) {
    if (barsAllowedEmpty.has(b)) continue;
    assert.ok(bars.has(b), `bar ${b} has no melody entry`);
  }
});

test('melody: per docs/research/v4-melody-transcription.md + v4-critique-melody.md, 65 entries are a direct pixel-confirmed read of the photo (verified) and 27 are a labelled chord-tone guess where the page could not be resolved with confidence - none presented as fact beyond what was actually read', () => {
  const mel = song.melody;
  const verified = mel.filter((n) => n.conf === 'verified');
  const guess = mel.filter((n) => n.conf === 'guess');
  assert.equal(verified.length, 65);
  assert.equal(guess.length, 27);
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
