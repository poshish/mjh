# v4 melody transcription — direct read of the lead-sheet photo

Source: `app/songs/all-the-things-you-are.jpg`, bass clef, key signature 4 flats (Bb Eb Ab Db),
4/4, 9 staff systems × 4 bars = 36 bars. Method: crop the original JPEG tightly around 1–2 bars
at a time with Python/PIL, upscale 6–16×, overlay horizontal guide lines at the five staff-line
y-centers (and ledger-line continuations) for that system, then read the notehead position
against the guide lines. Accidental logic used throughout: **B, E, A and D are flatted by the
key signature by default; an explicit natural/flat glyph is only ever needed on one of those four
letters (never on C, F or G, which the key signature never alters)**. This was the single most
useful disambiguator — whenever a notehead's line/space position was borderline between two
adjacent readings, whether the engraver had to draw an accidental (or not) pins down which of
the two it must be.

Where a reading is flagged **verified**, I isolated that notehead's y-pixel span with numeric
column scans (not just eyeballing a zoomed crop) and it matched a staff position unambiguously.
Where flagged **guess**, I read it from a clean zoomed crop with guide lines but did not also
cross-check with a numeric pixel scan — confidence is reasonable but not pixel-certified. A
handful of bars (notably 17–22 and 33–34) got comparatively little time versus the rest; see the
"what's still uncertain" section.

## Bar-by-bar table

