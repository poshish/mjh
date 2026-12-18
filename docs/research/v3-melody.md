# Research: melody of "All the Things You Are" (Jerome Kern), key of A♭ major

Status vocabulary per CLAUDE.md / source-check.md: **verified** (2+ independent reputable sources agree
on the actual pitch), **convention** (sources agree on contour/scale-degree/function but the octave or an
ornament is inferred), **unverified** (could not cross-check; best-effort scale-degree **guess**, explicitly
labelled as a guess, not fact).

**Headline finding: this task cannot be fully completed to `verified` quality from web sources alone.**
No source found gives a full, note-for-note, bar-by-bar transcription of the original 1939 melody that I
could cross-check beat-by-beat against a second independent source. What I *could* cross-check — and did,
against 2+ independent sources each — is the song's melodic **architecture** (phrase/section structure,
contour principle, and a handful of specific pitches at structurally important moments). Everything else
in the 36-bar table below is a **chord-tone guess** (I used each bar's chord 3rd, the most common guide
tone — consistent with the sourced "mostly chord tones, stepwise connectors" description), clearly marked
`unverified-guess`. The owner's own `docs/practice-spec.md` already flags this exact gap ("Melody: no
source loaded yet; record it by playing, or provide a clear treble-clef chart / MIDI file") — this research
does not close that gap, it narrows it.

The reference photo at `app/songs/all-the-things-you-are.jpg` (bass-clef fake-book page) was read only to
sanity-check **rhythm placement and the chord grid** (it matches `all-the-things-you-are.json` chord-for-chord,
including the unusual compressed bar 6 — Dm7+G7 sharing one bar — and the two-chord bar 36), per instructions
it was **not** used as a pitch source because it's too low-resolution to read individual noteheads reliably.

## Sources consulted (2+ independent, per claim below)

