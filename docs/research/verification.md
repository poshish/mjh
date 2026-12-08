# Verification report (qa-verifier), 2026-12-06

Scope: re-derived from the code and a real Chromium run (Playwright, `python3 -m http.server 8099` in `app/`). Nothing in `app/` or the spec was edited. The builders' notes (`engine-changes.md`, `ui-changes.md`) were treated as claims. Scripts and screenshots are in `/tmp/qa/` (not committed).

**Verdict: FIX THEN SHIP.** No blocker. The engine, the chart and the transport hold up under heavy checking. The problems are in keyboard-only operation, a stale README and spec, and one over-claiming status chip.

## Checklist

| # | Item | Result | Evidence |
|---|---|---|---|
| 1 | Unit tests | **PASS** (27/27) | `cd app && node --test tests/engine.test.mjs` gives `# tests 27 # pass 27 # fail 0`. Meaningfulness is assessed below. |
| 2 | Chart vs photo, 36 bars | **PASS** | I read the photo bar by bar. I then read the rendered `.bar` buttons at 1000x900 in A♭ (`/tmp/qa/t2.py`): 36 bars, 39 chord events, identical to the photo. Section chips: A1 on bar 1, A2 on 9, B on 17, A3 on 25, as in the photo. Bar 6 is Dm7 G7, bar 14 Am7♭5 D7♭9, bar 24 C+7, bar 32 B°7 (rn "vii°7 (HM)", also "♯ii°7 passing"), bar 36 Gm7♭5 C7♭9. |
| 3 | Spec vs app naming and status | **PARTIAL** | See the table below. Eight of nine levels match the spec. The spec is stale: it lists 8 levels and the app has 9. The "Guide tones" level is not in it (D3). The "verified" chip on the rootless level over-claims (D5). Level-6 disclaimer present. Attribution appears only in the Rosenwinkel note. The README violates rule 1 (D2). |
| 4 | Level behaviour, 9 levels x keys A♭/C/E/F♯ x 144 beats | **PASS** | `/tmp/qa/t4.py`: 5184 renders. 0 console errors or warnings. In every render the keys lit in the DOM equal the plan's notes, so none fall outside the drawn keyboard window. 0 empty labels. 0 missing or spurious "shell" tags. Labels seen: 1, ♭3/3, ♭5/5/♯5, ♭7/7, ♭♭7 (on °7), 9, ♭9, 13. Level-9 special cases follow the spec table: m7♭5 is ♭3 ♭5 ♭7 1 with no 9th. °7 is 1 ♭3 ♭5 ♭♭7 with no shell tag. 7+ is 3 ♯5 ♭7 over a bass root with the tag "shell shape". 7♭9 is 3 5 ♭7 ♭9 with no 13th. Dom7 is 3 13 ♭7 9 or ♭7 9 3 13. Level 8 (closed) shows "shell, omits 5th" on all 76 shapes that drop the 5th (all 13 keys). Engine range check (`/tmp/qa/range.mjs`): level 9 bass goes to B2 (MIDI 47, below C3) in 34 of 507 chords. This is disclosed by the builder and still drawn on the keyboard. |
| 5a | Play, pause (position held), resume, stop | **PASS** | Pause at beat 5: position 5 before and after 1 s. Resume continues from beat 5. Stop returns to bar 1, label back to "Play". |
| 5b | Tempo change while playing | **PASS** | Measured beat intervals: 250.06 ms at 240 bpm. After 6x `[` (210 bpm) 285.3 ms (expected 285.7). |
| 5c | Key change while playing | **PASS** | Pressed +4th in bar 2. The chip read "Next key: D♭ at bar 3". The key and chord names changed at beat 8, which is the bar line. |
| 5d | Per-chorus "+4th" | **PASS** (stale chip, D8) | The key changed A♭ to D♭ at the wrap, beat 143 to beat 0. The chip appears in the last 4 bars. |
| 5e | Loop modes (ii–V–I, section, key centre, whole, off) | **PASS** | From bar 3, ii–V–I loops 3,4,2,3,4. From bar 9 (outside any group) it jumps to group 10–12. Section from bar 10 stays in 9–16. Centre from bar 7 stays in 6–8. Off from bar 34 plays 34,35,36 then stops. Whole wraps 36 to 1. L cycles section, centre, group, off, chorus. The four chips work. |
| 5f | Count-in | **PASS** | Digits 1 to 4 shown with a "Count-in" caption. Not shown when resuming or starting mid-tune. Toggle with C works. |
| 5g | Keyboard-only operation | **FAIL** (D1, D7) | Tab order is logical. L, 1–9, N, Shift+N, arrows, `[ ]`, ?, Esc work. A focused select keeps its own arrow keys. Chart bars are focusable with roving tabindex, and arrows, Home, End and Enter work. But Space is hijacked everywhere (D1). Settings and the level menu are 8–10 tab stops away and focus is not moved into them (D7). |
| 6 | Persistence | **PARTIAL** (D4) | Old-style `mjh.level=6` is ignored with no crash (Level 1, Root, in the stored key). `mjh.key="E"` is restored. A non-JSON `mjh.key` falls back to A♭. Garbage in bpm (30–260 clamp), loop and keyMode is sane. Invalid JSON everywhere is OK. Out-of-range or garbage `mjh.levelId` mislabels the shape. A garbage melody string crashes the page at load. |
| 7 | Layout | **PARTIAL** (D6, D9, D10) | Table below. Screenshots in `/tmp/qa/` (list at the end). |
| 8 | Accessibility spot checks | **PARTIAL** | Contrast **PASS**: computed from rendered colours for every visible text node and for key labels on their fills. Key labels: root 5.60, ♭7 6.31, 9 8.96, 3rd 9.87, 5th and 13 10.10. Text minimum 5.92 (bar number and "also …" line). Focus visibility **PASS**: 2px white outline plus 4px ink ring on buttons, bars and selects. Aria-labels **PASS**: every icon button, tempo group, key group and loop chip has one. Bars and zone segments carry full labels that follow key and chord. The keyboard SVG label lists the notes. Reduced motion **PASS**: the CSS block disables transitions and animations, and `reduceMotion()` sets scroll to `auto` (emulated: animation `none`, 0s transition). Non-colour cue for root **PASS**: small white square on top of the key plus the "1" label. The melody ring does not apply because no melody exists. Keyboard operability **FAIL** (D1). |
| 9 | Other findings | see defect list | D1 to D12. |

