# v4 melody critique — independent re-derivation from the photo

Reviewer: expert-musician agent, independent of the original v4 transcription. Method: cropped
`app/songs/all-the-things-you-are.jpg` with Python/PIL, upscaled 6–22×, overlaid numerically-derived
staff-line y-coordinates (re-measured per system, not reused from the v4 doc) as colored gridlines,
and read notehead centers against those lines. Where useful I also took pixel centroids of dark
regions to cross-check the visual read. I treated the v4 doc's own bar-by-bar table as a hypothesis
to test, not as ground truth.

**Bottom line up front: this transcription is NOT yet releasable as `verified` where claimed.** The
calibration/method is sound and most of the `verified`-flagged whole notes and static-repeat bars
check out, but I found a serious, systematic misreading in the bridge (bars 21–22) — not a one-line
slip but a wrong letter-name and register across a whole tied figure — plus a confirmed rhythm error
in bar 13, confirmed register error in bar 29, and a missed rest symbol in bar 36. See verdict at the
bottom.

## 1. Bars 13–22 and 33–34 (flagged as "lighter treatment")

This flag was justified — I found real errors here, not just unconfirmed guesses.

- **Bar 13**: v4 guessed "only one notehead clearly isolated... rhythm uncertain," defaulting to a
  single 4-beat C3. My crop (gridlines at A3/F3/D3/B2/G2 = y 458/464/470.5/477/483) clearly shows
  **four separate quarter-notehead blobs**, all at identical height, centered in the space between
  the D3 and B2 lines = **C3 ×4**, exactly matching the piece's other static-repeat bars (3, 5, 11,
  27, 31). This is a straightforward rhythm correction: 4 quarters, not 1 long note.
- **Bar 14** (Am7b5→D7b9): this one needs real rework, not just a label fix. Close inspection shows
  **5 notes**, and the pitches v4 assigned are off:
  - Beat 1: filled notehead centered on the D3 line → **Db3** (key-sig default, no accidental) — v4
    had this right.
  - Beat 2 (beamed 8th pair): the **natural sign's crossbars sit at the D3-line height**, directly
    over the *first* beamed notehead (also on the D3 line) — so the natural cancels the first note to
    **D3 natural**, not E3. v4's "E3 natural, verified" mislabels which letter got the accidental.
    The *second* beamed note is clearly higher, centered in the space between D3 and F3 (no
    accidental shown) — by the project's own "B/E/A/D key-sig rule," a note in that space with no
    accidental is unusual (E defaults flat), so this is most plausibly **F3** on the line just above,
    read slightly low by the blur, matching v4's F3 guess, OR **Eb3** (the default, and a clean b5
    chord tone of Am7b5) if it truly centers in the space. Either way, the explicit-natural note is D
    natural, not E — correct that part of the table before anything else.
  - Beats 3–4: the two remaining noteheads are packed close together near the end of a narrow bar,
    both centered in the space between D3 and B2 = **C3**, not "E3 (carried) then C3" as v4 has it. I
    did not see a tie mark into beat 3, so "carried" for beat 3 looks like an assumption, not a read.
  - **Net: bar 14 needs a full re-pass**, not just an accidental fix.
- **Bar 17** (Am7): v4 read 2 notes (Bb3 half tied to Bb3 quarter, beat 4 a rest). I measured **3
  notes**: a dotted note in the Bb3 space, a second note with a turn/mordent-like squiggle sitting
  lower (around the F3 line — not a chord tone of Am7, worth a second look, see §7), and a tied
  open half note back at Bb3. v4 undercounted the notes in this bar.
