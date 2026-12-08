# UX audit: My Jazz Hands (practice beside a sheet, half-width window)

Role: ux-designer. Method: real Chromium via Playwright against `python3 -m http.server 8811` (app files untouched).
Screens: `/tmp/ux/*.png` (first-run + playing at 1000x900, 640x900, 640x560, 1000x560; countin, lvl7, lvl4, group, settings, photo, h560_late, kbd_l5).
Scope of musical claims: none made here. One level label (7) is flagged for the pedagogy-reviewer, not judged.
Scenario: Yamaha Reface, hands busy, eyes alternate between sheet and screen, window ~640px wide.

Severity: BLOCKER = defeats a stated goal or breaks operation; MAJOR = frequent friction or accessibility failure; MINOR = polish.

---------------------------------------------------------------------------------------------------

## BLOCKER

### B1. "Melody" is promised in three places but there is no melody (stated goal: show the actual melody)
- Evidence: `mjh.song.melody.length === 0`, localStorage melody = null. Level 0 is named "0 · Root + melody", its hint says "the melody lights up on the keyboard too", Settings has a "Show melody" checkbox (ticked by default). Nothing ever lights up (`first.png`, `play.png`). The only route to a melody is "Record melody" in a collapsed Settings panel, which needs a MIDI keyboard; in the test browser MIDI was "denied/unavailable" (`settings.png`).
- Why it matters: the learner trusts labels. A level and a checkbox that silently do nothing read as a bug, and the actual melody is the thing the learner reads on the sheet.
- Change (UI, `index.html` + `src/app.js`):
  1. Until `melody.length > 0`, rename level 0 to "0 · Root" (levels are built in `voicing.js`, so ask engine/UI owner; or override label in app.js) and hide/disable `#melodyon` with the label "Show melody (none yet)".
  2. Put a visible empty-state in the "now" card (`#now`): "No melody loaded. Record it (needs MIDI keyboard) or import" with a button that opens Settings scrolled to Record.
  3. Add "Import melody (JSON or MIDI file)" next to Copy melody JSON, so a melody can come from the user's own transcription. Do not ship a transcribed copyrighted melody; the user supplies it.
  4. Move "Record melody" out of the buried Settings details into a small "Melody" group in `.bar2`.

### B2. Space bar plays/pauses only if nothing is focused; after any button click it does something else
- Evidence (test): click `+4th` (key A♭ -> D♭), press Space: key moved again to G♭, `transport.playing === false`. Same after clicking the tempo slider (Space does nothing). `app.js` keydown handler returns early for BUTTON/INPUT/SELECT on Space so the focused control gets the native action.
- Why it matters: this is the main hands-busy control. After any mouse tweak the shortcut silently becomes "repeat last button", which changes the key while the player is mid-chorus.
- Change (`src/app.js` keydown handler): handle Space globally (preventDefault) except when the target is a text/number input or an open select; after a click on a header button call `document.activeElement.blur()` or move focus to `#play`. Also give Space precedence over button activation on keydown + keyup (preventDefault on both).

### B3. Arrow keys are hijacked while a dropdown has focus (keyboard-only users cannot operate Key/Level/Loop)
- Evidence (test): focus `#level`, press ArrowDown: level stayed 0, key jumped D♭ -> C (`window.keydown` only exempts INPUT/TEXTAREA, `e.preventDefault()` on ArrowUp/Down kills the native select change). [ ] tempo keys are also dead while the tempo slider has focus (bpm stayed 85 after `]`).
- Change (`src/app.js`): extend the early-return to `SELECT` for arrow keys, and to `input[type=range]` for [ ] (or let ArrowLeft/Right on the slider work natively). Add a documented, non-colliding shortcut set (see M2).

---------------------------------------------------------------------------------------------------

## MAJOR

### M1. Sticky header eats 75% of a short window; almost no chart is visible while playing
Measurements (`.sticky` offsetHeight, chart px visible = window height - sticky):