### Item 1: are the tests meaningful?
**Mostly yes.**
- **Spelling oracle: genuinely independent.** It uses its own tables (scale strings, white-key and black-key names, sharp-key set). It computes names from pitch classes for all 39 chords x 13 keys. It does not call `theory.js`. It checks the rule, not the engine's own output.
- **Ground truth from the photo.** The A♭ test uses a hand-typed list of the printed chords. I checked it against the photo.
- **Level-9 tone tables.** They are asserted as label strings from the spec (for example `♭7 1 ♭3 ♭5`). Dom7 is checked in exact semitones. The HMC worked example pins a source example.
- **Weak spots.**
  - "Pitch class matches role" reads the same `QUALITIES` table that generated the notes. That part is tautological. The label table `SEMIS_LABEL` is independent.
  - Statuses and names are hard-coded in the test, not read from `practice-spec.md`. The spec and the app have drifted and no test noticed (D3).
  - The HMC example only reproduces with `bass:'low'` and a forced start type. It is not the app's default mode.
  - There are no UI or state tests.
- **Mutation check, 8 of 8 caught.** I copied `app/` to `/tmp/qa/mut` and injected 8 bugs, one at a time. Each was caught by at least one test.

| Injected bug | Tests failing |
|---|---|
| dom7 13th 9 to 8 semitones | 3 |
| ♭3 label removed | 3 |
| allow dropping the 5th on m7♭5/°7 | 2 |
| 7th-to-3rd half-step rule disabled | 2 |
| m7♭5 voiced with 9th instead of root | 1 |
| B major not treated as a sharp key | 2 |
| split chord 3rd not an octave up | 1 |
| Rosenwinkel level marked "verified" | 1 |