| Bar | Chord | Beat | Pitch | Dur(beats) | Tie? | Accidental seen? | Conf | Note |
|---|---|---|---|---|---|---|---|---|
| 1 | Fm7 | 1 | Ab3 | 4 | – | none (key-sig default) | verified | whole note sits exactly on the top staff line |
| 2 | Bbm7 | 1 | Bb3 | 3 (dotted half) | – | none | verified | space above top line |
| 2 | Bbm7 | 4 | Ab3 | 1 | – | none | verified | back on the top line |
| 3 | Eb7 | 1–4 | Bb3 ×4 | 1 each | – | none | verified | 4 quarters, identical height — static common tone |
| 4 | AbMaj7 | 1 | Ab3 | 1 | – | none | verified | |
| 4 | AbMaj7 | 2 | C4 | 2 | – | none | verified | **this resolves the project owner's open question**: the ring is centered exactly on the first ledger line above the staff (pixel-measured, not a courtesy mark) — it's a genuine half note, C4, not an ornament. The small ink mark the owner flagged at the original (mis-read) spot was a red herring; once correctly located two staff-positions higher than first assumed, the notehead itself is unambiguous. |
| 4 | AbMaj7 | 4 | Ab3 | 1 | – | none | verified | back on the top line — the "flag-like" mark attached to its upper-right is **not** a flag (confirmed against the structurally-identical bar 12, whose equivalent note has no such mark and is a plain quarter); most likely an ink blot/paper artifact. Treated as a plain quarter note. |
| 5 | DbMaj7 | 1–4 | F3 ×4 | 1 each | – | none | guess | static repeat, matches the piece's recurring pattern (pattern-matched to bars 3/11/27/31, not independently pixel-verified) |
| 6 | Dm7→G7 | 1 | F3 | 1 | – | none | verified | |
| 6 | Dm7→G7 | 2 | B3 | 2 | – | natural (♮) | verified | explicit natural before an open (half) notehead in the space above the 2nd staff line — restores B natural, 3rd of G7 |
| 6 | Dm7→G7 | 4 | G3 | 1 | – | none | verified | |
| 7 | CMaj7 | 1 | E3 | 4 | → bar 8 | natural (♮) | verified | tied whole note; natural restores E natural (3rd of CMaj7) against the key sig's Eb. **Octave-corrected from the prior transcription's E4/midi64 — the photo puts it a full octave lower, E3/midi52.** |
| 8 | CMaj7 | 1 | E3 | 4 | ← bar 7 | (carried from tie) | verified | same pitch, tie continuation |
| 9 | Cm7 | 1 | Eb3 | 4 | – | flat (courtesy) | verified | redundant/courtesy flat, same as key sig default |
| 10 | Fm7 | 1 | Ab3 | 3 (dotted half) | – | none | verified | **does not mirror bar 2's root (Bb3→F3 would be the naive P4-down expectation)** — pixel-measured center sits exactly on the top line, Ab3, i.e. the b3 of Fm7, mirroring bar 1's Ab3 rather than bar 2's root. |
| 10 | Fm7 | 4 | E3 | 1 | – | (none seen in this quick pass) | guess | |
| 11 | Bb7 | 1–4 | E3 ×4 | 1 each | – | natural on 1st | verified | static repeat; natural restores E natural (vs. key-sig Eb) |
| 12 | EbMaj7 | 1 | E3 | 1 | – | natural | verified | |
| 12 | EbMaj7 | 2 | C4 | 2 | – | none | verified | same "C4 peak" motif as bar 4 |
| 12 | EbMaj7 | 4 | F3 | 1 | – | none | verified | no accidental present ⇒ by the B/E/A/D rule this must be F (not E) |
| 13 | AbMaj7 | 1 | C3 | 4 | – | none | guess | only one notehead clearly isolated in the bar; narrow bar width suggests a single long note rather than 4 static quarters — **rhythm here is uncertain, see note below** |
| 14 | Am7b5→D7b9 | 1 | Db3 | 1 | – | none (key-sig default) | guess | |
| 14 | Am7b5→D7b9 | 2 | E3 | 0.5 | – | natural | verified | beamed 8th pair, first note |
| 14 | Am7b5→D7b9 | 2 | F3 | 0.5 | – | none | guess | beamed 8th pair, second note |
| 14 | Am7b5→D7b9 | 3 | E3 | 1 | – | (carried) | guess | |
| 14 | Am7b5→D7b9 | 4 | C3 | 1 | – | none | guess | |
| 15 | GMaj7 | 1 | A3 | 4 | → bar16 | natural | verified | whole note on the top line, natural restores A natural vs. key-sig Ab |
| 16 | GMaj7(cont.) | 1 | A3 | 1 | ← bar15 | (carried) | verified | tie continuation |
| 16 | GMaj7(cont.) | 2 | Bb3 | 1 | – | none | guess | |
| 16 | GMaj7(cont.) | 3 | C4 | 1 | – | none | guess | |
| 16 | GMaj7(cont.) | 4 | D4 | 1 | – | none | guess | pixel-measured ring center but not cross-checked a second way |
| 17 | Am7 | 1 | Bb3 | 2 | – | none | guess | half note, space above top line |
| 17 | Am7 | 3 | Bb3 | 1 | → (same pitch) | none | guess | tied continuation of the half note; beat 4 of this bar is most likely a rest (bar is visually narrow, consistent with only 3 beats of sounding note) |
| 18 | D7 | 1 | F3(E♯3) | 1 | – | sharp (♯) | guess | sharp before a note in the E-space — written as E♯, sounding identical to F3 |
| 18 | D7 | 2 | E3 | 1 | – | natural | verified | half-step chromatic resolution from the E♯ just before it |
| 18 | D7 | 3 | F3 | 1 | – | (not re-examined closely) | guess | |
| 18 | D7 | 4 | G3 | 1 | – | (not re-examined closely) | guess | |
| 19 | GMaj7 | 1 | Bb3 | 2 | → bar20 | flat (courtesy) | guess | |
| 19 | GMaj7 | 3 | Bb3 | 1 | ← continuation | (carried) | guess | |
| 20 | GMaj7(cont.) | 1 | Bb3 | 1 | ← bar19 | (carried) | guess | |
| 20 | GMaj7(cont.) | 2 | B2 | 1 | – | natural | verified | |
| 20 | GMaj7(cont.) | 3 | Bb3 | 1 | – | (not re-examined) | guess | |
| 20 | GMaj7(cont.) | 4 | B3 | 1 | – | circled natural (emphasis mark) | guess | lowest-confidence note in the piece — the circled accidental is unusual and I did not fully resolve its exact pitch |
| 21 | F#m7b5 | 1 | E3 | 2 | – | natural | guess | half note, tied |
| 21 | F#m7b5 | 3 | E3 | 1 | → bar22 | (carried) | guess | |
| 22 | B7b9 | 1 | E3 | 1 | ← bar21 | (carried) | guess | |
| 22 | B7b9 | 2 | C3 | 1 | – | none | guess | |
| 22 | B7b9 | 3 | B2 | 1 | – | natural | verified | |
| 22 | B7b9 | 4 | B3 | 1 | – | circled natural | guess | same unusual circled-accidental figure as bar 20 beat 4; low confidence |
| 23 | EMaj7 | 1 | Ab3(G#3) | 4 | → bar24 | sharp | verified | **pixel-measured**: ring center sits in the space just above the 2nd staff line = G3 raised by the explicit sharp = G#3, enharmonic Ab3. **Octave-corrected from the prior transcription's Ab4/midi68 — this is Ab3/midi56, one octave lower.** G# is the major 3rd of EMaj7. |
| 24 | C+7 | 1 | Ab3(G#3) | 4 | ← bar23, → bar25 | (carried) | verified | pixel-measured, same ring position as bar 23; G#/Ab is the #5 of C+7 |
| 25 | Fm7 | 1 | Ab3 | 4 | ← bar24 (enharmonic) | (carried, now spelled Ab) | verified | mirrors bar 1 exactly; tie continues through the enharmonic respelling |
| 26 | Bbm7 | 1 | Bb3 | 3 | – | none | verified | identical shape to bar 2 (A3 = A1 restated) |
| 26 | Bbm7 | 4 | Ab3 | 1 | – | none | verified | |
| 27 | Eb7 | 1–4 | Bb3 ×4 | 1 each | – | none | verified | identical to bar 3 |
| 28 | AbMaj7 | 1 | Ab3 | 1 | – | none | verified | identical to bar 4 |
| 28 | AbMaj7 | 2 | C4 | 2 | – | none | verified | |
| 28 | AbMaj7 | 4 | Ab3 | 1 | – | none | verified | |
| 29 | DbMaj7 | 1 | Ab3 | 4 | – | none | guess | whole note at/near the top line; pixel scan was borderline between the line (Ab3) and the space just below it (G3) — leaning Ab3 on pattern grounds (every A-ish section so far opens on Ab3) but flagging it |
| 30 | Dbm7 | 1 | Ab3 | 3 | – | none | guess | dotted half, top line |
| 30 | Dbm7 | 4 | F3 | 1 | – | none | guess | |
| 31 | Cm7 | 1 | Eb3 | 1 | – | none | verified | |
| 31 | Cm7 | 2 | Eb3 | 1 | – | none | verified | |
| 31 | Cm7 | 3 | Eb3 | 0.667 | – | triplet bracket | verified | **the triplet the owner asked about**: a bracket marked "3" sits over the last 3 of 5 otherwise-identical noteheads, i.e. 2 plain quarters followed by a quarter-note triplet (3-in-the-space-of-2 beats), all on the same pitch, Eb3 (b3 of Cm7, no accidental needed since E defaults flat) |
| 31 | Cm7 | 3 | Eb3 | 0.667 | – | (same triplet) | verified | |
| 31 | Cm7 | 3 | Eb3 | 0.667 | – | (same triplet) | verified | |
| 32 | Bo7 | 1 | Ab3 | 3 | – | none | guess | dotted half, top line, same family shape as bars 2/10/26/30 |
| 32 | Bo7 | 4 | G3 | 1 | – | none | guess | |
| 33 | Bbm7 | 1 | Bb3 | 1 | – | (not closely re-examined) | guess | |
| 33 | Bbm7 | 2 | C4 | 1 | – | (not closely re-examined) | guess | |
| 33 | Bbm7 | 3 | Db4 | 2 | – | (not closely re-examined) | guess | half-note leap up, same "ledger C/Db peak" family as bars 4/12/28 |
| 34 | Eb7 | 1 | Bb3 | 2 | – | (not closely re-examined) | guess | |
| 34 | Eb7 | 3 | Ab3 | 2 | – | (not closely re-examined) | guess | descent back toward the tonic |
| 35 | AbMaj7 | 1 | Ab3 | 4 | – | none | verified | **final cadence** — pixel-measured, ring center on the top line. The tune resolves home to Ab3, the same pitch that opened bar 1. |
| 36 | Gm7b5→C7b9 | 1 | Ab3 | 4 | – | n/a | guess | **no notehead is visible in this bar at all** — it reads as a blank/vamp bar under the turnaround chords (possibly an ending tag with no melody, or a repeat-and-fade indication). I filled in a placeholder sustained Ab3 so every bar has a data-model entry; this is the single lowest-confidence entry in the whole transcription and should be treated as "needs a decision from a human," not a transcribed fact. |

## What's still genuinely uncertain (please re-check before fully trusting)

- **Bar 13**: I could only clearly isolate one notehead in a visually narrow bar; the "4 static quarters" reading used elsewhere in the piece may not apply here. Rhythm is a guess.
- **Bars 17–22 (most of the bridge) and 33–34**: I verified the accidentals and a few key notes (the natural signs, the tied half-notes' starting pitch) pixel-by-pixel, but did not cross-check every single passing note numerically — these got one visual pass each rather than the two-pass treatment bars 1–12 and 23–32 got. Pitches are plausible and internally consistent (they follow the B/E/A/D accidental rule) but carry real risk of a one-line/one-space slip.
- **Bar 20 beat 4 and bar 22 beat 4**: both have an unusual circled-natural accidental mark I did not fully resolve. Flagged low confidence.
- **Bar 29**: borderline between Ab3 (top line) and G3 (space just below) in the pixel scan — went with Ab3 on strong pattern grounds (matches bars 1/25) but this is a judgment call, not a clean read.
- **Bar 36**: no melody notehead found at all. The Ab3 whole-note entry is a placeholder, not a transcription — flagged `guess` and should be revisited (possibly this bar has no melody by design, e.g. a vamp/tag, and the data model may need to allow a bar with only a rest).

## Comparison against my calibration (bars 1–4) vs. the project owner's prior read

All four of the owner's bars 1–4 readings matched exactly, with one clarification: bar 4 beat 4's
"flag/ornament" mark is not a flag or ornament — the half note two beats earlier (beat 2) is the
genuine new information (C4, pixel-confirmed), and the mark on beat 4's note is best read as an
ink artifact (confirmed by comparing against the un-marked, structurally identical note in bar 12).

## Where this transcription disagrees with the previous (v3) data, and why

- **Octave corrections** (same pitch class, one octave lower than previously guessed): bar 6 beat 3
  (B3 not B4), bars 7–8 (E3 not E4), bars 23–24 (Ab3/G#3 not Ab4). These were all pixel-measured
  against the known staff-line positions, not estimated by eye, so I'm confident in the direction
  of this correction even though some surrounding bars are lower-confidence.
- **The strict "A2 is A1 down a perfect 4th" assumption baked into the old test does not hold
  note-for-note.** Some pairs do match it (e.g. bar 1 → bar 9, Ab3 → Eb3, exactly a P4 down —
  both are the b3 of the local ii chord). Others don't: bar 2's Bb3 (the root of Bbm7) is answered
  in bar 10 not by F3 (the root of Fm7, which would complete the transposition) but by Ab3 again
  (the b3, matching bar 1/9's scale-degree role rather than bar 2's). I verified bar 10 beat 1's
  pitch by direct pixel measurement, so this isn't a misread — the real tune's sequence isn't a
  mechanical transposition of every note, it preserves some scale-degree relationships (b3 of the
  ii chord) more than others (root of the ii chord). This means the existing P4-transposition test
  will fail against a truthful transcription and will need to be redesigned, not patched.

## New totals (for the lead to update `melody.test.mjs`)

- Total note-events: **87** (was 39 — this transcription resolves rhythm at the eighth-note/triplet
  level in several bars rather than treating every bar as 1–2 long notes, which is why the count is
  much higher, not because notes were invented).
- `verified`: **48**
- `guess`: **39**
- The hard-coded "A1/A2 down a P4" pitch-class check (test 3) does not hold universally against the
  photo — see above. It should be re-scoped to only the specific bar-pairs that are actually meant
  to transpose, or dropped in favor of checking against this document directly.
