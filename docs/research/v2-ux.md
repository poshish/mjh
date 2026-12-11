# V2 UX research: personas, the keyboard-window complaint, proposed screen

Role: ux-designer (T2), research/critique, read-only. Target: V1 served at `http://localhost:8782/`, Chromium via Playwright at 1440x900, 1000x700, 620x800.
Screenshots: `docs/research/shots-v2ux/` (`first_{1440,1000,620}.png`, `oor_{low,high,cmaj_low,cmaj_high}_{1440,1000,620}.png`, `persona_lv{0,4,8}_1440.png`, `persona_lv8_620.png`).
Console: zero errors and zero warnings at all three sizes. No musical claims are made here.
Note: V1 has moved on since `ux-audit.md` (a level stepper, loop chips, legend, next-chord box, beat pills and a level caption now exist). Findings below are against the current build. Levels are 0-8 (`mjh.LV`; keys 1-9).

## 1. Walkthroughs (what they do / 5-second read / friction / misleads)

Chart facts at load: sticky header 293px at 1440x900 (33% of height), 248px at 1000x700 (35%); chart shows 5 rows x 4 bars at 1440 (20 of 36 bars), keyboard 99px tall.

### Beginner (levels 0-1, slow tempo, e.g. 50-60 bpm)
- Must do: press Play, drop tempo (the `-` button steps by 5, slider is small), find the red key, play it on the real piano.
- 5-second read (`first_1440.png`): the big "Fm7" and a red key labelled "1 F" are clear. A strong first screen. The row of 4 loop buttons, "Chorus: stay", the level pill with "generic" chip, and the 6-swatch legend all compete with it and are meaningless on day one.
- Friction:
  - First-run gives no instruction. Nothing says "play the red key, in any octave". An unfilled "1/9 Root" pill and the trailing hint "Trains you to know where every chord sits in th..." is truncated.
  - Root note F sits at the middle of a 2-octave window (C2-B3) that is stretched across the screen. Keys are 101px wide at 1440. It reads as "one huge octave" (the owner's words), so the beginner cannot map it onto their own 3-octave keyboard.
  - Octave is shown only as faint "C2/C3" corner labels (12px, muted). Beginners do not know which F to hit, and nothing says that any F is fine at level 0.
  - "vi7", "Ab major", "ii-V-I - Ab" are shown at all times with no way to hide jargon (the product-level rule in learner-levels.md says Roman numerals are optional; here the toggle `R` is buried in Settings).
- Misleads: the pink X and blue dot show on a correct note in the wrong octave (see 2). The legend implies they must learn six colours at once.

### Intermediate (levels 4-5, looping a ii-V-I)
- Must do: click "This ii-V-I" (loop chip), click a bar to place it, raise level to 4, play (`persona_lv4_1440.png`).
- 5-second read: the chart's "ii-V-I - Ab", "ii-V-I - C", "ii-V-I - Eb" tags and coloured top borders per key centre are visible and good. The "Next" box shows the upcoming chord with its notes: useful for voice-leading.
- Friction:
  - The loop chips are relative to the current bar ("This ii-V-I") but there is no visible loop state on the chart (which bars are looping?). Selecting needs you to know to click a bar first.
  - There is no list of the ii-V-I groups in the song; the ii-V-I tag is a 12px footer on one card. Bar 6 contains the ii and V in a single bar (Dm7 / G7), so the group spans bars 6-7 and the tag sits under bar 6 only.
  - The keyboard window changes with level (lv0: C2-B3, lv4: C4-B5, lv8: C3-B5) so the same chord appears at a different x position and width when you change level: the hand-position memory breaks.
  - Guide-tone lines (3rd of ii to 7th of V to 3rd of I) are not drawn; the next chord shows as notes in a small text box and dashed outlines on keys, which is easy to miss.
- Misleads: "Whole tune" is highlighted as the default loop, which a ii-V-I drill user does not notice. "Next" shows only the next chord, not the whole ii-V-I.

### Expert (level 8, switching keys)
- Must do: pick key (select, -1/2, +1/2, +4th buttons, or arrow keys), press 9, play (`persona_lv8_1440.png`, `persona_lv8_620.png`).
- 5-second read: voicing keys are labelled with degree and note name (1 F, b7 Eb, 9 G, b3 Ab, 5 C); next-chord text in the "Next" box lists all notes. Good density.
- Friction:
  - The "Next" box truncates at 620 ("9 (" cut off, `persona_lv8_620.png`) and at 1440 ("9 (" cut too): the one thing an expert needs (what exactly comes next) is clipped exactly for the densest level.
  - A 2-line caption stack appears at level 8 ("convention" chip + "Verified for maj7, m7 ... no standard...") which pushes the sticky header from 293 to ~300px and is truncated at 620. Useful for trust, but it is permanent chrome.
  - Key change keys: `-1/2`, `+1/2`, `+4th`, select: 4 mouse targets; shortcuts exist but are only learned via `?`. No visible "next key" (chorus mode) readout except the select value.
  - Level-8 window (C3-B5, 3 octaves) is the first time the keyboard is 3 octaves, so a note at a 'wrong' octave is visible here but not at lvl 0-4.
- Misleads: the pink wrong-octave X reasoning applies; expert wants exact octave feedback, V1 shows the window, not the instrument.

## 2. Owner's complaint, reproduced

Method: `mjh.S.pressed = new Set([...]); mjh.render()` at each width (`shots-v2ux/oor_*`). Window at level 0 is MIDI 36-59 (C2-B3), 2 octaves, 24 keys over 1420px = 101px per white key at 1440, 70px at 1000, 43px at 620. Level 4 window is 60-83 (C4-B5); level 8 is 48-83 (3 octaves).

| Pressed | What the learner sees | Shot |
|---|---|---|
| {36,48} (C2, C3: in window) | Two pink keys with a red X badge and a blue dot at the correct left/centre C. Wrong because Fm7 wants F, so this is a correct "wrong". | `oor_low_1440.png` |
| {84,96} (C6, C7: above window) | Nothing at all. Keyboard is identical to "no notes pressed". No arrow, no badge, no toast, no text. `#matchtxt` is absent. | `oor_high_1440.png`, `oor_high_620.png` |
| C major triad {84,88,91} (above window) | Same: nothing. | `oor_cmaj_high_1440.png` |
| C major triad {36,40,43} | Window starts at C2, so these show as 3 wrong keys; fine. If the window is C4-B5 (levels 4-7), the same chord played at C2 is blank. | `oor_cmaj_low_1440.png` |

What the learner sees: the app silently drops any note outside the window (there is no edge marker, no off-screen indicator, no "you are 2 octaves too high" message). A learner playing the correct pitch class one octave outside the window gets the same output as playing nothing; the on-screen chord name keeps saying "Fm7", the keyboard looks idle, and the learner concludes either the piano or the app is broken. That is the owner's "wrong answers" complaint. Compounding it: window position and width change with level (lo 36, 60 or 48), so the x-position of the same chord moves, and at 1440 a 2-octave window gives 101px keys that look like one octave.

Also: the mapping for the "pink" case is OK but the key under the X is a hint, not a message; no text says "F expected".

## 3. V2 screen proposal

Principles: the 3 octaves are always the same C2-C5? Proposed range: **C2-B4 (MIDI 36-71)** by default for 3 octaves, or choose from the Reface CS range, but fixed per session (the owner's keyboard is the Reface CS, 37 keys, 3 octaves; its octave-shift buttons move it). Do not auto-move the window between levels or chords. The only change is the learner's explicit "Octave shift" (Reface offset), shown as a labelled setting and a "my keyboard starts at C_" selector. Voicings are folded into this range by the engine (open stacks > 3 octaves are flagged, see below).

### 3.1 Desktop 1440 (and down to ~1000)
```
+--------------------------------------------------------------------------------------------------+
| [> Play][#] [-] 80 [+] ---o--- | -1/2 [Ab v] +1/2 +4th | Level: [<] 4 Guide tones [>] |  [...] [?]  |   row 1 (44px)  sticky
+--------------------------------------------------------------------------------------------------+
| Fm7   vi7 . Ab major    |  NEXT  Bbm7  1 Bb  b3 Db  5 F  b7 Ab           bar 1 [1][2][3][4]       |   row 2 (64px)  sticky
+--------------------------------------------------------------------------------------------------+
| C2 ........... | C3 ........... [TARGET OCTAVE bracket: C3-B3] | C4 ...........                   |
| [< 2 oct below]   (21 white keys x ~67px, 120px tall)               [2 oct above >]                  |   keyboard (140px) sticky
+--------------------------------------------------------------------------------------------------+
| Ab | C | Eb | G | E | Ab  (key-centre map, 24px)                                                    |   sticky
+------------------------------------------------------------+-------------------------------------+
| CHART (60% = ~860px)                                        | INFO PANEL (40% = ~560px)           |
| A1  1 Fm7 | 2 Bbm7  | 3 Eb7 | 4 AbMaj7                      | NOW   Key centre: Ab major (bars 1-4)|
|     5 DbMaj7 | 6 Dm7 G7 | 7 CMaj7 | 8 CMaj7                  | THIS ii-V-I: Bbm7 - Eb7 - AbMaj7     |
| A2  ...                                                     |   guide tones: Db -> D -> C           |
| B   ...                                                     | PLAY NOW: voicing + fingering        |
| A3  ...                                                     | NEXT KEY CENTRE: C major in 2 bars   |
| (scrolls; current bar kept at 35% from top)                  | ii-V-I LIST (36 bars): jump chips    |
+------------------------------------------------------------+-------------------------------------+
```
Sticky: rows 1-2, keyboard, key-centre map (about 250px at 900 high; chart gets 650px). Scrolls: the chart, and the info panel's lower sections (list of ii-V-Is, level notes). The info panel's top card ("Now") is sticky inside the panel.

### 3.2 Half-width 620
```
+--------------------------------------------------+
| [> Play][#] 80 [-][+]  -1/2 [Ab v] +1/2 +4th [..]|  row 1 (44)
| Level [<] 4 Guide tones [>]   Loop: [ii-V-I|Sect|Ctr|Tune]  |  row 2 (40)
| Fm7  vi7 . Ab major    NEXT Bbm7  1 Bb b3 Db ... |  row 3 (56)
| C2 ......... C3 ......... C4 .........           |  keyboard 3 oct, 21 whites x 28.5px, 96px tall
| Ab | C | Eb | G | E | Ab                          |  key-centre map
+--------------------------------------------------+
| CHART 2 columns of bars, 4 rows visible          |  scrolls, current bar pinned
+--------------------------------------------------+
| INFO: tabs [Now][Next][ii-V-I]  (one card at a time; chart below it collapses to 2 rows when open) |
+--------------------------------------------------+
```
At 620 the info panel moves below the chart as a single tabbed strip: the layout is 1 column. Sticky total <= 300px at 800 high (same as V1). White keys are 28.5px, enough for a 12px degree label (V1 minimum label size is 12px); black keys are 18px so the black-key note name goes above the key.

### 3.3 Target octave and out-of-range notes (3 octaves)
- Always 3 fixed octaves; label C2/C3/C4 at 12px with the octave names in the keyboard's top strip (not as corner text on the key).
- Target octave = the octave holding the chord's lowest voiced note (the root for levels 0-3, the guide-tone 3rd for level 4). Mark it with (a) a 3px bracket + label "play here" above that octave's span, (b) a subtle tint of that third of the keyboard (outline+hatch, never colour alone), and (c) the label of its C in bold. The other two octaves are dimmed to 70% but still accept notes.
- Levels 0-2 (single notes): accept any octave; the bracketed octave is "suggested" ("any octave is fine" in tooltip). Levels 5-8 (voicings): the bracket is "expected".
- Right/left octaves: if the voicing needs notes above the 3 octaves (open stack at C4+), the engine folds it down one octave and a chip says "shown 1 octave lower", never drops notes silently (`offKeyboard` already exists in the plan).
- Out-of-range played notes: show an edge marker on the keyboard's left or right edge: a 24px arrow chip "< C1 played" / "C7 played >" plus the note name, and show the same text in `#matchtxt` ("You played F6, above the keyboard shown"). Add a `aria-live` message. In-window wrong-octave notes keep the pink X.
- Colour-independent: root = square marker (already), next = dashed double outline (already), target octave = bracket + label, out-of-range = arrow chip with text.

### 3.4 Info panel contents, prioritised per level
| Priority | Beginner (lv 0-1) | Intermediate (lv 2-5) | Expert (lv 6-8) |
|---|---|---|---|
| 1 | One sentence: "Play the red key" + the note name, target octave | Current ii-V-I card: Bbm7 - Eb7 - AbMaj7, current step highlighted, guide tones (3rd to 7th) | Next 2 chords with exact voicing notes + octave |
| 2 | Next chord (name only), 2 bars warning | Key centre now + "next key centre in N bars" | Key centre + the substitution/extension in this bar (e.g. 7b9) with source chip |
| 3 | Count-in / loop reminder ("loop this bar") | Voice-leading: how many notes move to the next chord | Key-switch panel: last 3 keys, next key (chorus mode), shortcut list |
| 4 | Legend (collapsible, defaults open the first 2 runs) | List of the song's ii-V-I groups (jump chips) | ii-V-I list + level provenance chip (verified/convention) |
| Hidden | Roman numerals, ii-V-I groups, level provenance | Beginner sentence | Beginner sentence, legend |
Sticky vs scroll: sticky = transport, key, level, chord name, next chord, keyboard, key-centre map, the top info card. Scrolls = chart, ii-V-I list, level notes. The sticky block must stay <= 40% of the viewport height at 800-900px.

## 4. Ranked findings

### Blocker
1. Notes outside the window vanish silently (`oor_high_1440.png`, `oor_cmaj_high_1440.png`): no cue, indistinguishable from not playing. Fix per 3.3.
2. Keyboard window changes position and width per chord and level (36-59 / 60-83 / 48-83) and has no 3-octave minimum, so the screen does not map to the player's real keyboard. Fix: fixed 3 octaves.
3. No target-octave indication anywhere (only 12px muted corner C labels).

### Major
4. Keys 101px wide at 1440 (70px at 1000): looks like one octave, no relation to the real instrument (`first_1440.png`). Fixed 21 white keys gives about 67px.
5. First-run has no instruction; header has 4 loop chips, chorus select, legend, level pill, settings, help all at once (`first_1440.png`).
6. "Next" box clips the voicing text at 620 and 1440 level 8 (`persona_lv8_620.png`): the key information for experts is truncated.
7. Loop state is invisible on the chart: no marker for which bars are looping, no list of ii-V-I groups; group tag is 12px under one card.
8. Level pill text truncates ("Trains you to know where every chord sits in th...", `first_1440.png`); level 8 caption is truncated at 620 and permanently takes a row.
9. Layout wastes half the desktop width: the chart takes 100% and the 4-column cards stretch to 350px (`first_1440.png`); the owner's info area does not exist yet.
10. Level change moves the keyboard window, so hand position cannot be memorised.

### Minor
11. Legend swatches are 12px and tell nothing about squares, dashed outlines, or the X badge (`first_1440.png` top right).
12. Beat pills (4 circles, top right and per card) are small; beat 1 is visible only by colour.
13. Roman numerals and key-centre jargon cannot be hidden by level; `R` toggle is in Settings.
14. Key controls: 4 separate targets (-1/2, select, +1/2, +4th) plus chorus-mode select; the expert has shortcuts but they appear only in `?`.
15. Chart cards: bar 6 holds two chords but the ii-V-I tag is under the card only; the second chord has no beat marker.
16. The sticky header at 620 is 293px (37% of 800): acceptable, but the level caption row at level 8 adds ~24px.
17. Black-key labels at 620 are 12px but touch (`persona_lv8_620.png`, "b3" and "5" overlap with dashed outlines).