### Item 3: spec level vs what the UI shows
The spec lists 8 levels (0–7). The app lists 9 (the engine inserted "Guide tones"). Spec numbers below are the spec's; app numbers are the app's n/9.

| Spec level | App shows | Status chip | `why` line | Disclaimer | Verdict |
|---|---|---|---|---|---|
| 0 Root | 1/9 "Root" | generic | yes | n/a. Legend, toggle and melody wording appear only when a melody exists. | OK |
| 1 Root + 3rd | 2/9 | generic | yes | | OK |
| 2 Root + 5th | 3/9 | generic | yes | | OK |
| 3 Root + 7th | 4/9 | generic | yes | | OK |
| (none) | 5/9 "Guide tones: 3rd + 7th (shell)" | convention | yes | note only in tooltip | **Not in spec** (D3) |
| 4 Split 1‑7 then 5‑3 | 6/9 "Split chord: 1-7, then 5-3" | experimental | yes | Caption always visible under the header and in the menu: "Sometimes attributed to guitarist Kurt Rosenwinkel — we could not verify the exact method, so this is a generic version." | OK. Wording differs slightly from the spec text but says the same thing. |
| 5 Open stack 1‑5‑7‑3 | 7/9 | generic | yes | | OK. Shape is R, 5, 7, then the 3rd an octave up. |
| 6 Closed inversions | 8/9 | convention | yes | The spec's "chosen by the app" is only in the hover tooltip. | PARTIAL (D5) |
| 7 Rootless A/B + bass root | 9/9 "Rootless voicings A/B + bass root" | **verified** (whole level) | yes | The special-case note is only in the hover tooltip. | PARTIAL (D5) |

Grep: `grep -rniE "rosenwinkel|evans|levine|haerle|barry harris|berklee" app`. In `app/` (excluding tests) there are two hits, neither visible in the UI except the Rosenwinkel note:
- `src/app.js:53`, a regex used for filtering (code only).
- `src/voicing.js:48`, the level-6 note. It reaches the screen in three places: the caption, the menu entry and the tooltip. Verified in the DOM for each level (`/tmp/qa/t4.py`).

No other visible text or attribute names a person or school. **Outside `app/`, `README.md` does:** "Bill Evans-style rootless voicings", "Mark Levine, *The Jazz Piano Book*" as the source, and "Level 0: Root + melody" (D2).

Melody: while empty, the level text, legend and "Show melody" toggle never mention it. Two visible exceptions:
- Settings has a "Melody (optional)" section saying "No melody is bundled" and "No melody yet". That is honest.
- The Help panel still says "Melody = ring" (D11).

### Item 7: layout (all pages load with no page errors)

| Viewport | Header | Share | Chart | Defects seen |
|---|---|---|---|---|
| 1000x900 | 293 px (298 on the experimental level, 300 on level 9) | 32.6% to 33.3% | 4 bars per row, 239x112 | None. All text at least 12px. ii–V–I labels visible on every first bar. |
| 640x560 | 248 px | 44.3% | 4 per row, 149x112 | Chord quality text 10.88px and accidentals 10.2px (below 12px). Bar 36 label "turnaround …" cut off (108 px of text in 81 px). Long level names are ellipsised ("Split chord: 1-7, t…", "Rootless voicing…"). |
| 640x900 | 293 px | 32.6% | same | Same small text and the same truncation of the bar 36 label. |
| 520x700 | **390 px** | **55.7%** | 4 per row, 119x112 | Three control rows. 27 group labels truncated ("ii–V–I i…"). "D7♭9" is crowded inside its dashed box in bar 14. Same small text. |

