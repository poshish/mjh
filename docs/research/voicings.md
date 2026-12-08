# Research: jazz-piano voicing conventions (rootless A/B, shells, closed inversions, dim7, aug7)

Researcher: music-researcher · Date: 2026-12-06 · Status: sources read via fetch tool summaries (HMC PDFs could not be downloaded directly; their content was read through the fetch tool, so exact wording is not independently re-checked).
Rules: paraphrase only; quotes <= 15 words; confidence = verified / convention / unverified (CLAUDE.md).

Sources (short keys)
- **HMC02** https://www.cs.hmc.edu/courses/2002/fall/mus84/rootless.pdf (Harvey Mudd college course notes, rootless voicings, with ii-V-I key table)
- **HMC01** https://www.cs.hmc.edu/courses/2001/fall/mus84/html02/slides02.pdf (same course, earlier slides)
- **PWJ** https://pianowithjonny.com/piano-lessons/rootless-voicings/ (educator site; full tone list per quality)
- **PWJ251** https://pianowithjonny.com/piano-lessons/2-5-1-chord-progression-5-levels-from-beginner-to-pro/ (credits Dan Haerle for A/B)
- **PG** https://pianogroove.com/?p=96 (Rootless Voicings Tutorial)
- **TJPS** https://www.thejazzpianosite.com/jazz-piano-lessons/jazz-chord-voicings/rootless-voicings/ and https://www.thejazzpianosite.com/?p=462 (shell chords), https://www.thejazzpianosite.com/?p=461
- **LED** https://ledutu.com/en/learn/jazz/rootless-voicings/ and https://ledutu.com/en/learn/jazz/voice-leading-ii-v-i/
- **BERK** https://online.berklee.edu/takenote/basic-piano-voicing-techniques/ and https://online.berklee.edu/takenote/voice-leading-paradigms-for-harmony-in-music-composition/
- **PGSH** https://www.pianogroove.com/jazz-piano-lessons/shell-voicings-for-jazz-piano/
- **PGHD** https://www.pianogroove.com/live-seminars/half-diminished-voicings-improv/
- **PGDIM** https://www.pianogroove.com/jazz-piano-lessons/understanding-diminished-chords/
- **WIKI-DIM** https://en.wikipedia.org/wiki/Diminished_seventh_chord
- **PWJAUG** https://pianowithjonny.com/piano-lessons/augmented-chords-the-complete-guide/
- **YAM** https://hub.yamaha.com/keyboards/k-how-to/the-well-rounded-keyboardist-jazz-voicings-part-2/
- **FIVE** https://fiveable.me/ap-music-theory/unit-4/voice-leading-seventh-chords-inversions/study-guide/dIhXWfvKiWKh2bRfTjyE (AP theory, classical)
- **PWJVL** https://pianowithjonny.com/piano-lessons/10-voice-leading-techniques-for-piano/
- **MP** https://forums.musicplayer.com/topic/139562-history-of-rootless-voicings/ (forum; history only, weak)
- **ATTYA** https://jazzguitar.be/blog/all-the-things-you-are/ (chord facts about the tune)

Not found: Mark Levine's book text and Mehegen's texts were not accessible; no claim below is attributed to them. The Wikipedia page of The Jazz Piano Book only confirms the book covers left-hand voicings assuming a bassist. So "Levine type A/B" is NOT directly verified here; the A/B naming is verified from the educator sources, and PWJ251 credits Dan Haerle for the A (3rd-based) / B (7th-based) idea.

---------------------------------------------------------------------------------------------

## (a) Rootless voicings A and B: tones and register

