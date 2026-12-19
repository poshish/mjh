# v4 melody — lead reconciliation

Three independent passes went into this melody: a music-theory-researcher transcription directly from
the primary-source photo, an independent expert-musician critique (also working from the photo, blind to
the researcher's reasoning), and a final lead spot-check on the handful of items where the first two
disagreed with each other or with themselves. This note records what the lead did with the critique's
findings and the two places the lead overrode or resolved something neither prior pass had nailed down.

## Adopted as-is from the critique (docs/research/v4-critique-melody.md)

- Bar 13: 4x C3 quarter notes (was a single 4-beat guess) — upgraded to `verified`.
- Bar 14: full re-pass — beat 1 Db3, beamed 8th pair D3(natural)+F3, beats 3-4 C3+C3. The natural sign
  belongs to the *first* beamed note (D3), not an E3 as first guessed.
- Bar 17: 3 notes, not 2 (dotted Bb3, an ornamented F3, tied-half Bb3) — rhythm subdivision (1.5 + 0.5 +
  2 beats) is the lead's best fit to the critique's note-count/shape description, not independently
  pixel-timed; kept `guess`.
- Bar 20 beat 3: corrected Bb3 -> F3 (`guess`, flagged as a chromatic non-chord-tone against GMaj7 —
  worth a sharper scan, not "fixed" to the expected F#).
- Bar 20 / Bar 22 beat 4: the "circled natural" mystery resolved — it's an ordinary natural sign that's
  been hand-circled for emphasis. Both read B3. Upgraded `guess` -> `verified`.
- Bars 33-34: bar 33 is an ascending Db3-Db3-F3-Bb3 arpeggio through Bbm7's own chord tones (`verified`).
  Bar 34 remains only partly resolved (`guess`) — the critique did not fully pin down its later beats.

## Lead override #1 — bars 21-22 (the critique's "biggest finding"), re-verified a third time

The researcher read this tied figure as E3. The critique said that was wrong by a full letter and a
register, and read it as A3 instead, anchored against an explicit natural sign at the A3-line height. The
lead's own first pass (a quick eyeball read of a zoomed crop) disagreed with *both* and called it B3 —
the natural sign's tall vertical strokes visually read as sitting above the line, which made the
notehead look like it floated in the space above rather than on the line itself.

Rather than pick a side on eyeball judgment alone, the lead re-measured numerically: took a raw pixel
row-density scan of the region (ink per row, not just "where does it look centered"), located the A3
staff line itself as an unambiguous 100%-width dark row, and found the notehead's own ink concentrated
immediately at and below that row — consistent with a note sitting *on* the line, not in the space a full
diatonic step above it. The same method, run against bar 23's already-mutually-agreed note for a sanity
check, raised a further question (see "still open" below) but did not change the bar 21-22 verdict.

**Shipped: A3 throughout bars 21-22's tied figure**, matching the critique, with the lead's own numeric
re-measurement as a second, independent confirmation — not just a tie-break between two guesses.
Musically this is the b3 of F#m7b5 held and ornamented, then tied into the B7b9 bar — a clean, idiomatic
reading. Marked `verified`.

## Lead override #2 — bar 29, left as an honest unresolved guess rather than a third invented answer

Three different readings were produced for this one note across the three passes: the researcher's Ab3
("on pattern grounds" — not a photo read), the critique's F3 (a pixel centroid near the F3 line, flagged
as needing one more look before locking in), and the lead's own finding that, at several crop attempts
and zoom levels, **no notehead is visible in this bar's span at all** — just blank staff and a faint
diagonal crease/scan-noise. A looser-threshold pixel scan of the whole bar turned up only scattered,
incoherent faint marks (consistent with bleed-through from the page's other side), not a notehead shape.

Given three independent attempts produced three different answers and none is fully confident, the
honest thing is to say so rather than ship any one of them as settled. **Shipped as `guess`, value F3**
(the critique's candidate, since F3 is at least a clean chord tone — the 3rd of DbMaj7 — and had the most
specific pixel evidence behind it of the three), with this note in the docs and test comments flagging it
explicitly as unresolved. A sharper scan of this one bar would settle it for good.

## Bar 36 — confirmed notated rest (not a guessed pitch)

The critique found what the researcher's placeholder missed: there's an explicit whole-rest rectangle
hanging off the staff's third line. The lead independently confirmed this by crop. Bar 36 now has **zero**
melody entries (a bar can legitimately carry none — `melodyNotes()`/`melodyForChart()` in app.js simply
filter by bar/beat, there is no code path that assumes every bar has an entry), rather than a fabricated
Ab3 whole note.

## Still open / not touched this round

- **Bar 19** independently has a pre-existing gap (its two note-events only total 3 of the bar's 4
  beats) that nobody on this round's research chain was asked to look at. Not fixed here — flagging it
  for a future pass rather than guessing a filler note with no evidence behind it.
- **Bar 23 / the EMaj7 bridge peak**: the lead's numeric pixel-row re-check (used to resolve bars 21-22)
  turned up a nagging, unresolved question about whether this note sits on the A3 line (sharped to A#3,
  i.e. sounding Bb3) or in the G3 space just below (sharped to G#3, i.e. sounding Ab3) — the researcher
  and critique both independently read G#3/Ab3 and agree with each other, while the lead's own pixel
  centroid leaned slightly toward the line. Given two independent reads agree with each other, the
  shipped value stays G#3/Ab3 (unchanged from before this round) — but this is flagged, not silently
  resolved, because the lead's own measurement didn't actually confirm it, it just didn't have enough
  weight to overrule two independent agreements. Worth one more look with a sharper scan.
- Test suite: `app/tests/melody.test.mjs` updated to 92 events / 65 verified / 27 guess, and the old
  blanket "A1 transposes to A2 down a P4" assertion removed (proven false by the bar 2 -> bar 10 finding)
  and replaced with the one specific pair (bar 1 -> bar 9) that both independent passes actually confirmed.
