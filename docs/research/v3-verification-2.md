# V3 verification, round 2 (qa-verifier, T1, test mode: no app code edited)

Scope: re-verify the fix pass in `docs/decisions/ui-changes-v3.md` ("Fix pass" section) against the round-1 blockers in `docs/research/v3-verification.md`.
Snapshot: `app/` as found at the start of this round (~23:19 UTC, 2026-12-18). Repo-root `index.html` is byte-identical to a fresh scratch build of the same `app/`.
Browser: Playwright Chromium 158 (headless). Built files opened via `file://`.
Screenshots: `docs/research/shots-v3qa2/`. Scripts and raw JSON (outside the repo): `/tmp/qa3/` (`p1_fonts.py`, `p2_contrast_header.py` -> `p2.json`, `p3_main.py` -> `p3.json`, `p4_ring_lane.py` -> `p4.json`, `p5_regress.py` -> `p5.json`, `common.py`).

## Verdict

Round-1 blockers closed: fonts (V-1), root contrast (V-2), 7th contrast (V-3), C4 label collision (V-4), the level-0-only melody disclosure, and the chart lane. The published `index.html` is now the V3 build (V-6).

Still open, one known and one new:
- Header height: over the V2 budget at every width measured. Known; this round only measured it.
- **New FAIL on item 3:** two non-role label states are under 4.5:1. The melody key that is also the upcoming chord gives 2.46:1, and upcoming-chord note names on non-role keys are effectively invisible (1.00 to 1.14:1). The second is pre-existing (round-1 screenshot shows the same missing name), but round 1 did not measure it.

## Results by item

| # | Item | Result | Evidence |
|---|---|---|---|
| 1 | `cd app && node --test tests/*.test.mjs` | **PASS 51/51**, 0 fail. | terminal |
| 2 | Scratch build: copy of `app/` to `/tmp/qa3/mjh/app`, `node build.mjs` (esbuild from `/home/claude/b/node_modules`, symlinked) | **PASS**, exit 0. dist 480 KB (with photo, was 403 KB: fonts now embedded), public 188 KB (was 111 KB). | terminal |
| 2b | Fonts, `file://`, dist / public / repo-root `index.html`: `document.fonts.status` | **PASS** `loaded` on all three. All 5 faces `loaded` (Atkinson Hyperlegible Next 400/700/800, Mono 400/700). `check()` true for both families. 0 console errors or warnings, 0 failed requests. No `fonts/` url left in the CSS. | `/tmp/qa3/p1_fonts.py` |
| 3 | Contrast, key label on its own fill, all 9 levels x 144 beats (melody forced on), label worst case per role | **Role labels PASS:** root 21.00:1 (was 1.12), 3rd 13.02, 5th 11.20, 13th 11.20, 7th 5.69 (was 3.30), 9th 11.69, melody (not next) 7.62. **FAIL, next-state labels:** melody key that is also the next chord: `♪` label `#F2F2F2` on magenta **2.46:1** (`.key.next:not(.on) .deg`, style.css line 244). Upcoming-chord note name on non-role keys: `.nm` stays black on dark body, **1.00:1** (black key) and **1.14:1** (white key). Not visible in `c4_band_state_lv4_beat0_2x.png` (dashed key shows the degree only). | `p3.json` (`3_contrast_worst`) |
| 3b | Octave hatch keys | Not a label problem: the key carries no degree or name text (`deg` and `nm` empty). Only the hatch and badge. | `octave_hatch_key_4x.png` |
| 4 | C4 band label vs "play in octave C4" | **PASS.** 143 states (9 levels x 144 beats) show the hint on the C4 band; **0 bounding-box overlaps**. Label ends at x 391.8, hint starts at x 401.8 (10 px gap). | `c4_band_state_lv4_beat0_2x.png`, `c4_band_state_fullviewport_lv4.png`, `p3.json` |
| 5a | Melody disclosure, every level 0-8 with melody on | **PASS.** `#melodycap` visible at all 9 levels (forced on, pill explicit). 12 px, `#B8B8B8`, no clipping, on screen at 1440x900. Also visible at 1000x700, 620x800, 480x800 (levels 0, 4, 8). | `melodycap_lv0..8_1440x900.png`, `melodycap_{1000x700,620x800,480x800}_lv0.png`, `p5`/session output |
| 5b | Guess vs sourced ring, zoomed | **PARTIAL.** At 4x: sourced (bar 6 beat 3, MIDI 71) = solid 2.5 px ring, plain name `B`; guess (bar 9 beat 1, MIDI 63) = dashed 6/4 ring, `♪?`, italic `E♭?`. Fair natural-size pair on white keys (sourced B vs guess F, MIDI 65): sourced reads clearly, the dashed guess ring is small and broken, and the `?` marks carry most of the cue. The dash alone is marginal at 1x. | `ring_sourced_bar6b3_m71_4x.png`, `ring_guess_bar9b1_m63_4x.png`, `ring_{sourced_white_B_m71,guess_white_F_m65}_natural1x_strip.png` |
| 6 | Header height, idle `#sticky`, measured after the fix pass (no judgement) | 1440x900: **281 px (31.2%) with caption, 272 px (30.2%) without.** 1000x700: **269.7 px (38.5%) with caption, 275.7 px (39.4%) without** (the no-caption state measured 6 px taller here; not investigated). 620x800: **258.7 px (32.3%)** at every level. 480x800: **299.7 px (37.5%)**. Round-1 1000x700 was 287.7 / 293.7, so the fix pass removed about 18 px there. Claimed figures are confirmed at 1440, 620 and 480. The 1000 figure is lower than the "~287" I was pointed to. | `p2.json` |
| 7 | Chart melody lane | **PASS.** Lane CSS height **22 px** (was 14). Per-note onset markers: sourced = filled `.meldot`, guessed = dashed hollow `.meldot.guess`. Across bars 1-8 the marker centres move from **y 2.92 px to 16.13 px** inside the lane (13.2 px of vertical movement, so direction reads). Bar 6 shows two onsets at different heights (guess 14.66, verified 5.86). | `chart_lane_bars1-8_2x.png`, `p4.json` |
| 8a | Home / +4th / -4th, stopped | **PASS.** +4th Ab to Db immediately, +4th again to Gb, -4th to Db, Home to Ab. | `p5.json` (`A1_stopped`) |
| 8b | Home / +4th while playing | **PARTIAL.** +4th while playing: `keyId` stays Ab, `pendingKey` = Db, applied when the scheduler reached bar line 4 (`onSchedule` in app.js). Home while playing queued the same way. Stop after Home: keyId, startKey, and the select all stay Ab (no revert). The audible timing was not measured: `transport.pos` stayed at 0 for over 2.5 s in this headless session, then jumped to 3.00. | `p5.json` (`A2_playing`) |
| 8c | Fixed 48-84 range | **PASS.** 37 keys at idle (min MIDI 48, max 84). Still 37 after out-of-range presses 40 and 90. | `p5.json` (`B_range`) |
| 8d | Edge chips | **PASS.** Press 40: `◀ ✕ E2 not in this shape (off keyboard)`. Press 90: `✕ F♯6 not in this shape (off keyboard) ▶`. | `p5.json` |
| 8e | Lowest-note check, UI levels 8/9 and 9/9 | **PASS.** Level 8: upper notes only gives "lowest note should be C (the lowest note of the shape)", none once the low note is added. Level 9: "lowest note should be F (the bass)", none once the bass is added. "Type B" tag shows at level 9. | `p5.json` (`C_lowest`) |
| 8f | Exact octave | **PASS.** Pressing the chord tone one octave up: exact off gives `key white octave role-R` (hatch), exact on gives `key white wrong`. | `p5.json` (`D_exact`) |
| 8g | Double flat / sharp pills | **PASS.** 13 keys x 9 levels = 117 states; no `♭♭`, `♯♯`, `𝄫`, `𝄪` in body text. | `p5.json` (`E_double_accidental`) |
| 8h | ii-V-I minor-into-major labels | **PASS (visual).** Info list shows "bars 14–16 ii–V–I in G, minor ii–V into a major I" and "bars 21–23 ii–V–I in E, minor ii–V into a major I" at level 9. Not checked as text. | `melodycap_lv8_1440x900.png` |
| 8i | Info panel collapse persists | **PASS.** Click sets `mjh.infoOpen = "false"`; still closed after reload. | `p5.json` (`G_info`) |