| Viewport | Sticky header | Chart visible |
|---|---|---|
| 1000x900 | 405 px | 495 px (about 2 rows of 4 bars) |
| 640x900 | 419 px | 481 px (about 3 rows of 2 bars) |
| 640x560 | 419 px (75%) | 141 px (1 bar row, 2 bars after scroll) |
| 1000x560 | 405 px (72%) | 155 px (`w1000h560_play.png`: one row, next row cut) |

- Header contents: brand row, transport, key/level/loop row, hint line, 168px keyboard (102px at 640), now-card (89px), zone map (32px). The keyboard + now-card + zone map are all needed while playing; the brand row, hint, and settings-type controls are not.
- Also: with only the current row visible, the player cannot see upcoming chords at all; the sheet is the only look-ahead, which defeats the screen's purpose of showing key-centre changes ahead.
- Auto-scroll test (240 bpm, 640x560): the current bar sits at y 442-528 each time but only 2 bars are fully visible (`h560_late.png`); scroll is smooth-animated and lags at high tempo.
- Change (`style.css`, `index.html`):
  1. Compact "play mode": when `transport.playing` (or a "Compact" toggle, auto-on when `innerHeight < 700`) collapse `.brand`, `.hint`, and the `.bar2` row into a one-line strip; keep transport + now-card.
  2. Merge `.nowbox` and `.zwrap` into one band; put the chord name, next chord, beat counter and key-centre pill on one row (about 70px total).
  3. Make the keyboard `max-height: 22vh`.
  4. Target: sticky <= 45% of height at 560 (about 250px) leaving 2 chart rows.

### M2. Hands-busy ergonomics: no way to practise "this ii-V-I" or change key without the mouse
- Evidence: Loop options are a `<select>` (needs 2 clicks + bar click to define the group); no shortcut for loop mode, level, count-in, or "next/previous bar group". Tempo shortcuts exist ([ ] in 5 bpm steps) but are not shown in the UI near the tempo (only hidden in collapsed Settings, `settings.png`). Key shortcuts: arrows (up/down/right/left) which collide with scrolling and selects (B3).
- Tap targets (measured at 660px): Stop 35x31, tempo slider thumb row 16px high, key buttons 43-53x31, `.zseg` 52-220 x 26, settings checkboxes 13x13 (all below 44px recommended; 24px WCAG 2.2 minimum is met by buttons but not by checkboxes/slider).
- Change:
  1. Shortcuts: `L` cycles loop (Whole tune > Section > Key centre > ii-V-I > Once), `1-8` select level 0-7, `N`/`P` next/previous group, `K` focus key menu, `?` opens a shortcut sheet; show them as tooltips on the buttons and as `<kbd>` hints in a one-line footer of the header ("Space play, [ ] tempo, arrows key").
  2. "Loop this" button on each chart bar group (the `ii-V-I in A♭` label at `.bar.g-start::after` is already there; make it a clickable chip that sets loop=group and jumps). One click = drill this ii-V-I.
  3. Enlarge: tempo number+slider to 44px high with +/- 5 buttons; Stop/Play 44px; checkboxes 20px+ with label hit area padding.
  4. Pedal option: map Reface-friendly keys (e.g. MIDI CC64 sustain pedal press = play/pause, if a pedal is present).

### M3. Key change while playing is abrupt and uninformed
- Evidence (test): ArrowRight at beat 3 of bar 1 set `S.keyId` = D♭ immediately; the display switched to D♭ about two beats later, mid-bar (bar 2). The `#key` select shows the new key while the chart still shows the old one until it flips (`applyKeyUi2`). There is no count-in/warning and no confirmation of which key was chosen.
- Change (`src/app.js` selectKey while playing): queue the change for the next chorus/loop wrap (like key-per-chorus mode) or the next bar line, show a pill "Next: D♭ (at bar 1)" in the now-card, and flash the key select. Offer "switch now" as the exception.