What I saw in the images:
- The band (chord, Roman numeral, key centre, NEXT box, beat strip) is readable.
- The keyboard shows root square, interval and note name, and the dashed next-chord outline.
- The experimental caption is clear.
- The "Next key" chip overlays the top-right of the keyboard (D9).
- The photo docks beside the chart at 1280 wide and loads.
- Bar 36 and bar 24 labels are visible at 1000 and 640x900, and only clipped at 640 wide for the longer ones.

## Defects, ranked

No BLOCKER.

**MAJOR**

- **D1. Space hijacks every focused control. Settings checkboxes and the screen-reader announcement cannot be switched on from the keyboard.**
  - Repro: open Settings, Tab or `focus()` to "Announce each chord change to a screen reader", press Space. Playback starts and the box stays unchecked. Enter does nothing on a checkbox. Same for "Preview the next chord" and "Play notes with the computer keys".
  - Focus the Stop button and press Space: playback starts. Focus "+4th" and press Space: the key does not change and playback toggles. Focus a select and press Space: playback toggles instead of opening it.
  - Cause: the global keydown handler (`app.js`, `if (k === ' ')`) only exempts text-like inputs.
  - Effect: a keyboard-only or screen-reader user cannot enable announcements. This fails the checklist item "keyboard-only operation".

- **D2. `README.md` is stale and breaks CLAUDE.md rule 1 and the checklist.**
  - It lists levels 0 to 7 with "Root + melody" and attributes level 7 to "Bill Evans-style rootless voicings". It cites Levine as the source.
  - It says computer keys play notes by default (now opt-in).
  - It has no "Known limitations" section, which the checklist requires.

- **D3. Spec and app are out of sync. Guide tones has no spec entry.**
  - The app has 9 levels in a new order. The spec has 8 and does not mention "Guide tones: 3rd + 7th (shell)", marked `convention`.
  - `research/rosenwinkel.md` says only that 1+7 and 3+7 shells are "standard", with no source. There is no status entry for it.
  - The tests hard-code names and statuses and never read the spec, so the drift is invisible.
  - Spec level numbers no longer match app numbers.

- **D4. Stored-state validation: stale level id mislabels the practice; a corrupt melody bricks the app.**
  - Repro 1: `localStorage['mjh.levelId']='99'` (also `"abc"`, `-1`, `2.5`, `null`), reload. The header says "1/9 Root, generic". The keyboard shows the **Open stack** (1 5 ♭7 ♭3). `S.level` stays 99 and `buildPlan` falls through to its default case.
  - Repro 2: `localStorage['mjh.melody.all-the-things-you-are']='"abc"'`, reload. Uncaught `melody.filter is not a function` and the page is dead until storage is cleared.
  - Likelihood is low, since this needs stale or hand-edited storage. Trust impact is high.

- **D5. The "verified" chip covers the whole rootless level, and the disclaimers for convention levels are hidden.**
  - 7♭9 and m7♭5 are `convention`; 7+ is `unverified`. The spec says these are labelled. Only 7+ gets a visible tag ("shell shape").
  - The qualification and the spec's "chosen by the app" are only in the hover tooltip, because only experimental levels get a visible note.

**MINOR**

- **D6.** Text below the 12px floor. In the chart at 640 wide and narrower, chord quality (`m7`, `Maj7`) is 10.88px and accidentals are 10.2px. The builder's claim "No text under 12px" is false there.

- **D7.** Settings and the level menu are far from their buttons in Tab order. From `#morebtn` it takes 8 Tab presses (through 6 key-centre segments) to reach the first Settings control. The level menu takes 10. Focus does not move into the popover when it opens or return when it closes. Digits 1–9 and the prev/next buttons make levels reachable anyway.

- **D8.** Stale "Next key: D♭ at **bar 3**" on the last beat of a chorus in "+4th" mode, after an earlier manual queued change. It should say bar 1. Cause: `chipBar = S.pendingBar` is not cleared when the key is applied.

- **D9.** The "Next key" chip overlays the top-right of the keyboard and can cover lit keys.

