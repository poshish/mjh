# Visual audit: My Jazz Hands (visual-designer role)

Method: served `app/`, drove with Playwright/Chromium at 1000x900 and 640x900, levels 0-7, playing and idle, pressed keys, preview + melody on. Screenshots in `/tmp/vis/` (`play_*.png`, `lv*_*.png`, `pressed_640.png`, `full_1000.png`, `cvd_*.png`). Contrast = WCAG 2.x relative luminance, computed in code (`/tmp/vis/c.py`, `f.py`). CVD = Machado 2009 matrices, severity 1.0, plus CIELAB distance between swatches. No app files were edited. Console: no errors at either width. Viewing-distance figures are my own ergonomic heuristics, not sourced standards.

Intended eye order while playing: (1) chord name, (2) target keys, (3) next chord, (4) bar position. Actual order today: (1) the white keyboard slab (largest, brightest area), (2) yellow Play button, (3) the white ring on the current bar, (4) the chord name at 30px.

## Ranked findings

### 1. [Critical] Key labels are unreadable at half-screen width
Evidence: the keyboard viewBox is 1044 wide (29 white keys x 36). At 640px it scales to 0.59: white key 20.7px wide, black key 13px, key height 99px. Rendered label sizes: degree digit 15 -> 8.9px, note name 11 -> 6.5px; on black keys 12 -> 7.1px and 9 -> 5.3px. At 1000px they are 14px and 10px. In `pressed_640.png` the note names cannot be read at all. At 1 m, 7px text is invisible. Also 49 keys are drawn for a voicing that spans ~1.5 octaves, so 60% of the keyboard is dead area.

Fix (biggest single win): show a window, not the full 4-octave strip. Window = lowest/highest of {current chord notes, next chord notes, melody} padded by 3 semitones, minimum 2 octaves (14 white keys), snapped to white-key boundaries, animated with a 120ms transform. At 616px width, 14 white keys gives ~44px per white key, scale ~1.2, so the 15-unit label renders at ~18px. Keep a "Full range" toggle for MIDI players. If the full strip stays, set minimum rendered sizes via viewBox-relative units:
```
/* in keyboard.js viewBox units; scale is 0.59 at 640 so these render ~12px/10px */
.key .deg { font-size: 22px; }  .key .nm { font-size: 17px; }
.key.black .deg { font-size: 20px; } .key.black .nm { font-size: 15px; }
/* black keys: BW 22 -> 26, so "B♭" fits; labels sit at the key's lower third */
```
Show note names only on target keys (already so); consider dropping `nm` on black keys and letting `deg` (1/3/5/7/9) carry, with the note name in the chord line below.

### 2. [Critical] White text fails AA on four of six chord-tone fills
Computed ratios, current palette, white 15px/bold label (AA small = 4.5):
| Tone | Fill | White text | #11141a text |
|---|---|---|---|
| Root | #e5484d | 3.91 FAIL | 4.71 |
| 3rd | #f5a524 | 2.04 FAIL | 9.04 |
| 5th/13th | #30a46c | 3.16 FAIL | 5.84 |
| 7th | #3e63dd | 5.21 | 3.54 |
| 9th | #8e4ec6 | 5.18 | 3.56 |
| Melody | #12a594 | 3.07 FAIL | 6.00 |
The code forces `fill: #fff` for all (and adds a dark stroke halo on white keys to compensate, which blurs small glyphs). The amber 3rd with white text is 2.04:1, worst case. Fix: per-role ink colour (palette in section "Proposed palette").

