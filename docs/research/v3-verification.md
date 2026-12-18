# V3 verification (qa-verifier, T1, test mode: no app code edited)

Snapshot: `app/` as of about 23:00-23:07 UTC on 2026-12-18. The song JSON and `tests/melody.test.mjs` changed at 23:03 (bar 1 melody reclassified from `verified` to `guess`); the JS and CSS did not change after 22:59. Results below are for the snapshot, and the rebuild in step 2 used the post-23:03 files.

Screenshots: `docs/research/shots-v3qa/` (names are given per item). Scripts: `/tmp/qa/`.

## Verdict

**Not ready to ship as-is.** Unit tests pass and the core behaviour works. Four visual or build defects need fixing first. Two are the owner's named concerns (type and root colour), so the fix matters.

## Results by step

| # | Item | Result | Evidence |
|---|---|---|---|
| 1 | `node --test tests/*.test.mjs` | **PASS 51/51** (0 fail). Re-run at 23:04 on the changed snapshot: still 51/51. | terminal |
| 2a | Scratch build (`node build.mjs`, copy of `app/` in `/home/claude/b/appv3`) | **PASS** exit 0. Local dist 403 KB, public 111 KB. | terminal |
| 2b | Public and dist output: 0 `<script src>` | **PASS** (0 in both). | grep |
| 2c | Public output: 0 embedded JPEG | **PASS** (0). Dist has 1 (the local-only photo, expected). | grep |
| 2d | Fonts in built files | **FAIL.** `@font-face` keeps `url("fonts/AtkinsonHyperlegible*.woff2")` as a relative link and the build does not embed or copy the 5 files. Opened via `file://`, all 5 faces are `error`, `document.fonts.check` is `false`, and 5 `ERR_FILE_NOT_FOUND` appear for both `dist/jazzhands.html` and the public `index.html`. On GitHub Pages `fonts/` would sit under `app/`, not the site root, so it would 404 there too. The served `app/` works: all 5 faces `loaded` at 1440, 1000, 620 and 1920. | `/tmp/qa/pass3.json` |
| 2e | Repo-root `index.html` (the public site file) | **STALE**: 14:34 build, no `keyhome` or `melodypill`, so none of V3 is published. Rebuild needed after the font fix. | grep |
| 3 | Served app at 1440x900, 1000x700, 620x800, 1920x1080: console errors | **PASS** (0 errors or warnings, 0 4xx or failed requests, no horizontal overflow). | `shots-v3qa/srv_idle_*.png`, `srv_idle_*_full.png` |
| 3b | Visual read of each screenshot | Layout holds at all four sizes. Visible defects are listed below (V-1 to V-4). Text under 12px: none (computed style). Truncation: level name and caption use ellipsis by design. `turnaround → Fm7` is clipped by 6px at 620. | screenshots |
| 4 | Sticky header height, idle, level 0 (caption on) / level 1 (no caption) | 1440x900: **281 px (31.2% of H) / 272 px**. V2 budget ≤230 px: **FAIL by 42-51 px**. 620x800: **297.7 px (37.2%) / 276.7 px**; a 57 px LOOP row also sits above the sticky at load and scrolls away; total at load 357.7 px (44.7%). V2 budget ≤189 px: **FAIL by 88-109 px**. 1000x700: 287.7 px (41.1%) / 293.7 px (no V2 budget at this size). 1920x1080: 233 px (21.6%). The builder's "~274 / ~277" is close to the level-1 numbers; the level-0 numbers are higher. | `/tmp/qa/pass3.json` |
| 5 | Contrast (WCAG 2, computed from the `:root` tokens; script `/tmp/qa/contrast.py`) | **Text:** all ≥4.5 on ground, surface and key-white (lowest: role-7 `#3F7FFF` 5.37 on ground, 4.99 on key; wrong 5.78; ink-lo 6.12). **Non-text:** rule-2 3.30 on ground, 3.07 on key; rule-3 6.12. **Key labels on role fills:** black text ≥5.69 on every fill. **Failing label colours** (see V-2, V-3): ink-hi `#F2F2F2` on root white 1.12:1; on 7th blue 3.30:1. **Root white vs wrong red vs melody magenta:** root is white; wrong is red `#FF4433`; melody is magenta `#FF5CC8`, ΔE 18.6 from wrong and ΔE 22.2 from root. Visually, pressed-wrong (red with ✕) and melody (magenta with ♪) read apart. Not modelled: colour-blind simulation. | `shots-v3qa/qa_keyboard_pressed_2x_1440.png` |
| 6a | `♪ Melody` pill toggles lane and ring | **PASS.** Off: 0 lanes, 0 keyboard melody keys. On: 39 lanes, 1 key in the idle shot. `aria-pressed` follows. | `/tmp/qa/pass2.json` (6.toggle_*), `shots-v3qa/qa_melody_off_1440x900.png` |
| 6b | Auto-suggest, no explicit choice | **PASS.** Level 0 on; level 4 (index 4) off; back to level 3 on. | 6.auto_* |
| 6c | Explicit choice is not overwritten | **PASS.** Pill off at level 0 stays off at levels 4 and back at 0. Pill on at level 0 stays on at level 4. | 6.explicit_* |
| 6d | Solid vs dashed match the verified set | **PASS (current snapshot).** Solid lane segments are bar 6 beat 3, bars 7, 8, 23, 24 and 25: exactly the 6 `verified` entries in the JSON and in `docs/research/v3-melody.md`. Bar 1 is `guess` (dashed). Keyboard ring: bar 7 (64) solid, bar 23 (68) solid, bar 9 (63) dashed. Caught at 23:03: bar 1 read `verified` in the JSON until then; it is now `guess`, with the test changed to 6. | `6.lane_bars`, `probe5` |
| 7a | +4th twice then Home | **PASS.** Gb to Ab at once (idle). `−4th` from Ab gives Eb. | 7.* |
| 7b | Home while playing queues for the next bar line | **PASS.** Pressed at beat 2.74 of bar 1; applied at beat 3.87 (the bar line; timing lag is within 0.13 beat). Mid-bar the pending key is `Ab`. | `/tmp/qa/pass4.py` |
| 7c | Stop after Home does not revert | **PASS.** Gb (picked), play, Home, then Stop: key is Ab, `S.startKey` = Ab. The named bug is fixed. | 7.bug_* |
| 8 | Regression set (from `v2-verification-2.md` R1-R17) | See table below. | |

