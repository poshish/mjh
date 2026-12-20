# Independent score inventory — exact photographed bass-clef page

20 December 2026. Independent read-only musician seat on `wip/two-hand-integration` at `8789500`. The only source is `app/songs/all-the-things-you-are.jpg`, byte-identical to the Library copy (SHA-256 `38bb2e15279edf81ff25b132db7c8b859c66c977737cf361647457d44a2bb7d3`), 768×1024 pixels. No other arrangement or chord-tone plausibility was used to settle pitches. Candidate song JSON SHA-256 `0b0639dd38af02203a89ce015c9abbe3d00d81775f39aa7bc7db0707723a2346`; gate `cdd83ddfc63fbf8b0ab01726c8a486823ffe40d2dee70b39368dad7f2d3024a2`; public HTML `b36fc01b1f125e55380cd4c02fc9c938ad45f29ae6563a88384933755497257f` at this review. This is a coverage inventory, **not** a full transcription sign-off.

I inspected all nine four-bar systems of the photograph and compared visible notehead count, open/filled form, stems, obvious ties/rests and bar divisions to the 91 encoded events. The small source cannot support an independent calibrated pitch, accidental and tie determination for every symbol. Previous research's `verified` flags are claims from another pass, not my certification. The table distinguishes what is visible from what the JSON currently asserts; “structural” means only note count/onset shape appears plausible at this resolution.

| Bar | Encoded event pattern | Direct photograph observation | Independent disposition |
|---:|---|---|---|
| 1 | Whole, Ab3 | One open notehead on first system | Structural only; pitch/accidental not independently certified |
| 2 | Dotted half Bb3, quarter Ab3 | Open dotted head then filled head | Structural only; pitches not certified |
| 3 | Four Bb3 quarters | Four filled heads at similar height | Structural only |
| 4 | Ab3 quarter, C4 half, Ab3 quarter | Filled, open stem, filled | Structural only; ledger pitch not certified |
| 5 | Four F3 quarters | Four filled heads | Structural only |
| 6 | F3 quarter, B3 half, G3 quarter | Filled, altered open head, filled; split chord bar | Altered pitch and accidental need calibrated check |
| 7 | E3 whole | One open head with visible accidental | Exact accidental/pitch not independently certified |
| 8 | E3 whole | One open head | Structural only |
| 9 | Eb3 whole | One open head with printed accidental/parenthesis | Exact accidental needs check |
| 10 | Ab3 dotted half, E3 quarter | Open dotted then filled | Structural only |
| 11 | Four E3 quarters | Four similar filled heads | Structural only |
| 12 | E3 quarter, C4 half, F3 quarter | Filled, open stem, filled | Structural only |
| 13 | Four C3 quarters | Four filled heads at similar height | Structural only |
| 14 | Db3 quarter, D3 eighth, C3 eighth, C3 quarter, C3 quarter | Four-beat grouping includes a paired eighth figure and split chords | Count/rhythm plausible; accidentals and pitch need calibrated check |
| 15 | B2 whole | One open head with accidental, tie into 16 | Tie and precise accidental/pitch need check |
| 16 | B2, Db3, F3, D4 quarters | Four heads, several visible accidentals/ledger marks | High-risk accidental and ledger reading; no complete sign-off |
| 17 | C4 dotted quarter, B3 eighth, C4 half | Dotted figure, short intervening head and sustained open head, tie onward | Rhythmic structure plausible; ledger/tie/pitch need calibrated check |
| 18 | C4, E3, E3, C4 quarters | Four noteheads with altered middle notes | Accidental/tie and pitches need check |
| 19 | Bb3 whole | One open head tied across barline | Whole-note structure supported; exact pitch disputed historically and not newly calibrated |
| 20 | Bb3, B2, G3, B3 quarters | Four filled heads including low ledger note | Tie continuation and accidentals need check |
| 21 | A3 dotted quarter, A3 eighth, A3 half | Dotted/eighth/open-head figure | Structural only |
| 22 | A3, B2, B2, B3 quarters | Four heads, low ledger pair | Low pitches and accidentals need check |
| 23 | Ab3 whole | One open head with sharp sign | Historically disputed G-sharp/A-sharp; no new calibrated pitch ruling |
| 24 | Ab3 whole | One open head | Structural only |
| 25 | Ab3 whole | One open head | Structural only |
| 26 | Bb3 dotted half, Ab3 quarter | Open dotted then filled | Structural only |
| 27 | Four Bb3 quarters | Four filled heads | Structural only |
| 28 | Ab3 quarter, C4 half, Ab3 quarter | Filled, open stem, filled | Structural only |
| 29 | F3 whole | One open head in bar 29, despite an older mistaken crop | Structure supported; no new calibrated pitch sign-off |
| 30 | Ab3 dotted half?, F3 quarter? | Two noteheads beneath/near printed chord text; rhythm of other online edition differs | **Two disputed events** at beats 1 and 4; do not adjudicate from another edition |
| 31 | G3 quarters at 1/2; three G3 triplet quarters at 3, 3⅔, 4⅓ | Five repeated-height heads; bracketed “3” over final three | **Successive triplet onsets and ⅔ duration confirmed**; pitch G3 not independently calibrated |
| 32 | Ab3 dotted half?, G3 quarter? | Two heads with chord-label/ledger interference | **Two disputed events** at beats 1 and 4; pitch/rhythm need readable source |
| 33 | Db3, Db3, F3, Bb3 quarters | Four rising-position filled heads | Structural only; pitches not certified |
| 34 | F4 half?, G3 half | Two open heads, first with ledger-line ambiguity | **First pitch disputed**; second pitch carried from prior measured pass, not newly signed off |
| 35 | Ab3 whole | One open head | Structural only |
| 36 | No note event | Whole-bar rest visible | Rest is real; explicit rest object missing from draft data |

