import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { selectMelodySource } from '../src/melody-source.js';

const song = JSON.parse(readFileSync(new URL('../songs/all-the-things-you-are.json', import.meta.url)));

test('melody events have valid bounds and remain unavailable as score guidance (the all-or-nothing gate)', () => {
  const mel = song.melody;
  assert.ok(Array.isArray(mel));
  assert.ok(mel.length > 0);
  assert.deepEqual(selectMelodySource(song), []);
  const bars = new Set();
  for (const n of mel) {
    assert.ok(Number.isInteger(n.bar) && n.bar >= 1 && n.bar <= 36, `bar out of range: ${JSON.stringify(n)}`);
    assert.ok(n.beat >= 1 && n.beat <= 4.5, `beat out of range: ${JSON.stringify(n)}`); // beat may be fractional (eighth/triplet notes)
    if (n.rest === true) assert.equal(n.midi, undefined, `rest event must not carry a midi: ${JSON.stringify(n)}`);
    else assert.ok(Number.isInteger(n.midi) && n.midi >= 0 && n.midi <= 127, `midi out of range: ${JSON.stringify(n)}`);
    assert.ok(Number.isFinite(n.dur) && n.dur > 0, `dur must be positive: ${JSON.stringify(n)}`);
    assert.ok(['verified', 'convention', 'guess', 'recorded'].includes(n.conf), `unknown conf: ${JSON.stringify(n)}`);
    bars.add(n.bar);
  }
  for (let b = 1; b <= 36; b++) assert.ok(bars.has(b), `bar ${b} has no melody entry`);
  const bar36 = mel.filter((n) => n.bar === 36);
  assert.equal(bar36.length, 1);
  assert.deepEqual(bar36[0], { bar: 36, beat: 1, dur: 4, conf: 'verified', rest: true });
});

test('melody retains explicit confidence labels without treating counts as proof', () => {
  const mel = song.melody;
  const verified = mel.filter((n) => n.conf === 'verified');
  const guess = mel.filter((n) => n.conf === 'guess');
  assert.ok(guess.length > 0);
  assert.equal(verified.length + guess.length, mel.length);
});

// --- 2026-12-21: independent score-transcription re-verification -----------------------------------
//
// The prior ("V4", 2026-12-19) transcription was re-verified from scratch by two genuinely independent
// blind readers (score-transcriber-a, score-transcriber-b - separate agent sessions, neither shown the
// other's work, the pre-existing draft, chord symbols, or any outside edition/recording) reading directly
// off the exact photographed source (sha256 38bb2e15279edf81ff25b132db7c8b859c66c977737cf361647457d44a2bb7d3).
// Both readers independently confirmed the page is headed "for Bass Clef Instruments" and notated in a
// single bass clef throughout - the prior draft's register did not reliably reflect this (several of its
// pitches sat roughly an octave or more higher than what bass-clef notation at this staff position means),
// which is most of why the two readers' raw outputs differed from the old draft on sight.
//
// The two readers agreed on only 1 of 36 bars verbatim; comparing their pitch choices surfaced per-system
// near-constant semitone offsets (not scattered noise), the signature of a mis-anchored staff-line grid
// for a given system rather than genuine note-by-note disagreement. An escalated expert-musician
// adjudicator (T3) re-derived each of the 9 systems' staff-line grids independently from the source pixels
// and re-read every bar against its own grid - resolving 32 of 36 bars outright (conf: verified below),
// and explicitly declining to force the remaining 4 (see the next test) where the image itself, not a
// disagreement between readers, was the limiting factor.
//
// Full evidence (both readers' bar-by-bar readings with pixel bounding boxes, the disagreement diff, and
// the adjudicator's reasoning per bar) lives in harness/mission/evidence/all-the-things-you-are/ (local,
// git-ignored alongside the source photo) and docs/receipts/.

