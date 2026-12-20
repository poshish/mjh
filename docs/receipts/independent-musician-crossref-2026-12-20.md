# Independent secondary-source cross-reference — 5 disputed melody events

20 December 2026. Independent reviewer, disjoint from the build/harness team, not involved
in any prior pass on this project. Scope: research-only cross-reference of the 5
`conf: "guess"` melody events in `app/songs/all-the-things-you-are.json` (bar 30 beat 1,
bar 30 beat 4, bar 32 beat 1, bar 32 beat 4, bar 34 beat 1) against legitimate,
legally-accessible secondary sources (analytical writing, academic/theory material,
musician discussion). **The photographed fake-book page was not reproduced, quoted, or
described pixel-by-pixel anywhere in this document or in the research queries used to
produce it.** I did not open `app/songs/all-the-things-you-are.jpg` for this pass — the
question was whether *external* corroboration exists, independent of the photo, so the
photo was deliberately kept out of the loop here (the prior photo-based pixel work is
already covered by `docs/receipts/music-full-2026-12-20.md`).

## Current candidate values under review

| Event | Current guess | Beat value | Chord context (as supplied) |
|---|---|---|---|
| Bar 30, beat 1 | A♭3 (midi 56), dotted-half | G♭/A♭-area | C♭m7 (iv7) |
| Bar 30, beat 4 | F3 (midi 53), quarter | — | C♭m7 (iv7) → B♭m7 |
| Bar 32, beat 1 | A♭3 (midi 56), dotted-half | — | A°7 |
| Bar 32, beat 4 | G3 (midi 55), quarter | — | A°7 → A♭m7 |
| Bar 34, beat 1 | F4 (midi 65), half | — | D♭7 (V7) |

This stretch is the final A section's altered ending (bars 30–35 replace what bars 2–7
did earlier in the form), a chromatically descending chain of minor-seventh/diminished
chords (C♭m7–B♭m7–A°7–A♭m7) resolving through a ii–V (A♭m7–D♭7) into G♭maj7, then a
turnaround into E♭m7.

## What the literature actually says

