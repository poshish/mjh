> **SUPERSEDED**: see `docs/research/2026-12-19-release-candidate.md` for the current, reconciled state of the melody transcription and release QA. This file is kept for history only.

# Bar 19, 23, 29, 34 adjudication — 19 December 2026

Requested by the owner after `docs/research/2026-12-19-melody-adjudication.md` (an independent,
different-provider read-only review) flagged these four bars as unresolved. This is a fourth
independent pass, done directly against the primary-source photo
(`app/songs/all-the-things-you-are.jpg`) with freshly calibrated staff-line pixel coordinates for
each system, not by inference from the chord symbols (per the owner's explicit instruction not to
infer missing notes from chords or another arrangement).

Method: for each bar, the 5 staff-line y-centres of its system were re-measured from scratch via a
per-row dark-pixel-count scan (not reused from an earlier pass, to avoid propagating an earlier
calibration error), then each notehead's own ink centroid was measured the same way and compared
against the calculated line/space grid (half the line-spacing per diatonic step).

| Bar | Before this pass | Direct photo re-measurement | After |
|---|---|---|---|
| 19 | Bb3 half (beat 1) + Bb3 quarter (beat 3), both `guess`, beat 4 uncovered | One open notehead (no stem = whole note) with an explicit flat, centroid y=544.5 vs the calibrated B3-space midpoint — i.e. **Bb3**, tied via a slur across the whole bar into bar 20 beat 1 (already Bb3 in the data). A whole note correctly fills all 4 beats; the old two-onset split was simply wrong. | One whole-bar event, Bb3, `verified` |
| 23 | G#3/Ab3 (midi 56) whole, `verified`, but an earlier pass had leaned toward A#3 without resolving it | Third independent measurement: notehead centroid y=639 vs the freshly calibrated space midpoint between the A3 line (636) and F3 line (642.5) = 639.25 — a near-exact match for the **G3 space**, sharped by the visible accidental = G#3/Ab3. The earlier "maybe A#3" lean is not supported by this calibration. | Unchanged (midi 56), confidence re-confirmed, not just carried over |
| 29 | F3 whole, `guess`; the prior reconciliation claimed no coherent notehead was visible at all | That claim was a mis-cropped x-range: the actual bar starts well after the system's clef-and-key-signature glyphs, which an earlier pass had mistaken for bar content. Re-cropped at the correct x-range, there is a clean open notehead straddling the F3 line, centroid y=824 vs the F3 line at 825.5. | F3 whole, `verified` |
| 34 | Db4 half (beat 1) + F3 half (beat 3), both `guess` | Note 1: centroid y=893.5. Against this system's ledger-line grid (C4 ledger=903.0, E4 ledger=896.5, F4 space=893.25), the centroid sits almost exactly on **F4**, not Db4 (899.75 off by ~6px) and not the independent adjudication's C4 guess (903, off by ~9.5px, clearly too far). A genuine ledger-line-count ambiguity remains between E4 and F4 (the engraved ledger line passes through the lower part of the oval rather than its exact centre), so this stays a `guess` — now at the better-supported pitch. Note 2: centroid y=912.5, almost exactly the G3 space midpoint (913.25) between the top line (910) and F3 line (916.5) — not *on* the F3 line as the earlier eyeball read had it. | Note 1: F4 (midi 65), still `guess`. Note 2: G3 (midi 55), `verified` |

## What this does and doesn't settle

This resolves the four specific disputes the owner asked about, each against the photo directly,
not against the chords (bar 34's candidates — C4/Db4/F4/G3 — are all plausible extensions over the
Eb7 in that bar, so chord-tone plausibility was deliberately not used to break the tie; only the
measured pixel geometry was).

It does **not** make the 91-event draft a playable transcription. `melodyStatus` is still unset and
`selectMelodySource()` (`app/src/melody-source.js`) still returns nothing for it: most other bars in
the draft still carry an unreviewed `guess`, and nobody has re-checked the whole 36-bar sequence
against the page end to end since this pass only targeted the four bars that were actually in
dispute. That full pass — and a second independent reader, and an audio playback check — remains the
real gate before `melodyStatus: 'transcribed'` is set, exactly as the adjudication doc and the
melody-source gate itself require.

Verified/guess counts after this pass: 68 verified, 23 guess, 91 events total (down from 92: bar
19's two mis-split onsets became one correctly-durationed whole note).
