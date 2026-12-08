# Pedagogy review 2 — My Jazz Hands (rebuilt engine, levels 0-8)

Reviewer role: pedagogy-reviewer (second, independent pass). Read-only: no app file changed.
Method: re-derived everything from `app/src/theory.js`, `song.js`, `voicing.js`, `songs/all-the-things-you-are.json` with node (names + MIDI, MIDI 60 = C4, keyboard = C3..C6 = 48..84), ran `node --test tests/engine.test.mjs` (27/27 pass), drove the UI with Playwright (levels 5, 6, 9 on screen). `docs/decisions/engine-changes.md` was treated as a claim list, not as evidence. No web search was needed: every doubt was answerable from `docs/research/voicings.md` / `rosenwinkel.md` and the first review (their sources are not re-cited here).
Note on level numbers: the app's menu and hotkeys are 1-9 (position in the list); the engine `id`s and this report are 0-8.

## Verdict: FIX FIRST (small label/spec fixes; the playing material itself is sound)
The voicings are now genuinely good: every ii-V-I join I measured resolves the 7th of the previous chord to the 3rd of the next by exactly a half step (208/208: 104 ii→V and 104 V→I, 13 keys, level 8; levels 4 and 7 tested by the engine). Remaining problems are about *what the app says* (a "verified" chip over a mixed level, "shell" in the name of a root-less level, a stale spec) and one spelling family (°7 tones with double flats). Those break CLAUDE.md non-negotiables 1-2 and are cheap to fix. After the MAJOR items below I would call it "musically sound to show a learner".

---
## 1. Were the first review's findings fixed?

| Finding (review 1) | Fixed? | Evidence |
|---|---|---|
| B1 spelling unreadable outside flat keys | YES (with a judgement call, see 2) | Key C bars 21-24 = `B♭m7♭5 E♭7♭9 A♭Maj7 E+7`; bars 14-16 `C♯m7♭5 F♯7♭9 BMaj7`. Over 8 keys x 39 chords no root has a double accidental. Only odd roots: `E♯m7♭5` (key F♯, bar 36) and `C♭Maj7/C♭m7` (key G♭, IV, correct). |
| M1 register (roots below C3; L7 bass C2) | MOSTLY | Levels 0-7: lowest 48 (C3), highest ≤ 75 (E♭5), all inside C3-C6. Level 8 default (`bass:'keyboard'`): bass C3-B3, but a **B bass drops to B2 = MIDI 47 (below the 37-key range)** in 5 chords in key C (bars 6b, 15, 16, 19, 20), 4 in G and A, 3 in D, 2 in F, 1 in E♭/B♭, 0 in A♭. UI shows no marker for this (`note.bass` / `midi < RANGE.low` is not used by app.js). |
| M2 interval labels | YES | Printed: Fm7 `♭3`,`♭7`; Gm7♭5 `♭5`; B7♭9 `♭9`; C+7 `♯5`; B°7 `♭♭7`; dom7 `13`. Never a plain 3/5/7/9 where the semitones differ. |
| M3 L7 m7♭5, 7♭9, °7 | YES | Am7♭5 (Ab, bar 14): bass A3 + `C4 E♭4 G4 A4` = ♭3 ♭5 ♭7 1. D7♭9: bass D3 + `C4 E♭4 F♯4 A4` = ♭7 ♭9 3 5 (B-type). B°7: `D4 F4 A♭4 B4` all four tones, type `inv`. 7♭9 has no 13th anymore. |
| M4 "Bill Evans types A and B" | YES | grep: no Evans/Levine in any hint/why/note; Rosenwinkel appears only in the experimental L5 note (spec allows the hedged wording). |
| M5/C1 Bo7 vs owner's "VII HM" | YES in data | JSON bar 32 `rn:'vii°7 (HM)'`, `rnAlt:'♯ii°7 passing'`; chart.js and app.js print `rnAlt`. (But the *spelling* of the chord in 8 of 13 keys contradicts the HM reading, see M2 below.) |
| C2 turnaround not grouped | YES | Groups for bars 24 and 36 with `type:'turnaround'` and labels. |
| C3 melody empty vs "Root + melody" | YES | Level 0 is "Root", note says melody only when data exists. |
| m1 L2/L3 over-claiming hints | YES | Hints now say "does not say major or minor" / "tells Maj7 from the others". |
| m2 3-7 level missing | YES (but misnamed, see MAJOR 2) | New level 4. |
| m3 root zig-zag (wrap at C) | NO (accepted) | Roots L0-L6 are `midiFor(pc,48)`: F3 B♭3 E♭3 A♭3 D♭3 D3 G3 C3. Because the tune moves in 4ths/5ths the jumps are mostly a 5th down, so harmless; it is not "nearest root". Leave. |
| m4 which hand | PARTLY | L6 hint says "Left hand 1 + 5, right hand 7 + 3". L5 and L8 do not say which hand (L8 `why` says "left-hand comping voicings" while the voicing sits C4-C5 above a C3-B3 bass; see MINOR 3). |
| m5 maj7 root/7th cluster, "no 5th" tag | YES | No R/7 half-step cluster on any maj7 in L7 (engine penalty works); shell tag shows "shell, omits 5". Cost: 5 of 39 chords are 3-note shells in L7 (key Ab and C). |
| m7 tests encode worked examples | YES | 27 tests incl. HMC example, ii-V-I 7th→3rd on all groups x 13 keys, exact semitone tables. |
| Missing: rhythm, guide-tone line over form, hand assignment, melody, ear supports | NO | Still missing; see section 6. |