test('melody: bars 1, 9, 19 and 29 retain their documented whole-note structure; bar 23 is disputed', () => {
  const byBar = (b) => song.melody.filter((n) => n.bar === b).sort((a, b2) => a.beat - b2.beat);

  // bar 1: Ab3 whole note - matches the pre-existing value; independently re-confirmed, not merely carried over.
  assert.deepEqual(byBar(1), [{ bar: 1, beat: 1, midi: 56, dur: 4, conf: 'verified' }]);

  // bar 9: E-natural3 whole note (not Eb3 - a chromatic alteration against the key signature, now resolved
  // with an explicit natural, where the prior draft had read the key-signature default instead).
  assert.deepEqual(byBar(9), [{ bar: 9, beat: 1, midi: 52, dur: 4, conf: 'verified' }]);

  // bar 19: Bb3 whole note, tied into bar 20 beat 1 (two matching-pitch events, the existing tie convention).
  // A 2026-12-19 independent critique (Jazz/mjh-v4-stage commit 81656c4, docs/research/2026-12-19-melody-
  // adjudication.md) flagged this bar's prior two-onset/missing-beat-4 structure as a defect and separately,
  // at low confidence, floated "A-natural 3" (midi 57) as a possible reading of a visible natural sign -
  // explicitly declining to promote that pitch itself ("I do not promote that pitch from this crop alone").
  // The single-sustained-note, tied-into-bar-20 structure asserted here matches that critique's structural
  // finding exactly. The low-confidence alternate pitch lead is unresolved and worth a second physical-book
  // look, but does not by itself displace this bar's independently re-measured 'verified' pitch.
  const b19 = byBar(19), b20 = byBar(20);
  assert.deepEqual(b19, [{ bar: 19, beat: 1, midi: 58, dur: 4, conf: 'verified' }]);
  assert.equal(b20[0].midi, 58);

  // Bar 23: a prior calibrated photo measurement placed the head in G3 space with a sharp (MIDI 56),
  // conflicting with the installed MIDI 58. Preserve the candidate value only as an unresolved guess.
  const b23 = byBar(23), b24 = byBar(24);
  assert.deepEqual(b23, [{ bar: 23, beat: 1, midi: 58, dur: 4, conf: 'guess' }]);
  assert.equal(b24[0].midi, 58);

  // bar 29: F3 whole note - confirmed, same register as the F3 passages around it (bars 5, 35). Independently
  // corroborated by the same 2026-12-19 critique ("the V4 F3 value appears consistent with this crop").
  assert.deepEqual(byBar(29), [{ bar: 29, beat: 1, midi: 53, dur: 4, conf: 'verified' }]);
});