### Regression table (V2 PASS list, R1-R17)

| Item | Result | Note |
|---|---|---|
| R1 fixed 48-84 range | **PASS** | 37 keys idle, and 37 after out-of-range presses. Sweep of 13 keys x 9 levels (117 states): always 37 keys, no in-range planned note missing from the keyboard. |
| R2 octave labels | **PASS** | C3, C4 (middle C), C5, C6 visible. But see V-4 (label collision). |
| R3, R5 | NOT RE-RUN | |
| R4 out-of-range never silent | **PASS** | Held F♯1 shows `◀ ✕ F♯1 not in this shape (off keyboard)`; held C7 shows `✕ C7 not in this shape (off keyboard) ▶`. Nothing shows once released, as expected. |
| R6 chart width 55-65% | NOT RE-RUN | |
| R7 info beside chart; keyboard visible at 1440x900 | **PASS** | Info and chart both start at y 291. Keyboard in view without scrolling. |
| R8 narrow (620) | **PARTIAL** | No horizontal overflow. Header height fails the 189 px budget (see item 4). |
| R9 ii-V-I list (minor ii-V labels) | **PASS** (partial scope) | Bars 14-16 and 21-23 read "minor ii–V into a major I". Full 13-key sweep not repeated. |
| R10, R11, R12, R13, R14 (caption), R16 | NOT RE-RUN | R13 note list not checked at 1000/620. |
| R15 info collapse persists | **PASS** | Collapse sets `localStorage mjh.infoOpen = "false"`; after reload the panel is still closed. |
| R17 unit tests | **PASS** | 51/51. |
| Lowest-note check, level 7 | **PASS** | Upper notes only: "lowest note should be C (the lowest note of the shape)". With C added: no message. |
| Lowest-note check, level 8 | **PASS** | Upper notes only: "lowest note should be F (the bass)" and no tick. Bass added: "Type B", no message. |
| Exact octave | **PASS** | With it on, F4 for F3 shows wrong (red). Off, it shows the other-octave hatch. |
| Edge chips | **PASS** | Out-of-range pressed note: chip shows. Off-keyboard target (D key, level 8, B2): `◀ 1 below: B2 · play in octave 3`. |
| Double flat/sharp pills | **PASS** | No `♭♭`, `♯♯`, `𝄫`, `𝄪` in body text across 13 keys x 9 levels. |
| ii-V-I minor-into-major | **PASS** | See R9. |
| Info panel collapse | **PASS** | See R15. |