---
## 2. Spelling

### Chord names, full chorus (bar:name, second chord of a bar repeats the bar number)
```
C : 1 Am7 2 Dm7 3 G7 4 CMaj7 5 FMaj7 6 F♯m7 B7 7 EMaj7 8 EMaj7 | 9 Em7 10 Am7 11 D7 12 GMaj7 13 CMaj7 14 C♯m7♭5 F♯7♭9 15 BMaj7 16 BMaj7 | 17 C♯m7 18 F♯7 19 BMaj7 20 BMaj7 21 B♭m7♭5 22 E♭7♭9 23 A♭Maj7 24 E+7 | 25 Am7 26 Dm7 27 G7 28 CMaj7 29 FMaj7 30 Fm7 31 Em7 32 E♭°7 33 Dm7 34 G7 35 CMaj7 36 Bm7♭5 E7♭9
D : Bm7 Em7 A7 DMaj7 GMaj7 | G♯m7 C♯7 F♯Maj7 F♯Maj7 | F♯m7 Bm7 E7 AMaj7 DMaj7 | E♭m7♭5 A♭7♭9 D♭Maj7 D♭Maj7 | E♭m7 A♭7 D♭Maj7 D♭Maj7 | Cm7♭5 F7♭9 B♭Maj7 F♯+7 | Bm7 Em7 A7 DMaj7 GMaj7 Gm7 F♯m7 F°7 Em7 A7 DMaj7 C♯m7♭5 F♯7♭9
E♭: Cm7 Fm7 B♭7 E♭Maj7 A♭Maj7 | Am7 D7 GMaj7 GMaj7 | Gm7 Cm7 F7 B♭Maj7 E♭Maj7 | Em7♭5 A7♭9 DMaj7 DMaj7 | Em7 A7 DMaj7 DMaj7 | C♯m7♭5 F♯7♭9 BMaj7 G+7 | Cm7 Fm7 B♭7 E♭Maj7 A♭Maj7 A♭m7 Gm7 F♯°7 Fm7 B♭7 E♭Maj7 Dm7♭5 G7♭9
F : Dm7 Gm7 C7 FMaj7 B♭Maj7 | Bm7 E7 AMaj7 AMaj7 | Am7 Dm7 G7 CMaj7 FMaj7 | F♯m7♭5 B7♭9 EMaj7 EMaj7 | F♯m7 B7 EMaj7 EMaj7 | E♭m7♭5 A♭7♭9 D♭Maj7 A+7 | Dm7 Gm7 C7 FMaj7 B♭Maj7 B♭m7 Am7 A♭°7 Gm7 C7 FMaj7 Em7♭5 A7♭9
G : Em7 Am7 D7 GMaj7 CMaj7 | C♯m7 F♯7 BMaj7 BMaj7 | Bm7 Em7 A7 DMaj7 GMaj7 | G♯m7♭5 C♯7♭9 F♯Maj7 F♯Maj7 | G♯m7 C♯7 F♯Maj7 F♯Maj7 | Fm7♭5 B♭7♭9 E♭Maj7 B+7 | Em7 Am7 D7 GMaj7 CMaj7 Cm7 Bm7 A♯°7 Am7 D7 GMaj7 F♯m7♭5 B7♭9
A : F♯m7 Bm7 E7 AMaj7 DMaj7 | E♭m7 A♭7 D♭Maj7 D♭Maj7 | C♯m7 F♯m7 B7 EMaj7 AMaj7 | B♭m7♭5 E♭7♭9 A♭Maj7 A♭Maj7 | B♭m7 E♭7 A♭Maj7 A♭Maj7 | Gm7♭5 C7♭9 FMaj7 C♯+7 | F♯m7 Bm7 E7 AMaj7 DMaj7 Dm7 C♯m7 C°7 Bm7 E7 AMaj7 G♯m7♭5 C♯7♭9
B♭: Gm7 Cm7 F7 B♭Maj7 E♭Maj7 | Em7 A7 DMaj7 DMaj7 | Dm7 Gm7 C7 FMaj7 B♭Maj7 | Bm7♭5 E7♭9 AMaj7 AMaj7 | Bm7 E7 AMaj7 AMaj7 | A♭m7♭5 D♭7♭9 G♭Maj7 D+7 | Gm7 Cm7 F7 B♭Maj7 E♭Maj7 E♭m7 Dm7 D♭°7 Cm7 F7 B♭Maj7 Am7♭5 D7♭9
A♭: Fm7 B♭m7 E♭7 A♭Maj7 D♭Maj7 | Dm7 G7 CMaj7 CMaj7 | Cm7 Fm7 B♭7 E♭Maj7 A♭Maj7 | Am7♭5 D7♭9 GMaj7 GMaj7 | Am7 D7 GMaj7 GMaj7 | F♯m7♭5 B7♭9 EMaj7 C+7 | Fm7 B♭m7 E♭7 A♭Maj7 D♭Maj7 D♭m7 Cm7 B°7 B♭m7 E♭7 A♭Maj7 Gm7♭5 C7♭9
```
(Full numbered tables are in `engine-changes.md` section 1; I re-ran them and they match. Sharp keys such as D, E, G, A show a flat-spelled block for the E♭/A♭/D♭ zones, exactly as the printed A♭ chart shows a sharp block, F♯m7♭5 B7♭9 EMaj7, inside a flat key.)