test('melody: bars 4, 16, 17, 30, 31 and 34 remain genuinely unresolved after independent re-verification and a 2026-12-21 reconciliation against pre-existing Jazz/ and docs/receipts/ evidence', () => {
  const byBar = (b) => song.melody.filter((n) => n.bar === b).sort((a, b2) => a.beat - b2.beat);

  // bar 4: first note (Bb3) is confidently resolved; the second sits on a page crease/smudge that both
  // independent readers AND the adjudicator separately flagged - held as "guess", not promoted.
  const b4 = byBar(4);
  assert.deepEqual(b4[0], { bar: 4, beat: 1, midi: 58, dur: 2, conf: 'verified' });
  assert.equal(b4[1].conf, 'guess');

  // bar 16: one event remains "guess" (high-risk accidental/ledger reading per docs/receipts/music-full-
  // 2026-12-20.md's independent structural inventory of this bar).
  const b16 = byBar(16);
  assert.ok(b16.some((n) => n.conf === 'guess'));

  // bar 17 (the bridge): pitches are reasonably legible but the exact rhythmic subdivision could not be
  // pinned down from the image - every event in this bar stays "guess" pending a clearer photograph.
  const b17 = byBar(17);
  assert.ok(b17.length >= 1);
  for (const n of b17) assert.equal(n.conf, 'guess');

  // bar 30: a genuinely hard bar - a nearby "f" (forte) dynamic marking visually overlaps the ledger-line
  // territory these notes sit in, and the two notated durations only cover 3.5 of the bar's 4 beats. Stays
  // "guess" and, honestly, incomplete - there is no fabricated filler for the uncovered remainder. A 2026-
  // 12-20 pixel re-examination (docs/receipts/music-full-2026-12-20.md addendum) independently puts this
  // bar's first notehead higher than the guessed pitch, in the C4-E4 region - directionally consistent with,
  // though not a certification of, the F4 guess kept here.
  const b30 = byBar(30);
  for (const n of b30) assert.equal(n.conf, 'guess');
  const b30coverage = b30.reduce((t, n) => t + n.dur, 0);
  assert.ok(b30coverage < 4, 'bar 30 is honestly left short of full beat coverage, not padded to fit');

  // bar 31 (corrected 2026-12-21 reconciliation): the 2026-12-21 adjudication had placed an invented
  // eighth-note/triplet-eighth figure in beats 1-3 and asserted "no notation for beats 3-4 could be located
  // in the photograph at all" - a claim directly contradicted by TWO independent, dated, pre-existing
  // readings it failed to consult: docs/receipts/music-full-2026-12-20.md ("Five repeated-height heads;
  // bracketed '3' over final three... Successive triplet onsets and ⅔ duration confirmed") and docs/
  // receipts/music-review-2026-12-20.md ("A bracketed three-note triplet follows two quarter notes... its
  // three attacks are successive, spanning two beats... Timing defect resolved in this exact JSON" - i.e.
  // already correctly encoded in the pre-session song data on 2026-12-20, then lost in the 2026-12-21
  // rewrite). This test restores that twice-independently-confirmed rhythm: two quarter notes at beats 1-2,
  // then a triplet at beats 3, 3⅔, 4⅓ (each ⅔ beat, ending at beat 5, full bar covered). Both Dec-20 sources
  // are explicit that only the RHYTHM is confirmed, not the pitch ("pitch G3 not independently calibrated") -
  // so every event here stays "guess", not "verified".
  // This test locks the RHYTHM (beat positions, durations, event count, all-"guess" status) as
  // regression truth, because that is what two independent sources actually confirmed. It
  // deliberately does NOT lock a specific pitch as truth: G3 (midi 55) is only the "repeated-height
  // heads" candidate both Dec-20 sources floated, neither source certifies it, and asserting it here
  // as a hard-equality regression check would misrepresent an unconfirmed carry-over value as
  // established fact. The weaker check below (same pitch across all five events, i.e. internally
  // consistent with the "repeated-height" shape, whatever that pitch turns out to be) is the most
  // this test should claim.
  const b31 = byBar(31);
  assert.equal(b31.length, 5);
  for (const n of b31) assert.equal(n.conf, 'guess');
  assert.deepEqual(b31.map((n) => n.beat), [1, 2, 3, 3 + 2 / 3, 3 + 4 / 3]);
  const b31pitches = new Set(b31.map((n) => n.midi));
  assert.equal(b31pitches.size, 1, 'the "repeated-height" shape implies one pitch for all five events, whatever it is');
  const b31coverage = b31.reduce((t, n) => t + n.dur, 0);
  assert.ok(Math.abs(b31coverage - 4) < 1e-6, 'the full bar is now covered, matching both independent Dec-20 readings');

  // bar 34 (downgraded 2026-12-21 reconciliation): the prior pass marked a single G3 (midi 55) whole note
  // "verified". Reconciliation against Jazz/mjh-v4-stage commit 81656c4's 2026-12-19 note surfaced a third,
  // specific, conflicting independent reading never consulted at adjudication time: "the opening open
  // notehead appears on the ledger line above the bass staff, which is C4 [midi 60], with no visible flat
  // sign... a ledger-line C is natural under the four-flat key signature." That is a third pitch (after the
  // pre-session draft's F4/midi 65 guess and this adjudication's G3/midi 55), not a confirmation of either.
  // A genuinely disputed reading cannot carry 'verified' per this project's own confidence-tier discipline;
  // downgraded to 'guess' pending a fresh look at the physical book.
  const b34 = byBar(34);
  assert.deepEqual(b34, [{ bar: 34, beat: 1, midi: 55, dur: 4, conf: 'guess' }]);
});

test('melody: conflicting photo measurements stay unresolved until independent adjudication', () => {
  const mel = song.melody;
  const guesses = mel.filter((n) => n.conf === 'guess');
  assert.equal(mel.length, 90);
  assert.equal(guesses.length, 23);
  assert.deepEqual(
    guesses.map((n) => `${n.bar}:${n.beat}`).sort((a, b) => parseFloat(a) - parseFloat(b) || a.localeCompare(b)),
    [
      '4:3', '10:4', '14:2.5', '16:2', '16:3', '16:4', '17:1', '17:1.5', '17:2', '18:1', '18:3', '18:4', '20:3', '22:2', '23:1', '30:1', '30:4', '34:1',
      '31:1', '31:2', '31:3', `31:${3 + 2 / 3}`, `31:${3 + 4 / 3}`,
    ].sort((a, b) => parseFloat(a) - parseFloat(b) || a.localeCompare(b))
  );
});
