# Independent musician disagreement register — exact photographed page

21 December 2026. Read-only review of the one 768×1024 bass-clef photograph at `app/songs/all-the-things-you-are.jpg` (SHA-256 `38bb2e15279edf81ff25b132db7c8b859c66c977737cf361647457d44a2bb7d3`) against the current song data (at review start SHA-256 `7c9234006be0a3b55324b03ffc1d07c5e232df996512cb7dfe5a4465886e7d6d`, HEAD `7e15746`). Source files consulted: `docs/research/2026-12-19-bar-adjudication.md` and `docs/research/2026-12-19-release-candidate.md`. Their calibrated readings are evidence, not authority. No alternative arrangement or chord-tone plausibility was used. This receipt neither edits the song nor signs off the complete transcription.

| Event | Current data, all `verified` | Earlier direct-photo measurement | Independent disposition |
|---|---|---|---|
| Bar 23 beat 1, whole | A♯3/B♭3, MIDI 58 | A G3-space notehead centroid at y=639, against midpoint y=639.25 between A3 line y=636 and F3 line y=642.5; visible sharp yields G♯3/A♭3, MIDI 56. | **Open pitch conflict.** The two readings differ by one diatonic staff step. The photograph appears to place the head below the A3 line, consistent with the prior measurement, but a fresh calibrated measurement must settle it. Current `verified` status is unsupported while that evidence is unresolved. |
| Bar 18 beat 1 | B♭3, MIDI 58 | C4, MIDI 60, tied from bar 17 beat 3 at the same height; earlier pass identified a visible cross-barline tie. | **Open pitch and tie conflict.** The photograph shows a continuous high figure across the barline; the prior measurement supplies a testable coordinate/tie claim. Re-measure both noteheads and the slur, including system staff top-line positions. |
| Bar 18 beat 3 | D3, MIDI 50 | E3, MIDI 52, with a natural sign and centroid in E3 space, same height as beat 2. | **Open pitch/accidental conflict.** Compare the two middle notehead y-centres and the accidental glyph directly; do not settle by the chord symbol. |
| Bar 18 beat 4 | B♭3, MIDI 58 | C4, MIDI 60, centroid matching the earlier C4 notes in that staff system. | **Open pitch conflict.** Compare to bar 17 beat 3 and bar 18 beat 1 in the same system, using a single fresh staff grid. |
| Bar 20 beat 3 | B♭3, MIDI 58 | G3, MIDI 55, centroid in G3 space below the A3 line, rather than on the F3 line. | **Open register conflict of three semitones.** Re-measure the beat-3 head on the B-system fourth bar without extrapolating from neighboring notes. |

I enlarged three crops directly from the same photo for this review (temporary analytical copies only, outside the repository): bar 18 at original x=270–450/y=515–585, bar 20 at x=565–750/y=515–585, and bar 23 at x=420–575/y=610–675. Bar 18's first and fourth noteheads visibly sit above the upper staff line at a matching height; its two middle notes sit in the lower part of the staff and show distinct printed accidentals. Bar 20's third notehead sits just below its upper staff line. These direct observations strengthen the earlier coordinate-based challenges but do not replace a calibrated centroid pass. Bar 23's enlarged head overlaps the top staff line visually, so the G♯3 versus A♯3 reading is especially sensitive to locating the *centre* of the oval independent of the line. **Conservative action:** mark the five disputed installed pitch claims as unresolved while coordinate adjudication is performed; preserve the bundled melody gate closed. Any tie correction must be checked with both bars' onset and duration coverage.

## Sample of other `verified` claims

I checked bar 19's single sustained open head/tie into bar 20 and bar 29's open whole head against the photograph and prior coordinate note (bar 19 y=544.5; bar 29 y=824 against F3 line y=825.5). Their broad structure is consistent with the current data. This small sample **does not certify their exact pitch or the other `verified` events**. The earlier release-candidate document itself says many bars received only a sanity pass rather than independent per-event remeasurement. Each remaining claim needs a source-coordinate and accidental/tie/duration cross-check before a complete musician receipt.

## Systematic cross-check of the prior correction table

I compared **every explicit correction row** in `docs/research/2026-12-19-release-candidate.md` against the current event at its bar/beat, then checked the four-bar adjudication table. Five additional current `verified` events contradict that prior direct-photo correction table:

| Event | Current installed `verified` | Prior direct-photo correction | Status |
|---|---|---|---|
| Bar 10 beat 4 | A♭3, MIDI 56 | E3, MIDI 52; centroid said to be in E3 space | Unresolved pitch disagreement |
| Bar 14 beat 2½ | F3, MIDI 53 | C3, MIDI 48; centroid said to be midpoint between D3/B2 lines | Unresolved register disagreement |
| Bar 16 beat 3 | E3, MIDI 52 | F3, MIDI 53; F3-line centroid, with earlier accidental glyph shape itself uncertain | Unresolved pitch and accidental disagreement |
| Bar 16 beat 4 | B♭3, MIDI 58 | D4, MIDI 62; claimed centroid and natural sign | Unresolved register and accidental disagreement |
| Bar 22 beat 2 | B♭2, MIDI 46 | B2, MIDI 47; claimed B2-line centroid | Unresolved semitone/accidental disagreement |

These five require fresh source-coordinate adjudication and should not remain `verified` merely because the newer same-day `disagreement-register-per-event.json` agrees with the installed JSON: that register records the newer blind-reader/adjudicator chain, which did not resolve the older contradictory measurements. The former correction table's other explicit events either match the installed event (bar 5 beats 1–4, bar 15 beat 1, bar 16 beat 1, bar 20 beat 1), are already `guess` (bar 16 beat 2; bars 17, 18 beats 1/3/4, 20 beat 3, 31), or were downgraded in this mission (bar 23). The bar-19 and bar-29 four-bar adjudication entries match current data; bar 34 is `guess`. Thus this is the **complete conflict list against those two specified historical correction tables**, not a full independent verification of every other event.

One further **inferred review lead, not a proven contradiction**: current bar 18 beat 2 is E♭3 (MIDI 51), whereas the prior table describes beat 3 as E3 natural at the same vertical height as beat 2. Identical staff height can have different accidental spelling, so the sentence alone does not determine beat 2's sounding MIDI. Inspect both accidentals and key-signature carry before changing its confidence.

## Bar 31 and source limits

The photographed bracket supports two quarters at beats 1 and 2 followed by three successive quarter-triplet attacks at 3, 3⅔, 4⅓. The current data marks all five pitches `guess`; this is appropriate because the rhythm evidence does not prove G3. The whole-bar rest in bar 36 is explicit in the current draft. The exact photo is the only source available; no independent full 36-bar pitch/rest/tie/accidental/onset/duration certification is claimed. This receipt is a disagreement register, **not a passing release receipt**.

## Final candidate recheck — hold

Rechecked the song file at SHA-256 `edb4900e586b923448d36c4eaa20a5704e9316156c0bab9dc87c0d4b46e965d9` against all ten rows above (integration candidate digest supplied by builder: `64d64a321dc43b1b6ef2a8279f58acede084528ec9d78916640a4c6cd0e7272c`). Each event still has its documented installed MIDI pitch and onset, and each now has `conf: "guess"`. No competing historical pitch was substituted. This removes the unsupported `verified` claims but does **not** adjudicate the disagreements or certify the remaining events. The complete photographed melody and independent note-by-note coverage remain open; bundled right-hand teaching guidance must stay gated and the release remains **hold**.