- **Bars 21–22** (F#m7b5 → B7b9): **this is the single biggest finding of this critique.** v4's table
  reads bar 21 as "E3 half note (natural) tied, E3 carried quarter" into bar 22 beat 1. My pixel
  measurements (validated against the system's own independently-correct bar 23 G#3 reading, which
  matches v4 exactly using the same gridlines — so the calibration is not the problem) show:
  - Bar 21 note 1 (dotted): has its **own natural sign**, centered at the **A3 line** → A natural,
    not unmarked Ab3 and not E3.
  - Bar 21 note 2: also natural-signed, same A3-line height, with the same ornament squiggle as bar
    17's odd note — **A natural** again (plausibly a repeated/ornamented tone, not a different pitch).
  - Bar 21 note 3 (open half note, tied across the barline): centered **on the A3 line**, no new
    accidental needed (same letter+octave as the preceding naturalized note within the same bar) →
    **A3**, tied.
  - Bar 22 beat 1 (the tied continuation): sits at the same A3-line height — **A3**, not E3.
  - Beats 2–4 of bar 22 (C3 / B2-natural / B3-circled-natural) check out fine against v4's table —
    only beat 1's letter/register is wrong.
  - Musically this correction makes far more sense: F#m7b5 = F#-A-C-E, so a static/ornamented **A
    natural (the b3)** held through the bar, tying into the B7b9 bar, is a clean chord-tone figure —
    much more plausible than v4's claimed E3 (the b7 of F#m7b5, fine in principle, but the pixel
    evidence does not support it at all; the notes are unambiguously up at the top line, not down in
    the E3 space four lines lower). This is not a one-step slip, it's a different letter and a
    register away from what's on the page — re-verify the whole bridge opening before trusting it.