### Judgement: zone-key spelling in sharp keys
**Acceptable; keep the rule.** Reasons: (a) the owner's own chart in A♭ already does this (bars 21-23 are E-major names in a flat key); (b) the sharp alternative for those zones needs E♯/B♯ roots or doubles (D♯ major = 9 sharps, G♯ = 8, A♯ = 10), which no lead sheet prints; (c) every ii-V-I stays in one accidental family, which is what makes a ii-V-I readable. Small cases where the sharp family would also be clean (zone C♯ in key D: D♯m7♭5 G♯7♭9 C♯Maj7, no double accidentals in the roots) are a taste question; do not add a toggle now.
Two refinements I do recommend (MINOR, below): (1) say it on screen ("key centre D♭ major, same as C♯") so a reader sees why flats appear in D; (2) simplify the on-keyboard note names that need a double accidental.

### Chord-tone spelling (on-screen labels)
Printed from `chordInfo`; all letter-correct:
- Key E bar 14 Fm7♭5 = F A♭ C♭ E♭ (9 = G); B♭7♭9 = B♭ D F A♭ (♭9 = C♭). Correct.
- Key A♭ bar 21 F♯m7♭5 = F♯ A C E; B7♭9 = B D♯ F♯ A C; bar 24 C+7 = C E G♯ B♭; bar 32 B°7 = B D F A♭. Correct.
- Key D bar 14 E♭m7♭5 = E♭ G♭ **B𝄫** D♭; A♭7♭9 = A♭ C E♭ G♭ **B𝄫** (♭9). Correct theory, but the learner sees "B𝄫" on a key.
- Key E bar 24 G♯+7 = G♯ B♯ **D𝄪** F♯.
- 18 of 507 chords have a 𝄫/𝄪 tone (engine-changes list, matches my scan). Half of them are the `°7`.

---
## 3. Levels 0-8: notes, playability, labels, status

