# Pedagogy review — My Jazz Hands (ATTYA, levels 0-7)

Reviewer role: pedagogy-reviewer. Method: ran node against `src/voicing.js` / `theory.js` / `songs/all-the-things-you-are.json` for all 13 keys x 39 chord events x 8 levels, read the chart photo (zoomed the handwriting), checked 11/11 existing tests pass. No app code was modified.
Playable window assumed: Reface 37 keys = C3..C6 = MIDI 48..84 (the app labels MIDI 60 as C4, so C3 = 48). Spans below are in semitones (st).

Verdict: the **chart data is correct**; levels 1-6 are musically real and level 6 is genuinely good voice leading. The things a learner would be misled by are (1) chord **spellings in every key except A-flat / the flat keys** (G-sharp Maj7 where every player reads A-flat Maj7), (2) **register**: most notes in levels 0-5 and all bass roots in level 7 are below the lowest key of the stated instrument, (3) three **mislabelled / non-standard voicings** in level 7 (m7b5, 7b9, dim7), and (4) interval labels that show "7" / "9" / "5" for b7 / b9 / b5.

---
## 1. Chart check (bar-by-bar vs photo) — ALL 36 MATCH

Row = photo row. Photo, app JSON (key-relative) and printed chart in A-flat were compared; `tests/engine.test.mjs` also asserts the printed list.

| Bar | Photo | App (Ab) | Bar | Photo | App (Ab) |
|---|---|---|---|---|---|
| 1 | Fm7 | Fm7 | 19 | GMaj7 | GMaj7 |
| 2 | Bbm7 | Bbm7 | 20 | (tied) GMaj7 | GMaj7 |
| 3 | Eb7 | Eb7 | 21 | F#m7b5 | F#m7b5 |
| 4 | AbMaj7 | AbMaj7 | 22 | B7b9 | B7b9 |
| 5 | DbMaj7 | DbMaj7 | 23 | EMaj7 | EMaj7 |
| 6 | Dm7 / G7 | Dm7 / G7 | 24 | C+7 | C+7 |
| 7 | CMaj7 | CMaj7 | 25 | Fm7 | Fm7 |
| 8 | (tied) CMaj7 | CMaj7 | 26 | Bbm7 | Bbm7 |
| 9 | Cm7 | Cm7 | 27 | Eb7 | Eb7 |
| 10 | Fm7 | Fm7 | 28 | AbMaj7 | AbMaj7 |
| 11 | Bb7 | Bb7 | 29 | DbMaj7 | DbMaj7 |
| 12 | EbMaj7 | EbMaj7 | 30 | Dbm7 | Dbm7 |
| 13 | AbMaj7 | AbMaj7 | 31 | Cm7 | Cm7 |
| 14 | Am7b5 / D7b9 | Am7b5 / D7b9 | 32 | Bo7 | B°7 |
| 15 | GMaj7 | GMaj7 | 33 | Bbm7 | Bbm7 |
| 16 | (tied) GMaj7 | GMaj7 | 34 | Eb7 | Eb7 |
| 17 | Am7 | Am7 | 35 | AbMaj7 | AbMaj7 |
| 18 | D7 | D7 | 36 | Gm7b5 / C7b9 | Gm7b5 / C7b9 |

Sections A1 1-8, A2 9-16, B 17-24, A3 25-36 match the photo's rehearsal letters. 36 bars / 39 events / 144 beats correct.