### M4. "What am I supposed to play next" is weak
- Evidence: next chord appears only as a dashed yellow outline on keys (`.key.next rect`, 2.5px, accent #ffd166). On white keys that is 1.28:1 against #f4f1ea (computed): nearly invisible (`kbd_l5.png`, white-key dashed outline barely visible). No text for the next chord anywhere. The chart row does not mark the upcoming chord. The "Preview next chord" toggle is hidden in Settings.
- Change (`index.html` `#now`, `src/app.js` render, `style.css`):
  1. Add `<div class="nextbox">NEXT  Bm7  ii7 | 1 B♭</div>` beside the current chord (smaller, muted-bold), updated by `nextShape`.
  2. Chart: add `.chord.next` style (dotted underline) to the upcoming chord cell.
  3. Keys: draw the next-notes outline in a high-contrast double stroke (dark+white), or a small chevron marker above the key.
  4. Beat feedback: replace the 7px `.dots` in each bar with one large beat strip in the now-card (4 pills, current filled), because at a glance from the sheet 7px dots are unreadable.

### M5. Colour-only/unlabelled role colours, tiny labels, low contrast, no legend (first-run comprehension)
- Evidence:
  - No legend explains red/orange/green/blue/purple or the dashed outline; nothing on screen says "1 = root, 3 = third...". First-run (`w640h900_first.png`): a red key with "1 F" is the only hint; the header says nothing about what to do (no title for "Level").
  - Labels in the SVG scale with the width (viewBox 1044): at 640px width scale = 0.59, so degree label = 8.9px, note name = 6.5px, black-key note name = 5.3px (computed, `kbd_l5.png`). Unreadable at a glance.
  - Contrast of white label text on role fill: R 3.9:1, 3rd amber #f5a524 2.0:1 (fail), 5th green 3.2:1, 7th 5.2:1, 9th 5.2:1, melody teal 3.1:1. On white keys, the key fill against #f4f1ea is 1.8:1 for the 3rd.
  - Colour-blind: simulated deuteranopia puts root red and third amber at near-identical olive/yellow (170,182,76 vs 215,221,75). Digits are present, so not colour-only, but too small to rescue it.
  - Colour semantics collide: chart zone colours (blue/orange/green/pink/yellow) overlap with role colours (blue = 7th, orange = 3rd, green = 5th).
- Change (`style.css` `.key .deg/.nm`, `src/keyboard.js`, `index.html`):
  1. Add a one-line legend under the keyboard (`<div class="legend">` : swatch+shape+"1 root", "3", "5", "7", "9", dashed = next, teal = melody). Collapsible after first run (localStorage flag).
  2. Fix the label size in screen px: render the SVG labels with `font-size` compensated by scale (e.g. set text size via CSS `calc(var(--kscale) ...)`), minimum 12px for degree and 10px for note name; for black keys put the label under the key or above in a callout.
  3. Use dark text (#14161a) on amber, green and teal fills, or lighten/darken the palette to reach 4.5:1; add shape cues per role (e.g. root = square marker, 3rd = triangle) for colour-blind users.
  4. Decouple zone palette from role palette: use a neutral/pastel-cool scale for key centres, or restrict role colours to the keyboard.

### M6. Count-in and transport state feedback are small and late
- Evidence (`countin.png`): count-in shows "Count-in 3" in 14px yellow at the far right of the transport row; the now-card still shows "Bar 1 · beat 1" and the chart bar 1 is highlighted as if playing. The count text is polled via `aria-live=polite` (can queue). No visual pulse for beat 1.
- Change: large centred overlay or in-card "3 · 2 · 1" 48px, dim the chart during count-in, show "Bar 0 - count-in" in `#barinfo`; flash the Play button on each click. Respect reduced motion by using opacity only.

### M7. Key-centre change has no cue (stated goal)
- Evidence: key-centre info is the pill "Key center: A♭ major" (12px, `.zone`) and the 26px zone map. When the centre changes (bar 5->6, A♭ -> C) only the pill text and the highlighted segment change; there is no pre-announcement, no sound, and the large chord name is unchanged in style.
- Change:
  1. In the zone map, show the next segment name 2 bars before the change: "Next: C major in 2 bars" in the now-card.
  2. Brief full-width flash/stripe in the new centre's colour at the boundary (opacity only; off when `prefers-reduced-motion`).
  3. Optional audio: a different pitch on the click's first beat or a short tonic tone when "Hear key change" is on (add to Settings, default off).
  4. Explain the term once: tooltip "Key center = the major key the chords are temporarily pointing at".

### M8. User cannot tell which level they are on or why
- Evidence: Level is a `<select>` with the numeric name and a one-line hint (`#levelhint`, 12px muted) that only shows when changed. There is no progression ("do this after level 3"), no goal text, no marker in the chart. The key `0..7` mixes concept ladder (root, 3rd, 5th, 7th) and technique (open voicing, inversions, rootless). Level 7's hint names "Bill Evans types A and B": per CLAUDE.md rule 1 this needs a `verified` entry in `docs/practice-spec.md`; flag for pedagogy-reviewer (unchecked here).
- Change (`index.html` `.bar2`, `src/voicing.js` LEVELS meta):
  1. Replace the select with a segmented 0-7 stepper (prev/next buttons plus current name) so it is a one-tap change; show "Level 3 of 7" next to the chord.
  2. Add a "why" line per level (what it trains and a recommended tempo/loop) and a status chip: "verified / convention / experimental" per level, as required by CLAUDE.md.
  3. Show the shape text in the now-card in a bigger style: for level 5 "Hold: 1 (root) 5 7 3" with each note coloured like the keys.

---------------------------------------------------------------------------------------------------

## MINOR

- m1. Tab order: Play, Stop, tempo number, tempo slider, key -, key select, key +, +4th, level, loop, chart, then zone-map buttons, then (chart bars and chart notes are not focusable at all), then Settings. Chart bars (`.bar`) are `div`s with click handlers: no keyboard way to jump to a bar. Change: make `.bar` a `<button>` or `tabindex=0 role=button` with Enter/Space, and Left/Right arrows between bars (roving tabindex).
- m2. ARIA: keyboard SVG has a static `aria-label` ("Piano keyboard showing the current chord") that never updates; `#chordname`, `#matchtxt` and level changes are not live. `#count` is the only live region. Change: add a visually-hidden `aria-live=polite` line "Bar 5: Dm7, play 1 D, 7 C" updated only on chord change; `aria-label` on the SVG should include the current notes; give the zone buttons `aria-label="Key center E major, bars 6-8"`; Play has both `aria-pressed` and changing text, pick one.
- m3. Focus ring: yellow 2px outline is visible on all controls (good). Sticky header can cover a focused chart element: add `scroll-padding-top: var(--sticky-h)` to `html`.
- m4. Reduced motion: CSS rule disables transitions, but `chart.js` uses `window.scrollBy({behavior:'smooth'})` (explicit option beats CSS) so smooth scrolling still occurs. Change: read `matchMedia('(prefers-reduced-motion: reduce)')` and use `behavior:'auto'`. Playhead glow (`.zhead` box-shadow) is static, fine.
- m5. Mid-C marker overlaps its label (`kbd_l5.png`, "C4" garbled); octave labels are 10px muted. Move the mid-C glyph above the key or drop it.
- m6. After Stop with loop = group, `transport.stop()` returns to the loop start (bar 6) and then `computeLoop(1)` resets the loop, which makes the next Play start at bar 6 with whole-tune looping. Make Stop return to bar 1 consistently, or keep "return to loop start" and keep the loop.
- m7. Count-in on a looped sub-selection: clicking Play with loop = ii-V-I gave a count-in each time you restart; fine, but the setting is hidden in Settings; add a small "count-in" toggle next to Play.
- m8. Photo panel (`photo.png`) is a 560px overlay covering the app at half width; use a split/inline toggle or open in a new tab so chart and photo can be compared. Minor because the user has the printed chart.
- m9. Settings are a collapsed `<details>` at the bottom of a long scroll: key-per-chorus ("Key on each chorus") is not discoverable. Surface it in the header as "Key: [A♭] [auto: stay / +4th / +1 / random]" and show "Chorus 2 -> D♭" in the now-card. The option also only works when loop = Whole tune; show a disabled hint otherwise.
- m10. Persisted `key` stores `S.keyId`, so reload starts in the new key, which is good; but the key select, Level and Loop have no visible "saved" semantics. Fine; mention in the README.
- m11. Page title/brand: "My Jazz Hands" repeats in `<title>`; at 640px the brand row uses 40px of the scarce vertical space (see M1).
- m12. Tempo: number + slider + [ ] 5-step; no tap-tempo, no "-5/+5" buttons, no per-level remembered tempo. Nice to have.

---------------------------------------------------------------------------------------------------

## Answers to the brief's questions (short)

1. First run within 5 seconds: partial. The user can find Play and the chord name, but cannot tell what the coloured keys mean (no legend, 6-9px labels) or what Level means; the app does not say "play these keys with your left hand along with the chart" (M5, M8).
2. Core loop: working but feedback is late/small: next chord is a faint dashed outline only (M4), count-in is tiny (M6), beat dots are 7px (M4), a key change mid-play flips mid-bar (M3), the key-centre change is silent (M7).
3. Viewport: 560px-tall windows leave 140-155px of chart; even 900px tall leaves about 480px (M1). At <=720px the chart goes to 2 columns (good, `w640h900_play.png`); at 1000px 4 columns, fine.
4. Hands-busy: Space/arrow shortcuts are fragile (B2, B3), no loop/level shortcuts (M2), key-per-chorus buried (m9).
5. Accessibility: keyboard focus ring good; selects/arrows broken (B3); chart bars unreachable (m1); contrast fails on amber/teal labels (M5); reduced-motion partly ignored (m4); muted text contrast OK (6.2:1 on #14161a).
6. Missing affordances: no melody (B1), no key-centre cue (M7), level rationale (M8).

---------------------------------------------------------------------------------------------------

## Top 8 changes, in priority order

1. Fix keyboard handling (B2 + B3): Space is always play/pause, arrows and [ ] do not break selects/slider; blur buttons after click.
2. Make the melody real or honest (B1): rename/disable level 0 melody and checkbox until a melody exists; add import and move recording out of Settings.
3. Shrink the sticky header into a compact play mode, target <= 45% of window height at 560px (M1).
4. Add a "NEXT" chord box with beat strip and mark the upcoming chord in the chart (M4), plus bigger count-in (M6).
5. Legend + readable key labels (>= 12px/10px) + dark text on amber/green/teal + shape cues; decouple zone colours from role colours (M5).
6. One-click drill of a ii-V-I: clickable group chips, `L` loop shortcut, `1-8` level shortcuts, larger tap targets (M2).
7. Queue key changes to the next bar/chorus with a visible "next key" pill; surface key-per-chorus in the header (M3, m9).
8. Key-centre change cue: "next centre in 2 bars" plus boundary flash (reduced-motion safe) and optional tone (M7); level stepper with "why" lines and status chips (M8).

## Summary
The core engine is working and the chart is clear, but the app is not yet usable hands-busy at half width. Two keyboard bugs (Space after a click, arrows inside dropdowns) break the main shortcuts; the melody feature is advertised but empty; the sticky header takes 72-75% of short windows; and the colour keys have no legend, 5-9px labels and failing contrast on the amber 3rd. Fixes 1-4 above give the biggest practical gain.
