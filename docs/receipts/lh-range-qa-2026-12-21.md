# Independent LH range QA — 21 December 2026

Read-only engine review of the existing `wip/two-hand-integration` working tree. Observed mission snapshot: `69ebff58f59efa27d15506173d76dfbbba37a6570de6c07628d9efb8291be410`. Recompute after any source change. Source: `loadSong`, all 39 chord events (36 bars, split bars included), 13 selectable key spellings (`C, Db, D, Eb, E, F, F#, Gb, G, Ab, A, Bb, B`), `leftHandShell(ev,key,role)`, and `sliderRange(position)`. No bundled RH melody was used in this measurement.

Each cell is **out-of-window LH MIDI targets / total LH targets**. Root uses 39 targets per key; the pairs use 78. A pair with one inaccessible target cannot be played exactly on the selected 37-key Reface window.

| Slider / physical window | LH | C | Db | D | Eb | E | F | F# | Gb | G | Ab | A | Bb | B |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| -2 (12–48) | Root | 0/39 | 0/39 | 0/39 | 0/39 | 0/39 | 0/39 | 0/39 | 0/39 | 0/39 | 0/39 | 0/39 | 0/39 | 0/39 |
| -2 (12–48) | Root + 3 | 7/78 | 5/78 | 8/78 | 7/78 | 9/78 | 10/78 | 10/78 | 10/78 | 9/78 | 6/78 | 10/78 | 11/78 | 10/78 |
| -2 (12–48) | Root + 5 | 18/78 | 16/78 | 20/78 | 18/78 | 22/78 | 19/78 | 21/78 | 21/78 | 23/78 | 18/78 | 20/78 | 17/78 | 19/78 |
| -2 (12–48) | Root + 7 | 28/78 | 27/78 | 32/78 | 33/78 | 34/78 | 31/78 | 32/78 | 32/78 | 30/78 | 27/78 | 30/78 | 29/78 | 31/78 |
| -1 (24–60) | Root | 0/39 | 0/39 | 0/39 | 0/39 | 0/39 | 0/39 | 0/39 | 0/39 | 0/39 | 0/39 | 0/39 | 0/39 | 0/39 |
| -1 (24–60) | Root + 3 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 |
| -1 (24–60) | Root + 5 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 |
| -1 (24–60) | Root + 7 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 |
| 0 (36–72) | Root | 0/39 | 0/39 | 0/39 | 0/39 | 0/39 | 0/39 | 0/39 | 0/39 | 0/39 | 0/39 | 0/39 | 0/39 | 0/39 |
| 0 (36–72) | Root + 3 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 |
| 0 (36–72) | Root + 5 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 |
| 0 (36–72) | Root + 7 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 | 0/78 |
| +1 (48–84) | Root | 39/39 | 39/39 | 39/39 | 39/39 | 39/39 | 39/39 | 39/39 | 39/39 | 39/39 | 39/39 | 39/39 | 39/39 | 39/39 |
| +1 (48–84) | Root + 3 | 67/78 | 69/78 | 68/78 | 68/78 | 64/78 | 65/78 | 66/78 | 66/78 | 66/78 | 66/78 | 63/78 | 66/78 | 67/78 |
| +1 (48–84) | Root + 5 | 56/78 | 57/78 | 57/78 | 55/78 | 55/78 | 54/78 | 52/78 | 52/78 | 54/78 | 56/78 | 57/78 | 57/78 | 56/78 |
| +1 (48–84) | Root + 7 | 45/78 | 45/78 | 42/78 | 43/78 | 43/78 | 43/78 | 45/78 | 45/78 | 45/78 | 46/78 | 45/78 | 45/78 | 46/78 |
| +2 (60–96) | Root | 39/39 | 39/39 | 39/39 | 39/39 | 39/39 | 39/39 | 39/39 | 39/39 | 39/39 | 39/39 | 39/39 | 39/39 | 39/39 |
| +2 (60–96) | Root + 3 | 78/78 | 78/78 | 78/78 | 78/78 | 78/78 | 78/78 | 78/78 | 78/78 | 78/78 | 78/78 | 78/78 | 78/78 | 78/78 |
| +2 (60–96) | Root + 5 | 78/78 | 78/78 | 78/78 | 78/78 | 78/78 | 78/78 | 78/78 | 78/78 | 78/78 | 78/78 | 78/78 | 78/78 | 78/78 |
| +2 (60–96) | Root + 7 | 78/78 | 78/78 | 78/78 | 78/78 | 78/78 | 78/78 | 78/78 | 78/78 | 78/78 | 78/78 | 78/78 | 78/78 | 78/78 |

