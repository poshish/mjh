# V2 verification (qa-verifier, T1, verify only)

Scope: `app/` source as it stands, checked against `docs/v2/PRD.md` R1-R17, `docs/v2/DECISIONS.md`, `docs/decisions/ui-changes-v2.md`.
No app code was edited. Scripts live in `/tmp/qa/`. Screenshots: `docs/research/shots-v2qa/`.
Static server: `python3 -m http.server 8791` in `app/` (Chrome 158, Playwright python, 1440x900 / 1000x700 / 620x800).

## 1. Unit tests
| File | Pass | Fail |
|---|---|---|
| tests/engine.test.mjs (the CLAUDE.md command) | 30 | 0 |
| tests/fixed-range.test.mjs | 3 | 0 |
| tests/grouplabel.test.mjs | 5 | 0 |
| tests/match.test.mjs | 6 | 0 |
| All four (`node --test tests/*.test.mjs`) | 44 | 0 |

## 2. Build check (scratch copy at `/home/claude/b/app2`, nothing written to the repo)
- `node app2/build.mjs` exits 0. Local single file 384 KB (with photo), public 92 KB.
- Output `<script src>` count: 0. `<title>My Jazz Hands</title>` (contains "Jazz").
- Built file loaded in Chrome from scratch dir: 37 keys, 36 bars, chord Fm7, console errors 0.
- Not rebuilt: repo `index.html` (80,932 bytes) and `app/dist/jazzhands.html` still contain no V2 strings ("Exact octave" absent). They predate the V2 source; the public page is V1 by design (DECISIONS item 7).

## 3. Console and layout (all three sizes)
- Console errors and page errors: 0 on load, on the 13-key x 9-level sweep, and during every interaction script.
- Horizontal overflow: none (documentElement scrollWidth = viewport width at 1440, 1000 and 620).
- Text below 12px (visible, non-hidden text): 0 at every size.
- Clipping: `#levelwhy` (level description) is truncated with an ellipsis at 1440 and 1000 ("Trains you to know where every chord sits in th..."). Intentional, but the full text is only in a tooltip.
- Sticky header height as a share of viewport: 1440x900 = 343 px (38.1%); 1000x700 = 276 px (39.4%); 620x800 = 331 px (41.4%). At 620x800 the header takes over 40% of the screen.
- Visual read of each screenshot: no overlapping text found. The info panel's ii-V-I list scrolls inside its own box at 1440, so the last row is cut mid-line (weak scroll cue). Bar 32 label reads "♯ii°7 passing" (fine). Chord-card and keyboard labels legible at 620.