- **D10.** 520x700: header is 55.7% of the viewport (390 px), group labels are truncated, and long level names and the bar-36 label are clipped at 640. The builder records 520 as below spec.

- **D11.** The Help panel says "Melody = ring" while there is no melody.

- **D12.** Stop does not restore the starting key after a "+4th/+½/random" chorus run. The advanced key is persisted at each wrap, so Stop and reload land on the last chorus key. This is a design question for the owner.

**Observations, not defects**
- Level 9 default mode puts the bass root on B2 (below C3) for 34 of 507 chords, as disclosed. The HMC example only reproduces with `bass:'low'`.
- Closed inversions drop the 5th in 76 of 507 chords (15%). Each is tagged.
- In sharp keys, zones spell flat roots (for example E♭ inside E). This is the engine rule, documented in `engine-changes.md`.

## Recommended fixes before ship (for the builders)

1. D1: let Space act natively on focused buttons, checkboxes and selects. Keep Space as play/pause from `body` and the chart.
2. D2 and D3: rewrite README levels and limitations. Add "Guide tones" to the spec with a source and status, or relabel it. Add a test that reads the spec table.
3. D4: validate stored `levelId` against `LEVELS` and `melody` against an array of finite numbers, with a fallback to defaults.
4. D5: show a visible note on the rootless and closed levels that names which chords are convention or unverified. Do not show one "verified" chip for the whole level.

Screenshots: `/tmp/qa/L1_{1000x900,640x560,640x900,520x700}.png`, `L1_*_full.png`, `L6_{1000x900,640x560}.png`, `L9_{1000x900,640x560}.png`, `bottom_{640x900,520x700}.png`, `keychange_640x560.png`, `photo_1280x900.png`.

---

# Re-verification (after the builders' fix pass), 2026-12-07

Same method as above: a real Chromium run against `app/` served on localhost, nothing in `app/` or the spec edited. Scripts and screenshots are in `/tmp/qa/` (`r1.py` to `r7.py`, `t4c.py`, `v2_*.png`).

**Verdict: SHIP**, with the minor polish items below. All 12 earlier defects are fixed and there is no regression, no blocker and no major defect left.

## D1 to D12, original repros re-run

| # | Defect | Result | Evidence |
|---|---|---|---|
| D1 | Space hijacks focused controls | **FIXED** | In Settings, every one of the 7 checkboxes toggles with Space and does not start playback. Space on Stop returns to bar 1 and does not play. Space on +4th changes the key (A♭ to D♭) and does not play. Space on the key select does not play. Space from `body` or the chart still toggles play/pause. Space on a focused bar jumps to it. |
| D2 | README stale and naming a tradition | **FIXED** | `README.md` now has 9 levels with the spec's statuses and a "Known limitations" section. The only tradition name in it is the Rosenwinkel "sometimes attributed … could not verify" line, in the level table and in the limitations. The Evans and Levine mentions are gone. It says the computer-key piano is off by default. |
| D3 | Spec out of sync, guide tones unspecced | **FIXED** | `practice-spec.md` has 9 rows. Level 4 "Guide tones: 3rd + 7th" is `convention` and says the name must not say "shell". Test 28 reads the spec and compares names, order and the first status word with `LEVELS`. |
| D4 | Stored values not validated | **FIXED** | `levelId` = 99, "abc", -1, 2.5 or null now gives "1/9 Root" and the Root shape (keys show "1" only). A garbage melody string, object or junk array loads cleanly. bpm = 9999 or -5 falls back to 80, and an unknown loop or keyMode falls back to the default. Invalid JSON everywhere is OK. Old `mjh.level=6` is ignored. `levelId=8,key=F#` restores correctly. 0 console errors in all 16 cases. |
| D5 | "verified" chip over the whole rootless level; disclaimers only in tooltips | **FIXED** | Level 9 chip now reads "convention". A visible caption sits under the header for levels 5 to 9: "Verified for maj7, m7, dominant 7; convention for 7♭9, m7♭5, dim7; no standard rootless form for +7 (shown as a shell)." Closed inversions show "Chosen by the app to keep your hand still — not a named school." At 640 px and below the caption is cut to one line with a "details" button. It opens the full text with Enter and Esc closes it with focus back on the button. |
| D6 | Text under 12px | **FIXED** | The scan finds 0 text nodes under 12px at 1000x900, 640x560, 640x900 and 520x700. |
| D7 | Popovers far from their buttons, no focus management | **FIXED** | Enter on Settings moves focus to `#countin`. Enter on the level button moves focus to the first menu item, and Tab walks the menu items. Help takes focus. Esc closes each one and returns focus to its button (`#morebtn`, `#helpbtn`, `#levelface`). `?` opens Help and Esc returns focus to the help button. Choosing a level with Enter closes the menu and returns focus to the level button. |
| D8 | Stale "at bar 3" chip at the chorus wrap | **FIXED** | With "+4th" mode after a manual key change, the last bars read "Next key: D at bar 1", and the key changes at the wrap. |
| D9 | Key chip over the keyboard | **FIXED** | The chip now sits in the Roman-numeral and key-centre row. It no longer covers any key (screenshots at 640, 520 and 1000). |
| D10 | 520x700 header too tall, labels truncated | **FIXED** | Header 248 px, 35.4% (was 390 px, 55.7%). 0 truncated group labels (was 27). Three chord names are still slightly cramped at 520 (see R3). |
| D11 | Help said "Melody = ring" with no melody | **FIXED** | That sentence and the legend swatch are added only when a melody exists. The only visible melody wording left is the honest Settings section: "No melody is bundled" and "No melody yet". |
| D12 | Stop did not restore the starting key | **FIXED** | With "+4th" mode, play through the wrap, then Stop: key is A♭ again and nothing was persisted. |

