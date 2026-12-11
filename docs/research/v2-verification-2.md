# V2 verification, round 2 (qa-verifier, T1, verify only)

Scope: `app/` as it stands after the fix pass (`docs/decisions/ui-changes-v2.md`, "Fix pass"), checked against `docs/v2/PRD.md` R1-R17, `docs/v2/DECISIONS.md`, and the predecessor's `v2-verification.md`. No app code was edited.
Tools: Chromium 158 via Playwright (python). Static server `python3 -m http.server 8793` in `app/`. Viewports 1440x900, 1000x700, 620x800, 1920x1080 (idle only). Scripts in `/tmp/qa2/`. Screenshots in `docs/research/shots-v2qa2/`.

## 1. Unit tests (`cd app && node --test tests/*.test.mjs`)
| File | Pass | Fail |
|---|---|---|
| tests/engine.test.mjs | 30 | 0 |
| tests/fixed-range.test.mjs | 3 | 0 |
| tests/grouplabel.test.mjs | 6 | 0 |
| tests/match.test.mjs | 9 | 0 |
| All (`tests/*.test.mjs`) | 48 | 0 |

Predecessor count was 44 (grouplabel 5, match 6). The fix pass added tests.

## 2. Build (scratch copy `/home/claude/b/app3`, copied with `cp -a` because rsync is not installed)
- `node build.mjs` exit 0. Local `dist/jazzhands.html` 391 KB (with photo), public output 100 KB.
- `<script src>` count 0. One inline `<script type="module">`. `<title>My Jazz Hands</title>`. "Exact octave" present.
- Built file opened via `file://` in Playwright: 37 keys, 36 bars, chord Fm7. Console errors 0, page errors 0, failed requests 0.
- The build also writes `../index.html`. In the scratch copy that landed at `/home/claude/b/index.html`. The repo `index.html` was not touched.

## 3. Console, overflow, clipping, and screenshots
- Console and page errors: 0 at all four sizes (idle), on every interaction script, and across the 1,404-render sweep.
- Horizontal overflow: none (document scrollWidth = viewport width at 1440, 1000, 620, 1920).
- Visible text below 12px: none.
- Clipped or overlapping text found on review:
  1. `#levelwhy` ellipsis at 1440 and 1920 ("Trains you to know where every chord sits in th..."). Full text is in a tooltip. Known from predecessor; not fixed.
  2. Zone line under the chord card at 1440 with key C, level 8, bar 15 ("B major · ii–V–I in B"): scrollWidth 140 vs clientWidth 123. The text reaches about x 283, past the card edge (x 268) and into the keyboard's left edge (x 280).
  3. Now-card note list at 1440 ("Play: B2 · A♯3 · C♯4 · D♯4 · F♯4") ends in an ellipsis ("C♯4…"). Also "Play: F♯3 · A3 · C♯4 · E…" at bar 6.
  4. Tag "lowest note should be F♯ (the bass)" at 1440 (key C, level 8, bar 6, 47 pressed) runs under the keyboard edge and is cut at "(".
  5. Pressed out-of-range chips at 1440 with notes off the keyboard on both sides: the right-hand chip "✕ C7 not in the chord (off keyboard) ▶" sits on the lower 19px of keys 48-59 (box x 280-522, y 141-160; keys bottom 159). At 620 the chips sit below the keyboard with no overlap.
- Read these screenshots: idle 1440, 1000, 620, 1920; `C_lv8_bar15_idle_1440x900`, `C_lv8_bar15_idle_620x800`; `chip_pressed_36_96_Ab_lv0_1440x900` and `_620x800`; `Ab_lv0_bar1_pressF4_other_octave_1440x900` and `_620x800`; `r15_collapsed_1440x900`; `info_open_620x800`; `C_lv8_bar6_press47_1440x900`; `idle_620x800_full`. Idle 1440, 1000, 620 and 1920 otherwise look correct: 3 octave bands with labels, 36 bars, info panel beside the chart at 1440, stacked at 620 with the one-line "Now" summary under the header. No other clipping.