Playable window C3-C6 (48-84). Spans are semitones of the notes one hand has to cover. "A1" = bars 1-8.

### Key A♭ (the printed chart), A1 + bars 10-12 (name+octave [MIDI] label)
| Bar | Chord | L0 | L1 | L2 | L3 | L4 guide tones | L5 split (1-7 / 5-3) | L6 open stack | L7 closed inv. | L8 bass + rootless |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Fm7 | F3 | F3 A♭3(♭3) | F3 C4 | F3 E♭4(♭7) | E♭4(♭7) A♭4(♭3) | F3 E♭4 / C4 A♭4 | F3 C4 E♭4 A♭4 | C4 E♭4 F4 A♭4 | F3 + E♭4 G4 A♭4 C5 (B) |
| 2 | B♭m7 | B♭3 | B♭3 D♭4 | B♭3 F4 | B♭3 A♭4 | D♭4 A♭4 | B♭3 A♭4 / F4 D♭5 | B♭3 F4 A♭4 D♭5 | B♭3 D♭4 F4 A♭4 | B♭3 + D♭4 F4 A♭4 C5 (A) |
| 3 | E♭7 | E♭3 | E♭3 G3 | E♭3 B♭3 | E♭3 D♭4 | D♭4 G4 | E♭3 D♭4 / B♭3 G4 | E♭3 B♭3 D♭4 G4 | B♭3 D♭4 E♭4 G4 | E♭3 + D♭4 F4 G4 C5 (B; 13) |
| 4 | A♭Maj7 | A♭3 | A♭3 C4 | A♭3 E♭4 | A♭3 G4 | C4 G4 | A♭3 G4 / E♭4 C5 | A♭3 E♭4 G4 C5 | A♭3 C4 G4 (shell, no 5) | A♭3 + C4 E♭4 G4 B♭4 (A) |
| 5 | D♭Maj7 | D♭3 | D♭3 F3 | D♭3 A♭3 | D♭3 C4 | C4 F4 | D♭3 C4 / A♭3 F4 | D♭3 A♭3 C4 F4 | D♭3 F3 A♭3 C4 | D♭3 + C4 E♭4 F4 A♭4 (B) |
| 6a | Dm7 | D3 | D3 F3 | D3 A3 | D3 C4 | C4 F4 | D3 C4 / A3 F4 | D3 A3 C4 F4 | D3 F3 A3 C4 | D3 + C4 E4 F4 A4 (B) |
| 6b | G7 | G3 | G3 B3 | G3 D4 | G3 F4 | B3 F4 | G3 F4 / D4 B4 | G3 D4 F4 B4 | D3 F3 G3 B3 | G3 + B3 E4 F4 A4 (A; 3 13 ♭7 9) |
| 7 | CMaj7 | C3 | C3 E3 | C3 G3 | C3 B3 | B3 E4 | C3 B3 / G3 E4 | C3 G3 B3 E4 | C3 E3 G3 B3 | C3 + B3 D4 E4 G4 (B) |
| 10 | Fm7 | F3 | F3 A♭3 | F3 C4 | F3 E♭4 | E♭4 A♭4 | F3 E♭4 / C4 A♭4 | F3 C4 E♭4 A♭4 | F3 A♭3 E♭4 (shell) | F3 + E♭4 G4 A♭4 C5 (B) |
| 11 | B♭7 | B♭3 | B♭3 D4 | B♭3 F4 | B♭3 A♭4 | D4 A♭4 | B♭3 A♭4 / F4 D5 | B♭3 F4 A♭4 D5 | F3 A♭3 B♭3 D4 | B♭3 + D4 G4 A♭4 C5 (A) |
| 12 | E♭Maj7 | E♭3 | E♭3 G3 | E♭3 B♭3 | E♭3 D4 | D4 G4 | E♭3 D4 / B♭3 G4 | E♭3 B♭3 D4 G4 | E♭3 G3 B♭3 D4 | E♭3 + D4 F4 G4 B♭4 (B) |