## (a) Tests, and does the spec-sync test really bite?

`cd app && node --test tests/engine.test.mjs` gives **30 tests, 30 pass, 0 fail**.

I broke things in copies under `/tmp/qa/mut2` (docs copied with them):
- Renaming "Root + 3rd" to "Root + Third" in `voicing.js`: 2 tests fail (the spec-sync test and the names test).
- Changing the Rosenwinkel level's status to `convention`: 2 fail.
- Editing the guide-tones name in the spec copy instead: 1 fails (the spec-sync test alone).

The spec-sync test therefore bites in both directions. It checks only names, order and the first status word. Notes and captions are not compared with the spec (R4).

## (b) Full sweep

`t4c.py`: 9 levels x 6 keys (A♭, C, E, F♯, D, A) x 144 beats = **7776 renders, 0 console errors or warnings, 0 anomalies**. In every render:
- the lit keys equal the plan's notes;
- no label or note name is empty;
- no double accidental is displayed;
- the "shell", "omits", "off keyboard" and "°7: all four tones" tags show exactly where the plan says they should.

Level 9 labels per quality are unchanged and match the spec table: m7♭5 is ♭3 ♭5 ♭7 1 with no 9th, 7+ is 3 ♯5 ♭7 with a shell tag, °7 is all four tones, 7♭9 has no 13th, dom7 uses 13.

Bar 32 diminished chord, level 9, as shown:

