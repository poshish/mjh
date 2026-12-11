# V2 research (expert musician): info area, octave policy, hand span

Role: expert-musician + music-theory-researcher, T2, research mode. Date 2026-12-11. Paraphrase only, quotes <= 15 words.
Confidence: verified = primary or >= 2 independent sources; convention = widely taught; unverified = not confirmed.
Evidence tags: DATA = checked by me against `app/songs/all-the-things-you-are.json`; ENGINE = measured by running `app/src/voicing.js` over all 13 key ids in `KEYS` and every chord event; URLs are cited inline.

## 1. The information area beside the chart (All the Things You Are)

### 1a. Key-center claims checked against the song data
Spelled in A-flat (DATA, chords re-derived by hand: Ab=1, Bb=2, C=3, Db=4, Eb=5, F=6, G=7).

| Zone in data | Center | Chords actually in those bars | Check |
|---|---|---|---|
| bars 1-5 | A-flat | Fm7 Bbm7 Eb7 Abmaj7 Dbmaj7 (vi-ii-V-I-IV) | true |
| bars 6-8 | C | Dm7 G7 Cmaj7 (major ii-V-I) | true |
| bars 9-13 | E-flat | Cm7 Fm7 Bb7 Ebmaj7 Abmaj7 (same shape as bars 1-5, a 4th down) | true; bar 13 Abmaj7 is IV of E-flat and I of A-flat, a pivot |
| bars 14-20 | G | Am7b5 D7b9 Gmaj7 | Gmaj7 | Am7 D7 Gmaj7 | Gmaj7 | true |
| bars 21-23 | E | F#m7b5 B7b9 Emaj7 | true |
| bar 24 | "1" (A-flat) | C7#5 (V+7 of vi) | questionable, see below |
| bars 25-36 | A-flat | Fm7 Bbm7 Eb7 Abmaj7 Dbmaj7 Dbm7 Cm7 Bo7 Bbm7 Eb7 Abmaj7 Gm7b5 C7b9 | true |

Sources for the centers: <https://jazzguitar.be/blog/all-the-things-you-are/> (Ab 1-5, C 6-8, Eb 9-13, G 14-16; Eb is "a fourth below" the first A) and <https://jaredforth.substack.com/p/all-the-things-you-are-jazz-harmonic-analysis-ea16489e17bb> (Ab, C, Eb, G to bar 20, E 21-24). Wikipedia (<https://en.wikipedia.org/wiki/All_the_Things_You_Are>) agrees on G then E for the bridge. Confidence: **verified** for Ab / C / Eb / G / E and their bar ranges (two independent analyses + the chords themselves).