### Key C, same bars (zone names differ: A1 is Am7 Dm7 G7 CMaj7 FMaj7 | F♯m7 B7 EMaj7 | …; ii-V-I at bars 10-12 is Am7 D7 GMaj7)
| Bar | Chord | L4 | L7 | L8 |
|---|---|---|---|---|
| 1 | Am7 | C4 G4 | E3 G3 A3 C4 | A3 + C4 E4 G4 B4 (A) |
| 2 | Dm7 | C4(♭7) F4(♭3) | D3 F3 A3 C4 | D3 + C4 E4 F4 A4 (B) |
| 3 | G7 | B3 F4 | D3 F3 G3 B3 | G3 + B3 E4 F4 A4 (A) |
| 4 | CMaj7 | B3 E4 | C3 E3 G3 B3 | C3 + B3 D4 E4 G4 (B) |
| 5 | FMaj7 | A3 E4 | F3 A3 E4 (shell) | F3 + A3 C4 E4 G4 (A) |
| 6a/6b | F♯m7 / B7 | A3 E4 / A3 D♯4 | F♯3 A3 C♯4 E4 / F♯3 A3 B3 D♯4 | F♯3 + A3 C♯4 E4 G♯4 (A) / **B2** + A3 C♯4 D♯4 G♯4 (B) |
| 7 | EMaj7 | G♯3 D♯4 | E3 G♯3 B3 D♯4 | E3 + G♯3 B3 D♯4 F♯4 (A) |
| 10 | Am7 | C4 G4 | E3 G3 A3 C4 | A3 + C4 E4 G4 B4 (A) |
| 11 | D7 | C4 F♯4 | F♯3 C4 D4 (shell, no 5) | D3 + C4 E4 F♯4 B4 (B; ♭7 9 3 13) |
| 12 | GMaj7 | B3 F♯4 | G3 B3 D4 F♯4 | G3 + B3 D4 F♯4 A4 (A) |

Spans (one hand): L1 3-4, L2 7, L3 10-11, L4 5-7 (one hand, both notes), L5 each half 8-11, L6 15-16 in total (LH 1+5 = 7, RH 7+3 = 8-9: two hands, hint says so), L7 8-11, L8 right-hand voicing max 11 (a major 7th, the normal span of an m7 A-voicing ♭3 to 9). Highest notes: L5/L6 up to E♭5 (75) in key C (D♯5), L7/L8 hard cap C5 (72). Everything inside C3-C6 except the L8 B2 basses listed in section 1.

### Level-by-level check against `docs/practice-spec.md`
| Level (id) | Name in app | Status in app | Spec says | Matches / says only verified things? |
|---|---|---|---|---|
| 0 | Root | generic | generic, melody only if exists | Yes. |
| 1 | Root + 3rd | generic | generic | Yes; labels ♭3/3 correct. |
| 2 | Root + 5th | generic | generic | Yes; hint "does not say major or minor" is true (F+C). ♭5/♯5 labelled. |
| 3 | Root + 7th | generic | generic | Yes; hint "tells Maj7 from the others" is true (Fm7 and F7 both F+E♭). |
| 4 | Guide tones: 3rd + 7th (shell) | convention | **no row in the spec** (spec level 4 is still the split chord) | NO: not in spec; "(shell)" is wrong (see MAJOR 2). |
| 5 | Split chord: 1-7, then 5-3 | experimental | experimental, unverified attribution | Yes (section 5). |
| 6 | Open stack 1-5-7-3 | generic | generic, no named source | Yes. |
| 7 | Closed inversions, smooth hand | convention | principle convention, algorithm the app's own, say "chosen by the app" | Yes; note says "chosen by the app… not a named school". |
| 8 | Rootless voicings A/B + bass root | **verified** | verified for maj7/m7/dom7, convention for 7♭9/m7♭5/°7, unverified 7+ | Over-claims at chip level (MAJOR 1); the note text itself is accurate but is only in a tooltip. |