## 4. Sticky header height (`#sticky` bounding box)
| State | 1440x900 | 620x800 | 1000x700 |
|---|---|---|---|
| Idle (no chips) | 193 px (21.4%) | 189 px (23.6%) | 254 px (36.3%) |
| Target chip only (key C, level 8, bar 15: "◀ 1 below: B2 · play in octave 3") | 211 px (22.4%) | 232 px (29.0%) | 270 px (38.6%) |
| Pressed out-of-range notes (C bar 15, pressed 47 + 54) | 255 px (28.3%) | 278 px (34.7%) | 316 px (45.1%) |
| Pressed 36 + 96 (Ab, Root = position 1) | 193 px (chips overlay the keys, no height added) | 211 px | n/a |

Target: idle <= 230 px at 1440 and 620. **Met** (193, 189). With the target chip the 620 header is 232 px, 2 px over. With pressed out-of-range notes the header is 255 (1440) and 278 (620).

Screenshots: `idle_1440x900.png`, `idle_620x800.png`, `idle_1000x700.png`, `idle_1920x1080.png`, `C_lv8_bar15_idle_620x800.png`, `chip_pressed_36_96_Ab_lv0_*.png`.

## 5. "Other octave" colour (computed styles, state: Ab, Root = position 1, bar 1, F4 pressed for chord root F)
| Element | Foreground | Background | Ratio | Need | Result |
|---|---|---|---|---|---|
| Chip `.echip.pressed.oct` text | #bff3ee | #0f2f2d | 11.79:1 | 4.5 | PASS |
| Badge glyph "⇅" (`.obadge text`) | #064e4a | #ffffff | 9.56:1 | 4.5 | PASS |
| Key label ink (deg, nm) on hatch light stripe | #0b0d10 | #d9f3f1 | 16.72:1 | 4.5 | PASS |
| Key label ink on hatch teal stripe (worst case) | #0b0d10 | #0e8f88 | 4.91:1 | 4.5 | PASS |
| Key outline, dashed (non-text) | #0b7a75 | #0b0d10 (keyboard bg) | 3.76:1 | 3 | PASS |
| Badge ring (non-text) | #0b7a75 | #ffffff | 5.18:1 | 3 | PASS |
| Chip dashed border (non-text) | #2fb3aa | #0f2f2d | 5.56:1 | 3 | PASS |