## Defects, priority order

1. **N-1 (contrast, FAIL, new to this round's measurement).** Melody key that is also the upcoming chord: `♪` / `♪?` label is `#F2F2F2` on `#FF5CC8`, 2.46:1. Cause: `.key.next:not(.on) .deg { fill: var(--ink-hi) }` (style.css line 244) runs on keys that also carry `.mel`. Suggested fix for whoever owns the build: use `--on-color` for the `.deg` of a melody key in the next state, or drop the `next` deg override where `.mel` is set. Not fixed here.
2. **N-2 (contrast, FAIL, pre-existing).** Upcoming-chord note name on non-role keys is black on the dark key body (1.00 to 1.14:1). Cause: `.key .nm { fill: var(--on-color) }` (style.css line 228) with no `.key.next:not(.on) .nm` override. Round-1 screenshot `shots-v3qa/qa_keyboard_idle_2x_1440.png` shows the same missing name under the dashed next key.
3. **H-1 (header, known).** Header is over the V2 budget (≤230 at 1440x900, ≤189 at 620x800). Measured, not judged. Lead decision, as logged.
4. **O-1 (observation, not in round 1).** `#levelnext` / `#levelprev` are `display:none` when the layout column is under 600 px (style.css line 387). At 480x800 the level arrows are gone, and levels are reachable through the level menu (face) and keys 1-9 only. Intentional per the CSS, but not recorded in the decisions doc.
5. **O-2 (observation).** At 1000x700 the no-caption state is 6 px taller than the caption state. Not investigated.

## Did not test

- Real MIDI hardware and the Web MIDI path (only the in-page `S.pressed` route was used, the same state path `onNote` uses).
- Audio, sound, audible timing of key changes and bar-line application (headless transport `pos` did not advance as expected, so the queue was checked at the scheduler, not the ear).
- Screen readers, keyboard focus rings, reduced-motion.
- Other browsers (Firefox, Safari) and mobile. Colour-blind simulation.
- Not re-run from round 1: R3, R5, R6 (chart width), R10-R14 (caption wording), R16, the Space shortcut, the computer-key piano, melody recording, the Settings and photo panels.
- The served app via `run.sh` (I used `file://` built files and the repo-root `index.html`, which are byte-identical to the scratch build).
- Half-screen widths other than 1000x700, 620x800, 480x800. 1920 not re-measured this round.
- Hatched other-octave keys in the contrast sweep (only checked that they carry no label text).

## Files

- This report: `/mnt/user-data/outputs/mjh/docs/research/v3-verification-2.md`
- Screenshots: `/mnt/user-data/outputs/mjh/docs/research/shots-v3qa2/`
- Scripts and raw JSON (outside repo): `/tmp/qa3/`