Questionable or inconsistent labels in our data (ranked):
1. **Bar 24 zone = "1" (A-flat).** C7#5 is the dominant of vi (Fm7), not a chord of A-flat and not of E. One source puts bars 21-24 in E. Best label: a short bridge zone "V of vi", or keep zone E to bar 24 and tag the chord "V+7/vi -> Fm7". Not wrong as a transition, but the key-center ribbon will show the wrong key for one bar. Severity: minor.
2. **Group type "turnaround" at bar 36.** Gm7b5 C7b9 is a minor ii-V into Fm7 (the next chorus' bar 1). The data already says iiø7/vi and V7b9/vi. Calling bar 24 and bar 36 two different things hides that they are the same move (V of vi, one bar with an altered ii-V, one bar with only the V). Severity: minor.
3. **Group type "ii-V-I" does not say major or minor.** Bars 14-16 and 21-23 are *minor ii-V resolving to a major I* (m7b5 + 7b9, then maj7). The other six are major ii-V-I. The UI can derive this from the qualities (m7b5 + 7b9 = minor ii-V). Severity: major for the intermediate learner (they will hear "tonic" and wonder why ii is half-diminished).
4. **Bar 32 Bo7: "vii°7 (HM)" is a defensible reading (B D F Ab is the vii°7 of C minor), but it is not what the chord does here.** It sits between Cm7 and Bbm7 and moves down, so a teacher would call it a passing diminished chord (another source calls it bIII°7; the same four notes are also G7b9 without its root). Showing both labels (we already do, `rnAlt`) is right; the primary label should not imply a resolution up to C. Also: `docs/practice-spec.md` says to spell Bo7 as the leading tone "of the chord it resolves to", but the data field is `ltOf: "prev"` (it leads to the *previous* chord, Cm7). Spec and data disagree; the spelling in A-flat (B D F Ab) is right either way. Severity: minor.
5. **Bars 21-22 quality.** Our chart (from the owner's photo) has F#m7b5 B7b9. Another popular reading uses diatonic F#m7 B7 (ii-V of E major), and one source reads bar 21 as a diminished chord. All are in circulation. Keep the owner's chart; do not call the m7b5 "the" changes. Confidence: convention (variants exist). Severity: informational.
6. Bar 5 Dbmaj7 sits in the A-flat zone as IV (correct) but also starts the walk to C via the half-step Db -> C; a "what changed" line can say that. Not a label error.

Structural facts that are TRUE and worth showing (DATA): A2 (bars 9-13) is A1 (bars 1-5) moved to the key a 4th lower (Ab -> Eb); bars 14-16 are the same move again (C -> G) but with a minor ii-V instead of major; the bridge goes G -> E; the A3 matches A1 up to bar 29, then bars 29-32 descend (Dbmaj7, Dbm7, Cm7, Bo7) before the final ii-V-I.

### 1b. What to show, by level
Legend: E = essential, N = nice, C = clutter (for that level). T = musically true; K = convention or teaching choice.

| Item | Beginner | Intermediate | Expert | Truth |
|---|---|---|---|---|
| Current chord, big, with next chord named early | E | E | N (small) | T |
| Key center as a plain name for the current zone ("In C major") | E (one line, plain words) | E | E | T |
| Key-center ribbon along the form (Ab, C, Eb, G, E, Ab) with bar ranges | N | E | E | T (verified above) |
| ii-V-I brackets on the chart, labelled major / minor ii-V | C (just colour the group, no letters) | E | E | T; major/minor is derived from the qualities |
| Roman numerals in the zone key (ii, V, I; iiø, V7b9) | C (optional toggle) | E | E | T; numerals are relative to the zone, not to A-flat |
| Guide-tone pair for the chord you are on: 3rd and 7th, named in the current key | N | E | E | T |
| Next-chord arrow: "7th falls a half step to the next 3rd" (ii->V->I) | C | E | N | T for ii-V-I and V-I; not a rule for the whole tune |
| Voice-leading line across the group (the two guide-tone lines of a ii-V-I) | C | E | N | T; see line below |
| Secondary dominant tag: "V+7 of vi" (bar 24), "ii-V of vi" (bar 36) | C | E | E | T |
| Substitution notes: V7b9 = dim7 over the root; Bo7 = G7b9 without root; tritone sub | C | N (on demand) | N (on demand) | T for the dim7 identity. **The tune's written changes contain no tritone substitution**, so do not label one in the chart; show it only as an optional "also possible" note, tagged convention |
| "What changed" between zones (key moves up a major 3rd, new accidentals, ii-V becomes minor) | C | E (one line when the zone changes) | N | T (interval facts); "accidentals" counts depend on spelling choice, K |
| Section map (A1 A2 B A3) with the sequence note (A2 = A1 a 4th down) | N | E | N | T |
| Scale or mode suggestions per chord | C | C | C | K, many conventions (no single answer); excluded from V2 |
| Chord-tone spelling list (R 3 5 7 with note names) | E (only the notes being asked) | N | C | T |
| Cycle-of-fifths picture | C | N | C | T but redundant with the ribbon |

Guide-tone lines of the A-flat ii-V-I (bars 2-4), for the worked example (DATA, own derivation): the 7th of Bbm7 (Ab) falls a half step to the 3rd of Eb7 (G); the 7th of Eb7 (Db) falls a half step to the 3rd of Abmaj7 (C); the 3rd of Bbm7 (Db) is also the 7th of Eb7 (Db), a common tone. The same idea in G (bars 14-16, minor ii-V): the 7th of Am7b5 (G) falls to the 3rd of D7b9 (F#), whose 7th (C) falls to the 3rd of Gmaj7 (B). Confidence: **verified** (PianoWithJonny, Berklee and the HMC notes agree; see `research/voicings.md` section b).

Rule for the build: beginner gets at most three items (chord, next chord, plain key name). Intermediate gets the ribbon, the group brackets with major/minor, guide tones and the "what changed" line. Expert gets all of it in a dense, toggleable form with no explanatory prose. Everything beyond the table above is clutter until a source and a tester say otherwise.

## 2. Octave policy

What teachers say (paraphrase):
- Teacher sites describe voicing registers as a *comfort and clarity range*, not a correctness rule: rootless voicings sit roughly D3 to A4 (HMC), middle C to C5 (TJPS), C3 to C5 (PWJ); lower is muddy. See `research/voicings.md` section a. Confidence: **verified** that the sources give ranges; **convention** that the exact limits matter.
- Yamaha's own jazz-voicing lesson (<https://hub.yamaha.com/keyboards/k-how-to/jazz-voicings-part-1/>) tells the player to keep the root low and use inversions so the hand does not travel too low; it does not say a chord is "wrong" in another octave. Confidence: convention.
- No source I found treats a correct chord in another octave as a mistake. Inversion (which note is lowest) is a different matter and does change the voicing; octave of the whole shape does not change its name or function.

Recommended checker rules (design, my judgement as a teacher; the app owns the exact implementation):

| Level | Check | Exact octave? | Why |
|---|---|---|---|
| 0 Root, 1-3 root + one tone | pitch class only, in any octave | no | beginner; the owner needs "nothing that punishes a wrong octave" (learner-levels skill) |
| 4 Guide tones | pitch classes; accept 3-7 or 7-3 in either order | no, but the 7th must be a half step under the next 3rd to count as voice-led (display, not grading) | the order is the lesson, not the octave |
| 5, 6 Split and open stack | pitch classes **and the order** of the stack (root lowest, 3rd highest); any octave, as a whole shape | no for the whole shape; yes for the relative order | the open stack is defined by its spacing |
| 7 Closed inversions | pitch classes **and which note is lowest** (the inversion), shape within one octave; any octave | no | the inversion is the lesson |
| 8 Rootless A/B + bass root | the voicing's lowest note must be the 3rd (A) or the 7th (B), pitch classes of the four notes, any octave of the whole voicing as long as the shape keeps its order; the bass root, if shown, accepted in any octave **below** the voicing | no for transposition by octaves; **yes for the lowest-note rule** | A versus B is the lesson |
| Expert toggle "exact octave" | optional strict mode: exact MIDI notes as drawn | yes | learner-levels: experts want MIDI feedback with exact octave; offer it as an opt-in, not the default |

Default for everyone: grade **pitch classes plus shape**, show the target octave, and accept the shape in any octave without a warning. A wrong octave is information (a small note "an octave lower"), never a failure.

Yamaha reface CS facts:
- 37 keys (3 octaves, C to C). Confidence: **verified** that it has 37 keys and a 3-octave mini keyboard (<https://www.soundonsound.com/reviews/yamaha-reface-series>, <https://www.musicradar.com/news/tech/yamaha-reface-cs-dx-cp-and-yc-mini-keyboards-revealed-624497>; Wikipedia lists 37 keys). That the lowest key is a C: **convention** (not stated in the fetched pages; standard for a 37-key C-C layout; the owner should confirm).
- Octave control: a slider on the left panel (Wikipedia). Sound On Sound says it shifts two octaves either way and that it does **nothing over MIDI** (<https://www.soundonsound.com/reviews/yamaha-reface-series>). **Verified from one reviewer only; I could not fetch the Yamaha manual** (blocked host), so the MIDI claim is **unverified** against the manual and should be tested on the owner's instrument with the app's MIDI monitor. If it holds, the notes the browser receives are the physical key positions regardless of the slider, so the app cannot know about the player's octave setting and must not assume one.
- Mini key width: Sound On Sound calls the scale reduced and hard to play for the author. I could not find the key width in a source. Treat as **unverified**; for hand span this only helps (narrower keys make spans easier).

What the app should do when the target chord sits outside the owner's keys:
1. Show the 3-octave keyboard fixed (V2 request) and compute the target in whatever octave its engine picks.
2. If any target note is outside the owner's reachable keys, **do not fail the player**. Shift the *whole shape* by octaves into the 3-octave window (the checker already accepts any octave for levels 0-8, above) and say so on screen: "Playing it one octave higher: same notes". Keep the original octave as a small label ("written C3-B3").
3. For level 8 the bass root often sits below C3 (the engine has a `bass: 'low'` option that needs the octave button). In the default setup, put the bass root inside the window (the engine already does) and keep the "off-keyboard" tag only when a note is truly out of range, as the practice spec already requires.
4. Remind experts once that the reface's octave slider does not change the MIDI notes (if confirmed), so a "one octave up" prompt is a physical hand move, not a slider move. Confidence: unverified until tested.
5. In the expert exact-octave mode, show the target octave (the V2 request asks for this) and nothing else new; do not auto-shift.

## 3. Hand-span facts, levels 6-8

Human limits (<https://paskpiano.org/hand-span-versus-interval-reach/>, paraphrase): an octave on a standard keyboard needs about 6.7 in of hand span to reach at the edge and about 8.5 in to be comfortable; a ninth about 7.6 in at the edge; a tenth about 8.5 in at the edge; a seventh about 7 in comfortably. Roughly 30% of women cannot play an octave with minimal comfort, and over 80% cannot reach a tenth. A typical standard octave is 6.5 in wide (<https://www.classicfm.com/discover-music/instruments/piano/keys-hand-span-octave/>). Confidence: **verified** for the thresholds (one research page; the octave width has two sources); the "typical adult" threshold of octave + fourth = 17 semitones used here is my reading of the task, not a source figure.

Measured by running the engine over the whole tune, every chord, all 13 key ids (ENGINE; semitone spans of the notes one hand has to play):

| Level | Largest single-hand span in any key | Exceeds octave + 4th (17)? | Notes |
|---|---|---|---|
| 6 Open stack 1-5-7-3 | 16 semitones (a major tenth) for the whole four-note shape, root to the 3rd on top | No (but past a plain octave) | The level's own hint splits it: left hand root + 5th (at most 7), right hand 7th + 3rd (5 or 6). With that split nothing is a stretch. Played in one hand, it is a tenth: unreachable for the 30%-plus of players who cannot span an octave comfortably, and a stretch for most. The top note reaches MIDI 74-75, above the C5 cap (72) that levels 4, 7, 8 use; level 6 has no cap in the engine. |
| 7 Closed inversions | 11 semitones (a major seventh; maj7 root position) | No | Inside one hand for any adult. Highest top note 72 (C5). |
| 8 Rootless A/B, right hand | 11 semitones (dominant type B, 7th to 13th) | No | All four notes fit in a seventh. |
| 8 with the bass root in the other hand | 21-24 semitones across the whole texture (24 in the key id D, where the engine drops the bass an octave; 22 in Ab) | Yes, if one hand tried to play it | By design two hands: root with the left, voicing with the right. Not a problem; but the UI must keep the hand split visible, or a learner may try both in one hand. |

Conclusions, ranked:
1. **No single-hand voicing at level 7 or 8 exceeds an octave plus a fourth.** (ENGINE, all 13 key ids, all 39 chord events.) Confidence: verified (reproducible by running the engine; sources give the thresholds).
2. **Level 6 is the only level near the limit**: 16 semitones if played with one hand. Label it two-handed on the chord display (the hint says so already) and keep it out of a "one hand" mode.
3. **Level 8 whole-texture span (21-24) is two hands**; flag it as two hands when the bass is placed an octave low.
4. Smaller hands: dominant type B (11) and level 6 are the first to strain; mini keys make this easier, not harder (unverified for the reface's key width).

## Open items for the lead
- Owner to confirm the reface CS lowest key (C?) and whether its octave slider changes MIDI output (test with the MIDI monitor).
- Decide the bar-24 zone (A-flat vs E vs "V of vi") and the bar-36 group label; rename the bar-36 group as a ii-V into vi.
- Decide whether the groups need an explicit `kind: "major" | "minor"` or whether it is derived from the qualities (recommended: derive, but test it against the eight groups above).
- Whether to add a level-6 cap on the top note (it reaches 75 now, above C5) is a UI decision; no source requires it.