## Interpretation and UI findings

- **A♭ home key:** root + third has 6/78 out at slider −2, 0/78 at −1 and 0, 66/78 at +1, and 78/78 at +2. At +1 all 39 roots are below the window; the 12 in-range thirds do not make the two-note shape playable. Root alone has 39/39 outside at +1 and +2. All four choices fit at −1 and 0 for every key/event. At −2 root alone fits; upper tones can exceed the top C3 (MIDI 48). At +2 no choice has a playable root in any event/key.
- `leftHandShell()` always places the root at the lowest MIDI pitch class at or above 36 and never folds it to the selected slider. This preserves the defined low LH register and exact pitch. `app.js` sets `exactOctave: S.twoHand || S.exactOctave`, so an octave-substituted note cannot satisfy the LH match. Do **not** auto-fold or credit another octave without an explicit change to the exercise contract and musician review.
- Current source computes `off` and appends only `N outside range` to a compact status; the SVG's edge chips and accessible label identify below/above notes. It still presents the LH target and exact matcher when physically unavailable on the selected Reface slider. The status is single-line ellipsized visually, so the range warning may not be visible at 620 px; screen-reader behavior has not been observed.
- Recommended contract: call this exact-pitch LH exercise unavailable for the **current chord and selected slider** whenever any LH target lies outside `sliderRange`; display the missing notes and a reachable slider choice, and do not present an achievable-match implication. Keep the canonical pitches. At +1/+2 recommend −1 or 0 for this low LH exercise. At −2, suggest −1/0 when the selected third/fifth/seventh is above C3. Retain edge chips and complete accessibility text; do not hide a blocking warning behind ellipsis. Add deterministic tests over all 5 × 4 × 13 × 39 combinations, including split chords and the exact-octave matching rule.

This is source-level arithmetic, not physical Reface MIDI calibration or browser/screen-reader QA. It does not sign off the melody or publication.

## Independent final recheck of builder repair

Frozen candidate digest `64d64a321dc43b1b6ef2a8279f58acede084528ec9d78916640a4c6cd0e7272c` (`node harness/mission/release-gate.mjs snapshot`). The builder added `leftHandReachability(notes, position)`, which preserves canonical LH MIDI values and compares every target to the selected 37-key window. The render path calls it on the current LH shape. When unreachable, `#twohandstatus` begins **“LH UNPLAYABLE at slider …”**, names the missing MIDI pitches and range, recommends slider 0, and says pitches are not shifted. The `.unreachable` rule overrides ellipsis so this blocking state can wrap visibly. The status is `role="status" aria-live="polite"`; the keyboard's accessible label separately identifies LH pitches and out-of-range keys. This is coherent in source, though actual screen-reader announcement and 620 px rendering have not been observed.

I independently re-ran the full app/harness suite: **90/90 pass**. The new cross-product test covers all 5 × 4 × 13 × 39 combinations and locks A♭ root + third outside-target counts `[6, 0, 0, 66, 78]`. `node scripts/two-hand-audit.mjs --check` reports 89 pitched events, 36 bars, 23 uncertain; `git diff --check` passes. The table above remains valid because chord events and LH pitches did not change in this repair. This receipt signs off exact-pitch LH range arithmetic and source-level warning behavior only. It does **not** close browser, physical MIDI, score melody, or release QA gates.