| Claim | Source | Paraphrase | Confidence |
|---|---|---|---|
| A = 3-5-7-9 bottom to top; B = 7-9-3-5; B is A with the bottom two notes moved to the top | HMC02, PWJ, PG, LED, TJPS | All five agree. Same four pitch classes, different stacking: A has the 3rd lowest, B has the 7th lowest. | verified |
| Same shapes for maj7 (3-5-7-9) and m7 (b3-5-b7-9) | HMC02, PWJ, PG, TJPS | Minor just flattens 3 and 7 relative to major (7 stays natural on maj7). Natural 9 on both. | verified |
| Dominant 7 (13): 13th replaces 5th: A = 3-13-b7-9, B = b7-9-3-13 | HMC02, HMC01, PWJ, PG, TJPS | Four independent sources. PG gives a reason: 13 against b7 creates the tension. | verified |
| Dom7b9: A = 3-5-b7-b9, B = b7-b9-3-5 (the four notes form a dim7 shape) | PWJ (full list); consistent with WIKI-DIM and PGDIM saying a dim7 is a dominant b9 with no root | One educator lists it explicitly; dim7-equals-rootless-7b9 is independently confirmed. | convention |
| Dom13b9: A = 3-13-b7-b9, B = b7-b9-3-13 | PWJ | Combine 13 and b9. | convention |
| Altered dominant (#5/#9 form): A = 3-#5-b7-#9, B = b7-#9-3-#5 | HMC02, HMC01, PWJ lists 3-b13-b7-#9 as 7(#9 b13) | #5 and b13 are the same pitch. Two sources agree on the pitches. | verified |
| Each dominant voicing also works as an altered dominant a tritone away (e.g., a V7 voicing doubles as the tritone-sub V7) | HMC01 | Stated as a shortcut. Not needed by the engine. | convention |
| m7b5 is the exception: it is NOT built on 3-5-7-9. A = b3-b5-b7-R, B = b7-R-b3-b5 (root included, 9th absent) | PWJ, HMC01 (ii chord b3-b5-b7-1) | Two sources agree; HMC01 says explicitly that it is not fully rootless and uses the 1 where a 9 would be. | verified |
| m7b5 with a natural 9 (e.g., Dm7b5 as Fm6-like; add 9) is an alternative colour | PGHD (suggests adding a natural 9; notes shares notes with a minor triad), TJPS (flattening the 5 of a Dm9 voicing gives Dm7b5) | Possible but taught as a variation, not as "the" voicing; natural 9 is not a conventional guide for m7b5. | convention (as option), unverified (as default) |
| Fully diminished 7 is not voiced rootless: it is root-b3-b5-bb7 in one hand, and inversions may be used for voice leading | PWJ | See section (e). | convention |
| 7#5 (aug dominant): rootless forms are not given for plain "7#5" in any source; the altered-dominant form (3-#5-b7-#9) contains the #5 | HMC02, PWJ | See section (e). | unverified for 7#5 per se |
| Register (HMC): lowest note (pinky) no lower than D below middle C (D3); highest (thumb) no higher than A above middle C (A4); about 1.5 octaves. Lower is muddy, higher tinny | HMC02, HMC01 | Both HMC notes agree. | verified (one course, two documents) |
| Register (TJPS): top note between middle C (C4) and the C above (C5); lower gets muddy | TJPS | Slightly different, tighter top limit. | convention |
| Register (PWJ): ideal C3 to C5 for the one-hand rootless voicings | PWJ | Wider; still consistent with HMC for the low end. | convention |
| Register (PG, LED): around middle C; inversion (A vs B) is the tool for staying in range | PG, LED | Agree in spirit. | convention |
| If a voicing is too hard or harsh, drop the 5th (6th on dominants) first, then the 9th; keep 3 and 7 | HMC01; BERK says the 5th is optional | | convention |
| Bass root with the other hand is how rootless voicings are used when there is no bassist | BERK ("for solo piano, include the root"); TJPS/Wikipedia: Levine-type left-hand voicings assume a bass player | | convention |

### Tones by chord quality, rootless A/B (semitones above the chord root; engine-ready)

Type A is listed bottom to top; type B is the same pitch classes with the lowest two moved up an octave. "oct" = place the first note so the whole shape fits the register rule below.

| Quality | A (degrees) | A semitones | B (degrees) | B semitones | Status |
|---|---|---|---|---|---|
| maj7 | 3 5 7 9 | 4 7 11 14 | 7 9 3 5 | 11 14 16 19 | verified |
| m7 | b3 5 b7 9 | 3 7 10 14 | b7 9 b3 5 | 10 14 15 19 | verified |
| 7 (dominant, 13 for 5) | 3 13 b7 9 | 4 9 10 14 | b7 9 3 13 | 10 14 16 21 | verified |
| 7b9 | 3 5 b7 b9 | 4 7 10 13 | b7 b9 3 5 | 10 13 16 19 | convention |
| 7alt / 7#9#5 (b13) | 3 #5 b7 #9 | 4 8 10 15 | b7 #9 3 #5 | 10 15 16 20 | verified |
| m7b5 (half-dim) | b3 b5 b7 R | 3 6 10 12 | b7 R b3 b5 | 10 12 15 18 | verified |
| dim7 | not rootless: R b3 b5 bb7 (any inversion) | 0 3 6 9 | same pitch classes | 0 3 6 9 | convention |
| 7#5 (aug dominant) | no source gives a named A/B form. Suggested: 3 #5 b7 (+9) | 4 8 10 (+14) | b7 (9) 3 #5 | 10 (14) 16 20 | unverified |

Engine note on the dominant row: A = 3(4) 13(9) b7(10) 9(14); B = b7(10) 9(14) 3(16) 13(21). In letters for G13: A = B E F A and B = F A B E (HMC02 and PWJ order; some pages label them the other way, see Disagreements).

Important mismatch with the current engine (`app/src/voicing.js`, `candidates7`):
- It builds the dominant shapes with `q.f13` and sorts ascending; check that the 13th sits as 9 semis (A) and 21 semis (B). Tests must encode the G13 letters above.
- For **m7b5** it builds 3-5-7-9 using `q.n` for the 9th. No source teaches that as the standard; sources teach b3-b5-b7-R (root present). The engine should special-case m7b5.
- For **dim7** it would build b3-b5-bb7-9; no source teaches that. Voice as the symmetrical four-note chord instead.
- Its top limit of MIDI 77 (F5) exceeds every source's upper limit (A4 = 69 HMC; C5 = 72 TJPS and PWJ). Its lowest note limit 53 (F3) is above HMC's D3 (50) so it is conservative at the bottom.

---------------------------------------------------------------------------------------------

## (b) ii-V-I with alternating A and B

| Claim | Source | Paraphrase | Confidence |
|---|---|---|---|
| In a ii-V-I the sequence is A-B-A or B-A-B | HMC02, HMC01, PWJ (exercises), LED (B-A-B example), PWJ251 (alternate each time the root changes) | Alternation is universal in the sources. | verified |
| Type switches when the root moves by a 4th or 5th; may stay when it moves by a step; moving by a 3rd is the player's choice | HMC02, HMC01; BERK says swap 3rd and 7th when roots move by 4th/5th | Two independent sources (course notes + Berklee) agree for 4th/5th. The step/3rd clauses are HMC only. | verified (4th/5th); convention (step, 3rd) |
| The 7th of V resolves down a half step to the 3rd of I, and the 3rd of ii becomes the 7th of V (common tone) | PWJ251, LED, PG-lesson (251 guide tones), PGSH ("7ths falling to 3rds") | Guide-tone line in all sources. | verified |
| Worked example in C, A-B-A (letter names): Dm A = F A C E; G7 B = F A B E; Cmaj A = E G B D | HMC02 | F is held; C moves down to B; then F falls to E. (Own check of the letter names: ii to V moves one note, V to I moves three.) | verified |
| Worked example in Ab, B-A-B: Bbm B = Ab C Db F; Eb7 A = G C Db F; Abmaj B = G Bb C F | HMC02 | The only sequence the table lists for the key of Ab. | verified (single source) |
| Key table (preferred sequence first) | HMC02 | C: A-B-A or B-A-B; Db: A-B-A; D: A-B-A; Eb: A-B-A or B-A-B; E: B-A-B or A-B-A; F: B-A-B or A-B-A; Gb, G, Ab, A: B-A-B; Bb, B: B-A-B or A-B-A. | convention (one course; no second source gives such a table) |
| Pattern behind the table: it is range-driven. Starting type A when the ii chord's root is about D through F, and type B when it is about F#/G through C#. | derived from HMC02's table + the stated register (D3 to A4) | This is MY reading of the table, not a statement in any source. Do not call it "the rule". | unverified (derived) |
| Which type to start on is "governed by the range of the progression" (3rd or 7th lower) | HMC01 | No fixed rule by root in PWJ, TJPS, PG, LED (they say nothing or show both). | convention |

How the engine should do this: choose A or B for each chord so that (1) the voicing fits the register (lowest >= D3, highest <= A4 or C5), (2) type alternates when the root moves by a 4th/5th, and (3) the start type is whichever fits the register for the first chord. When the key changes, the starting type simply flips when the ii chord's voicing would otherwise leave the register; this is exactly what HMC02's table records. Do not present "type A on roots in range X" as a quoted rule.

Special case for ATTYA: the tune has chain-of-4ths and chromatic pairs (e.g., Dbmaj7 - Dbm7 - Cm7 - Bdim7, per ATTYA). Root moves by a step: type may stay; move by a half step (Dbm7 to Cm7) is a step; alternation rule does not demand a switch.

---------------------------------------------------------------------------------------------

## (c) Shell voicings

| Claim | Source | Paraphrase | Confidence |
|---|---|---|---|
| A shell uses the root plus 3rd and 7th (guide tones); they define major/minor/dominant | TJPS (p=462), PGSH, PWJ251, BERK | The 3rd gives quality, the 7th gives function. | verified |
| Root and 5th are the tones dropped first; the 5th is "optional unless altered" | TJPS (p=461 says root and 5th dropped in shells), BERK | The 5th is the first to go. | verified |
| Common hand split: root in the left hand, the 3rd and 7th (or just 7th) above; the 7th-in-LH-first form is recommended for beginners | PGSH | Root + 7th in LH, 3rd in RH is the starting version; root + 3rd LH with 7th RH is the other. | convention |
| Both orders exist: 1-3-7 and 1-7-3 (alternating) so that 7th falls to 3rd in a ii-V-I | PWJ251 (alternate 3/7 and 7/3 so a common tone stays in the same octave) | The orders are used to keep a guide tone fixed or stepping down. The names "1-3-7" and "1-7-3" are my shorthand; PWJ251 says "3/7 and 7/3". | convention |
| Fourth note added: melody note, the 5th, or a tension (9, 13) | TJPS (p=462), PWJ251 | 9th is the first colour tone for maj/min; 13th on dominants. | convention |
| The 9th/13th/11th are added in a later stage, not in the basic shell | PGSH, PWJ251 (extended three-note voicings come after shells) | Order of teaching. | convention |
| The root is dropped when a bassist plays it, or when moving to rootless voicings; with no bassist (solo piano) keep the root | BERK, YAM (rootless: bassist covers root), TJPS (Levine-style assumes bass) | Rootless = shell without the root, plus 5 and 9 (or 13). | verified |
| Powell-type voicings keep the root and drop either the 3rd or the 7th | TJPS (p=461) | Not needed by the app. | convention |
| Open 1-5-7-3 stack (root, 5th, 7th, 3rd above) | No source found for this exact stack under a standard name | Compare "root + 7th, 5th + 3rd above" in the app. Not found in the sources searched. Bass-note-plus-chord voicing in this spacing exists but I found no teacher's page calling it a named level. | unverified |

Tones for shells (engine-ready; semitones above the root)

| Quality | 1-3-7 | 1-7-3 (3 above the 7) | optional 4th note | Status |
|---|---|---|---|---|
| maj7 | 0 4 11 | 0 11 16 | 9th (14) or 5th (7) | verified (3/7 tones); convention (order, 4th note) |
| m7 | 0 3 10 | 0 10 15 | 9th (14) or 5th (7) | same |
| 7 | 0 4 10 | 0 10 16 | 13th (21 / 9) or 9th (14); b9 (13) | same |
| m7b5 | 0 3 10 | 0 10 15 | b5 (6) belongs to the identity of the chord: do not drop it | convention |
| dim7 | 0 3 9 (plus 6) | | b5 is necessary; this is not a 3/7 shell | convention |

Note: for m7b5, BERK says the 5th is optional "unless altered", i.e., the b5 must stay. For 7b9 the b9 is an alteration that characterises the chord and should stay too. The engine's `candidates6` omits the 5th for all qualities with a penalty; for m7b5, dim7, and 7#5 the 5th is NOT optional.

---------------------------------------------------------------------------------------------

## (d) Closed-position inversions, voice leading, "minimal movement"

| Claim | Source | Paraphrase | Confidence |
|---|---|---|---|
| Common tones stay in the same voice; other voices move by step or at most a third | BERK (voice-leading paradigms), FIVE, PWJVL | Textbook principle: smooth, minimal motion, common tones held. | verified (as general voice-leading principle) |
| Guide tones: for seventh chords they are the 3rd and 7th | BERK | | verified |
| When a voicing drifts out of range, change the inversion; the root does not move | BERK (basic piano voicing) | Inversion is chosen to stay in range. | verified |
| Roots moving by a 4th/5th: swap 3rd and 7th between chords; roots moving by a step: voices move in parallel; by a 3rd or 6th: parallel or contrary | BERK | A real, taught rule that selects the "inversion" per chord. | verified |
| An inverted 7th chord must contain every chord tone; the 5th may be omitted only in root position (classical) | FIVE | Conflicts with the app's level 6 "5th may be dropped" in inversions. In jazz sources the 5th is optional (TJPS, BERK); in classical AP-theory it is not. | convention (jazz) / conflict (classical) |
| The chordal 7th resolves down by step; tendency tones are not doubled | FIVE | Classical. In jazz guide-tone lines the 7th resolves down a half step to the 3rd of the next chord (see b). | verified |
| "Choose inversion by minimal total movement" as a named algorithm | none | None of the sources state an algorithm for choosing among all inversions by summed distance. They state the principle (hold common tones, step motion, stay in range). | the exact algorithm is a computing shortcut, not a standard teaching |
| Educators' ii-V-I in one hand position | LED, PWJ251, PWJVL | Teach it by building around a melodic top-note line (7-3-7, 3-7-3, etc.) and holding common tones, keeping voices close so the hand stays put. They do not say "closed 7th-chord inversions chosen for least movement". | convention |

Verdict: the *principle* (common tones held, step motion, stay in one hand position, 3rd/7th guide tones) is standard. The *algorithm* (Viterbi over all inversions minimising the summed semitone distance) is the app's implementation of that principle, which is reasonable but not a teacher's method. Label it generically ("Closed inversions, smooth voice leading"), never under a teacher's name. Beware: minimal distance can produce voicings that bury the 3rd/7th guide-tone line or break the register rule; the check in tests should be that the 7th of V falls a half step to the 3rd of I when the roots are a 5th apart.

---------------------------------------------------------------------------------------------

## (e) Fully diminished 7th and 7#5 / aug 7

| Claim | Source | Paraphrase | Confidence |
|---|---|---|---|
| Dim7 = stack of three minor thirds; every inversion has the same four pitch classes | WIKI-DIM, PGDIM | Symmetric: three distinct dim7 chords exist (PGDIM: three groups of four). | verified |
| Dim7 is a dominant b9 chord with the root missing (add a note a major 3rd below: gives 7b9) | WIKI-DIM, PGDIM, PWJ (7b9 = dim7 shape on 3-5-b7-b9) | Three sources. Explains Bo7 resolving like a V7b9. | verified |
| Dim7 resolves by half step: notes move up to a chord containing one of the dim notes as a root; commonly leans into a tonic or dominant | WIKI-DIM | Ornamental/passing role. | verified |
| In ATTYA the dim7 is a passing chord: Bdim7 (bIIIdim7) at bar 32 moving down to Bbm7 | ATTYA | The tune's dim7 is bIIIo7 between Cm7 and Bbm7 (blog's Roman-numeral description; chart may differ). | convention (one source; check the user's chart) |
| Voicing dim7 on piano: play all four notes (root, b3, b5, bb7) in one hand; invert to suit voice leading. Not rootless | PWJ | The inversion that moves least is the usual teaching. | convention |
| For a passing dim7 whose neighbours are a 4th/5th... : no source gives a rule for which inversion | none | Choose by common tones / smooth motion only; treat as generic. | unverified |
| 7#5 / aug7 = root, 3, #5, b7; linked to the whole-tone scale, especially with natural 9 (C9#5) | PWJAUG | C-E-G#-Bb. Aug triad is symmetrical, 3 distinct aug triads... (four distinct augmented triads exist). | convention |
| Aug7 as an upper structure: aug triad in RH over a root/3rd shell in LH | PWJAUG | | convention |
| 7#5 appears in the altered-dominant formula 3-#5-b7-#9 | HMC02, HMC01 | The #5 (= b13) alterations are a family. | verified (altered), unverified (for plain 7#5) |
| Aug triad is often approached from the major chord on the same root (I, I+, I6): the #5 is a passing tone | PWJAUG | The tune's "C+7" is likely such a chromatic colour. No source discusses ATTYA's aug chord specifically; ATTYA lists no aug chord. | unverified for ATTYA |

Tones for engine (semitones above root)

| Quality | Full | Shell | Notes | Status |
|---|---|---|---|---|
| dim7 | 0 3 6 9 (any inversion) | 0 3 9 or 3 9 | The b5 must be kept. If a 9 is added, no source supports a standard one. | convention |
| 7#5 | 0 4 8 10 | 0 4 10 (+8 to identify) or 4 8 10 | 5th is not optional here: #5 is the identifying colour. 9 (14) optional (C9#5 whole-tone). | convention |

---------------------------------------------------------------------------------------------

## Disagreements between sources

1. Register: HMC says pinky no lower than D3 and thumb no higher than A4; TJPS says top note between C4 and C5; PWJ gives C3-C5; BERK says keep tensions above the bass-clef F. The upper limit is the main difference (A4 vs C5). Recommend: lowest >= D3 (50), highest <= C5 (72), flag as convention.
2. m7b5: PWJ and HMC01 use b3-b5-b7-R (root present); TJPS and PGHD treat it as an altered 3-5-7-9 or add a natural 9. Both exist; the root-included form is the one that is explicitly listed in two sources.
3. Dominant A/B labels: a PG commenter says the dominant voicings there look reversed, and LED (per the fetch summary) shows F-A-B-E as "A" for G7. By the 3rd-lowest = A definition, B-E-F-A is A. Use the bottom-note definition.
4. Whether the 5th may be dropped from an inverted seventh: allowed in jazz (TJPS, BERK) vs not allowed in an inversion in classical AP theory (FIVE).
5. Name of origin: forum posts (MP) credit Red Garland / Wynton Kelly / Ahmad Jamal as early users, Bill Evans as systematizer. PWJ251 credits Dan Haerle for the A/B terminology. YAM credits Bill Evans for the left-hand approach. Nothing here verifies that "Type A / Type B" came from Evans.
6. Which type to start on: HMC gives a per-key table; the other sources only say "alternate" and "mind the range".

## What the app should NOT claim

- Do not label level 7 "Bill Evans types A and B" as practice attribution. The A/B voicings are verified as a widely taught convention, but no source here ties the exact shapes to Evans or to Levine's text. Use "Rootless A / B" and, if wanted, "popularised in books like Levine's, per educators" only as a convention.
- Do not claim "type A starts on chords whose root is in range X" as a rule from a book. Only HMC's key table exists, and it is range-driven.
- Do not teach m7b5 or dim7 as 3-5-7-9. Do not show a natural 9 on m7b5 as the standard voicing.
- Do not state that 7#5 has a standard rootless A/B form; none was found.
- Do not call level 6 "the standard way to voice ii-V-I" or "what educators teach"; the minimal-movement selection is the app's implementation of a general principle.
- Do not say the 5th is optional on m7b5, dim7, or 7#5 (the altered fifth is the chord's identity).
- Do not claim the open 1-5-7-3 stack (level 5) is a named or sourced practice; unverified. Present it as "Root, 5th, 7th, 3rd" generically.
- Do not claim the tune's dim7 is Bo7 or that an aug chord exists at a specific bar without checking the user's own chart (ATTYA source describes bIIIdim7 = Bdim7 at bar 32 and lists no aug chord).
- Do not give a Bill Evans / Mehegen attribution to anything in this document; their primary texts were not accessed.

## Summary of what the engine can implement now (verified/convention)
- Rootless A/B for maj7, m7, dom7 (13 for 5), altered dom (3 #5 b7 #9): verified.
- 7b9 (3 5 b7 b9): convention. m7b5 (b3 b5 b7 R, root included): verified.
- dim7 as the symmetric four-note chord with any inversion; 7#5 as 3 #5 b7 (+9): convention/unverified; label as generic.
- Alternate A/B when root moves a 4th/5th; keep guide tone 7 -> 3 (half-step) across V-I: verified. Register D3 to A4/C5: verified/convention.