- **Bars 33–34**: v4 flagged these "not closely re-examined" and guessed Bb3/C4/Db4(leap)/Bb3/Ab3 for
  the two bars. My crop shows **four ascending quarter notes filling all of bar 33**: two notes at
  the same height on the D3 line (**Db3, Db3** — default flat), then a note at the F3 line (**F3**),
  then a note in the space above the top line (**Bb3**) — i.e. **Db3-Db3-F3-Bb3**, an ascending
  arpeggio through Bbm7's own chord tones (b3-b3-5th-root). The barline comes right after this
  4th note, and bar 34 opens with a note on a high ledger line (consistent with v4's Db4 guess) then
  a further note around the F3 line. v4's guessed Bb3/C4/Db4 opening for bar 33 does not match what's
  on the page — this bar needs re-transcription from my reading, and bar 34 needs a fresh pass too
  (I did not fully resolve its later beats to pixel certainty).

## 2. Bar 20 beat 4 / bar 22 beat 4 — the "circled natural"

Resolved, and it's exactly what it looks like: in both spots the mark is an ordinary **natural sign
(♮) that has been hand-drawn-circled** by whoever annotated this copy, almost certainly to flag a
tricky accidental for a player — not a special or ambiguous notation. Pixel positions:
- Bar 20 beat 4: notehead centered in the space above the A3 (top) line, with the circled natural →
  **B3** (natural, cancelling the key-sig's default Bb). Confirms v4's guess; upgrade to verified.
- Bar 22 beat 4: same figure, same reading, **B3** natural, circled for emphasis. Confirms v4's guess;
  upgrade to verified.

While in this area I also re-checked bar 20 beats 1–3, since the corrected bar 21/22 finding above
made me distrust nearby readings:
- Beat 1 (tied in from bar 19): confirmed **Bb3** (space above top line) — matches v4.
- Beat 2 (natural + note on the B2 line): confirmed **B2 natural** — matches v4, verified.
- Beat 3: v4 guessed Bb3 ("not re-examined"). My measurement puts this notehead's center essentially
  **on the F3 line**, nowhere near Bb3's height — likely **F3** (no accidental shown, consistent with
  F not being altered by the key signature). Against the bar's GMaj7 chord (G-B-D-F#), F-natural is
  *not* the expected major 7th (F#) and isn't a plain chord tone — flagged below in §7 as a spot that
  is visually clean but musically worth a second look (could be a deliberate chromatic passing tone,
  or could mean I'm missing a sharp that's gone very faint in the scan).

## 3. Bar 29 — Ab3 vs G3

v4 flagged this as borderline and went with Ab3 "on pattern grounds." My pixel centroid for the
whole note lands almost exactly on, or very slightly above, the **F3 line** — i.e., consistent with
**F3** (and if anything slightly inconsistent with Ab3, which sits a full line-and-a-half higher, at
the top line). Against DbMaj7 (Db-F-Ab-C), F3 is a clean chord tone (the 3rd), which is at least as
musically plausible as Ab3 was. **I'm overriding the "Ab3 on pattern grounds" guess — the photo
evidence points to F3, not Ab3, and definitely not G3.** This should be re-measured once more by the
lead before locking it in, since it's a step away from both of the previously-considered options, but
Ab3 (the researcher's final pick) looks like the least-supported of the three candidates.

## 4. Bar 36 — "no notehead visible"

v4 said no notehead is visible and inserted a placeholder Ab3 whole note, flagging it for a human
decision. **I can resolve this one cleanly: there is no notehead because this bar is a notated whole
rest.** Zoomed on the bar, there's a solid black rectangular block hanging from the underside of the
staff's 3rd line from the top — the standard engraving position for a whole-bar rest regardless of
clef. This is not an absence of data, it's explicit notation: **bar 36 has no melody, by design**
(consistent with v4's own "vamp/tag ending" guess). The data model should represent this bar as a
rest (no melody note-event, or an explicit rest marker if the schema supports one), not as a
placeholder pitch. Do not ship a fabricated Ab3 note here.

## 5. Bar 2 vs. bar 10 — the P4-transposition claim

**Independently confirmed.** Re-measuring bar 10 beat 1 against the given system-2 staff lines
(365.5/371.5/378.5/384.5/391.5 for A3/F3/D3/B2/G2), the dotted half note's hollow ring is centered
**exactly on the A3 (top) line** — i.e. **Ab3**, not F3 (which a literal "transpose bar 2 down a
perfect 4th" would require, since bar 2 opens on Bb3, the root of Bbm7). Beat 4 of bar 10 (E3) also
checks out, centered in the space between F3 and D3. So: v4's headline finding stands. Bar 10 mirrors
bar 1/9's scale-degree role (the b3 of the local ii chord) rather than literally transposing bar 2's
pitches down a 4th. The existing "A1/A2 transpose down a P4" test is testing something that isn't
true of the real tune and needs to be redesigned, not patched — agreed with v4's recommendation.

## 6. Bars 6–8 — octave correction (B3 not B4, E3 not E4)

**Independently confirmed**, and I also re-checked bar 6 beat 1 while I was in there since my first
numeric centroid pass (which happened to include stem pixels) looked suspicious:
- Bar 6 beat 1: confirmed **F3**, centered on the F3 line (v4 verified reading holds; my first
  automated centroid was thrown off by stem pixels — the clean visual crop with gridlines matches v4).
- Bar 6 beat 2 (natural + half note): centered in the space **above the top line**, i.e. **B3** (B
  natural cancelling the key sig's default Bb) — this is only one ledger-position above the staff,
  nowhere near B4 (which would need a full additional ledger line above that). v4's octave correction
  from the old B4 guess to B3 is correct.
- Bars 7–8 (CMaj7, tied whole note with natural sign): centered in the space between the F3 and D3
  lines = **E3** (natural cancelling the key sig's default Eb). Again clearly one register below
  where B4-style old guess would place a "high" E — v4's E3 correction (down from the old E4) is
  correct.

## 7. Additional spot-checks (my own selection, beyond the flagged items)

- **Bar 1** (Fm7): whole note dead-center on the A3 top line → **Ab3**. Matches v4, verified.
- **Bar 4** (AbMaj7): beat 1 and beat 4 both land on the A3 line (**Ab3**), beat 2 is clearly up on a
  ledger line above the staff (**C4**). The "flag-like mark" on beat 4 is, as v4 concluded, just an
  ink artifact — it has no analog on the otherwise-identical beat 4 shape and doesn't change the
  reading. Matches v4, verified.
- **Bar 9** (Cm7): whole note with flat sign, centered on the D3 line → **Eb3**. Matches v4, and
  confirms the bar1→bar9 Ab3→Eb3 parallel (both exactly a P4 down) that v4 used as calibration.
- **Bar 23** (EMaj7): used this one to validate my own gridline calibration against v4's independent
  pixel work, since v4's reasoning here is unusually well-documented. My crop agrees: the open
  notehead centers in the space between the F3 and A3 lines (G3 space), raised by the explicit sharp
  to **G#3/Ab3**, one octave below the old (wrong) data's Ab4. The fact that this matched v4 exactly,
  using gridlines I derived completely independently, is what gave me confidence that the much bigger
  discrepancy I then found in bars 21–22 is real and not a calibration artifact on my end.
- **Bar 26** (Bbm7): visible beat matches the Ab3/Bb3 shape of bar 2 as expected. Consistent with v4.
- **Bar 31** (Cm7 triplet): confirmed — 5 noteheads, all centered in the space between F3 and D3 lines
  (**Eb3**), with a "3" bracket over the last three. Exactly matches v4's reading (2 quarters + a
  quarter-note triplet, all Eb3). Verified.
- **Bar 35** (final cadence): whole note dead-center on the A3 line → **Ab3**. Matches v4, verified.

### Musically-bizarre-but-visually-clean flags
- **Bar 20 beat 3 (and by extension, possibly similar spots in bars 17–18)**: the corrected F3
  reading against GMaj7 is a chromatic non-chord-tone (expected major-7th would be F#, needing an
  explicit sharp I don't see on the page). This could be a genuine colorful passing tone in a bridge
  full of chromatic motion, or it could mean a sharp has faded/is being missed in the scan at this
  resolution. Worth a second look at higher scan quality if available, but I'd lean toward trusting
  the photo (F natural) over "fixing" it to the expected chord tone, since the bridge already shows
  other deliberate chromaticism (e.g. bar 14's D-natural/Db figure).
- **Bar 17's second note** (the one with the turn/mordent squiggle, read near F3 against an Am7
  chord): F is not a chord tone of Am7 (A-C-E-G). Given the ornament mark attached to it, this reads
  more like a decorative neighbor/turn figure than a "wrong" chord tone — flagging for awareness, not
  as an error.

## Verdict

**Not yet releasable as `verified` where currently claimed.** The method (numeric staff-line
calibration + zoomed crops) is sound and most of the piece's `verified` tags hold up under
independent re-measurement (bars 1, 4, 9, 10, 23, 26, 29's general chord tones, 31, 35, the bars 6–8
octave corrections, and the bar-2-vs-10 transposition finding all check out or are now confirmed).
But this pass surfaced:
1. A confirmed rhythm error (bar 13: 4 static quarters, not 1 long note),
2. A confirmed, nontrivial pitch/register error spanning two full bars (21–22 beat 1: A3, not E3 — a
   different letter and a register away, not a one-line slip),
3. A likely register correction in bar 29 (toward F3, away from the "Ab3 on pattern grounds" guess),
4. A missed rest symbol in bar 36 that should replace the placeholder Ab3,
5. An unresolved, needs-another-pass bar 14 (right note count, wrong accidental assignment and likely
   wrong beat-3/4 pitches),
6. An undercounted bar 17 (3 notes, not 2), and
7. Two bars (33–34) whose existing "not closely re-examined" guesses don't match the photo at all —
   bar 33 is most likely an ascending Db3-Db3-F3-Bb3 arpeggio through Bbm7, not the Bb3/C4/Db4 figure
   on file.

Recommend: fix bars 21–22 and 36 immediately (highest confidence, highest impact — 21/22 in
particular should not ship as `verified` in its current form), then do a dedicated second pass on
bars 13–14, 17, 20 (beat 3), 29, and 33–34 before any of those bars are labeled `verified`. The
totals in the v4 doc (87 events, 48 verified / 39 guess) will need updating once these are patched —
bar 36 alone should probably drop from "guess" to a rest (no pitched event), and bar 13 gains events
(1 → 4) rather than changing in confidence label.