Key centres and groups (all correct as analysis): 1-5 A-flat; 6-8 C (Dm7 G7 CMaj7); 9-13 E-flat (Cm7 Fm7 Bb7 EbMaj7, AbMaj7 = IV); 14-20 G; 21-23 E; 24-36 A-flat. Groups (2-4, 6-8, 10-12, 14-16, 17-20, 21-23, 26-28, 33-35) are all real ii-V-I's with the I held for the stated bars.
- Dm7-G7-CMaj7 is correctly `ii7 V7 Imaj7` in C. Fm7 as `vi7` of A-flat (bars 1, 25) is the standard and also what the photo's handwriting says ("VI"). Cm7 as `vi7` in E-flat (bar 9) likewise. Am7b5-D7b9-GMaj7 and F#m7b5-B7b9-EMaj7 as `iiø7 V7b9 Imaj7` are correct (minor-flavoured ii-V resolving to a major I).
- Bar 24 C+7 = `V+7/vi` (V7#5 of Fm) is correct and is a nice pivot (E and G# are common to EMaj7 and C+7).
- Bars 33-36 turnaround Gm7b5-C7b9 = `iiø7/vi V7b9/vi` leading back to Fm7 is correct.

### Chart findings
- **MAJOR C1 — Bo7 label contradicts the owner's own sheet.** The photo has a handwritten "VII HM" above Bo7 (bar 32): the owner's teacher reads it as **vii°7 of harmonic minor** (of Cm, the preceding chord). The app prints `♯ii°7` (a valid alternative reading: chromatic passing dim between Cm7 and Bbm7, leading to ii). Both are defensible; the learner's own score says the other. Fix: in the JSON bar 32 set `"rn": "vii°7 (HM)"` and add a `"note"` of one line: "passes Cm7 → Bbm7; also read as ♯ii°7" — or show both. Source: photo (zoom of bar 32 handwriting). Do not claim the teacher's reading is the only one.
- **MINOR C2 — turnaround not grouped.** Bars 36 (Gm7b5-C7b9) and 24 (C+7) are not in any group and the zone text says "Key center: A-flat major" there. Add `{ "type": "ii-V-vi", "start": 36, "end": 36 }` (a half-bar group resolving to bar 1 / 25) and a group label that does not say "I" when the target is `vi7`. Also the group label hard-codes "ii–V–I in <zone>" even for `iiø7 V7♭9` — acceptable, but "minor ii-V to I" would be more accurate for bars 14-16, 21-23.
- **MINOR C3 — `melody` is empty** (`"melody": []`). Level 0 is named "Root + melody" and its hint says the melody lights up, but there is no melody data (the app allows recording one). Either ship the melody or rename level 0 "Root" until it exists (do not enter a copyrighted notation from a source; the owner can record it).

---
## 2. Levels — what each really gives (A1 in A-flat; also checked in C)

Notes below are real output (`MIDI name`; spelled names as the keyboard shows them in brackets where my test printer used sharp names for black keys).

### A1 in A-flat

| Bar | Chord | L0 | L1 | L2 | L3 | L4 (1-7 | 5-3) | L5 (1-5-7-3) | L6 | L7 (bass + RH) |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Fm7 | F2 | F2 Ab2 | F2 C3 | F2 Eb3 | F3 Eb4 \| C4 Ab4 | F3 C4 Eb4 Ab4 | C4 Eb4 F4 Ab4 | F2 + Eb4 G4 Ab4 C5 |
| 2 | Bbm7 | Bb2 | Bb2 Db3 | Bb2 F3 | Bb2 Ab3 | Bb2 Ab3 \| F3 Db4 | Bb2 F3 Ab3 Db4 | Bb3 Db4 F4 Ab4 | Bb2 + Db4 F4 Ab4 C5 |
| 3 | Eb7 | Eb3 | Eb3 G3 | Eb3 Bb3 | Eb3 Db4 | Eb3 Db4 \| Bb3 G4 | Eb3 Bb3 Db4 G4 | Bb3 Db4 Eb4 G4 | Eb2 + Db4 F4 G4 C5 |
| 4 | AbMaj7 | Ab2 | Ab2 C3 | Ab2 Eb3 | Ab2 G3 | Ab2 G3 \| Eb3 C4 | Ab2 Eb3 G3 C4 | Ab3 C4 Eb4 G4 | Ab2 + C4 Eb4 G4 Bb4 |
| 5 | DbMaj7 | Db3 | Db3 F3 | Db3 Ab3 | Db3 C4 | Db3 C4 \| Ab3 F4 | Db3 Ab3 C4 F4 | Ab3 C4 Db4 F4 | Db2 + C4 Eb4 F4 Ab4 |
| 6a | Dm7 | D3 | D3 F3 | D3 A3 | D3 C4 | D3 C4 \| A3 F4 | D3 A3 C4 F4 | A3 C4 D4 F4 | D2 + C4 E4 F4 A4 |
| 6b | G7 | G2 | G2 B2 | G2 D3 | G2 F3 | G2 F3 \| D3 B3 | G2 D3 F3 B3 | G3 B3 D4 F4 | G2 + B3 E4 F4 A4 |
| 7 | CMaj7 | C3 | C3 E3 | C3 G3 | C3 B3 | C3 B3 \| G3 E4 | C3 G3 B3 E4 | G3 B3 C4 E4 | C2 + B3 D4 E4 G4 |

Spans (max over all 13 keys): L0 0; L1 4; L2 8; L3 11; L4 11 (per half-shape); L5 15-16; L6 5-11 (4-note 5-11, 3-note shells 5-6); L7 18-38 incl. bass (RH alone 8-11).
Register (all 13 keys): lowest note L0-L3 MIDI 40 (E2), L4/L5 43 (G2), L6 48, L7 36 (C2).

### Level by level

**L0 Root** — root only: F2, Bb2, Eb3 ... Real and fine (it is the bass line). See register finding R1.

**L1 Root + 3rd (3-4 st), L2 Root + 5th (7 st on all but m7b5/dim 6 st, +5 on C+7 8 st), L3 Root + 7th (9-11 st)** — real and playable in one hand. Pedagogy notes: (a) the 5th is the least informative jazz tone (the app's own L2 gives you "F + C" on Fm7, which is a power chord: no quality). It is a legitimate hand-shape drill but L2 should not be presented as "chord colour". Only on `m7b5` (F... Gm7b5: G + Db = a tritone), `°7` and `+7` does the 5th carry information. (b) L3 root+7th does **not** tell minor from dominant: Fm7 -> `F2 Eb3`, F7 -> `F2 Eb3` (identical). "the colour of the chord" is too strong for the hint; it separates maj7 from the rest only. (c) the standard next step is root + **3 + 7** (the shell), which is missing as an explicit level — it appears in L6 only as an occasional 5th-omitted fallback (17 of 507 chords).

**L4 "1-7, then 5-3"** — mechanically correct: first half root + 7th (10-11 st), second half 5th + 3rd a tenth above the root (8-9 st); e.g. Fm7: `F3 Eb4 | C4 Ab4`. Playable one hand per half, but the 5th-then-3rd is a hand jump. It combines into L5. The level name is generic (it does not claim any tradition) — good. Whether it is taught under any teacher's name is for the other researcher; do not add a name until `docs/practice-spec.md` lists it as verified. (`docs/practice-spec.md` does not exist yet; `docs/research/` and `docs/decisions/` are empty — CLAUDE.md rule 1/2 cannot currently be audited.)

**L5 1-5-7-3** — notes are right (Fm7: `F3 C4 Eb4 Ab4`; dominant `Eb3 Bb3 Db4 G4`; m7b5 `G2 Db3 F3 Bb3` = 1-b5-b7-b3; dim `B2 F3 Ab3 D4`). Span 15-16 st: **cannot be played by one hand** — it needs LH root+5th, RH 7th+3rd (the 5th↔root is 7 st; 7th→3rd is 8-9 st). The UI does not say which hand. Fix: add hand split to the shape model (`hand:'L'|'R'` on each note) and show a bracket on the keyboard; hint text "left hand: 1 and 5, right hand: 7 and 3". Register: see R1.

**L6 Inversions, hand stays put** — the best level. Evidence (A-flat, bars 1-4): `C4 Eb4 F4 Ab4` → `Bb3 Db4 F4 Ab4` → `Bb3 Db4 Eb4 G4` → `Ab3 C4 Eb4 G4`: F and Ab common, Eb→Db, Eb7's 7th (Db) → AbMaj7's 3rd (C) by half step, G stays. Dm7-G7-CMaj7 (A1 bars 6-8): `A3 C4 D4 F4` → `G3 B3 D4 F4` → `G3 B3 C4 E4`: textbook. I measured it over all 13 keys and all 117 ii→V and 104 V→I joins: **the 7th of the V resolves to the 3rd of the next chord by a half step in 104/104 V→I and 117/117 ii→V (7th→3rd) joins** — so it is real voice leading, not just minimal numerical movement. Compact (spans 5-11 st), within C3..C6 (lowest 48, highest 70) in every key. Faults: (a) no bass note at all, so the learner hears "voicing without root"; fix is the Level 7 bass idea (below). (b) it often puts the root directly under/over the 7th (`Ab3 C4 Db4 F4` on DbMaj7 — a b2 between 7th and root), which sounds crunchy on a resting I/IV chord; teachers usually avoid the 7th and root a semitone apart on the tonic. Fix: add a penalty `+3` in `own()` when a maj7 chord has R and 7 adjacent (`Math.abs(rootMidi-seventhMidi)===1`) and prefer the 3rd or 5th on top for maj7. (c) 5th-omitted 3-note shells appear 17/507 times (e.g. `G3 A3 C4` Am7 = 7-1-3) and silently change the texture. Acceptable and the hint says so; but mark the shell notes on the keyboard (e.g. a "no 5th" tag) so the learner does not think a note is missing.

**L7 Root + rootless A/B** — mixed. The formulas are the widely taught ones (Type A: 3-5-7-9, Type B: 7-9-3-5, 13 replacing 5 on dominants — confirmed by https://www.thejazzpianosite.com/jazz-piano-lessons/jazz-chord-voicings/rootless-voicings/ : Dm9 `F A C E`, G13 `B E F A`, CMaj9 `E G B D`). Voice leading is good: Bbm7 `Db4 F4 Ab4 C5` → Eb7 `Db4 F4 G4 C5` → AbMaj7 `C4 Eb4 G4 Bb4` (7→3 resolves; 4 voices move 0,0,-1... smooth). Problems:
- **Naming**: the hint says "Bill Evans types A and B". The sources only say rootless voicings are "Bill Evans style" (thejazzpianosite) / "we call [them] Type A / Type B" (https://pianowithjonny.com/piano-lessons/rootless-voicings/ — no attribution to any person). The A/B letters are a teaching convention, not verified as Evans's own names. Fix (exact string): `hint: 'Bass root, plus rootless voicings: A = 3-5-7-9, B = 7-9-3-5 (13 instead of 5 on dominants), chosen for smooth voice leading. Widely taught in the Bill Evans style; naming is a teaching convention.'` and status `convention` in practice-spec. Remove "Bill Evans types A and B".
- **Register: the bass note is MIDI 36-47 (C2..B2) in all 507 chords** — not on a 37-key Reface at all; and total span bass→top is 18-38 st. See R1.
- **m7b5 (Am7b5, F#m7b5, Gm7b5, Bm7b5 in C)**: the app uses the natural 9 (`G3 B3 C4 Eb4` = 7-9-3-5 on Am7b5: a half-step cluster B-C under a 5th-less Locrian chord; the rootless voicing without the root sounds like Cm(maj7)). pianowithjonny gives the half-diminished voicing as **b3 b5 b7 root / b7 root b3 b5** and explicitly keeps the root "because replacing it with the 9th can clash". Fix: for `m7b5` candidates7: A = [['3',t],['5',f],['7',s],['R',12]], B = [['7',s],['R',12],['3',t+12],['5',f+12]] (the same shapes as the L6 closed inversions; keep the bass root as is). Add test: Gm7b5 L7 RH pitch classes = {Bb, Db, F, G}.
- **7b9 (D7b9, B7b9, C7b9)**: the app produces 3-**13**-b7-b9 (`F#3 B3 C4 Eb4`: B and C a half-step apart) but names the chord 7b9. The standard 7(b9) rootless voicing is **3-5-b7-b9 (A) / b7-b9-3-5 (B)**; with 13 it is a different chord (13b9). Source: https://pianowithjonny.com/piano-lessons/rootless-voicings/ (7(b9): A = 3,5,b7,b9; 13(b9) listed separately). The 3-5-b7-b9 stack is a diminished-7th chord from the 3rd — a learner should hear that. Fix: in `QUALITIES['7b9']` delete `f13: 9` so candidates7 uses the 5th. Result D7b9: `F#3 A3 C4 Eb4`. Add test: for every `7b9` event, L7 RH tones are {3,5,7,9} with 9 = b9.
- **°7 (B°7 in A-flat, bar 32)**: rootless 3-5-7-9 gives `D4 F4 Ab4 C#4`-type voicing with 9 = major 9 (`Ab3 C#4 D4 F4`: C#-D half-step cluster) over the B bass. A dim7 is symmetrical; the standard is simply its four chord tones in any inversion, no 9. Fix: for `o7` use candidates7 A = 3-5-7-R(+12), B = 5-7-R(+12)-3(+12), i.e. same shapes as L6. (Level label "rootless" is then replaced by "4-note chord".)
- **C+7 (7+)**: `Bb3 D4 E4 Ab4` (7-9-3-#5, spelled G#): correct tones (a C+7(9)), playable; it is a legitimate voicing. Leave; label the 5 as #5 (see L1).

---
## 3. What would mislead

### BLOCKER
**B1 — Chord and note spellings are wrong in practice outside A-flat/flat keys.**
Roots are generated as key-relative scale degree + accidental, so in every sharp key and in C/F/G the chart prints unreadable names. Evidence (from `chordInfo`, all 13 keys; 507 chord instances):
- Key of C, bars 21-24 (the chart a learner will actually transpose to): `A♯m7♭5  D♯7♭9  G♯Maj7  E+7`. Every lead sheet writes `B♭m7♭5  E♭7♭9  A♭Maj7  E+7`. Bar 32: `D♯°7` (convention `E♭°7`).
- Key of F: `D♯m7♭5 G♯7♭9 C♯Maj7` (should be `E♭m7♭5 A♭7♭9 D♭Maj7`).
- Key of G: `E♯m7♭5 A♯7♭9 D♯Maj7 B+7`, bar 32 `A♯°7` (should be `Fm7♭5 B♭7♭9 E♭Maj7`, `B♭°7`).
- Key of D: `B♯m7♭5 E♯7♭9 A♯Maj7`, `E♯°7`; key of E: `F𝄪7♭9`, `C𝄪m7♭5`, `B♯Maj7`; key of A: `F𝄪m7♭5 B♯7♭9 E♯Maj7`; key of B and F♯ similar (double sharps in roots).
- Key of D♭ / G♭: `G♭m7` with 3 = `B𝄫`, 7 = `F♭` (key D♭ bar 30), `C♭m7` 3 = `E𝄫`.
The existing test only checks "distinct letters" and "|acc| ≤ 2", so it passes these. The learner's rule is "write the root the way a lead sheet would"; double accidentals and E♯/B♯ **roots** are never printed on a chart.
Exact fix (theory.js `chordInfo`): after computing the key-relative root, choose among enharmonic roots with acc ∈ {-1,0,+1} the one that (1) is not E♯/B♯/C♭/F♭, (2) minimises |acc|, (3) ties → flat in the flat keys (F, B♭, E♭, A♭, D♭, G♭) and in C, sharp in G, D, A, E, B, F♯, then spell the 3/5/7/9 from that root. Prototype I ran (chords whose tones then still need a double accidental): **3 of 507** over all 13 keys (all in F♯/G♭ keys, true theory: e.g. `C♯Maj7` fine = C♯ E♯ G♯ B♯). Key-of-C bars 21-24 become `B♭m7♭5 E♭7♭9 A♭Maj7 E+7`. New tests to add: (a) for every key, no printed root contains 𝄪 or 𝄫 or is E♯/B♯/C♭/F♭; (b) key C bars 21-23 = `B♭m7♭5, E♭7♭9, A♭Maj7`; (c) key G bar 32 = `B♭°7`; (d) keep `Ab` printed list as is.
(The 7+ chord spells correctly: C+7 = C E G♯ B♭, D = 9, tones right in Ab. The 7♭9 spells Dflat9 correctly: C7♭9 = C E G B♭ D♭. B°7 = B D F A♭ right.)

### MAJOR
**M1 — Register/instrument mismatch (R1).** With C3 = MIDI 48 as the lowest Reface key: notes below C3: L0 340/507 chords (67%), L1-L3 the same chords (root below range), L4/L5 212/507 (42%), L6 0, L7 507/507 (the bass, 36-47). The on-screen keyboard is 36-84 (4 octaves), so it shows notes the owner's keyboard cannot play. Evidence: L0 root of Fm7 = F2 (41), Bb2, Ab2, G2, E2 ... L7 bass = C2..B2.
Fix: add a setting `range: {low:48, high:84}` (default for the Reface) and in `buildPlan` set `lo = 48` for levels 0-5 (L5 top then ≤ 75 = Eb5, L4 ≤ 70+12): roots C3-B3. If the owner prefers real bass register, offer a second setting "I use octave shift −1" that shifts all MIDI by −12 on the Reface and states it. For L7 on 37 keys either (a) show the bass as optional ("play with left-hand on octave shift") or (b) move the whole stack so root ∈ [48,59] and RH `lowMin 60, lowMax 71, top 84`. Update the test range assertion from 36 to 48.
**M2 — Interval labels hide the quality.** `ROLE_LABEL` shows `1 3 5 7 9 13` always, so Fm7 shows "3" on Ab and "7" on Eb (they are b3, b7), B7b9 shows "9" on C (it is b9), Gm7b5 shows "5" on Db (b5), C+7 shows "5" on G♯ (♯5) and B°7 shows "7" on A♭ (bb7, which sounds as a 6th). The learner learns the chord formula wrongly. Fix: derive label from semitones: role 3: 4→`3`, 3→`♭3`; role 5: 7→`5`, 6→`♭5`, 8→`♯5`; role 7: 11→`7`, 10→`♭7`, 9→`°7` (show `♭♭7`); role 9: 14→`9`, 13→`♭9`; 13: `13`. Update `ROLE_LABEL`/`note()` to use `info.q` and keep the CSS class by role.
**M3 — Level 7 voicings for m7b5, 7b9, °7 are not the standard ones** (details in L7 section above). Fix as given there; tests encode the source examples (pianowithjonny: m7b5 A = b3 b5 b7 root; 7b9 A = 3 5 b7 b9).
**M4 — "Bill Evans types A and B" in a level hint** violates CLAUDE.md non-negotiable 1 until verified. Replace the hint as given. Also `practice-spec.md` is not in the repo; the harness checklist item "every named practice maps to a verified entry" cannot be ticked.
**M5 — C1 (Bo7 label vs the owner's handwritten "VII HM")** — see chart findings.

### MINOR
- **m1** L2/L3 hints over-claim (see L1-L3 notes). Suggested hints: L2 "Root and fifth: a hand-shape drill, it does not say major or minor." L3 "Root and seventh: tells Maj7 from the others; add the 3rd (next level) to hear minor vs dominant."
- **m2** Level order for a learner: 3rd and 7th are the essential tones; the root+5th step is not part of any jazz voicing tradition. Keep as optional warm-up, but consider inserting a "Root + 3rd + 7th (shell)" level between L3 and L4: e.g. Fm7 `F3 Ab3 Eb4`, Bb7 `Bb2 D3 Ab3`... (spans 10-11 st, one hand, 3-7 shell with 7th above the 3rd or below as voice leading dictates). Source for 3-7 as the paradigm two-voice core: https://viva.pressbooks.pub/openmusictheory/chapter/jazz-voicings/ (3rd and 7th recommended; omitting the 5th is the most common omission).
- **m3** L4/L5 root register zig-zags (F3, Bb2, Eb3, Ab2, Db3, D3, G2) because `midiFor(pc, 43)` wraps at G: successive bass notes jump 5-12 st in the wrong direction (A♭2 → D♭3 → D3 → G2). Fix: choose the root nearest the previous root (±6) within [48,59] after M1.
- **m4** L5/L7 hint should say which hand plays what (L5: LH 1+5, RH 7+3; L7: LH root, RH four tones).
- **m5** L6: show a "no 5th" tag for 3-note shells; add the maj7 root/7th half-step penalty (see L6).
- **m6** The "match" check ignores octave (pitch classes only): playing C2 or C6 satisfies `C3`. Fine for early levels; for L7 the RH must be above the bass — add an option "match octave".
- **m7** Tests encode only structural properties. Add the worked examples: (1) L6 ii-V-I `Dm7→G7→CMaj7` in C = `A3 C4 D4 F4 → G3 B3 D4 F4 → G3 B3 C4 E4`; 7th→3rd by semitone for all 8 groups in all keys (currently true 104/104 and 117/117; lock it in). (2) L7 `Bbm7→Eb7→AbMaj7` RH = `Db4 F4 Ab4 C5 → Db4 F4 G4 C5 → C4 Eb4 G4 Bb4`.

---
## 4. What is missing for a learner moving from root+melody toward comping

1. **Rhythm.** Every level holds a whole bar/half-bar sustain. Real comping is rhythm: add at least (a) half-note + quarter hits, (b) "Charleston" (beat 1 + the "and" of 2), (c) anticipation of the next chord on the "and" of 4. This is the biggest gap.
2. **Guide-tone line.** ATTYA is the classic 3rd/7th guide-tone tune: show the line (7th of one chord → 3rd of the next: Fm7 Eb → Db(Bbm7's 3rd)... Eb7's Db → AbMaj7's C) as a drill, level "Guide tones only", one note per chord, and highlight the half-step resolution.
3. **3-7 shells / rootless as the destination**, with a left-hand bass: lower levels have no LH/RH story. Introduce explicit hand assignment (L5, L7).
4. **Chord extensions / alterations on the keyboard** for V7b9, +7 (labels, see M2), and the dominant with 9 or 13 as the option; ii-V-I in isolation in all 12 keys (drill outside the song).
5. **Melody-on-top** voicing: L6 candidates ignore the melody; a comper must know the top note. Needs the melody data (C3).
6. **Ear/feel supports**: tempo ramp, loop a section/ii-V-I, count-in, swing feel, click only on 2 and 4, play-along bass. (Playback exists; not reviewed here.)
7. **Analysis display**: show "7th → 3rd" resolution arrows on L6/L7, show the function (guide tone) of each note, and which chords are the same chord in different roles (e.g. Fm7 is vi and iii of D-flat).
8. **Documentation of status**: `practice-spec.md` with level name → definition in notes → source → confidence → UI label. Currently only L7 has a tradition name (unverified) and L4's idea may be a named tradition (the other researcher will decide); until then keep generic names.

## Sources
- Rootless Type A/B formulas and "Bill Evans style" attribution only: https://www.thejazzpianosite.com/jazz-piano-lessons/jazz-chord-voicings/rootless-voicings/ (convention; no named origin for the A/B letters).
- m7b5 rootless = b3 b5 b7 root; 7(b9) = 3 5 b7 b9, 13(b9) separate; A/B naming not attributed: https://pianowithjonny.com/piano-lessons/rootless-voicings/ (convention, single teaching source).
- Omit the 5th is the most common omission; 3-7 as the two-voice core: https://viva.pressbooks.pub/openmusictheory/chapter/jazz-voicings/ ; Yamaha: left hand root+7th or root+3rd, 5th usually left out: https://hub.yamaha.com/keyboards/k-how-to/jazz-voicings-part-1/ (neither names 1-5-7-3).
- Could not confirm: that "1-5-7-3" or "1-7 then 5-3" is a named tradition (left to the other researcher); that Evans himself called voicings "A" and "B"; any authoritative source for natural-9 on m7b5 (found one stating the root is kept because the 9 can clash).

## Summary
- Chart: 36/36 bars correct vs photo; key centres and ii-V-I groups correct; only the Bo7 numeral disagrees with the owner's own handwriting ("VII HM"), and the turnaround is not grouped.
- BLOCKER: chord/note spelling is unreadable outside flat keys (key of C bars 21-24 prints A♯m7♭5 D♯7♭9 G♯Maj7; double sharps in E/F♯/A/B). Fix `chordInfo` root spelling + tests.
- MAJOR: instrument range (67% of chords have the root below C3 in L0-L3, 42% in L4-L5, L7 bass always below C3; on-screen keyboard starts at C2); interval labels always show 3/5/7/9 instead of ♭3/♭5/♭7/♭9/♯5/°7; L7 m7b5, 7b9 and °7 voicings are non-standard and mislabelled (7b9 actually plays 13b9); "Bill Evans types A and B" hint breaks non-negotiable 1.
- Level quality: L1-L3 and L4-L5 are mechanically correct and playable (L5 needs two hands and the UI must say so); L6 is real voice leading (7th→3rd by half step in 104/104 V→I joins, 117/117 ii→V joins, all in C3..C6); L7 is good on maj7/m7/7 and poor on m7b5/7b9/°7.
- Missing: rhythm, guide-tone line, 3-7 shell level, hand assignment, melody data, a written practice-spec.