**Wikipedia, "All the Things You Are."** Confirms the structural facts around this
passage at a harmonic level, not a note level: the final A section's first five bars
repeat the opening A, and "bar 30 takes a new path, which lasts until bar 36, with the Gb7 (or Dbm) chord here described as borrowed from Ab minor", and "a semitone modulation begins at bar 33", called one of the song's unusual modulations. This is useful for confirming the harmonic skeleton the app's chord data already encodes, but it gives no pitch-letter or scale-degree detail for the melody in bars 30, 32, or 34. It does not corroborate or contradict any of the 5 guesses directly — it only confirms the surrounding harmony is unusual/non-repeating, which is exactly why these bars can't be filled in "by analogy" to an earlier, structurally identical bar (there isn't one).
(https://en.wikipedia.org/wiki/All_the_Things_You_Are)

**John Hooker (CMU, Osher Institute), "Jerome Kern" lecture slides.** This is the most
substantive theory source found. It describes the final A section's melody as
"modified" from the earlier version specifically so the tune can stay in the tonic (A♭)
rather than following the implied modulation to C major that the earlier A/bridge
material pointed toward, and that "the modified melody rises from the initial leap to D to form a climax", with the harmony under this final A given as a vi7–ii7–V7(♭9)–Imaj7 progression in A♭. That climax-to-D description, however, is explicitly about the melodic alteration relative to the song's overall tonal trajectory, not a bar-by-bar pitch inventory — the slides do not give measure numbers, and I could not confirm whether "D" there means an actual pitch in this specific voicing/register or a scale-degree/functional label in the lecturer's own analytical shorthand. It is not strong enough to assign a specific MIDI pitch to bar 30, 32, or 34 with confidence, and it does not obviously match the current F4 guess at bar 34 (which would be a different letter name than "D" if taken literally).
(https://johnhooker.tepper.cmu.edu/osherMusicJeromeKern.pdf)

**jazzguitar.be, "All the Things You Are" lesson.** Confirms the same descending-chord
idiom from a practicing-musician's standpoint, independently naming it "an idiomatic descending progression" through this stretch, and separately notes that "Charlie Parker uses a flatted ninth as a passing note over the iii-chord here, since that chord functions as the III of Ab major". That is improvisational vocabulary layered over the chart, not the composed lead-sheet melody, so it cannot be used to adjudicate what Kern's own melody note was at these beats — but it is a second independent source agreeing the passage is a well-known "descending chain" pedagogical example, which only reinforces that any specific guess here needs real corroboration rather than pattern-completion.
(https://jazzguitar.be/blog/all-the-things-you-are/)

**uebergreifen.blogspot.com, "Tonic Ambiguity in All the Things You Are."** Discusses
the final sixteen bars only in Roman-numeral/functional terms (vi–IV–ii–V–I in A♭) and
names specific pitches only for the opening phrase's bass line, not for bars 29–35's
melody. No usable data for this cross-reference.

**Integral Vol. 36 (Pellegrin), academic journal article.** Misattributed the tune
(credited it to Rodgers/Hammerstein) and turned out to analyze a Brad Mehldau
improvisation over the changes, not Kern's composed melody — not usable here. Flagging
the misattribution only as a reason I discounted the source, not as a claim about the app.

**Wieland honors thesis (WSU).** Analyzes bebop-style chromatic enclosures and a
half-whole diminished scale over what appears to be a transposed/different-key version
of a similar descending passage (functional labels given are A half-diminished, F7, and
an implied ii–V–I in D major — none of which line up with this app's A♭-based chord
spellings for bars 30–35). This reads as analysis of an improvised solo transcribed in a
different key context, not Kern's original melody in the photographed chart's key. Not
usable for pitch-level corroboration of the 5 disputed events.

**Hooktheory TheoryTab community transcription.** Checked as a possible crowd-sourced
cross-reference, but the available page view only exposes chord data and summary
statistics (melody range, diatonic-note percentage), not bar-by-bar melody notes, and
treats the song as a single undifferentiated "Verse" section rather than isolating the
final A. Community theorytabs are also not reliable enough on their own to count as
corroborating evidence even where available. Not usable.

## Disposition per event

| Event | Can confidence be upgraded? | Reasoning |
|---|---|---|
| Bar 30, beat 1 (A♭3 guess) | **No** | No source gives a specific pitch for this bar. Wikipedia and jazzguitar.be independently confirm this is where the final A's melody structurally departs from the earlier, otherwise-identical A section — which removes the one method (copying an analogous earlier bar) that might have let external knowledge settle it. The prior photo-based receipt's pixel-level observation that the notehead may sit higher than A♭3 is a photo-only finding and is neither confirmed nor contradicted by anything found here. Remains `guess`. |
| Bar 30, beat 4 (F3 guess) | **No** | Same bar, same lack of source coverage. No secondary source discusses this beat. Remains `guess`. |
| Bar 32, beat 1 (A♭3 guess) | **No** | No source discusses this bar's melody at all; it falls inside the "new path" stretch with no external documentation found. Remains `guess`. |
| Bar 32, beat 4 (G3 guess) | **No** | Same. No corroboration found. Remains `guess`. |
| Bar 34, beat 1 (F4 guess) | **No** | This is the strongest candidate for external support (it sits in the "climax" area the Hooker slides describe), but that source names the climax pitch as "D," which does not match F4 on its face, and the source gives no measure numbers or register, so I cannot responsibly treat it as either confirming or refuting F4. One ambiguous, unconfirmable data point is not enough to move off `guess`, let alone to `convention` (which this project reserves for cases where multiple independent reliable sources agree on a specific pattern). Remains `guess`. |

## Recommendation

**Do not change any of the 5 `conf` values in `app/songs/all-the-things-you-are.json`.**
This stretch of "All the Things You Are" is well documented at the harmonic/structural
level (several independent, reliable sources agree it is the point where the final A
section's melody is deliberately altered from the rest of the tune, and that a semitone
modulation starts at bar 33), but I found no legitimate, legally-accessible secondary
source — academic, pedagogical, or practicing-musician — that documents the actual
composed melody pitches for these specific bars and beats. The one near-miss (the Hooker
slides' "climax to D" remark near this area) is too vague on location and register to
safely corroborate or override the existing F4 guess at bar 34, and I'm flagging it here
only as a lead, not a finding. Per the project's own confidence-tier discipline, inventing
corroboration out of generically-applicable harmonic facts (e.g. "F4 is a chord tone of
D♭7, so it's probably right") would be exactly the kind of self-serving, unfalsifiable
reasoning the gate is designed to prevent — chord-tone plausibility was already available
to whoever made the original guess and is not new evidence.

**Conclusion: the release gate should stay closed (0/36 bars fully certified) on this
basis.** This is a legitimate "research did not resolve it" outcome, not a missed
opportunity — the honest path forward remains what the prior receipts already said: get a
second, higher-resolution look at the physical/printed page for these 5 events, or treat
them as a known, disclosed limitation if the book cannot be re-photographed.

## Sources consulted

- https://en.wikipedia.org/wiki/All_the_Things_You_Are
- https://johnhooker.tepper.cmu.edu/osherMusicJeromeKern.pdf
- https://jazzguitar.be/blog/all-the-things-you-are/
- https://uebergreifen.blogspot.com/2013/12/tonic-ambiguity-in-all-things-you-are.html
- https://theory.esm.rochester.edu/integral/wp-content/uploads/2023/05/Integral_Vol36_Pellegrin.pdf (checked, not usable — see above)
- https://blog.uvm.edu/tgcleary/2016/12/18/you-are-here-a-melodic-study-on-all-the-things-you-are/ (checked, not usable — no coverage of this passage)
- https://wpcdn.web.wsu.edu/wp-honors/uploads/sites/60/2024/11/Wieland_FINAL-THESIS.pdf (checked, not usable — different key/context, likely an improvised solo)
- https://www.hooktheory.com/theorytab/view/jerome-kern/all-the-things-you-are (checked, not usable — no bar-level melody data exposed)

No file in this repository, including the photographed source JPEG, was reproduced,
quoted, or described in detail in this document or in any external query. I did not edit
`app/songs/all-the-things-you-are.json`, any app source file, or
`harness/mission/receipts/musician.json`.
