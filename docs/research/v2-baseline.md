# V2 baseline: QA verification (verify-ui, test mode)

Scope: verify only. No app code was edited. Served from `app/` on `http://localhost:8781/index.html`, 1440x900 chromium.
Level numbers are the app's level ids (0..8, as in `LEVELS`), so "level 3" = Root + 7th and "level 8" = Rootless A/B + bass root.

## 1. Engine tests

`cd app && node --test tests/engine.test.mjs`

| Tests | Pass | Fail | Skipped |
|---|---|---|---|
| 30 | 30 | 0 | 0 |

## 2. Console and load

Load of `index.html` at 1440x900: `window.mjh` exposes `S, song, transport, getPlan, render, keyboard, chart, LV`.

| Console errors | Console warnings | Page errors |
|---|---|---|
| 0 | 0 | 0 |

Screenshot: `shots-v2base/00-load-1440x900.png`

## 3. Transposition and range sweep (node, `buildPlan(song.events, keyById(k), level)`)

117 (key, level) combos = 13 keys x 9 levels, 39 events each, 5070 shapes in total.

Overall: min MIDI **47** (C, L8, bar 6, root in bass), max MIDI **75** (C, L5, bar 6, 3rd).

| Check | Result |
|---|---|
| Combos with any note < 48 (C3) | **11** of 117 (all at L8; Db and Ab are the only keys without one) |
| Combos with any note > 84 (C6) | **0** |
| Combos with any note flagged `offKeyboard` | **11** |
| Notes flagged `offKeyboard` | 34 (all at L8) |
| Flag disagrees with `midi < 48 or > 84` | 0 |

Per level, min / max MIDI over all 13 keys:

| Level | Min | Max | Flagged notes |
|---|---|---|---|
| L0 Root | 48 | 59 | 0 |
| L1 Root + 3rd | 48 | 63 | 0 |
| L2 Root + 5th | 48 | 67 | 0 |
| L3 Root + 7th | 48 | 70 | 0 |
| L4 Guide tones | 53 | 71 | 0 |
| L5 Split | 48 | 75 | 0 |
| L6 Open stack | 48 | 75 | 0 |
| L7 Closed | 48 | 72 | 0 |
| L8 Rootless + bass | 47 | 72 | 34 |

Worst 10 (ranked by count of notes outside 48..84; Bb at L8 is the 11th flagged combo and is not listed):

| Rank | Key | Level | Min MIDI | Max MIDI | Notes < 48 | Notes > 84 | Flagged |
|---|---|---|---|---|---|---|---|
| 1 | C | 8 | 47 | 72 | 5 | 0 | 5 |
| 2 | E | 8 | 47 | 72 | 4 | 0 | 4 |
| 3 | G | 8 | 47 | 72 | 4 | 0 | 4 |
| 4 | A | 8 | 47 | 72 | 4 | 0 | 4 |
| 5 | B | 8 | 47 | 72 | 4 | 0 | 4 |
| 6 | D | 8 | 47 | 72 | 3 | 0 | 3 |
| 7 | F# | 8 | 47 | 72 | 3 | 0 | 3 |
| 8 | Gb | 8 | 47 | 72 | 3 | 0 | 3 |
| 9 | F | 8 | 47 | 72 | 2 | 0 | 2 |
| 10 | Eb | 8 | 47 | 72 | 1 | 0 | 1 |

Note: the flag uses `RANGE` (48..84). The `Keyboard` component is built with low 24, high 95 (`app.js`), so these notes are drawn; the flag is the only signal. Whether the in-app out-of-range banner shows for them was not checked in this pass.

## 4. Keyboard window width (`mjh.keyboard.win`, width = (hi - lo + 1) / 12 octaves)

Sweep over all 36 bars, two modes: sequential (window carried, as in playback) and fresh (reset before each bar).

| Key | Level | Mode | Min oct | Max oct | Distinct windows (lo-hi, octaves) |
|---|---|---|---|---|---|
| Ab | 3 | sequential | 2 | 2 | C3-B4 (2) |
| Ab | 3 | fresh | 2 | 2 | C3-B4 (2) |
| Ab | 8 | sequential | 3 | 3 | C3-B5 (3) |
| Ab | 8 | fresh | 2 | 3 | C3-B4 (2), C3-B5 (3) |
| C | 3 | sequential | 2 | 2 | C3-B4 (2) |
| C | 3 | fresh | 2 | 2 | C3-B4 (2) |
| C | 8 | sequential | 2 | 4 | C2-B4 (3), C2-B5 (4), C3-B4 (2) |
| C | 8 | fresh | 2 | 3 | C2-B4 (3), C3-B4 (2), C3-B5 (3) |

Note: the C/L8 sequential window reaches C2 (MIDI 36..47 region), so a window's lowest octave is not always C3; the window is chosen from the drawn notes plus the octave logic in `pickWindow`.

Screenshots (1440x900, bar 1): `shots-v2base/range-Ab-L3-bar1-1440x900.png`, `range-Ab-L8-bar1-1440x900.png`, `range-C-L3-bar1-1440x900.png`, `range-C-L8-bar1-1440x900.png`.

## 5. Pressed notes against the window

Method: `mjh.S.pressed = new Set(...)`, then `mjh.render()`, then count `.key.wrong` and `.key.pressed` in the DOM.

Ab / L8 (window MIDI 48..83):

| Input | `.key.wrong` | `.key.pressed` | Notes |
|---|---|---|---|
| Outside: 36, 108 | 0 | 0 | 36 and 108 not in `keyboard.keys`; announcer text empty |
| Inside, wrong: 59, 73 | 2 | 0 | |
| Inside, right: 53, 63, 67, 68, 72 | 0 | 5 | all shape notes lit |

Ab / L3 (window MIDI 48..71):

| Input | `.key.wrong` | `.key.pressed` | Notes |
|---|---|---|---|
| Outside: 36, 108 | 0 | 0 | 36 and 108 not in `keyboard.keys`; announcer text empty |
| Inside, wrong: 56, 64 | 2 | 0 | |
| Inside, right: 53, 63 | 0 | 2 | |

Observed: a pressed note outside the drawn window produces no `.wrong` element, no `.pressed` element, and no announcer text. In `keyboard.js` `apply()` such notes are skipped (`if (!k) continue;`).

Screenshots: `shots-v2base/pressed-outside-Ab-L8-1440x900.png`, `pressed-inside-wrong-Ab-L8-1440x900.png`, `pressed-inside-right-Ab-L8-1440x900.png`, `pressed-outside-Ab-L3-1440x900.png`, `pressed-inside-wrong-Ab-L3-1440x900.png`, `pressed-inside-right-Ab-L3-1440x900.png`.

Level mapping in the browser: digit keys call `setLevel(n-1)`, so level 3 was reached with key "4" and level 8 with key "9". The UI header confirmed "Root + 7th" and "Rootless voicings A/B + bass root".

## Not checked in this pass

- Screenshots at 1000x700 and 620x800 (verify-ui step 3).
- Keyboard range sweep through `onNote` for the lowest/highest key edges (verify-ui step 4 as written).
- Whether the out-of-range banner (`app.js` near the `offKeyboard` lookup) appears for the 11 flagged combos.
