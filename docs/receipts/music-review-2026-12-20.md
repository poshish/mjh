# Independent musician receipt — photographed bass-clef arrangement

20 December 2026. Read-only review of `app/songs/all-the-things-you-are.json` and the ignored local source photograph, followed by an independent recheck after the builder's bar 31 timing correction. Branch `wip/two-hand-integration`, HEAD `8789500`, uncommitted files. Exact reviewed SHA-256: song JSON `0b0639dd38af02203a89ce015c9abbe3d00d81775f39aa7bc7db0707723a2346`, melody gate `cdd83ddfc63fbf8b0ab01726c8a486823ffe40d2dee70b39368dad7f2d3024a2`, two-hand source `a96e14d26e79cd3e3b6c66bc71903c99977aaca0e708aebff918fea6b14b8580`, generated audit JSON `b0d0d3dbd70c4eab2a5fd0ee3517f62a47a636a000497848e178753253671d27`, public HTML `b36fc01b1f125e55380cd4c02fc9c938ad45f29ae6563a88384933755497257f`. This receipt does **not** certify a complete transcription.

## Source and coverage

The project photograph `app/songs/all-the-things-you-are.jpg` and `library/sheet-music-source/all-the-things-you-are.jpeg` are byte-identical (SHA-256 `38bb2e15279edf81ff25b132db7c8b859c66c977737cf361647457d44a2bb7d3`). The page has 36 bars in nine four-bar systems, bass clef and four flats. I inspected the full page visually and the encoded onset/coverage inventory. At 768×1024 pixels, ambiguous noteheads and accidentals cannot be resolved reliably by this inspection. **Complete independent note-by-note source checks: 0 of 36 bars.** The existing `verified` labels are prior research claims, not my independent sign-off.

## Positive and negative findings

| Location | Source observation | Data observation | Verdict |
|---|---|---|---|
| Bar 31, beats 3–4 | A bracketed three-note triplet follows two quarter notes. Its three attacks are successive, spanning two beats. | Corrected events start at beats 3, 3⅔ and 4⅓, each duration ⅔. The first two quarter notes remain at beats 1 and 2. | Timing defect resolved in this exact JSON; the photographed pitch has **not** received an independent calibrated check here. |
| Bar 36 | A whole-bar rest is visible. | No note event is encoded; the reviewed-source gate will require an explicit rest for complete note/rest coverage. | Preserve silence; represent the rest explicitly only as part of a fully reviewed transcription. |
| Bars 30, 32, 34 | Source symbols remain obscured or ambiguous in the available photo. | Five events remain `guess`: bar 30 beats 1/4, bar 32 beats 1/4, bar 34 beat 1. | No pitch upgrade. The online Kävestä rhythm differs in bar 30 and cannot adjudicate this page. |
| All other bars | Prior research describes partial source measurements and disputed readings. | 86 events carry `verified`, but there is no separate full musical receipt for every note, rest, tie, accidental, onset and duration. | No full-song sign-off. |

`node scripts/two-hand-audit.mjs --check` passed for this exact data: 91 melody events, 36 bars, five uncertain. The corrected bar 31 onsets have no overlap and end at beat 5. The encoded event check is **only internal arithmetic**, not correspondence with engraving. Bar 36 still lacks an explicit rest in the data. Equal event counts and a passing chord map do not establish transcription truth.

## Release decision

Keep `reviewedMelodyComplete(song)` false and bundled score RH cues suppressed. A higher-resolution or exact edition source and a separate complete note-by-note review of all 36 bars are needed. Do not substitute a user's optional recorded take for the faithful arranged melody or infer unclear notes from chords or another edition.