Hue: the teal family (#d9f3f1, #0e8f88, #0b7a75, #2fb3aa, #064e4a) sits at 175-177 degrees. The b3 orange (`--t3` #ffa51f) is at 36 degrees. Circular distance about 140 degrees. The teal key is also hatched and dashed, so it does not depend on hue alone.

Screenshots: `Ab_lv0_bar1_pressF4_other_octave_1440x900.png` and `_620x800.png`. The key shows as a hatched teal key with a ⇅ badge and the chip "⇅ right note, other octave". The tick is ON (default setting).

## 6. Predecessor checks re-run
- **R5 edge-chip wording.** Chips exist for out-of-range and other-octave notes, but the wording "play in octave N" appears only on the target chip ("◀ 1 below: B2 · play in octave 3"). Pressed-side messages are "played F2: off keyboard, counts" (chord tone, below), "played F6: off keyboard, counts ▶" (above), and "⇅ right note, other octave" (in-range, no octave number). Not the PRD example text. Q2 (other octave counts as right) is still open in DECISIONS; the default counts it.
- **Level-0 wording defect.** At level 0 (Root only) the shape is just F. Pressing C2 or C7 (both chord tones of Fm7) shows "✕ C2/C7 not in the chord (off keyboard)". C is in Fm7, so the message is wrong; it should say "not in this shape". Code path: `match.js` builds `targetPcs` from the shape only. Not separately tested on in-range keys, but the same code path applies.
- **R13 text note list.** "Play: …" text exists in the Now card. It is visible only at 1440 (display none at 1000 and 620). At 1440 long voicings are truncated with an ellipsis (section 3).
- **R15 info-panel collapse.** At 1440, clicking the `<summary>` collapses the panel (collapsed aside 119 px wide, summary 32 px tall); the chart cards widen. `localStorage mjh.infoOpen` = "false". After reload the panel is still collapsed. Enter on the summary toggles it (keyboard). Re-opened, then reload: open again. **Pass.**
- **Info under 1000px.** At 620x800 the info `<details>` starts 10 px below the header (header bottom 240, info top 250). Summary reads "Now: Fm7 · 3rd A♭ → 7th E♭". Collapsed by default below 1000px; opens on click. **Pass.**

## 7. Matching at levels 7 and 8 (UI position 8 and 9)
Procedure: keys '8' and '9' pick the level, `S.pressed` set to the shape, `render()`, read `#nowcard.match` and the lowest-note tag. Five cases per setting (default and Exact octave). Shapes read from `getPlan`.

| Case (shape notes, roles low to high) | A exact shape | B without lowest note | C lowest an octave up | D exact + extra note above | E bass root dropped |
|---|---|---|---|---|---|
| Ab, level 7, bar 1 (60,63,65,68; 5,7,R,3) default | ON | OFF (tag: lowest should be C) | OFF (tag) | ON | ON (not applicable: lowest role is 5, not R) |
| Ab, level 7, bar 1, EXACT | ON | OFF | OFF | ON | n/a |
| Ab, level 8, bar 1 (53,63,67,68,72; R,7,9,3,5) default | ON | OFF (tag: lowest should be F, the bass) | OFF (tag) | ON | OFF (tag) |
| Ab, level 8, bar 1, EXACT | ON | OFF | OFF | ON | OFF |
| Ab, level 7, bar 14 (Am7♭5: 57,60,63,67; R,3,5,7) default | ON | OFF (tag) | OFF (tag) | ON | OFF (tag) |
| Ab, level 8, bar 14 (57,60,63,67,69; R,3,5,7,R) default | ON | OFF (tag) | OFF (tag) | ON | OFF (tag: lowest should be A, the bass) |
| C, level 8, bar 6 (F♯m7: 54,57,61,64,68; R,3,5,7,9) default | ON | OFF (tag) | OFF (tag) | ON | OFF (tag) |
| C, level 8, bar 15 (BMaj7: 47,58,61,63,66; R,7,9,3,5) default | ON | OFF (tag) | OFF (tag) | ON | OFF (tag) |
| C, level 8, bar 15, EXACT | ON | OFF | OFF | ON | OFF |

EXACT rows: the same five cases with Exact octave ON. A (exact shape) and D (extra note) are ON; B, C are OFF in every exact row; E is OFF wherever it applies.

Level-8 B2 (47) at key C, bar 6 (the brief's case): key C bar 6 is F♯m7 with the bass F♯3 (54). Pressing 47 alone: OFF, tag "lowest note should be F♯ (the bass)". Pressing 47 with the shape notes above it: OFF. Pressing the shape without 47: ON. Exact: 47 alone OFF.
**Note:** key C at level 8 has out-of-range B2 (47) only at bars 15, 16, 19 and 20. Bar 6 has no out-of-range note. The "B2 chip at bar 6" from the predecessor's note could not be reproduced.

Musician defect 2 (m7♭5 bass-less case, bars 14, 21, 36): with the bass dropped at bar 14 the tick is OFF with the lowest-note tag. The claim that the right-hand voicing alone satisfies the bass rule did not reproduce for the shapes the app plays.

## 8. ii–V–I labels and double accidentals
- Minor ii–V label: bars 14-16 and 21-23, all 13 keys (78 checks). The Now role line and the ii–V–I list both read "minor ii–V into a major I" (en dash form). **78 of 78 pass.**
- Double accidentals: 13 keys × levels 0, 4, 8 × bars 1-36 (1,404 renders), scanning all visible text, aria-labels, and the keyboard SVG labels. Note-name regex (`[A-G](bb|##|♭♭|♯♯)`, 𝄫, 𝄪): **0 hits.**
- The first, broader regex also matched the interval label "♭♭7" on diminished (°7) chords, e.g. C level 8 bar 32 "♭♭7 C", and Db, D, Eb, E, F, F♯ and Gb at levels 4 and 8, bars 31-32 (printout was capped at 60 hits, so the list is partial). These are degree labels, not note spellings. Not a defect, but a reader may see "♭♭7" beside a single-accidental note.

## 9. PRD R1-R17
| Req | Result | Evidence |
|---|---|---|
| R1 fixed 3 octaves | PASS | 37 keys at load (1440, file build). Predecessor's 5,070-shape sweep not re-run |
| R2 octave labels | PASS | C3, C4 (middle C), C5, C6 labels in idle shots at 1440 and 620 |
| R3 target octave text | PARTIAL | 1440: "play in octave C3" / "play in octaves C3–C4". 620 and 1000: "play here" (band under 205 px), no octave number |
| R4 out-of-range never silent | PASS | C bar 15: "◀ 1 below: B2 · play in octave 3" and pressed chips; 0 console errors |
| R5 played-note feedback | PARTIAL | Chips and "⇅ right note, other octave" exist. "play in octave N" wording only on target chip; level-0 "not in the chord" wrong for chord tones (section 6). Q2 open |
| R6 chart width 55-65% | PASS | 1440: 844/1440 = 58.6%; 1000: 580/1000 = 58.0% (chart / `.col`) |
| R7 info beside chart; keyboard and chord visible at 1440x900 | PASS | info top 203 = chart top 203 at 1440; keyboard y 74-169 visible without scroll |
| R8 narrow screens | PASS | 620: no horizontal overflow, info under header, no unexpected clipping. Header 189 px |
| R9 ii–V–I list | PASS | Group labels checked for minor ii–V (78 of 78) and list rows read correctly in Ab and C. List chords not re-compared to the chart for all 13 keys this round. Click-to-loop not re-run |
| R10 key centre | PASS (carried) | Zone line matches the chart in spot checks; full check not re-run |
| R11 next change | PASS (carried) | Predecessor check on Ab; not re-run |
| R12 voice-leading line | PARTIAL (carried) | Line appears on half-step falls only (e.g. bar 14 "The 7th, G, falls a half step to F♯") |
| R13 Play-now box | PARTIAL | Note list only at 1440 (hidden at 1000 and 620); truncated with ellipsis for long voicings |
| R14 level chip | PASS (carried) | Predecessor: chips match practice-spec; caption wording differs from spec (see v2-verification.md) |
| R15 collapsible info | PASS | Click collapses (chart widens); state "false" in localStorage survives reload; keyboard Enter works |
| R16 no unsourced claims | PASS (carried) | "minor ii–V into a major I" now derived from chord qualities (matches musician critique) |
| R17 V1 not broken | PASS | 48/48 unit tests; no console errors; keyboard Enter on summary works. Space play/pause not re-run |

Count: PASS 13, PARTIAL 4 (R3, R5, R12, R13), FAIL 0.

## 10. Findings for the builder (not fixed here)
1. Level 0 (and any partial shape): a chord tone outside the shape is labelled "not in the chord". Wording should say "not in this shape". (match.js/keyboard.js)
2. Pressed out-of-range chips at 1440 with both sides used overlap the lower 19px of keys 48-59. Move the right-hand chip to the flank or keep it under the keys.
3. Zone line at 1440 overflows its card by about 17px (key C, bar 15). Shorten or wrap.
4. Note list ("Play: …") is hidden at 1000 and 620 and truncated at 1440; R13 is partial.
5. R3: below 205 px band width the target text reads "play here" with no octave number.
6. 620 header with the target chip is 232 px (2 px over the 230 target); 278 px with pressed out-of-range notes.
7. Predecessor's claim of a B2 chip at key C, bar 6 is not reproducible; B2 occurs at bars 15, 16, 19, 20.

## 11. Not tested
- Real MIDI hardware and Web MIDI (state set via `window.mjh.S.pressed`).
- Audio and live playback (Space play/pause not re-run this round; predecessor PASS).
- R9 click-to-loop, R10, R11, R14, R16 not re-run this round (carried from predecessor).
- Full 5,070-shape sweep (only the 13-key × levels 0/4/8 × bars 1-36 text scan and the 13-key minor-label check were re-run).
- Keyboard-only Tab order at 1000x700; screen reader; reduced motion; Firefox and Safari.
- Widths 1100-1920 with the photo panel open (photo docking).
- Not read individually: full-page shots at 1440, 1000 and 1920; `C_lv8_bar15_idle_1000x700`; `C_lv8_bar15_620_scrolltop` (taken mid-scroll, sticky header settled at top 0 in `/tmp/qa2/scrollchk.py`); `match_C_lv8_bar6_47_1440x900`; `file_build_*` (same layout as the viewport shots, 0 errors).