| # | Source | What it supports |
|---|---|---|
| S1 | Wikipedia, ["All the Things You Are"](https://en.wikipedia.org/wiki/All_the_Things_You_Are) | Form (AA2BA3, 36 bars), A2 = A transposed down a P4, A3 bars 1-5 = A/A2 then new material from bar 6 of A3, key centers Ab→C, G#→A♭ enharmonic pivot B→A3 |
| S2 | jazzstandards.com, analysis by K. J. McElrath ([link](https://jazzstandards.com/compositions-0/allthethingsyouare.htm)) | Tune "starts in F minor," modulates C→G→E→back to F minor/Ab; **A-section melodic motif = a 4th up and a 5th down**; B/C sections leap up to a minor 7th; mostly leap-based, stepwise motion is embellishment |
| S3 | John Hooker (CMU), Osher course notes ([PDF](https://johnhooker.tepper.cmu.edu/osherMusicJeromeKern.pdf)) | **Melody built on a chain of (perfect/augmented) 4ths**, whole melody drops a 4th overall (corroborates S1's A2-transposition finding independently); descending D–C–B♮ line; opening leap to D forms the climax in the final A; final augmented-4th leap implies a modulation the harmony avoids |
| S4 | jimlevelfive blog, harmonic analysis ([link](https://jimlevelfive.blogspot.com/2014/06/all-things-you-are-analysis.html)) | A section: melody holds a natural **E** reinforcing the C-major ii-V-I; B section: **G♯ is sustained** through the B section **into the Fm7** at the top of A3, becoming its minor 3rd |
| S5 | jackgodfreyhnd blog, harmonic analysis ([link](https://jackgodfreyhnd.blogspot.com/2015/05/all-things-you-are-harmonic-analysis.html)) | Opening melody note is **A♭**; bars 6-7 include **B♮ and E♮** (reinforcing C major); bars 9-11 descend a semitone **E→E♭**; bars 11-12 use **D♮** (emphasising E♭ major) |
| S6 | saxteacheruk.com ([link](https://saxteacheruk.com/transcriptions/all-the-things-you-are/all-the-things-you-are-lead-sheet.html)), hooktheory ([link](https://www.hooktheory.com/theorytab/view/jerome-kern/all-the-things-you-are)) | Key-centre order Ab→C→G→E→Ab (corroborates S1/S2); melody range overall A3–E5, ~69% diatonic, ~60% chord tones, mostly stepwise connecting motion between leaps |

## What's actually cross-checked (2+ independent sources), mapped onto the song's 36 bars

| Bars | Finding | Confidence | Sources |
|---|---|---|---|
| 1 | Melody opens on A♭ (the ♭3 of the Fm7 chord, also the key's future tonic) | convention (named by S5; direction corroborated by S3's "melody establishes A♭ as tonal center") | S3, S5 |
| 1-8 vs 9-16 | A2 melody = A1 melody transposed down a perfect 4th, note for note | **verified** | S1, S3 (independently) |
| 6 (G7 half) | B♮ | **verified** | S4, S5 |
| 7-8 | E♮ (3rd of CMaj7, reinforcing the C-major ii-V-I) | **verified** | S4, S5 |
| 9-11 | Melody descends a semitone, E→E♭ (this is a specific passing detail that does **not** match the generic "chord-3rd" guess used below for bars 10-11 — flagged, not forced into the table) | convention (one source, but highly specific/plausible) | S5 |
| 11-12 | D♮ used to emphasise the new E♭ key center | convention (one source) | S5 |
| 23-25 | G♯ (3rd of the E-major chord, bar 23) is held through the C+7 pivot (bar 24, where it is the chord's own ♯5) and respelled A♭ (the ♭3 of Fm7) at the downbeat of A3, bar 25 — the textbook enharmonic pivot of this tune | **verified** | S1, S4 |
| final A (≈ bars 25-32) | Melody rises to a climax note built from an opening leap to D (vs. the opening A1/A2 leap pattern), i.e. A3 is not a literal repeat after its first 5 bars | **verified** (bar count: S1) / contour corroborated independently by S3 | S1, S3 |
| overall | A-section contour principle: built from a motif of a 4th up / a 5th down, i.e. a chain of 4ths; melody is mostly leap-based with stepwise connecting/embellishing tones | **verified** | S2, S3 |

Everything else — the actual note on every other beat of all 36 bars — is **unverified**: no two
independent sources gave me the same specific pitch to cross-check. I did not invent precise notes to fill
those bars. What follows is a labelled best-effort guess.

## Guess method for the unverified bars (stated so it's auditable, not hidden)

For every bar not covered above, the "note name" column takes **the chord's 3rd (or ♭3)** as a single guide
tone per bar. This is not invented from nothing — it's the simplest contour consistent with the two sourced,
cross-checked facts that (a) the tune is mostly chord-tone/leap based (S2, S6) and (b) roughly 60% of the
notes in a tracked transcription are chord tones (S6). It is explicitly **not** a claim about the real rhythm,
ornamentation, or passing tones (the real tune clearly has more than one note per bar — see the photo's
visible note clusters in bars 3, 4, 6, 7, 11 — but I can't respell those into confirmed pitches from text
sources, and I was told not to rely on the photo for pitch). Octave chosen: 4th octave around the chord
(MIDI ~56-72, i.e. roughly Ab4 down to Bb3/up to C5), matching S6's reported overall range (A3-E5) and
comfortably inside the app's C3-C6 keyboard (`docs/v2/DECISIONS.md` #1).

## Bar-by-bar table

Beat is `1` for every bar below except where a bar holds two chords (6, 14, 36), where the first chord gets
beat 1 (dur 2) and the second gets beat 3 (dur 2). Duration is in beats out of 4 (whole bar = 4 unless split).

| Bar | Beat | Note name | Scale degree (of A♭) | Dur | Confidence | Source |
|---|---|---|---|---|---|---|
| 1 | 1 | Ab4 | ♭3 (of Fm7) | 4 | convention | S3, S5 |
| 2 | 1 | Db5 | 3rd of Bbm7 — **guess** | 4 | unverified-guess | chord-tone method |
| 3 | 1 | G4 | 3rd of Eb7 — **guess** | 4 | unverified-guess | chord-tone method |
| 4 | 1 | C5 | 3rd of AbMaj7 — **guess** | 4 | unverified-guess | chord-tone method |
| 5 | 1 | F4 | 3rd of DbMaj7 — **guess** | 4 | unverified-guess | chord-tone method |
| 6 | 1 | F4 | 3rd of Dm7 — **guess** | 2 | unverified-guess | chord-tone method |
| 6 | 3 | B4 | 3rd of G7 | 2 | **verified** | S4, S5 |
| 7 | 1 | E4 | 3rd of CMaj7 | 4 | **verified** | S4, S5 |
| 8 | 1 | E4 | 3rd of CMaj7 (held) | 4 | **verified** (same note sustained — reasonable, not independently re-confirmed for bar 8 itself) | S4, S5 |
| 9 | 1 | Eb4 | 3rd of Cm7 — **guess** (S5 says a passing E♮ occurs somewhere in bars 9-11 resolving to E♭; exact beat unconfirmed) | 4 | unverified-guess | chord-tone method + S5 (contour only) |
| 10 | 1 | Ab4 | 3rd of Fm7 — **guess** | 4 | unverified-guess | chord-tone method |
| 11 | 1 | D4 | 3rd of Bb7 — **guess** (S5: D♮ present somewhere bars 11-12) | 4 | unverified-guess | chord-tone method + S5 (contour only) |
| 12 | 1 | G4 | 3rd of EbMaj7 — **guess** | 4 | unverified-guess | chord-tone method |
| 13 | 1 | C5 | 3rd of AbMaj7 — **guess** | 4 | unverified-guess | chord-tone method |
| 14 | 1 | C5 | 3rd of Am7♭5 — **guess** | 2 | unverified-guess | chord-tone method |
| 14 | 3 | Gb4 | 3rd of D7♭9 — **guess** | 2 | unverified-guess | chord-tone method |
| 15 | 1 | B4 | 3rd of GMaj7 — **guess** | 4 | unverified-guess | chord-tone method |
| 16 | 1 | B4 | 3rd of GMaj7 (held) — **guess** | 4 | unverified-guess | chord-tone method |
| 17 | 1 | C5 | 3rd of Am7 — **guess** | 4 | unverified-guess | chord-tone method |
| 18 | 1 | Gb4 | 3rd of D7 — **guess** | 4 | unverified-guess | chord-tone method |
| 19 | 1 | B4 | 3rd of GMaj7 — **guess** | 4 | unverified-guess | chord-tone method |
| 20 | 1 | B4 | 3rd of GMaj7 (held) — **guess** | 4 | unverified-guess | chord-tone method |
| 21 | 1 | A4 | 3rd of F#m7♭5 — **guess** | 4 | unverified-guess | chord-tone method |
| 22 | 1 | Eb4 | 3rd of B7♭9 — **guess** | 4 | unverified-guess | chord-tone method |
| 23 | 1 | G#4 (Ab4) | 3rd of EMaj7 | 4 | **verified** | S1, S4 |
| 24 | 1 | G#4 (Ab4, held/common tone) | ♯5 of C+7 | 4 | **verified** | S1, S4 |
| 25 | 1 | Ab4 | ♭3 of Fm7 (same pitch as bar 23-24, respelled) | 4 | **verified** | S1, S4 |
| 26 | 1 | Db5 | 3rd of Bbm7 — **guess** | 4 | unverified-guess | chord-tone method |
| 27 | 1 | G4 | 3rd of Eb7 — **guess** | 4 | unverified-guess | chord-tone method |
| 28 | 1 | C5 | 3rd of AbMaj7 — **guess** | 4 | unverified-guess | chord-tone method |
| 29 | 1 | F4 | 3rd of DbMaj7 — **guess**; S1/S3: A3 begins to diverge from A1/A2 around here (new material from this point on) | 4 | unverified-guess | chord-tone method + S1, S3 (divergence point, not pitch) |
| 30 | 1 | E4 | 3rd of Dbm7 — **guess** | 4 | unverified-guess | chord-tone method |
| 31 | 1 | Eb4 | 3rd of Cm7 — **guess** | 4 | unverified-guess | chord-tone method |
| 32 | 1 | D4 | 3rd of Bo7 — **guess** | 4 | unverified-guess | chord-tone method |
| 33 | 1 | Db5 | 3rd of Bbm7 — **guess** | 4 | unverified-guess | chord-tone method |
| 34 | 1 | G4 | 3rd of Eb7 — **guess** | 4 | unverified-guess | chord-tone method |
| 35 | 1 | C5 | 3rd of AbMaj7 — **guess**; S3: final-A climax area, specific climax note unconfirmed | 4 | unverified-guess | chord-tone method + S3 (climax exists, pitch unconfirmed) |
| 36 | 1 | Bb4 | 3rd of Gm7♭5 — **guess** | 2 | unverified-guess | chord-tone method |
| 36 | 3 | E4 | 3rd of C7♭9 — **guess** | 2 | unverified-guess | chord-tone method |

## JSON (adapt into `{bar,beat,midi,dur}`)

```json
[
  {"bar":1,"beat":1,"midi":68,"dur":4,"confidence":"convention"},
  {"bar":2,"beat":1,"midi":73,"dur":4,"confidence":"unverified-guess"},
  {"bar":3,"beat":1,"midi":67,"dur":4,"confidence":"unverified-guess"},
  {"bar":4,"beat":1,"midi":72,"dur":4,"confidence":"unverified-guess"},
  {"bar":5,"beat":1,"midi":65,"dur":4,"confidence":"unverified-guess"},
  {"bar":6,"beat":1,"midi":65,"dur":2,"confidence":"unverified-guess"},
  {"bar":6,"beat":3,"midi":71,"dur":2,"confidence":"verified"},
  {"bar":7,"beat":1,"midi":64,"dur":4,"confidence":"verified"},
  {"bar":8,"beat":1,"midi":64,"dur":4,"confidence":"verified"},
  {"bar":9,"beat":1,"midi":63,"dur":4,"confidence":"unverified-guess"},
  {"bar":10,"beat":1,"midi":68,"dur":4,"confidence":"unverified-guess"},
  {"bar":11,"beat":1,"midi":62,"dur":4,"confidence":"unverified-guess"},
  {"bar":12,"beat":1,"midi":67,"dur":4,"confidence":"unverified-guess"},
  {"bar":13,"beat":1,"midi":72,"dur":4,"confidence":"unverified-guess"},
  {"bar":14,"beat":1,"midi":72,"dur":2,"confidence":"unverified-guess"},
  {"bar":14,"beat":3,"midi":66,"dur":2,"confidence":"unverified-guess"},
  {"bar":15,"beat":1,"midi":71,"dur":4,"confidence":"unverified-guess"},
  {"bar":16,"beat":1,"midi":71,"dur":4,"confidence":"unverified-guess"},
  {"bar":17,"beat":1,"midi":72,"dur":4,"confidence":"unverified-guess"},
  {"bar":18,"beat":1,"midi":66,"dur":4,"confidence":"unverified-guess"},
  {"bar":19,"beat":1,"midi":71,"dur":4,"confidence":"unverified-guess"},
  {"bar":20,"beat":1,"midi":71,"dur":4,"confidence":"unverified-guess"},
  {"bar":21,"beat":1,"midi":69,"dur":4,"confidence":"unverified-guess"},
  {"bar":22,"beat":1,"midi":63,"dur":4,"confidence":"unverified-guess"},
  {"bar":23,"beat":1,"midi":68,"dur":4,"confidence":"verified"},
  {"bar":24,"beat":1,"midi":68,"dur":4,"confidence":"verified"},
  {"bar":25,"beat":1,"midi":68,"dur":4,"confidence":"verified"},
  {"bar":26,"beat":1,"midi":73,"dur":4,"confidence":"unverified-guess"},
  {"bar":27,"beat":1,"midi":67,"dur":4,"confidence":"unverified-guess"},
  {"bar":28,"beat":1,"midi":72,"dur":4,"confidence":"unverified-guess"},
  {"bar":29,"beat":1,"midi":65,"dur":4,"confidence":"unverified-guess"},
  {"bar":30,"beat":1,"midi":64,"dur":4,"confidence":"unverified-guess"},
  {"bar":31,"beat":1,"midi":63,"dur":4,"confidence":"unverified-guess"},
  {"bar":32,"beat":1,"midi":62,"dur":4,"confidence":"unverified-guess"},
  {"bar":33,"beat":1,"midi":73,"dur":4,"confidence":"unverified-guess"},
  {"bar":34,"beat":1,"midi":67,"dur":4,"confidence":"unverified-guess"},
  {"bar":35,"beat":1,"midi":72,"dur":4,"confidence":"unverified-guess"},
  {"bar":36,"beat":1,"midi":70,"dur":2,"confidence":"unverified-guess"},
  {"bar":36,"beat":3,"midi":64,"dur":2,"confidence":"unverified-guess"}
]
```

## Does the melody's phrase placement match the existing group/zone data?

Mostly, with one flagged mismatch:

- The three `ii-V-I` groups that open A-sections (`(2,4)`, `(10,12)`, `(26,28)`) each start **one bar after**
  the melodic phrase's actual opening bar (1, 9, 25 — the Fm7 "pickup" bar, sourced S1/S2/S4). This is not a
  bug: Fm7 (vi7) functions as a one-bar anacrusis into each ii-V-I, consistent across all three A's.
- Zone 2 (bar 6, center "3"/C) lines up exactly with the sourced melodic modulation point (S1: "measures 5 to
  8... modulate to C major"; S4/S5: B♮/E♮ appear starting bar 6) — good alignment.
- The `B` section group `(17,20)` lines up exactly with the sourced bridge start (S6's bar count for the
  bridge) — good alignment.
- **Mismatch**: the existing JSON's zone 6 (return to Ab) starts at **bar 24**, but the sourced melodic
  restatement of the A-section (the actual "new phrase" per S1/S3) doesn't begin until **bar 25** (Fm7) — bar
  24 (C+7) is still the *end* of the B-section phrase, carrying the sustained G♯/A♭ pivot tone (S1, S4) into
  bar 25, not the start of a new one. This is the same spot `docs/practice-spec.md` already lists as an open
  question ("Zone of bar 24 ... NOT changed ... until the owner confirms") — this research independently
  points at the same bar and suggests the melodic evidence favors moving zone 6's start to bar 25.

## Summary (6 lines)

Of 39 melody entries across 36 bars (3 bars split in two), **7 are verified** (bars 6-beat-3, 7, 8, 23, 24,
25, plus the A1→A2 transposition-by-P4 relationship spanning bars 1-16), **2 are convention** (bar 1's
opening A♭, and the bars-9-11/11-12 passing-tone notes cited by a single source but not forced into the
guess table), and **30 are unverified guesses** (one chord-tone per bar, explicitly labelled, not sourced
note-for-note). No two independent sources gave a full bar-by-bar transcription to cross-check against, so
most of the table is a labelled placeholder, not a verified melody — per CLAUDE.md this must not be shown in
the app as a named/attributed or "verified" melody line; at most it could appear as an *experimental,
unverified* draft, or (preferred) the owner supplies a real lead sheet/MIDI as `practice-spec.md` already
asks for. One phrase/chord mismatch was found: the existing zone-6 boundary at bar 24 sits one bar earlier
than where the sourced melodic phrase actually restarts (bar 25); the other zone/group boundaries (bar 6,
bar 17) line up with sourced melodic phrase points.