## Defects, in priority order

- **V-1 (build, high).** The built single-file HTML and the public `index.html` load zero fonts. `build.mjs` inlines CSS but not the woff2 files, so `url("fonts/…")` breaks. Fix: base64-embed the woff2 in the build, or copy `fonts/` next to the output. Not fixed here.
- **V-2 (visual, high).** The root key's degree numeral "1" and note name "F" are `--ink-hi` `#F2F2F2` on root white `#FFFFFF`: **1.12:1**, effectively invisible. Cause: `style.css`, `.key.role-R text { fill: var(--ink-hi) }`. Should be `--on-color` (black), as the design spec says. Visible in `shots-v3qa/qa_keyboard_pressed_2x_1440.png` and `qa_lv8_idle_2x_1440.png`.
- **V-3 (visual, medium).** The 7th key's labels are `--ink-hi` on `#3F7FFF`: **3.30:1**, below the 4.5:1 for 12px text. Cause: `.key.role-7 text`. The spec's black label gives 5.69:1.
- **V-4 (visual, medium).** When the target band is C4, `play in octave C4` is drawn over `C4 (middle C)` in the band strip (`shots-v3qa/qa_lv8_idle_2x_1440.png`).
- **V-5 (budget, known).** Sticky header over the V2 height budget (item 4). Builder flagged it; this confirms it. Owner decision needed.
- **V-6 (publish).** Repo-root `index.html` is the pre-V3 build (14:34). Rebuild after V-1.
- **V-7 (minor).** At 620 the level-0 melody disclosure ellipsises mid-sentence ("solid ring = inde…"); the `details` link is the way to read it. `turnaround → Fm7` clips by 6px.

## Did not test

- Audio playback, sound quality, and MIDI hardware (only a mocked `requestMIDIAccess`).
- Colour-blind simulation (the ΔE figures are normal vision only).
- R3, R5, R6, R10, R11, R12, R13, R14 caption, R16; the Space shortcut; the computer-key piano; melody recording; the Settings and photo panels.
- Keyboard focus rings and reduced-motion behaviour.
- Half-screen layouts other than 1000x700 and 620x800.
- Level 5 and 6 melody behaviour (only the auto-suggest threshold was checked).

## Files written

- This report: `/mnt/user-data/outputs/mjh/docs/research/v3-verification.md`
- Screenshots: `/mnt/user-data/outputs/mjh/docs/research/shots-v3qa/` (`srv_idle_{1440x900,1000x700,620x800,1920x1080}.png` and `_full`, `scratch_{dist,public}_file_1440x900.png`, `qa_keyboard_{idle,pressed}_2x_1440.png`, `qa_lv8_idle_2x_1440.png`, `qa_melody_off_1440x900.png`, `qa_bar7_melody_1440x900.png`)
- Scripts (outside the repo): `/tmp/qa/pass1.py` to `pass7.py`, `contrast.py`, `probe*.py`, `common.py`