## 4. Keyboard sweep (13 keys x 9 levels, every plan shape, 1440x900)
- 5,070 shapes, 13,093 plan notes. Notes not on keyboard but listed in `keyboard.edge`: all 34. Notes missing from edge: 0. In-range notes not lit: 0.
- Plan shape vs lit shape mismatches: 0. Target octave vs lowest in-range lit note: 0 mismatches.
- Edge chip present when out-of-range target notes exist: 0 mismatches.
- Out-of-range notes occur only at level 8 (C 5, D 3, Eb 1, E 4, F 2, F# 3, Gb 3, G 4, A 4, Bb 1, B 4). Ab has none. Key 13 options include F# and Gb.
- Keyboard always 37 keys, lowest data-midi 48, highest 84.

## 5. Pressed-note checks (1440x900)
- Ab, level 1 (Root): pressed {47,48,84,85}: chips "◀ ✕ you played 1 note below: B2" and "✕ you played 1 note above: C♯6 ▶" (red). Pressed {36,108}: "◀ ✕ you played 1 note below: C2" and "✕ you played 1 note above: C8 ▶".
- Ab, level 9 bar 1 (target 53,63,67,68,72): pressed {47,48,84,85}: 48 and 84 amber (chord tones an octave away), 47 and 85 red chips. Pressed {36,108}: amber chips "⇅ you played 1 note below: C2" and "⇅ you played 1 note above: C8". Card tick stays off.
- Target shape +12 (default): all keys amber, card tick ON. Target shape -12: amber keys plus amber edge chip, card tick ON.
- C-major triad C4-E4-G4 plus C2-E2-G2: C amber, E and G red (not chord tones), card tick OFF.
- Exact octave ON (Settings > Exact octave): target +12 gives red keys and card tick OFF; exact target gives card tick ON. Setting restored to OFF afterwards.
- Gap: MIDI 96 (C7) was not sent separately; 36/108 and 47/85 cover both edges.

## 6. Key walk (all 13 entries in the key select)
- Bar 1 chord and the ii-V-I list change for every key (8 distinct chord strings per key). Turnaround target label equals the bar-1 chord in all 13 keys (C: "→ Am7", Db: "→ B♭m7", Ab: "→ Fm7", etc.). No stale "Fm7" in a non-Ab key that is a turnaround label. Other "Fm7" hits are genuine transposed chords (e.g. bar 30 in C).
- Key-center text (zone line) checked for all 36 bars x 13 keys: 0 mismatches.

## 7. Requirement walk
| Req | Result | Evidence |
|---|---|---|
| R1 fixed 3 octaves | PASS | 37 keys 48-84 constant across 5,070 shapes x 13 keys x 9 levels; key width 40 px at 1440 (keys capped at 880 px) |
| R2 octave labels | PASS | DOM `.oct` labels C3, C4, C5, C6 and band strip labels; screenshot 1440x900-top |
| R3 target octave | PASS | "play in octave C3" text; matches lowest lit note in all shapes; changes with key |
| R4 out-of-range never silent | PASS | 34 edge notes, all chips present; C L9 bar 6: "◀ 1 note below: B2"; console errors 0 |
| R5 played-note feedback | PARTIAL | Chips appear for 36, 47, 85, 108 and say "you played N note(s) below/above: X". No "play in octave N" wording (PRD example). 96 not tested. Q2 (wrong-octave counts) still open in DECISIONS |
| R6 chart width 55-65% | PASS | 1440: 844/1420 = 59.4%; 1000: 580/980 = 59.2%; 36 bars visible |
| R7 info beside chart; keyboard + chord visible at 1440x900 | PASS | info x 868 top 353 = chart top 353; at 1000 info top 286 = chart top; keyboard y 160-309 and chord name visible without scroll |
| R8 narrow stacks, no clipping | PASS (note) | 620: no horizontal overflow, info collapsed under chart; 41% header |
| R9 ii-V-I list | PARTIAL | List matches chart chords for all 10 groups in Ab. Click loops group (loop 20-32 = bars 6-8); highlight follows playback. AC9.2 (group names vs source) not checkable here. "minor ii-V-I" applied to Am7b5-D7b9-GMaj7 and F#m7b5-B7b9-EMaj7 (minor ii into major I): developer flagged this as a judgement call |
| R10 key centre | PASS | Zone line matches degree arithmetic for 36 bars x 13 keys; ribbon highlights current centre |
| R11 next change | PASS (Ab only) | Playing: bar 5 beat 4 shows "Next: C major" cue, next = Dm7 (bar 6). Bar 36 beat 4 wraps: next = Fm7 (bar 1), cue "Next: A♭ major" |
| R12 voice-leading line | PARTIAL | Line appears only on a half-step 7th-to-3rd fall. Bar 6 correct: "The 7th, C, falls a half step to B, the 3rd of G7." Absent on most bars, so not a line per bar |
| R13 Play-now box | PARTIAL | Chord name 56 px (>= 24). Notes to play are shown as note names on keys; the Now card gives no written list of notes (pills only for Next) |
| R14 level status chip | PASS (minor wording) | Chips match practice-spec for all 9 levels; level 6 experimental caption on screen. Caption says "Sometimes attributed to guitarist Kurt Rosenwinkel — we could not verify..." (spec wording is "Sometimes attributed to Kurt Rosenwinkel; exact method unverified.") |
| R15 collapsible info | FAIL | Desktop (>= 1000): `#info > summary` display none, no other toggle; below 1000 it is a `<details>` but state is not persisted |
| R16 no unsourced claims | PASS (review) | New strings derived from song data; no teacher names outside the level-5 caveat. "minor ii-V-I" wording needs musician sign-off |
| R17 V1 not broken | PASS | 44/44 tests; Space play/pause after clicking (True, False, True); Escape stops to bar 1; key via select and arrows; levels 1-9; loop cycle (L); Enter jumps bar; "?" help; zero console errors |

## 8. Not tested
- Real MIDI hardware or Web MIDI input (simulated via mjh.S.pressed and render, not the MIDI driver).
- Audio output (headless; playback state only).
- R9 group names and R12 voice-leading against the chart photo or a source (needs research owner).
- Layout at 1100+ with photo panel open; 1440 photo docking.
- Melody notes on the keyboard (none bundled).
- Firefox/Safari; reduced-motion; 96 MIDI note; 1000px narrow height with keyboard-only Tab through all controls.
