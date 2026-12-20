# A♭ home-key chord-tone audit — 2026-12-20

Scope requested by the project owner: before any further UI/UX or melody expansion, verify the
core single-keyboard practice levels (0-8) are musically correct in the song's home key, A♭
major — "no extended features, do well in A♭ first."

## Method
1. Static check: `app/src/theory.js`'s `QUALITIES` interval table (maj7, m7, 7, m7♭5, °7, 7♭9,
   +7) against standard jazz chord-tone conventions. All match (e.g. maj7 = R-3-5-7 at
   0-4-7-11 semitones; °7 = R-♭3-♭5-𝄫7 at 0-3-6-9; 7♭9 keeps the 5th and uses ♭9, no 13th, per
   the code's own documented convention).
2. Live check, fresh page load at A♭ (default/home key, no transposition, Two-hand mode off),
   bar 4 (A♭Maj7, the tonic — the chord most worth getting right): read the displayed chord
   tones at every level 1-9 and checked each against `app/src/voicing.js`'s formula by hand.

## Result: all 9 levels correct at the tonic chord
| Level | Shown | Expected (A♭Maj7: R=A♭, 3=C, 5=E♭, 7=G, 9=B♭) |
|---|---|---|
| 1 Root | A♭3 | A♭3 ✓ |
| 2 Root+3rd | A♭3, C4 | R, 3 ✓ |
| 3 Root+5th | A♭3, E♭4 | R, 5 ✓ |
| 4 Root+7th | A♭3, G4 | R, 7 ✓ |
| 5 Guide tones 3-7 | C4, G4 | 3, 7 ✓ |
| 6 Split 1-7/5-3 (1st half) | A♭3, G4 | R, 7 ✓ (2nd half would show 5, 3) |
| 7 Open stack 1-5-7-3 | A♭3, E♭4, G4, C5 | R, 5, 7, 3(+8va) ✓ |
| 8 Closed inversions | A♭3, C4, G4 | R-3-7 shell (5th correctly omitted per the level's own documented rule for maj7/m7/7/7♭9) ✓ |
| 9 Rootless A/B + bass | A♭3, C4, E♭4, G4, B♭4 | bass R + 3-5-7-9 (type A) ✓ |

No discrepancies found. The voicing engine's own confidence tags (generic/convention/
experimental, per level) were already correctly set before this audit and are unchanged.

## Melody
Currently the bundled score melody is correctly withheld everywhere (gate closed, 0/36 bars
independently certified — confirmed again by the separate musician cross-reference this
session). So there is nothing incorrect being displayed; "Show melody" has nothing bundled to
show yet, and the Settings panel already explains why. This is working as designed, not a bug.

## Also added this pass (explicitly requested, scoped, not an extended feature)
- Metronome click volume slider (`#clickvol`, wired to the existing `Transport.clickVol`,
  which previously had no UI control).
- Metronome swing (`#clickswing`, 0-100%): adds an optional, quieter "and" subdivision click
  per beat; at 0% it is identical to today (no subdivision, silent no-op); raising it swings
  the subdivision from straight 8ths (50% of the beat) toward full triplet swing (2/3 of the
  beat) as the user described ("takara, takara" triplet feel). New tests in
  `app/tests/transport-swing.test.mjs` (5 tests) cover the math and the click scheduling;
  full suite is 76/76 passing.