| Key | Chord and tones |
|---|---|
| A♭ | B°7: B D♭… 1 ♭3 ♭5 ♭♭7 as B, D, F, A♭ |
| C | D♯°7: D♯ F♯ A C (the spec's own example) |
| E | G°7: G B♭ D♭ F♭ |
| D | F°7: F A♭ C♭ D |
| A | C°7: C E♭ G♭ A |
| F♯ | A°7: A C E♭ G♭ |

No double flats on screen. In D and A the ♭♭7 is shown as its enharmonic (D, A) with the label ♭♭7.

Behaviour re-run, unchanged and passing: pause holds position, resume, stop, tempo (250.1 ms at 240 bpm), key change at the bar line, per-chorus "+4th", all loop modes and chips, L cycling, count-in only on a fresh start.

## (c) Grep for 'Evans', 'Levine', 'Rosenwinkel', 'Berklee', 'melody'

- **UI, `LEVELS`, `index.html`, `src`:** the only person's name shown to the user is the level-5 note ("Sometimes attributed to guitarist Kurt Rosenwinkel — we could not verify the exact method, so this is a generic version"). It appears in the caption, the level menu and the about-this-level popup. It matches the spec's wording. `app.js:60` is a filter regex only.
- **README:** Rosenwinkel appears only in the experimental row and in the limitations, both hedged. No Evans, Levine or Berklee.
- **`practice-spec.md`:** Evans and Levine appear only in the "must NOT say" list and the "no attribution" cell.
- **Melody:** when none exists, no level text, legend or toggle mentions it. The Settings "Melody (optional)" section says plainly that none is bundled.
- **Claims not backed by the spec:** none found. The level hints ("Left hand 1 + 5, right hand 7 + 3") exist in `LEVELS` but are never shown (only `why` and `note` are). The level-4 note ("the half-step fall is a ii-V-I fact, not a rule for the whole tune") is consistent with the spec.

## (d) Screenshots (looked at all)

Taken at 1000x900, 640x560, 640x900 and 520x700, plus the level menu and Settings at 640x560. Level 9 key-change chip shots are `v2_L9_keychip_*.png`.
- Headers: 293 px (32.6%) at 1000x900, 248 px (44%) at 640x560, 293 px at 640x900 and 248 px (35%) at 520x700. The bar grid is 4 per row everywhere. ii–V–I labels are visible on every first bar. The bar 36 label no longer truncates.
- The chip, caption and "convention" badge read cleanly. The key-change chip is legible and clear of the keyboard.
- Settings, the level menu and Help at 640x560 are about 300 px tall and scroll (overflow auto), so nothing is lost.

Visual defects seen (all minor, listed below as R1 to R3).

## (e) Keyboard-only run

- Tab walks the whole page in a logical order: play, stop, tempo, key, chorus mode, loop chips, level, Settings, Help, caption "details", key-centre strip, bars. It wraps back to play.
- All 7 Settings checkboxes toggle with Space. Settings, Help and the level menu open with Enter (and `?` for Help), take focus inside, and close with Esc with focus back on the opener.
- Chart bars: arrows, Home, End and Enter work, Space jumps. L, 1–9, N, Shift+N, arrows and `[ ]` work. A focused select keeps its arrows and Space.

## (f) HARNESS.md Definition of done

- [x] Every named practice maps to a spec entry or is labelled generic or experimental: 9 of 9 match, statuses enforced by test 28.
- [x] Unit tests encode each source's worked example and pass: 30 of 30. The HMC rootless example, dominant semitones and the level-9 tone table are pinned.
- [x] Chart chords match the photo: 36 of 36 bars (checked in the first pass, data unchanged).
- [x] Browser loads with no console errors; play, pause, stop, key change and level change work.
- [x] Screenshots reviewed at 1000 px and about 620 px: legible, nothing clipped except the minor items below.
- [x] Keyboard-only operation and non-colour cues confirmed (root square, labels on every lit key).
- [x] Known limitations are in the README.

## Remaining defects, ranked

No blocker, no major.

**MINOR**
- **R1.** The NEXT box's note pills are cut off at 640 px (the last pill is clipped) and are not visible at 520 px. Only the chord name and Roman numeral show.
- **R2.** On the keyboard at 520 to 640 px, a dashed next-chord label can sit next to a lit label and run together ("♭5♭3", "♭7 3" around C4).
- **R3.** At 640 px and below the level name is ellipsised ("Rootless voicing…", "Split chord: 1-7 …") and the caption is cut to one line (the "details" button gives the full text). At 520 px three bar chord names are cramped (`cnameTrunc` 3).

**Observations**
- While a "Next key" chip is shown it replaces the one-bar warning of an upcoming key-centre change in the same line. The two rarely overlap.
- Test 28 compares only names and statuses with the spec, not the notes or caption wording.