## Coverage and decision

- Full note-by-note bars independently certified against this photograph for **pitch, rest, accidental, tie, onset and duration together: 0/36**. Every bar was inspected for structural inventory, but that is a narrower claim.
- The definite bar 31 timing correction is present in the candidate: 3, 3⅔ and 4⅓, durations ⅔, nonoverlapping through beat 5. Its pitch remains provisional.
- Five `guess` pitches remain at bars 30 (beats 1/4), 32 (beats 1/4), 34 (beat 1). Bar 36 must be represented by an explicit rest as part of any reviewed complete-coverage source.
- `reviewedMelodyComplete(song)` must remain false. A source-level 91-event count, prior `verified` flags or the optional personal recording cannot establish faithful right-hand score guidance.

## Final candidate recheck

The builder subsequently added selectable low LH root, third, fifth and seventh roles and rebuilt the public HTML. I rechecked `app/src/two-hand.js` at SHA-256 `e73ba6cb61708cb417193caeb1c624ae21a0d42711159dce324b0a360586938a`: it obtains chord-tone spellings and semitone roles from the engine, and still calls `selectMelodySource()` before forming any RH cue. Song JSON is unchanged at `0b0639dd38af02203a89ce015c9abbe3d00d81775f39aa7bc7db0707723a2346`; public HTML is now `20ae5136da36d58cedebb855aa011c588090efe138d0b076b1c9ca48e80ef022`. The supervised candidate digest is `74e9dc7d04d5ef95a884156c46643c15bcb78ae8f790ff4732aec3e80f6b3aa2`. Root/third/fifth/seventh chord-tone selection does not adjudicate the photographed RH score. The unresolved 0/36 complete coverage verdict remains.

### Copy-only final revision

After the LH change above, the builder made one source-copy edit: `two-hand.js` now describes bundled score melody as withheld pending independent review and names the personal take as optional. I rechecked the source boundary; `selectMelodySource()` remains the sole RH event selector and the song JSON is unchanged. Final digest `2665576583c2e533a68d6ba843129085aeb71c1a77bf3a0801aa6f3a7f83b7d4`; two-hand source SHA-256 `84e3c2f6b4583ce60ccf960066682abfde22d21fca0ea9e79c8dedf460bc62e8`; public HTML `58f0ec6daa932cd433b5a270302acb81bd4c856f487e7748ef75cd1a940228bc`. The previous hashes above identify the earlier review step. Musical coverage and the HOLD verdict are unchanged.

## Addendum — 2026-12-20, continuation session

New read-only musician pass on the same source (`app/songs/all-the-things-you-are.jpg`,
SHA-256 `38bb2e15279edf81ff25b132db7c8b859c66c977737cf361647457d44a2bb7d3`, 768×1024,
confirmed byte-identical to `library/sheet-music-source/all-the-things-you-are.jpeg`
before this check — there is no higher-resolution copy anywhere in this project).

**Bar 36 fixed, not disputed.** The data now carries an explicit rest event
(`{bar:36, beat:1, dur:4, conf:"verified", rest:true}`), closing the structural gap this
receipt flagged ("Rest is real; explicit rest object missing from draft data"). This was
never a pitch dispute — the whole-bar rest is clearly visible and uncontested — so it is
marked `verified`, not `guess`. `reviewedMelodyComplete()` still correctly returns
`false`: the 5 disputed pitches (bars 30/32 beats 1&4, bar 34 beat 1) are unchanged and
still block the gate.

**Bar 30, new observation, not a resolution.** Pixel-level re-examination (10× Lanczos
upscale + contrast enhancement, staff-line positions located programmatically by
dark-row detection rather than by eye) of bar 30's first note puts its notehead centroid
roughly 2–3 ledger-line-equivalents above the staff's top line (A3) — consistent with a
pitch somewhere in the C4–E4 region, not sitting on the top line as the current `guess`
value (Ab3) would require. This is worth a second pair of eyes with the physical book: it
suggests the existing guess may be in the wrong octave/register entirely, not just an
uncertain accidental. I could not pin an exact pitch with confidence — the same
chord-label-text overlap and the staff's ~6.75px line spacing at this resolution that
blocked the prior pass blocked a more precise read here too. **This does not change the
candidate's confidence value** — bar 30 beat 1 remains `guess` — it is offered as a lead
for whoever next has the printed page in hand, not as a new claim.

No other bars were re-examined in this pass; bars 32 and 34 were attempted but the
chord-label text and handwritten annotations overlapping the noteheads at this
resolution made even a tentative positional read unreliable, consistent with the
original finding. Coverage verdict is unchanged: **0/36 bars independently certified for
pitch, rest, accidental, tie, onset and duration together** (bar 36 is now certified for
rest alone, which is the only dimension it has).