### Level 8 in detail (Type A/B per quality vs the spec table)
Verified by printing every quality (Ab and C, plus all 13 keys for the alternation).
| Quality | Spec Type A / Type B | App output (example) | OK? |
|---|---|---|---|
| maj7 | 3-5-7-9 / 7-9-3-5 | G: B D F♯ A (A); E: D♯ F♯ G♯ B (B) | Yes |
| m7 | ♭3-5-♭7-9 / ♭7-9-♭3-5 | Am7: C E G B (A); Dm7: C E F A (B) | Yes |
| dom7 | 3-13-♭7-9 / ♭7-9-3-13 | G7: B E F A (A, 13=E); D7: C E F♯ B (B) | Yes, 13 not 5 |
| 7♭9 | 3-5-♭7-♭9 / ♭7-♭9-3-5 | B7♭9: D♯ F♯ A C (A); D7♭9: C E♭ F♯ A (B) | Yes, no 13th |
| m7♭5 | ♭3-♭5-♭7-R / ♭7-R-♭3-♭5 | Am7♭5: C E♭ G A (A); F♯m7♭5: E F♯ A C (B), bass doubled by the voicing's root | Yes |
| °7 | four tones, any inversion | B°7: D F A♭ B (inv), bass B | Yes (doubles the root against the bass; fine) |
| +7 | no standard rootless; shell 3-♯5-♭7 over bass, marked | C+7: E G♯ B♭ (A, "shell") ; E+7 in C: D G♯ B♯ (B, shell) | Yes |

**A/B alternation across ii-V-I (13 keys x 8 groups = 104 instances):** the type sequence is ABA 46, BAB 44, **BAA 14**. In every instance the 7th of the previous chord sits exactly 1 semitone above the next chord's 3rd (104/104 ii→V, 104/104 V→I). Example in A♭ bars 6-8: Dm7 `C4 E4 F4 A4` → G7 `B3 E4 F4 A4` → CMaj7 `B3 D4 E4 G4`: C→B (♭7→3, half step), F held (♭3→♭7), E held (9→13), A held (5→9); then F→E (♭7→3), B held (3→7). That is the textbook picture. In A♭ bars 21-23: F♯m7♭5 `E4 F♯4 A4 C5` → B7♭9 `D♯4 F♯4 A4 C5` → EMaj7 `D♯4 F♯4 G♯4 B4`: one note moves per chord: pure.
The 14 BAA cases (e.g. key B♭ bars 2-4 Cm7 B → F7 A → B♭Maj7 A) still have the half-step 7→3 (E♭ 63 → D 62), but the whole hand jumps 3-6 semitones on the V→I because type B on the I chord would exceed C5 (72) or sit below the bass note. That is a register-cap artefact, not the book's alternation rule; it is honest only if the UI does not claim "A and B always alternate" (it says "alternating for smooth voice leading", which is fair).
Bass/voicing: bass C3-B3 below, voicing starts at least a semitone above it; for G7 the bass G3 sits 4 semitones under the lowest voicing note B3, a little muddy but playable.

