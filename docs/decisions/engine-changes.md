# Engine changes (engine-builder) — theory.js, song.js, voicing.js, song JSON, tests

Statuses below are copied from `docs/practice-spec.md`; nothing here upgrades a claim beyond it.
Tests: `cd app && node --test tests/engine.test.mjs` -> 27 pass, 0 fail.

## 1. Chord / zone spelling (REWORKED: zone-key rule)
Rule (coordinator's, implemented in `theory.js` `zoneKeyOf` / `chordRoot(key, root, zoneCenter)`; `loadSong` attaches `chord.zone` so `chordInfo(ev.chord, key)` needs no API change):
1. A zone's tonic is spelled as the enharmonic MAJOR key with the fewest sharps/flats (A♭ not G♯, B not C♭, D♭ not C♯, E♭ not D♯). F♯/G♭ tie follows the selected key (sharp keys -> F♯, else G♭).
2. A root that is a diatonic degree of that zone key is spelled as that degree of the zone key.
3. A non-diatonic root (semitones 1,3,6,8,10 above the zone tonic) falls back to the pitch-class rule (white key natural; black key sharp in sharp keys else flat; pitch class 6 in non-sharp keys follows the degree's accidental).
4. Chord tones are letter-correct from the root. `zoneName` shows the zone key spelling.
The A♭ chart still prints exactly as the photo; the oracle test is rewritten to implement this rule from pitch classes with its own scale tables.

Required assertions pass: C bars 14-16 C♯m7♭5 F♯7♭9 BMaj7; 17-20 C♯m7 F♯7 BMaj7 BMaj7; 21-24 B♭m7♭5 E♭7♭9 A♭Maj7 E+7; zone strip C E G B A♭ C.

**Correction to the brief's E example.** In key E the bar 14-20 zone tonic is D♯ (pc 3). Fewest accidentals for that tonic is E♭ major (3 flats; D♯ major has 9 sharps), so the rule gives bars 14-16 = `Fm7♭5 B♭7♭9 E♭Maj7` and bar 17 = `Fm7`, not G♯m7♭5 / C♯7♭9 / F♯Maj7 (those belong to a different transposition). The coordinator's "G♯" values would break the stated rule; I followed the rule.

Remaining double-accidental TONES (roots: none): 18 of 507 chords, all non-diatonic or altered tones:
C E♭°7 (B𝄫 D𝄫); D♭ G♭m7 (B𝄫); D E♭m7♭5 (B𝄫), F♯+7 (C𝄪), F°7 (E𝄫); E G♯+7 (D𝄪); F E♭m7♭5 (B𝄫), A♭°7 (E𝄫 G𝄫); F♯ A♯+7 (C𝄪 E𝄪), A♯7♭9 (C𝄪); G♭ C♭m7 (E𝄫 B𝄫); G B+7 (F𝄪); A C♯+7 (G𝄪), C°7 (B𝄫); B♭ A♭m7♭5 (E𝄫), D♭°7 (A𝄫 C𝄫); B D♯+7 (F𝄪 A𝄪), D♯7♭9 (F𝄪). (was 45.) Every one is a ♭♭7 of a °7 or a ♯5 / ♭5 / ♭9 on a sharp/flat root, i.e. theoretically correct spelling.

### Bar-by-bar spelling tables (test output; "b" = second chord in the bar) with eyeball verdicts
```
key C:
  1:Am7 2:Dm7 3:G7 4:CMaj7 5:FMaj7 6:F♯m7 6b:B7 7:EMaj7 8:EMaj7 9:Em7 10:Am7 11:D7 12:GMaj7 13:CMaj7 14:C♯m7♭5 14b:F♯7♭9 15:BMaj7 16:BMaj7 17:C♯m7 18:F♯7 19:BMaj7 20:BMaj7 21:B♭m7♭5 22:E♭7♭9 23:A♭Maj7 24:E+7 25:Am7 26:Dm7 27:G7 28:CMaj7 29:FMaj7 30:Fm7 31:Em7 32:E♭°7 33:Dm7 34:G7 35:CMaj7 36:Bm7♭5 36b:E7♭9
  zones: C E G B A♭ C
key D:
  1:Bm7 2:Em7 3:A7 4:DMaj7 5:GMaj7 6:G♯m7 6b:C♯7 7:F♯Maj7 8:F♯Maj7 9:F♯m7 10:Bm7 11:E7 12:AMaj7 13:DMaj7 14:E♭m7♭5 14b:A♭7♭9 15:D♭Maj7 16:D♭Maj7 17:E♭m7 18:A♭7 19:D♭Maj7 20:D♭Maj7 21:Cm7♭5 22:F7♭9 23:B♭Maj7 24:F♯+7 25:Bm7 26:Em7 27:A7 28:DMaj7 29:GMaj7 30:Gm7 31:F♯m7 32:F°7 33:Em7 34:A7 35:DMaj7 36:C♯m7♭5 36b:F♯7♭9
  zones: D F♯ A D♭ B♭ D
key E:
  1:C♯m7 2:F♯m7 3:B7 4:EMaj7 5:AMaj7 6:B♭m7 6b:E♭7 7:A♭Maj7 8:A♭Maj7 9:G♯m7 10:C♯m7 11:F♯7 12:BMaj7 13:EMaj7 14:Fm7♭5 14b:B♭7♭9 15:E♭Maj7 16:E♭Maj7 17:Fm7 18:B♭7 19:E♭Maj7 20:E♭Maj7 21:Dm7♭5 22:G7♭9 23:CMaj7 24:G♯+7 25:C♯m7 26:F♯m7 27:B7 28:EMaj7 29:AMaj7 30:Am7 31:G♯m7 32:G°7 33:F♯m7 34:B7 35:EMaj7 36:D♯m7♭5 36b:G♯7♭9
  zones: E A♭ B E♭ C E
key F#:
  1:D♯m7 2:G♯m7 3:C♯7 4:F♯Maj7 5:BMaj7 6:Cm7 6b:F7 7:B♭Maj7 8:B♭Maj7 9:B♭m7 10:E♭m7 11:A♭7 12:D♭Maj7 13:G♭Maj7 14:Gm7♭5 14b:C7♭9 15:FMaj7 16:FMaj7 17:Gm7 18:C7 19:FMaj7 20:FMaj7 21:Em7♭5 22:A7♭9 23:DMaj7 24:A♯+7 25:D♯m7 26:G♯m7 27:C♯7 28:F♯Maj7 29:BMaj7 30:Bm7 31:A♯m7 32:A°7 33:G♯m7 34:C♯7 35:F♯Maj7 36:E♯m7♭5 36b:A♯7♭9
  zones: F♯ B♭ D♭ F D F♯
key B:
  1:G♯m7 2:C♯m7 3:F♯7 4:BMaj7 5:EMaj7 6:Fm7 6b:B♭7 7:E♭Maj7 8:E♭Maj7 9:D♯m7 10:G♯m7 11:C♯7 12:F♯Maj7 13:BMaj7 14:Cm7♭5 14b:F7♭9 15:B♭Maj7 16:B♭Maj7 17:Cm7 18:F7 19:B♭Maj7 20:B♭Maj7 21:Am7♭5 22:D7♭9 23:GMaj7 24:D♯+7 25:G♯m7 26:C♯m7 27:F♯7 28:BMaj7 29:EMaj7 30:Em7 31:D♯m7 32:D°7 33:C♯m7 34:F♯7 35:BMaj7 36:A♯m7♭5 36b:D♯7♭9
  zones: B E♭ F♯ B♭ G B
key G♭:
  1:E♭m7 2:A♭m7 3:D♭7 4:G♭Maj7 5:C♭Maj7 6:Cm7 6b:F7 7:B♭Maj7 8:B♭Maj7 9:B♭m7 10:E♭m7 11:A♭7 12:D♭Maj7 13:G♭Maj7 14:Gm7♭5 14b:C7♭9 15:FMaj7 16:FMaj7 17:Gm7 18:C7 19:FMaj7 20:FMaj7 21:Em7♭5 22:A7♭9 23:DMaj7 24:B♭+7 25:E♭m7 26:A♭m7 27:D♭7 28:G♭Maj7 29:C♭Maj7 30:C♭m7 31:B♭m7 32:A°7 33:A♭m7 34:D♭7 35:G♭Maj7 36:Fm7♭5 36b:B♭7♭9
  zones: G♭ B♭ D♭ F D G♭
```
Verdicts:
- **C**: good. Every ii-V-I reads like a lead sheet (C♯m7♭5 F♯7♭9 BMaj7, B♭m7♭5 E♭7♭9 A♭Maj7). Odd only: bar 32 E♭°7 (reasonable) and the back-to-C bar 36 Bm7♭5 E7♭9.
- **D**: bars 1-13 and 25-36 fine. The "#7" zone (bars 14-20) is spelled in D♭ major: E♭m7♭5 A♭7♭9 D♭Maj7 — consistent within the ii-V-I but a flat-key block inside a sharp key; a reader would more likely expect D♯/C♯ names. Bars 21-23 B♭ zone: Cm7♭5 F7♭9 B♭Maj7 (fine). Bar 24 F♯+7 and F°7 bar 32: fine.
- **E**: bars 1-5, 9-13, 25-36 fine. Zone 6-8 is A♭ (B♭m7 E♭7 A♭Maj7) and 14-20 is E♭ (Fm7♭5 B♭7♭9 E♭Maj7, Fm7 B♭7 E♭Maj7): flat names in a 4-sharp key — each ii-V-I is internally correct, but it looks odd next to E/A/B chords and the bar 24 G♯+7 / bar 36 D♯m7♭5 G♯7♭9.
- **F♯**: bars 1-5 and 25-35 sharp, bars 6-8 B♭ zone (Cm7 F7 B♭Maj7), 9-13 D♭ zone (B♭m7 E♭m7 A♭7 D♭Maj7 G♭Maj7), 14-20 F zone, 21-23 D zone. Mixed sharps/flats between zones is the direct result of the rule; each zone reads naturally. Odd: bar 36 E♯m7♭5 A♯7♭9 (diatonic E♯ of F♯ major) and bar 24 A♯+7; sharp-key lead sheets do print those.
- **G♭**: mirror of F♯, all flat except zone D (bars 21-23: Em7♭5 A7♭9 DMaj7); bar 5/29 C♭Maj7 is the IV of G♭ and is correct; bar 30 C♭m7.
- **B**: bars 6-8 E♭ zone (Fm7 B♭7 E♭Maj7), 14-20 B♭ zone (Cm7♭5 F7♭9 B♭Maj7, Cm7 F7 B♭Maj7), 21-23 G zone (Am7♭5 D7♭9 GMaj7): flat names inside a 5-sharp key; internally correct.
General caveat: the rule keeps each zone consistent but, in sharp keys, produces flat-key blocks. That is the specified trade-off.

## 2. Interval labels
Every plan note has `label` derived from role + semitones: `1 ♭3 3 ♭5 5 ♯5 ♭7 7 ♭♭7 9 ♭9 13`. The diminished 7th is `♭♭7` (chosen over `°7` because it is the formula label, consistent with ♭3/♭5; B°7's 7th sounds as a 6th). No plain `6` is ever produced. Exported `intervalLabel(role, semis)`. `note.name` (spelled note) and `note.role` unchanged.

## 3. Level renumbering (UI uses array order; `LEVEL` constant exported)
0 Root · 1 Root + 3rd · 2 Root + 5th · 3 Root + 7th · **4 Guide tones: 3rd + 7th (shell)** (new) · 5 Split chord 1-7, then 5-3 (experimental) · 6 Open stack 1-5-7-3 · 7 Closed inversions, smooth hand · 8 Rootless voicings A/B + bass root.
So "old level 6/7" in the brief are now 7/8. Names carry no number prefix. `LEVELS[i] = {id,name,hint,why,status,note}`; statuses: generic, generic, generic, generic, convention, experimental, generic, convention, verified. The level-5 and level-7 `note` strings are the exact strings from the brief; level 8's note lists the m7♭5 / °7 / +7 special cases and names no person.

Level 4 (guide tones) plays only the 3rd and 7th (no root), 3-7 or 7-3 chosen by the same smooth-hand search so a common tone holds. I read "shell" in the name as the guide-tone pair; if you want root + 3 + 7 say so.

## 4. Level 8 (rootless) per the spec table
- maj7 `3-5-7-9` / `7-9-3-5`; m7 `♭3-5-♭7-9` / `♭7-9-♭3-5`; dom7 `3-13-♭7-9` / `♭7-9-3-13` (exact semitones tested); 7♭9 `3-5-♭7-♭9` / `♭7-♭9-3-5` (the `f13` removed from 7♭9 in `QUALITIES`); m7♭5 `♭3-♭5-♭7-R` / `♭7-R-♭3-♭5`, no 9th; °7 all four chord tones in the best inversion (not rootless, `shell` unset); +7 shell `3-♯5-♭7` (or `♭7-3-♯5`) with `shape.shell = true`.
- Shapes carry `type` ('A'/'B'; '3-7'/'7-3' on level 4; 'inv' for °7), `shell`, `omitted`. A/B alternation is not hard-coded: it falls out of the voice-leading search, which also has two hard-ish constraints (cost 100) added: (a) a previous 7th that is a half-step above the next 3rd must actually be a half-step (not an octave away); (b) on m7/m7♭5 -> dom7 the ii 3rd must stay as the V 7th in the same octave. Verified by test on all 8 ii-V-I groups x 13 keys x levels 4, 7, 8 (both bass modes).
- Top note hard cap 72 (C5) on levels 4, 7, 8.
- HMC worked example reproduced exactly (key C, forced start type A, `bass:'low'`): Dm7 F3 A3 C4 E4 / G7 F3 A3 B3 E4 / CMaj7 E3 G3 B3 D4, types A-B-A.

### Bass root trade-off (default `bass:'keyboard'`, option `bass:'low'`)
- `'low'` (documented-register option): voicing D3-C5 (MIDI 50-72, HMC floor, C5 cap), bass root C2-B2 (36-47). Everything the sources say fits, the HMC example reproduces, but **the bass is below C3 so a 37-key keyboard shows it only with its octave-down button** (507/507 chords).
- `'keyboard'` (default): bass root C3-B3 (48-59), voicing starts above the bass note (>=50, top <=72). Everything on the 37 keys except **34/507 chords** (B-ish roots whose voicing cannot fit between bass and C5) where that chord's bass drops an octave (min 47). The voicing sits higher/narrower, so the HMC example cannot be reproduced in this mode (G bass = G3 would sit above F3).
- UI can detect an off-keyboard bass with `note.midi < RANGE.low`; bass notes carry `bass: true`.
- Choose with `buildPlan(events, key, 8, {bass:'low'|'keyboard'})`. I did not edit UI; the other agent decides whether to expose the choice.

## 5. Register table (all 13 keys, lowest / highest MIDI)
| Level | Lowest | Highest |
|---|---|---|
| 0 Root | 48 C3 | 59 B3 |
| 1 Root + 3rd | 48 C3 | 63 E♭4 |
| 2 Root + 5th | 48 C3 | 67 G4 |
| 3 Root + 7th | 48 C3 | 70 B♭4 |
| 4 Guide tones | 53 F3 | 71 B4 |
| 5 Split chord | 48 C3 | 75 E♭5 |
| 6 Open stack | 48 C3 | 75 E♭5 |
| 7 Closed inversions | 48 C3 | 72 C5 |
| 8 Rootless, bass=keyboard | 47 B2 (bass; lowest voicing note 54) | 72 C5 |
| 8 Rootless, bass=low | 36 C2 (bass; lowest voicing note 50) | 72 C5 |
`RANGE = {low:48, high:84}` exported. Levels 0-7 sit entirely inside RANGE. Levels 0-6 roots are `midiFor(pc, 48)` = C3..B3, so successive roots wrap at C (e.g. A♭3 -> D♭... jumps of up to a 7th) — not "nearest root"; left simple on purpose.

## 6. Level 7 (closed inversions) faults
- maj7 root/7th half-step cluster penalised (+100): across 13 keys x all maj7 chords it never occurs (tested), so unavoidable-case fallback never triggered.
- 5th omitted in **76/507 chords (15%)** (was 17/507 before; avoiding the cluster pushes the search toward 3-note shells). Allowed only on maj7/m7/7/7♭9 (never m7♭5, °7, +7 whose 5th is the chord's identity); every such shape has `shell:true, omitted:['5']` for the UI to mark.

## 7. Song data
Bar 32: `rn:'vii°7 (HM)'`, `rnAlt:'♯ii°7 passing'` (event objects expose `rnAlt`, null elsewhere). Groups added: `{type:'turnaround',start:24,end:24,label:'V+7/vi → Fm7'}`, `{type:'turnaround',start:36,end:36,label:'turnaround → Fm7'}`; the eight ii-V-I groups are unchanged; `label` passes through `loadSong`. UI note: bars 24/36 now have a group of a new `type`; chart.js must not assume every group is ii-V-I.

## 8. Tests (all in `app/tests/engine.test.mjs`)
counts · A♭ printed chart (kept) · C spelling bars 21-24/32 · **independent oracle** 39 chords x 13 keys (pitch-class based, own name tables) + no double accidentals/E♯/B♯/C♭/F♭ in roots · zone labels incl. oracle for all keys · printed spelling table · distinct-letter tones · scale spelling · Roman numerals incl. Bo7 rn/rnAlt · groups/turnarounds · shiftFor · LEVELS metadata (order, names, statuses, no unverified attribution, exact notes) · every plan note's pitch class/spelling/label across all levels x 13 keys · label spot checks (♭3 ♭5 ♭7 ♭♭7 ♯5 ♭9 13) · register (roots C3-B3; levels 0-7 inside 48-84) · register table print · split/open-stack shapes · guide-tone shapes · hand-shift sanity · **7th->3rd half-step on every ii->V and V->I, 13 keys, levels 4/7/8, both bass modes** · ii 3rd = V 7th held · level 7 cluster/shell flags · level 8 tone tables per quality · dom7 exact semitones · **HMC worked example** · bass-below-voicing in both modes.

## 9. Could not do / open
- No source supports root + 3 + 7 as the exact meaning of level 4's "(shell)"; implemented as 3rd + 7th only.
- Keyboard-mode level 8 cannot reproduce the HMC example's octave (needs `bass:'low'`).
- Rootless 7+ remains `shell`; status stays unverified per spec, and the hint says so via the level note.
- UI not touched: it must switch to `note.label`, read `LEVELS` fields (`why`, `status`, `note`), handle ids 0-8, `shape.shell/omitted`, `note.bass`, group `label`, and `ev.rnAlt`. `buildPlan` level ids shifted from 8 levels to 9; stored `level` preferences >=4 in localStorage now mean a different level.

## 10. Fix pass (musician review + verifier); tests now 30 pass
- **LEVELS** follow the updated practice-spec: level 4 'Guide tones: 3rd + 7th' (no "shell"; hint limited to ii-V-I), level 5 name 'Split chord: 1-7 then 5-3' (spec has no comma) with the Rosenwinkel disclaimer note and a `why` without "hand independence", level 7 note 'Chosen by the app to keep your hand still — not a named school.', level 8 status **convention** with the one-sentence per-quality note and a `why` that does not say "left-hand". Every level exposes `note` (empty string where none).
- **Spec-sync test** parses the level table of `docs/practice-spec.md` (number, name with U+2011 normalised, first status word) and asserts equality with `LEVELS`; it also asserts no Rosenwinkel/Evans/Levine outside the level-5 note.
- **Bo7 (bar 32)**: song data `"ltOf":"prev"`; `loadSong` attaches the previous event's root/zone; `chordInfo` spells the root as the leading tone of the previous root (letter one below, sharpened), tones letter-correct. If that root would be E♯/B♯/C♭/F♭ or need a double accidental, it is respelled to its natural enharmonic (E♯->F, B♯->C, F𝄪->G) and the tones are spelled letter-correct from it (coordinator decision: readability wins). Tones may therefore contain a double accidental (F°7 in D has E𝄫, C°7 in A has B𝄫); `note.display` respells those.
  Bar 32 by key: C D♯°7 · D♭ E°7 · D F°7 · E♭ F♯°7 · E G°7 · F G♯°7 · F♯ A°7 · G♭ A°7 · G A♯°7 · A♭ B°7 · A C°7 · B♭ C♯°7 · B D°7. C = D♯ F♯ A C. Roots never E♯/B♯/C♭/F♭ or double; tones double only in D (E𝄫) and A (B𝄫).
  Respelled roots: **E** (prev G♯m7, its leading tone is F𝄪 so G°7 = G B♭ D♭ F♭ is used), **F♯/G♭** and **B** (prev root A♯/B♭ / D♯ gives A° / D°, i.e. the leading tone respelled by the plain letter). Resolved: D and A use F°7 / C°7 (readability).
- **Notes**: `display` ({letter,acc}, at most one accidental, enharmonic respelling in the key's sharp/flat family when the correct spelling is double; equals `name` otherwise) and `offKeyboard` (midi outside RANGE). Level-8 shapes: `voicing` 'A'|'B'|'dim7'|'shell' (`type` kept). Chord tones in `name` are still the theoretically correct spelling; the UI should show `display` where it wants single accidentals.
- Disagreement: none on the spec; note only that 'dim7' and '7♭9' keep status per quality inside one 'convention' level, as the spec says.

- Double-accidental TONES after this pass: 15 of 507 chords (13 non-°7 plus bar-32 F°7 in D and C°7 in A). Roots: none.
