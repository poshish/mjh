# V2 UX + visual critique (ux-designer + visual-designer, T2, read-only)
Build: app served on :8792, Chromium 1440x900, 1000x700, 620x800, 1920x1080. Shots: `docs/research/shots-v2crit/`. Console: 0 errors/warnings at all 4 sizes. No text < 12px (many are exactly 12px); no contrast < 4.5:1 found on sampled text (min about 5.9). No horizontal overflow at any width.

## Blocker
none.

## Major
1. Sticky header is too tall for half-screen use: 343px at 1440x900 (38%), 331px at 620x800 (41%, leaves ~470px, about 2.5 chart rows), 276 at 1000x700 (39%), 343 at 1920 (32%). Not acceptable at 620-800 beside sheet music. Shots: idle_1440.png, idle_620.png, idle_1000.png.
   Fix: (a) >= 1100px: grid-template-columns:1fr 880px 1fr on the chord/keyboard row, chord name+Next in the flanking columns (they are empty: 280px each side at 1440, 520px at 1920); saves ~60px -> ~283. (b) <= 800px: make the loop-chip/level-stepper row (row 2) non-sticky (scroll away) or collapse it into the "..." menu, and merge "Next" onto the chord-name line; target <= 230px (<= 30%). (c) hide the legend and the level `levelwhy` text at <= 1000px.
2. Info panel at 620 is a collapsed `<details>` after all 36 bars ("Song map, ii-V-I list and guide tones", scroll_620.png): Ivan/Bea never find it. Fix: put the details directly under the sticky header or above the chart at < 1000px, and keep the one-line "Now / guide tones" visible in the header; open by default for level >= 4.
3. Amber "right note, other octave" is hard to tell from the orange "b3/3" role colour: in press_amber_1440 the amber key is pale orange with a small 14px swap glyph. Distinguishable without colour only by that tiny glyph; the legend does not explain it. Fix: amber key gets a dashed 2px border + a 16px glyph plus a text chip "right note, other octave" (like the edge chips), and use a distinct hue (e.g. #f5d76e striped `repeating-linear-gradient(45deg,...)` fill) that is not the b3 orange.

## Minor
4. Green check beside the chord name appears while a red "note above: F#6" edge chip is showing (press_620.png): mixed signal. Fix: suppress the check if any pressed note is wrong/out of range, or label "chord ok, extra note".
5. Target octave: clear for levels 0-4 (yellow strip + "play in octave C3"), but at level 8 (notes in C3 to C5) the label names only C3; say "bass C3, chord C4-C5" or tint each band that holds a target note (kAb_lv8_b1_1440.png, B_lv8_b1_1440.png).
6. Octave naming: C4 = middle C (MIDI 60); Yamaha shows middle C as C3. Add the "middle C" word under the bold C4 label so the owner cannot misread (open question already in DECISIONS).
7. Keyboard width: fixed 880px at 1440 and 1920 (600 at 620). Clearly 3 octaves, keys not huge, good. At 1920 it floats centered with 520px blank each side (idle_1920.png); acceptable, but see fix 1a.
8. Edge chips are understandable (arrow, count, note name, direction, press_620.png); red one has an x, amber one has the swap glyph, so they differ without colour. Target-note edge chips (level 8 low bass) not seen.
9. Touch/click targets: beat pills 1-4 are 24px, bar-number text 12px at 8:1 contrast; ok but below 44px used elsewhere. Fix: padding to 32px.
10. Info panel at 1440 (817px tall vs 557px visible under the header): "Now" and key-center ribbon are visible, the ii-V-I list is cut at the fold (idle_1440.png). Helps Ivan, adds some clutter for Bea (guide tones, "Not in a ii-V-I"); Eva: Roman numerals can be hidden by setting. Fix: hide the info panel's guide tones for level < 4 or make the aside `position:sticky; top:<header>px; max-height:calc(100vh - header); overflow:auto`.

## Not checked
Real playback and live transport animation; real MIDI hardware; the Settings/help/level menus; the photo mode; keyboard-only and screen-reader use; touch; levels 1-3,5-7 visually; whether the aside is sticky when scrolling the chart; target edge chips; exact-octave setting beyond one shot; Safari/Firefox.
Note: k*_*.png were made by setting S directly (chord label stale); use the C_/Fs_/Ab_/press_ shots for correct states.