---
## 4. Level 4 "Guide tones: 3rd + 7th (shell)"
What it does: two notes per chord (3rd and 7th), order 3-7 or 7-3 chosen by the same smooth-hand search; one hand, span 5-7.
- Behaviour on a ii-V-I, A♭ bars 6-8: `C4 F4` → `B3 F4` → `B3 E4`. As two lines that is: upper voice F, F, E (3 → 7 → 3), lower voice C, B, B (7 → 3 → 7), exactly the two classic guide-tone lines: common tone held, one half-step resolution. Same in every ii-V-I, 13 keys (7th→3rd half step 208/208).
- Across the whole form (A♭, 38 joins): 29 joins hold at least one pitch; 9 do not. The non-holding joins are the non-functional ones (CMaj7→Cm7 both fall a half step, Cm7→B°7, GMaj7→F♯m7♭5, EMaj7→C+7, C+7→Fm7, A♭Maj7→Gm7♭5, D♭m7 chain). So "common-tone holding, half-step resolution" is true of ii-V-I joins and mostly true elsewhere, but not a rule for the whole tune.
- Is this how jazz teachers present guide tones? Partly. Teachers present a *line* (one note per chord: 3 → 7 → 3 …, or 7 → 3 → 7 …) and then add both lines together as a two-note "3-7 shell/ guide-tone dyad". The app implements the second form, which is legitimate and is what the engine/voicings research cites ("alternate 3/7 and 7/3"). It has no single-line mode and no "this is the line, follow it over the form" display.
- Label honesty: **"(shell)" is misleading.** In `docs/research/voicings.md` (verified rows) a shell = root + 3rd + 7th. This level has no root. `engine-changes.md` section 9 admits it. The hint text ("alternating 3-7 and 7-3 so one note holds and the other steps down a half-step") is true only for the ii-V-I joins. The status `convention` is right (principle verified: guide tones are 3rd and 7th; the dyad form is taught, the exact alternation is the app's).

---
## 5. Level 5 Split chord 1-7 / 5-3
- Matches the spec definition exactly: first half root + 7th (root C3-B3, 7th a 7th above it: F3 E♭4), second half 5th + 3rd above the 5th (C4 A♭4: a ♭6th above the 5th; for major 3rds a major 6th, e.g. G7: D4 B4). Halves are half the chord length (two-chord bars 6/14/36: one beat each).
- Disclaimer: shown in an on-screen caption with the `experimental` chip (confirmed in the browser: "Sometimes attributed to guitarist Kurt Rosenwinkel — we could not verify the exact method, so this is a generic version."). Matches the spec/researcher's wording. Good.
- Octave placement on 37 keys: both shapes are inside C3-C6; highest note D♯5 (G7/B7 types) or D5. Each shape is a 8-11 semitone dyad, reachable by one hand; the two shapes overlap in register, so a learner hops one hand about 7 semitones each half. Sensible and playable. The 3rd goes up a 10th above the root; that is the spec's "3rd above the 5th", not a verified Rosenwinkel octave (unverified anyway).
- Over-claim: the `why` says "(hand independence, ear for chord tones)". The two shapes alternate, never sound together, so no hand-independence is trained. Remove "hand independence". (MINOR)

---
## 6. Findings, ranked

### BLOCKER
None. No wrong note, no wrong chord, no attribution of an unverified method as fact.

### MAJOR
**MAJOR 1. Level 8 carries the chip `verified` although only part of it is.** Spec: verified for maj7/m7/dom7 only; 7♭9, m7♭5, °7 are convention, +7 is unverified. The chip is the first thing seen; the caveat sits in a tooltip (`levelface.title`) that no one reads, and is not on screen for non-experimental levels. Fix (voicing.js, level 8): `status: 'convention'` (the weakest status among the shapes the learner will actually meet), and let the note start "Verified for maj7, m7, dom7; …". If a mixed chip is wanted, add a status `mixed` to STATUS_TIP: "Verified for maj7/m7/dom7; convention or unverified for 7♭9, m7♭5, °7, +7." Also show `note` text under the level face when a level is not generic (reuse `#levelcap`), at least for the level 8 special cases.

**MAJOR 2. Level 4 is named "(shell)" and is not in the spec.** Fix: (a) rename to `Guide tones: 3rd + 7th` (no "(shell)"); (b) edit the hint to "The 3rd and 7th only. In a ii–V–I the 7th falls a half step to the next 3rd while the other note holds."; (c) add the row to `docs/practice-spec.md`: `| 4 | Guide tones: 3rd + 7th | 3, 7 (3-7 or 7-3, picked to hold a common tone) | convention | no attribution |`, and renumber the others (split = 5, open = 6, closed = 7, rootless = 8, matching `LEVEL`). CLAUDE.md rule 1 says the spec is the source of truth; the spec still lists levels 0-7 with the old numbers.

**MAJOR 3. °7 chords (bar 32) are spelled so that tones need double flats and contradict the owner's "vii°7 (HM)" reading in keys C, F, B♭ (and A).** The `rn` says leading-tone dim7 of the preceding minor chord, yet in key C the chord is `E♭°7` = E♭ G♭ **B𝄫 D𝄫** (labels B𝄫/D𝄫 on screen in levels 4, 7, 8), in F `A♭°7` (E𝄫, G𝄫), in B♭ `D♭°7` (A𝄫, C𝄫), in A `C°7` (B𝄫), in D `F°7` (E𝄫). The leading-tone spelling of the *previous bar's* chord has no doubles: C `D♯°7` (D♯ F♯ A C), F `G♯°7`, B♭ `C♯°7`, D `E♯°7`, A `B♯°7`/`C°7`. Exact rule (theory.js `chordRoot` special case for `q:'o7'`, bar 32 only needs `ev.rn` starting with 'vii°7'): spell the root as the leading tone of the previous chord's root (one letter below, sharpened), unless that root is E♯ or B♯ (keys D, A): then use the enharmonic of the four dim7 roots with the fewest accidentals (F°7 / C°7). Expected results: C `D♯°7`, E♭ `F♯°7` (already), F `G♯°7`, G `A♯°7` (already), B♭ `C♯°7`, A♭ `B°7` (already), D `F°7` (unchanged), A `C°7` (unchanged). Add test: key C bar 32 name `D♯°7`, tones D♯ F♯ A C, no 𝄫.

### MINOR
1. **Level 8 bass below the keyboard** (B-roots: up to 5 chords per key, e.g. key C bars 6b, 15, 16, 19, 20 at B2 = MIDI 47). The UI draws it but never says "below your lowest key". Fix: in app.js, when a note has `bass:true` and `midi < RANGE.low`, add a tag next to the shell tag, "bass B2 is below C3: play it one octave up", or have the engine pick B3 and push the voicing up when it fits (it does not, hence the drop). Prefer the tag.
2. **Double-accidental tone names on the keys** (18/507 chords, e.g. D key bar 14 B𝄫; C key bar 32 D𝄫 unless MAJOR 3 is applied). Fix: for the *key labels only* print the enharmonic single-accidental name if the note has 𝄫/𝄪 (B𝄫→A, D𝄫→C, E𝄫→D, G𝄫→F, A𝄫→G, C𝄪→D, D𝄪→E, F𝄪→G, G𝄪→A) and keep the interval label (♭5, ♭9, ♯5) which carries the function. Chord symbols stay as they are.
3. **Level 8 `why`: "left-hand comping voicings"** while the app puts the voicing in C4-C5 above a C3-B3 bass. Say "Bass root (left hand) + four-note voicing (right hand). Traditionally the voicing is played with the left hand while the right hand plays melody; here it is shown above the bass so both fit a 37-key keyboard." Wording must stay generic (no Evans).
4. **Level 5 `why` "hand independence"** — see section 5. Replace with "two alternating two-note shapes; trains the chord tones by ear".
5. **L4 hint** over-generalises (section 4). Fix as in MAJOR 2.
6. **BAA alternation** (14/104 ii-V-I cases) — acceptable; note in hint or leave. Optional engine fix: allow the whole ii-V-I a lower window (lowMin 50 even if it equals the bass) when it fixes A-A.
7. **Zone key readability**: add to the zone label a hint when the zone key's accidentals differ from the song key's, e.g. "D♭ major (C♯)". Cosmetic.
8. **Stored level ids**: engine-changes says ids ≥ 4 changed meaning; localStorage `levelId` from an older build silently maps to a different level (old 4 "split" now guide tones). Reset the stored value once (bump the key name `levelId` → `levelId2`).
9. **Numbering mismatch** between UI (1-9, hotkeys) and the spec/docs (0-8) invites errors when the owner says "level 5". Either number the UI 0-8 or put "(spec level N)" in the spec rows.
10. **Roots in L0-L6 wrap at C** (m3 of review 1): harmless because the tune moves in 5ths, not worth changing.

### What I would add next (ranked)
1. **Rhythm** (biggest gap still): half note + quarter, "Charleston" (beat 1 and the "and" of 2), anticipation on the "and" of 4. Comping without rhythm teaches the shapes but not the style.
2. **Guide-tone line mode**: one note per chord (3 → 7 → 3 … over the whole form, A♭ chart), draw the half-step arrows 7→3, play the root as a bass note with the other hand. This is the form most teachers present first.
3. **Hand assignment on the keyboard** for L5, L6, L8 (colour or bracket L/R); today only L6 says it in text.
4. **ii-V-I outside the tune, in all 12 keys**, with levels 4, 7, 8 (the app has loops for this but no cycle-of-4ths drill with the types shown).
5. **Melody data** (owner records it) so voicings can be judged against a top note.
6. **A/B type label on the keyboard** ("Type A", "Type B") for level 8 — the engine already returns `shape.type`; the UI shows only the notes.
7. **Optional "root + 3 + 7 shell" level** if the owner wants the real shell (sources say root + 3rd + 7th); keeps the "(shell)" word honest.

---
## Final verdict
**Fix first** — MAJOR 1-3 and the MINOR wording items (all one-line text or one-function changes); then **musically sound to show a learner**. The voice leading itself (7th→3rd by half step 208/208 in level 8; held common tones; the A/B tables per quality; all spans within one hand; C3-C6 register except the flagged B2 bass) is correct and verified by me independently of the engine's own tests.