### 3. [High] Active keys have no non-text contrast against neighbouring white keys
Against the white key (#e8e5de proposed, #f4f1ea current), light fills reach only 1.5-1.7:1 (amber, green, lavender, teal). WCAG 1.4.11 asks 3:1 for the state indicator. The current 1px `#20242c` stroke does not carry it. Fix: 2px near-black outline on all active keys (fill vs #0b0d10 outline is 3.09-10.1 for every proposed colour):
```
.key.on rect, .key.mel rect { stroke: #0b0d10; stroke-width: 2.5; paint-order: stroke; }
```

### 4. [High] Hierarchy: the chord name is too small, header too heavy
- Chord name 30px vs bar-cell chord names 20px: ratio 1.5. The "now" box is 89px tall and mostly small muted text (12px bar info, 15px note list). At 1 m the target is ~48-64px.
- Sticky header = 405px at 1000x900 (45% of the viewport) and 419px at 640 (47%). The chart gets ~480px, about 4 rows of 6 needed, so the player scrolls constantly while the app also auto-advances. At 640 the controls wrap to three rows (brand+transport / key+level / loop+chart) plus the 24px hint line.
- The Play button (bright yellow, 96px wide) is the loudest object on the page while idle and competes with the chord.
Fix:
1. Merge the now-box into the keyboard card: big chord name left-aligned above keys, `font: 800 56px/1 var(--chord)`; roman numeral 22px beside it; note list (1 B♭ . 3 D♭ ...) moves to a 18px line. Drop "Bar 1 . beat 3" to the transport count (it already exists: `#count`).
2. One control row at 640: `[Play][Stop] [Key: -½ Ab +½ +4th] [Level v]`; move tempo slider, loop and chart photo into a "More" popover or the settings drawer; hide `#levelhint` (put it in the level select's `title` and show only on change, 3s).
3. Target sticky height <= 300px at 640 (keys ~140, chord ~64, controls ~56, zone map 24).
4. Primary button: after start, demote to the panel colour with a yellow icon only (so the chord owns the saturation).

### 5. [High] Colour-system collisions (chord-tone hues reused for zones and chrome)
- Key-centre zones: ZONE_COLORS `#5b8def #f08c3a #3fb68b #d86ecc #e5c243 #6cc4e8` are the same hue families as 7th (blue), 3rd (amber), 5th (green), 9th (purple). In `full_1000.png` a blue bar stripe next to a blue 7th key reads as the same thing.
- Accent yellow `#ffd166` vs amber 3rd `#f5a524`: ghost "next" outline (yellow) vs the 3rd (amber fill); zone 5 (#e5c243) is also yellow.
Fix: zones become low-chroma stripes/tabs, keyboard colours stay saturated; accent and ghost go neutral:
```
ZONE_COLORS = ['#8aa4d6','#d3a06b','#79bfa0','#c797c4','#cbbb6a','#7fb7cc']; // ink #0b0d10 on all >= 7.75:1
```
Zone map: set the active segment to the zone colour with ink text (>=7.75), inactive to `color-mix(in srgb, var(--zc) 18%, var(--panel))`. Keep zone labels as letters (already text, so not colour-only).

### 6. [High] Colour-vision safety: red/green/amber collapse, blue/purple collapse for protans
Simulation (`cvd_lv7_1000.png`): under deuteranopia/protanopia root, 3rd and 5th all become olive/mustard. Current-palette CIELAB distances after simulation: deut R-5th 21.7, 5th-melody 21.3, 7th-9th 19.2; prot 7th-9th 8.4 (nearly identical), R-5th 18.6. The numerals (1/3/5/7/9) save legibility, but colour is the fast channel. Proposed palette separates by lightness as well as hue (L*: root 44, 7th 41 dark with white ink; 3rd 79, 5th 76, 9th 72, melody 72 light with dark ink): min distances become deut 12.7 (9th vs melody, hence the melody gets a shape cue), R-5th 34.4, 7th-9th 50.6; prot min 25.5, 7th-9th 39.4, R-5th 44.2. Also add a redundant non-colour cue so it works in greyscale:
- Root: small filled bar across the key bottom (3px, ink).
- Melody: ring + dot, not a flat fill (`.key.mel rect { fill: var(--mel); } .key.mel::after` as a circle r=5 at the top). It already lives on a distinct fill; the ring makes it independent of hue.

### 7. [High] Ghost "next" outline is weak on white keys
Yellow `#ffd166` dash on `#f4f1ea` = 1.28:1 (on black keys 10.5:1). At 640 the stroke renders 2.5 x 0.59 = 1.5px. Fix: double stroke, neutral:
```
.key.next rect { stroke: #0b0d10; stroke-width: 3; stroke-dasharray: 6 4; }
.key.next.black rect { stroke: #ffffff; }
.key.next rect { fill: rgba(11,13,16,.08); }          /* white key */
.key.next.black rect { fill: rgba(255,255,255,.14); }
```
Contrast: ink on white key 15.5:1, white on black key 15.1:1. Optionally add the next chord's degree number (14px, 70% opacity) inside so it is readable ahead of time.

### 8. [Medium] Pressed vs target states are ambiguous
Pressed (unmatched) white key = `#cfd6e4` at .85 opacity: 1.29:1 vs white key; black pressed `#4a5365` 1.96:1 vs black. In `pressed_640.png` the two grey keys look like a rendering glitch rather than "you are pressing these". Wrong state is only a 3px red stroke (3.47:1 against white). Fix: pressed = blue-white fill `#9fb8ff` on white keys (vs black key 7.77:1; vs white key 1.55, so add 2.5px `#0b0d10` outline), `#6f8fff` on black keys; wrong = fill `#ffd0d2` + 3px `#c8242f` outline + a "x" glyph (colour-independent). Matched target = keep role fill and add a 4px inner white ring.

### 9. [Medium] Chart grid: density and rhythm
- 4 columns x 9 rows at 1000px; 2 columns at 640 (the `720px` breakpoint) means 18 rows: scroll doubles, and the 8-bar A-section phrase structure breaks. Keep 4 columns down to 560px with smaller type (cell ~150px at 640: chord name 20px fits "A♭Maj7" ~86px), 2 columns only below 480.
- Cells with `.in-group` get `margin-bottom:14px` so group bars are shorter than neighbours; bottoms are ragged (visible in `full_1000.png`, rows 1, 3, 4: bar 1/5/9/13 end ~13px above bar 2-4). Use `padding-bottom` for the label gutter on every bar instead, or put the bracket label in the bar's own bottom strip.
- Bar number 10px `#8e97a6` (5.55:1 but 10px), beat dots 7px at 1.6:1 vs panel, ii-V-I label 11px muted: all too small for 1 m. Raise: bar number 12px, dots 9px `#6b768a` (3.57:1), group label 13px `#a9b2c2` (7.65:1).
- Two "now" signals stack: white 2px inset ring on the bar and a yellow outlined + filled chip on the chord; at 640 the white ring spills into the neighbour cell border. Use one signal: bar gets a 3px accent-neutral top rule + `background:#2b3345`; the playing chord gets a solid `#ffffff` text colour and a 2px underline in the zone colour. Alternatively keep the yellow chip, drop the white ring.
- 3px `border-left` on `.zone-start` plus 4px top border plus the section chip yields four different border treatments per cell. Zone change should be one stripe: top 4px in zone colour only; a slightly thicker 2px left divider where the zone changes.

### 10. [Medium] ii-V-I bracket and label
Bracket = 5px bottom border at 60% zone colour mixed into `#2f3643`: computed ~3.05:1 vs panel (passes 3:1 barely, fails visually at distance), label below at 11px muted. At 640 (2-col) the bracket continues across the wrap but the label appears only under the first row (see `play_640.png`, bars 2-4). Fix: bracket as a 6px bar in full zone colour with square ends and 6px end-ticks (an actual bracket shape), label drawn *inside* the bracket's first cell, 13px, ink on zone colour: `ii-V-I in A♭` as a small tab (same visual language as the A1/A2/B section chip, but at the bottom-left). Repeat a short "ii-V-I" label at the row wrap.

### 11. [Medium] Dark-theme polish
- Surface steps: bg `#14161a` -> panel `#1c2027` is only 1.09:1; borders `#2f3643` are 1.35-1.49:1. Cards feel flat and the strong white keyboard floats. Proposed: bg `#101215`, panel `#181b21`, panel2 `#222833`, line `#3a4252` (1.71:1 vs panel); cell current bg `#2b3345`.
- White keys `#f4f1ea` (warm cream) on a cool blue-grey UI clash, and the pure keyboard area is the highest luminance on screen at 1 m. Use `#e8e5de` (ink on it 15.5:1) to cut glare; black keys `#23262d` -> `#1a1d23` with a 1px `#3a4252` top highlight.
- Muted text `#8e97a6` (5.55:1) is fine for 14px+, but it is used at 10-12px; raise to `#a9b2c2` (7.65:1 on panel).
- Record button: white on `#e5484d` 3.91:1 -> use `#c8242f` (5.60).

### 12. [Medium] Typography
System `ui-sans-serif` renders as a different face on every OS, so chord symbols ("A♭Maj7", "Am7♭5", "D7♭9") get inconsistent flat glyphs and weights. Proposed: self-host one family with strong digit/flat shapes at distance, e.g. Atkinson Hyperlegible (designed for low-vision legibility; SIL OFL) for UI and chord names, set 800 for chords. Typeset extensions: root+quality at full size, extension as smaller raised text (`<sup>`/`font-size:.62em; vertical-align:.45em`), as in printed charts. Proposed type scale (px, at 640): chord name now 56 / roman numeral 22 / note line 18 / cell chord 22 (up from 20) / cell RN 14 (up from 12) / controls 15 / bar number 12 / group label 13. Use `font-variant-numeric: tabular-nums` on tempo and count.

### 13. [Low] Reads as templated
- Uppercase tracked yellow eyebrow "MY JAZZ HANDS" plus uppercase tracked control labels (KEY, LEVEL, LOOP): all-caps eyebrow is the generic dashboard tell, and it takes header height. Replace with a sentence-case title; drop labels above controls by putting the label in the select ("Level 5 . open voicing").
- Same 8px radius on every control, 12px on every card, grey shadow-free card kit, system emoji 📷 and ♩/■/▶ glyphs in different weights. Use inline SVG icons at one stroke weight (2px), and give the keyboard a distinct housing (e.g. 10px radius at the top corners, a thin red felt stripe `#7a1f27` under the key-slip, 4px) so the instrument, not the card, is the memorable element. Spend the boldness there: the rest stays quiet.
- Hint line and "Key center: A♭ major . ii-V-I in A♭ (bars 2-4)" are middle-dot strings in 12px muted. Zone name could be the colour chip in the zone map only.

### 14. [Low] Mid-C marker
The "middle C" dot (r 3.2, `#9aa3b4`) plus octave label "C4" collide ("C●4" in screenshots) and the label sits at 10px muted. Fix: place the dot in the key (bottom centre of the C4 key, r 4, `#0b0d10` at 40%) and move the label to the left of it, 12px; or drop both if the windowed keyboard shows labels per-octave in the key slip at 12px.

## Proposed palette (computed)
Keys. "Ink" is the label colour. Ratios are label-on-fill; "vs key" is fill against the adjacent #e8e5de white key; every active key also gets a 2.5px #0b0d10 outline (fill-vs-outline in the last column).

| Role | Fill | Ink | Label contrast | vs white key | Fill vs outline |
|---|---|---|---|---|---|
| Root | #c8242f | #ffffff | 5.60 | 4.45 | 3.47 |
| 3rd | #ffa51f | #0b0d10 | 9.87 | 1.57 | 9.87 |
| 5th/13th | #5fd08f | #0b0d10 | 10.10 | 1.53 | 10.10 |
| 7th | #2f52d9 | #ffffff | 6.31 | 5.01 | 3.09 |
| 9th | #c3a0f5 | #0b0d10 | 8.96 | 1.73 | 8.96 |
| Melody | #22c3d6 | #0b0d10 | 9.12 | 1.70 | 9.12 |

All label ratios exceed 4.5 (and 7:1 for four of six). The light fills depend on the outline for the 3:1 non-text requirement. CVD minimum pairwise distance (CIELAB after simulation): deut 12.7 (9th vs melody, covered by the ring cue), prot 25.5. Previous palette: 8.4 (7th vs 9th, prot).

Surfaces and text:
```
:root{
  --bg:#101215; --panel:#181b21; --panel2:#222833; --line:#3a4252; --cur:#2b3345;
  --text:#eef0f4; --muted:#a9b2c2;            /* 7.65:1 on panel */
  --accent:#ffd166;                           /* chrome only: Play, focus ring, RN text (11.96:1 on panel) */
  --r:#c8242f; --t3:#ffa51f; --t5:#5fd08f; --t7:#2f52d9; --t9:#c3a0f5; --mel:#22c3d6;
  --ink:#0b0d10; --key-w:#e8e5de; --key-b:#1a1d23;
  --z1:#8aa4d6; --z2:#d3a06b; --z3:#79bfa0; --z4:#c797c4; --z5:#cbbb6a; --z6:#7fb7cc; /* zone stripes, ink >= 7.75:1, stripe vs panel >= 6.5:1 */
}
.key.role-3 text,.key.role-5 text,.key.role-13 text,.key.role-9 text,.key.mel text{fill:var(--ink)}
.key.role-R text,.key.role-7 text{fill:#fff}
```
(Delete the `paint-order: stroke` halo on white keys once ink is per-role.)

## What works (keep)
Zone map as a global progress bar; fully labelled degree numerals on keys (the real CVD safety net); focus-visible ring in accent; `prefers-reduced-motion` handled; section chips A1/A2/B; the current beat dots concept.

## Summary
Top three changes: (1) window the keyboard to the chord (+next/melody) so labels render at >=16px instead of 5-9px at half width; (2) per-role label ink and a 2.5px near-black key outline, which fixes AA failures on 4 of 6 key colours (amber/white 2.04:1 worst) and the 1.5:1 fill-vs-white-key problem; (3) shrink the sticky header from ~45% of the viewport to <=300px and make the chord name 56px. Then separate zone colours (low-chroma stripes) from chord-tone colours, make the ghost outline neutral (1.28:1 on white keys today), and tidy the grid borders and 2-column breakpoint. Palette above passes AA for every label and improves worst-case colour-blind separation from 8.4 to 25.5 (protan) and 19 to 12.7-34 (deutan, melody pair covered by a shape cue).
