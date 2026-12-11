# V2 plan (tech-pm, T2). Research of the V1 code, then decisions, tasks, risks

Scope: ONE song (All the Things You Are). Inputs: `docs/v2/REQUEST.md`, the code at `app/`. All line numbers are V1 as of this writing
(`app/src/*.js`, `app/style.css`, `app/index.html`). Nothing here changes a voicing rule or a musical claim; where a task could, it is marked **[sign-off]**.

## 0. Findings in six lines
1. V1 picks a *moving* whole-octave window (2-4 octaves) per chord and stretches it to the container width, so 2 octaves on a 1000px column look like one octave with huge keys.
2. Anything with no key in the window is dropped without a trace (`keyboard.js:129,133,140,145`: `if (!k) continue`). A pressed note outside the window shows nothing, and the match card can still say OK.
3. `render()` matches on pitch class (`app.js:311-314`), the keyboard colours by exact MIDI (`keyboard.js:143-147`): the two can disagree (card says match, key shows a cross).
4. Every note of every plan in all 13 key ids (12 keys, F# and Gb both present) x levels 0-7 already sits in C3-D#5 (MIDI 48-75), inside `RANGE` 48-84. Level 8 (default bass option) puts the bass on B2 (MIDI 47) in 34 note instances. That is the ONLY out-of-range case, and it is not covered by the existing register test (`tests/engine.test.mjs:235-245` loops `LEVELS.slice(0, 8)`).
5. Side finding (a V1 bug, musical text, **[sign-off]**): the turnaround labels are fixed strings in the Ab song (`songs/*.json` groups `label: 'V+7/vi → Fm7'` and `'turnaround → Fm7'`), returned verbatim by `groupLabel` (`chart.js:27`). In any other key the chart still says "Fm7". Transposition makes that wrong. Must be derived, not stored.
6. First slice (section 6, P1): fixed 37-key C3-C6 keyboard with edge indicator and octave bands, plus the range test. One developer, files `keyboard.js`, small hooks in `app.js`, tests.

## (a) How V1 chooses the window and why a note outside it is invisible

- Construction: `new Keyboard($('kbd'), { low: 24, high: 95 })` (`app.js:98`). `low/high` are the *allowed* range, C1-B6, not the shown range (`keyboard.js:23-25`, rounded to whole octaves).
- Choice: `Keyboard.update()` (`keyboard.js:112-119`) collects the MIDI of `now + next + melody` (line 114) and calls `pickWindow(mids)` (lines 36-55):
  - the window is whole octaves from `oct(min)` to `oct(max)` (lines 38-39);
  - if a window exists and already contains min..max it does not change (line 41); otherwise it only *widens*, and only if the union stays <= 4 octaves (line 43). If the union would be 5 octaves the window silently stays as is, so notes of `now` or `next` can be missing;
  - minimum 2 octaves (lines 46-49), clamped to C1..B6 (line 50).
- Reset: `keyboard.reset()` is called on every key change (`applyKeyUi`, `app.js:325`) and level change (`setLevel`, `app.js:364`) so the window jumps and is re-chosen. This is why the keyboard "moves".
- Width: `build()` makes the SVG exactly as wide as its container (`keyboard.js:59,68`: `ww = cw / whites.length`), so 2 octaves = 14 white keys spread over the full column. The window follows the music, never the player.
- Why a played note outside is invisible: `apply()` (`keyboard.js:121-150`) looks up `this.keys.get(m)`. In the `pressed` loop (lines 144-147) `if (!k) continue;` skips a MIDI note that has no key in the current window: no dot, no cross, no message. Pressed notes are NOT used by `pickWindow` (only `now/next/melody`), so the window never moves to show what the player did. Result: the owner plays C major below or above the window and sees nothing, while `render()` still computes `ok` from the raw set.
- The `match` check (`app.js:310-314`): `need` = pitch classes (`midi % 12`) of the current shape, `have` = pitch classes of everything pressed; `ok = pressed.size > 0 && every need in have`. It is octave-INsensitive, tolerant of extra notes, and ignores melody notes. Meanwhile `apply()` marks a pressed key `wrong` when its exact MIDI is not in `now + melody` (line 146). So C5 played for a C3 target gives card tick + cross on the key.
- The off-keyboard tag (`app.js:253-254`) reads `note.offKeyboard` set in `voicing.js:98` (`midi < RANGE.low || midi > RANGE.high`, `RANGE` 48-84, `voicing.js:9`). It is only a text tag under the chord, not on the keyboard.

## (b) Fixed 3-octave keyboard: design and fit

**Decision D1.** Show a fixed window of the Reface CS's 37 keys: MIDI 48-84 (C3..C6), i.e. 3 octaves + the top C: 22 white keys, 15 black. This equals `RANGE` (`voicing.js:9`, asserted in `engine.test.mjs:231`), so engine and keyboard share one source of truth: the Keyboard imports `RANGE` (or receives it from `app.js`).

**Fit (measured by script, 13 key ids x levels 0-8, `buildPlan(song.events, key, level)`):**

| Level | min MIDI | max MIDI | outside 48-84 |
|---|---|---|---|
| 0 | 48 | 59 | 0 |
| 1 | 48 | 63 | 0 |
| 2 | 48 | 67 | 0 |
| 3 | 48 | 70 | 0 |
| 4 | 53 | 71 | 0 |
| 5, 6 | 48 | 75 | 0 |
| 7 | 48 | 72 | 0 |
| 8 (default `bass` option) | **47** | 72 | **34 of 2522** (bass B2 for chords on B: BMaj7, Bm7, B7 and C♭ in Gb; 1-2 events per key) |
| 8 (`bass:'low'`, not reachable from the UI) | 36 | 72 | 507 (bass C2-B2, documented as needing the octave button) |

Largest single shape span is 24 semitones, so each shape fits inside a single 3-octave window. The app calls `buildPlan` without options (`app.js:93`), so only the default row matters.

**Verify by script** (task T2; the exploratory version is the table above): a node test `app/tests/fixed-range.test.mjs` that, for all `KEYS` (13) x all `LEVELS` (0-8), over every `shape.notes` of `buildPlan(song.events, key, level)`:
(i) asserts `midi` in [48, 84] except notes with `bass === true && midi === 47`; (ii) asserts every note with `midi` outside [48, 84] has `offKeyboard === true` and vice versa; (iii) asserts the exception set equals exactly the expected `{BMaj7, Bm7, B7, C♭...}` bass cases (snapshot the count: 34) so a voicing change that adds new outliers fails loudly. Also extend the old register test from `slice(0,8)` to all levels once the exception list exists. Also check `next` previews: `nextInfo` uses the same `getPlan` (`app.js:166`), so the sweep covers them.

**Decision D2 (notes outside the 3 octaves; "never silently dropped").** Keep the engine unchanged (voicing rules are out of scope and need the musician to sign off a change). The Keyboard owns an *edge indicator*:
- `Keyboard.update` computes `edge = { low: [...], high: [...] }` per category (`target` = from `now/next/melody` with MIDI outside `win`; `played` = `pressed` outside `win`).
- Drawn inside the SVG at the left and right end (a full-height slim band, 22-28px, over the first/last key, never over the root marker): chevron `◀` / `▶` + count + note name and octave, e.g. `◀ B2 bass` for a target, `◀ ✕ 2` in the wrong-note style for played notes. Text + arrow shape, so not colour-only. Target uses the dashed double outline of "next"/amber; played uses the cross badge.
- Tooltip/`aria-label` lists the notes ("1 target note below the keys: B2, bass. Use the octave-down button").
- The existing text tag (`app.js:253-254`) is rebuilt from `keyboard.edge` so the two cannot disagree; its `off.midi < 60` test (line 254) is replaced by the real direction (below `RANGE.low` or above `RANGE.high`).
- `apply()` must never `continue` on a missing key without recording the note in `edge`. A unit test counts `edge.low.length + edge.high.length + visible = requested`.
- Mapping for the Reface octave buttons: out of scope in P1; the indicator tells the learner to press the octave button. (Risk R3.)

**Which octave the chord sits in (owner request 1).** Octave bands: under the keys a thin strip per octave labelled `C3 | C4 | C5` plus the words left / middle / right (C4 stays "middle C", already bold at `keyboard.js:91-93`); bands holding target notes get a tint and the label `chord here`. The now-card gets a range text, e.g. `C3-E4` from min/max of `now`. In the fixed window the notes never move, so "where" is the key itself; the band only names it.

**Width/size.** 22 white keys: `ww = cw / 22`. Cap `.kbd { max-width: 22 * 46px }` (about 1010px) and centre/left-align it, so a 1400px viewport does not stretch the keys. At 620px `ww` is about 28px: degree font stays 13px (`fsDeg`, line 73), note-name label 12px fits `A♭`; black keys `bw = min(ww*.7, 30)` about 19px. At 480px `ww` about 21px: check legibility in QA (R5). `ResizeObserver` (line 28) keeps working; `build()` stays keyed by `cw`, `kh` (line 61), the `win.lo/hi` part of `sig` becomes constant.

**Code changes (Keyboard only):** remove `pickWindow`, `reset()` and hysteresis (or keep `reset()` as a no-op for compatibility so `app.js:325,364` can be removed by T7); constructor takes exact `low/high` (line 25 rounds to octaves: change to exact); `build()` uses whites between `low` and `high` (22); `apply()` fills `this.edge`.

## (c) Octave-aware matching

Today: pitch class (`app.js:311-314`), extras tolerated, melody ignored; the keys use exact MIDI. Recommendation (**D3**, ux + musician review):

Put the logic in one pure module `app/src/match.js`: `matchState(target, pressed, { strict })`, target = shape notes `[{midi, role}]`, pressed = Set of MIDI. It returns `{ state, ok, missing, wrong, octaveOff }`, `state` in `exact | octave | partial | none | extra`, and every `pressed` note gets a class: `hit` (exact MIDI in target), `octave` (pitch class in target, wrong octave), `wrong` (pitch class not in target). Both `render()` and `Keyboard.apply()` use that one result.

| Practice level | Rule | Why |
|---|---|---|
| 0-3 (Root, +3rd, +5th, +7th): single notes or pairs, "which note" drills | **Relaxed** (pitch class) gives the tick; a note in another octave is shown amber, "right note, other octave", not a cross | the lesson is the chord tone, not the register; matches the Reface octave button use |
| 4-8 (guide tones, split, open stack, closed inversions, rootless + bass) | **Strict** (exact MIDI) gives the tick; pitch-class right but wrong octave is amber and does not tick | the lesson IS the octave placement: inversion, 7th below/above 3rd, hand position, the half-step 7th-to-3rd fall (`voicing.js:236-243, 449-452` encode octave exactly) |
| Setting "Match octaves exactly" (auto / always) | auto = the table above; always = strict at every level (expert) | one switch, stored in `store` like the other prefs |

Extras: a pressed note whose pitch class is not in the target blocks the tick at all levels (so tick and cross agree). Melody notes are excluded from "extra" (the keyboard already treats them as target, line 143). [sign-off D3b: musician/UX confirm blocking ticks on extras, V1 allowed them.]
Where the code changes: new `src/match.js` + `tests/match.test.mjs`; `app.js:310-314` (replace the three lines with `matchState`, toggle `match`/`octave` classes on `#nowcard`); `keyboard.js:143-147` (class per pressed note from the shared result, amber "octave" style); `style.css` `.now.match .cn::after` (line 276) plus a non-colour glyph for the octave state (text "octave" in the card); one `<label>` in the settings popover (`index.html:72-82`) and `S.octStrict` in `app.js:25-47`. `midi.js` needs no change (it passes raw note numbers: `midi.js:56,60`).

## (d) Layout plan

Today: `.shell > .col(container: col) > [.sticky (controls, band, keyboard, zmap) + main(chart)]` and an optional docked `<aside id="photo">` as a second grid column at >= 1100px (`style.css:29-36`). All header rules use `@container col` (lines 249-255, 253 etc.) so they react to the column width, not the viewport. The chart is a 4-column CSS grid of `.bar` (container-type inline-size), 2 columns below 519px (`style.css:256`).

**Target (desktop, viewport >= 1000px):**
```
<div class="shell">
  <header id="sticky" class="sticky">   controls row 1+2, level caption, band (chord, next, beats), keyboard (capped), zone map   [unchanged contents]
  <div class="work">                     display:grid; grid-template-columns: minmax(0,3fr) minmax(300px,2fr)   (about 60/40)
     <main id="main">  #chart (unchanged)  </main>
     <aside id="info" class="info"> sticky below header: top: var(--sticky-h)  max-height: calc(100vh - var(--sticky-h)); overflow:auto </aside>
  </div>
  <aside id="photo">  (see below)
</div>
```
- `.col` and its `container: col / inline-size` move from the old wrapper onto the header (`#sticky`) or `.shell`, so header container queries keep seeing the full width. Chart bar container queries (`style.css:246`) already adapt per bar; at 60% of 1000px a bar is about 140px, the existing "narrow" rule handles it (like today's half-screen).
- Sticky header keeps: transport (Play/Stop, tempo), key, chorus-key mode, loop chips, level stepper + caption, legend, settings/help buttons, chord/next/beat band, keyboard, key-centre zone map. The sticky height grows only by the removed `.kwrap` width cap, not by new rows. `--sticky-h` (`app.js:101`) and `chart.topOffset` (`app.js:100`, `chart.js:178`) stay valid.
- Info panel is NOT in the header (it would make the header taller and push the chart off).
- Photo: at >= 1100px the photo replaces the info panel in the same grid cell while `body.photo-open` (`.info { display: none }`, `.photo` moved into `.work`). Otherwise 60/40/460 would starve the chart.
- **Narrow / half screen (< 1000px; the owner's sheet-music side-by-side):** single column exactly as V1: header, chart. The info panel becomes a collapsed `<details>` ("Key center and ii-V-I") placed after the chart (or removed from the flow by `hidden`), so the header height and the chart do not change vs V1; the key-center and group name stay in the band's `zoneline` (`app.js:266-286`). Verify at 1440x900, 1100, 1000, 620, 480 widths and heights 700 and 900 (`max-height: 700px` rules at `style.css:257-273` keep applying).

**Info panel content and data sources (all existing, no new JSON):**

| Block | Source in the engine |
|---|---|
| Current key center, name and bars | `ev.zone` (`song.js:26`: `{start,end,center,color,id}`), `zoneName(zone, key)` (`song.js:58`); "major" is currently hard-coded text (`app.js:277,281`) |
| Key-center list for the tune | `song.zones` + `zoneName` per zone, current one highlighted (same data the zmap uses) |
| Current ii-V-I | `ev.group` (`song.js:27`: `{type,start,end,label?}`), `groupLabel(song, g, key)` (`chart.js:26`) |
| Chords of that group with Roman numerals | `song.events.filter(e => e.bar between g.start..g.end)`, each `chordNameIn(e, key)` (`song.js:66`), `e.rn` (from JSON or `romanNumeral`, `song.js:17`), `e.rnAlt` (`song.js:25`) |
| All ii-V-Is of the tune ("extraction") | `song.groups` (10: 8 ii-V-I + 2 turnaround), each row clickable -> `jumpToBar(g.start)` (`app.js:194`), loop chip `group` exists already |
| Target key of a group | `zoneName(song.zoneOf(g.end), key)` |
| Current level + status | `curLevel()`, `chip()` (`app.js:72,86`) |

**NEW engine data needed (small, derived, pure, in `song.js`):**
1. `groupChords(song, g, key)` -> `[{ bar, idx, name, rn, rnAlt }]` (the table above, one place, unit tested).
2. A key-relative, transposition-safe label for the two turnaround groups (finding 5): derive from the chords' `chordNameIn` instead of the fixed JSON string, or store the label as a template with a chord index. Also needs `groupLabel` (`chart.js:26`) to stop returning `g.label` verbatim. **[sign-off]** (song data): musician checks the wording.
3. Optional later: `zone.quality` (major/minor) so "major" is not hard-coded; none of the current six centers needs it. Leave out of the first slice.
No *teaching* prose (why guide tones fall a half-step, etc.) in the panel until it is in `docs/practice-spec.md` with a source and a confidence (CLAUDE.md rules 1-2). The first version only shows computed facts from the chart.

## (e) Tasks

File ownership is disjoint. `style.css` is shared by layout and keyboard rules today, so T0 splits it first (mechanical).

| # | Task | Owner role / tier | Files owned | Depends on | Acceptance test |
|---|---|---|---|---|---|
| T0 | Split CSS: move the keyboard section (`style.css:144-182`) to `app/keyboard.css`; create empty `app/info.css`; `index.html` adds the two `<link>`s; `build.mjs` inlines all three (regex at its line ~35 handles one file only) | developer T1 | `style.css` (cut only), `keyboard.css`, `info.css`, `index.html` (links only), `build.mjs` | none | `node build.mjs` output opens, looks identical to V1 (screenshot diff at 1440x900 and 620 = no change); `engine.test.mjs` green |
| T1 | `match.js` + tests | developer T2 | `src/match.js`, `tests/match.test.mjs` | none | node tests: levels 0-3 octave-off = tick+amber; levels 4-8 octave-off = no tick; extras block tick; melody not counted; `always strict` flag |
| T2 | Range sweep tests (fixed 48-84; 34-case B2 exception snapshot) | developer T1 (qa T1 runs) | `tests/fixed-range.test.mjs` | none | test described in section (b); fails if a voicing change adds an outlier |
| T3 | Fixed 37-key keyboard, edge indicator, octave bands, `edge` state | developer T2 | `src/keyboard.js`, `keyboard.css`, `tests/keyboard.test.mjs` (jsdom-free: pure `edgeOf(notes, low, high)` helper) | T0 (CSS split) | unit: `edgeOf` counts; browser: pressing MIDI 40 or 90 via `window.mjh` shows an edge badge with count and name; B2 bass at L8 in C shows `B2` left badge; 22 white keys at 1440 and 620 widths |
| T4 | Derived group data and transposed turnaround label | developer T2 **[sign-off musician]** | `src/song.js`, `src/chart.js` (`groupLabel` only), `songs/all-the-things-you-are.json` (labels), `tests/song-info.test.mjs` | none | `groupChords` returns the right chords/rn for all 10 groups in the key of Ab and C; the turnaround label in C names Am7, not Fm7; chart bar `aria-label` too |
| T5 | Info panel component | developer T2 (+ ux T2 review) | `src/info.js`, `info.css`, `tests/info.test.mjs` (pure render-model function) | T0, T4 | `InfoPanel.update(model)` shows key center, current group with chord/rn row, tune list; click on a row calls `onBar(bar)`; DOM only via `textContent`; empty state when `ev.group` is null |
| T6 | Layout shell | developer T2 + visual-designer T2 review | `index.html` (structure), `style.css` | T0 | desktop 60/40 grid, sticky header unchanged in content, info aside sticky; <1000px: single column, `<details>`; photo toggle works at >= 1100; screenshots at 1440, 1100, 1000, 620, 480; nothing clipped |
| T7 | Integration in `app.js` | developer T2 | `src/app.js` only (+ one `<label>` is in T6's `index.html`: coordinate) | T1, T3, T4, T5, T6 | Fixed window built at start; `keyboard.reset()` calls removed (`app.js:325,364`); `render()` uses `matchState` (`app.js:310-314`); off tag from `keyboard.edge` (`app.js:253-254`); `info.update(...)` called from `render()`; "match octaves exactly" setting stored; `window.mjh` still exposes the objects |
| T8 | Verification | qa-verifier T1 (sweeps) then T2 (exploratory, spec-vs-app) | none (reports to `docs/research/`) | T7 | Checklist in `docs/HARNESS.md`: no console errors, play/pause/stop/key/level, screenshots at 1000 and 620, keyboard-only use, edge cases below |
| T9 | Musical review | expert-musician T2 | none | T4, T7 | B2 bass at L8 acceptable; D3 rules per level; turnaround label; panel text |
| T10 | Critique | critic T2 | none | T8, T9 | Red-team against `REQUEST.md` and CLAUDE.md non-negotiables |

Parallel after T0: T1, T2, T3, T4 (four developers or sequential, disjoint); then T5 and T6; then T7. T6 can start before T3 finishes (it only touches `index.html`/`style.css`).

Edge cases for T8: C major chord played below/above the window (visible badge, count); 4 notes outside at once; key change while playing with a note held; level 8 in keys with a B root; Reface octave button; half-width window with the info `<details>` closed.

## 6. Prototype first (one developer, one pass): slice P1

Goal: answer "is a fixed 3-octave keyboard with edge badges what the owner means?" before building layout/info.
P1 files (one developer owns all three for the slice; do not run T3/T7 in parallel with it):
- `app/src/keyboard.js`: fixed 48-84 (22 white keys), no `pickWindow`, `edge` indicator for target and pressed notes outside, octave band labels (`C3 | C4 | C5`) with the target octave tinted.
- `app/src/app.js`: change the construction at line 98 to `{ low: 48, high: 84 }`; delete `keyboard.reset()` at lines 325 and 364; replace the off tag at 253-254 with text from `keyboard.edge`. Do NOT touch matching or layout.
- `app/style.css`: only new rules for `.edge`, `.octband`, and the `.kbd { max-width }` cap (append at the end).
- `app/tests/fixed-range.test.mjs` (T2 content).
Acceptance: `node --test tests/*.mjs` green; in the browser the keyboard always shows C3-C6; playing MIDI 40 (or `window.mjh` with `S.pressed.add(40); render()`) shows a left badge, MIDI 90 a right badge; Ab L8 chord on B2 shows the bass badge; screenshots at 1440x900 and 620 wide.
Run in parallel (disjoint, cosmetic only): P2 = a static mock of the 60/40 layout in `index.html` + `style.css` (placeholder `#info` text, no JS) — but only if P1's developer is not touching `style.css`; otherwise run P2 after P1.

## 7. Risks and open decisions

- R1 (engine) L8 bass at B2 is outside the 37 keys; accepted via the edge badge, but musician may prefer raising the bass to B3 and shifting the voicing; that is a voicing-rule change (**[sign-off]**, T3 opus not needed unless musician and developer disagree).
- R2 (musical text) static turnaround labels are wrong in 11 of 12 keys (finding 5); the info panel would repeat the error if T4 is skipped.
- R3 (hardware) the Reface CS octave buttons change the MIDI numbers it sends; a fixed C3-C6 window assumes the default octave. Also naming: V1 uses C4 = 60 (`keyboard.js:92`); Yamaha often shows middle C as C3. The owner must confirm the label convention at the instrument; keep octave band words (left/middle/right) next to the numbers.
- R4 (behaviour change) strict octave matching and "extras block the tick" change V1 behaviour; ship behind the setting, default per level (D3).
- R5 (legibility) at 22 white keys on a 480-620px column keys are 21-28px wide; labels may crowd. Visual-designer sweep at 480/620/1000/1440; fall back to hiding note-name text on black keys or to a 2-line label.
- R6 (layout) moving `.col` container and `#sticky` height changes all `@container col` rules (`style.css:249-255`) and the chart follow-scroll (`chart.js:178`): re-check at every breakpoint; keep header contents unchanged.
- R7 (process) `app.js` is a hot file: only P1 and T7 touch it, sequentially; `style.css` shared until T0 lands.
- R8 (scope) no teaching prose in the info panel without a `practice-spec.md` entry (CLAUDE.md rules 1-2).
- Decisions needed from the lead/owner: D1 (37 keys C3-C6 vs 36 keys C3-B5), D2 (edge badge vs changing the L8 bass), D3/D3b (matching per level, extras), photo replacing the info panel at >= 1100px, octave naming convention (R3).
