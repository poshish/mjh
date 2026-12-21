# Practice spec — source of truth for what the app teaches

Status vocabulary: **verified** · **convention** · **unverified** (see CLAUDE.md). Evidence lives in `docs/research/`.
The UI may state verified/convention as practice; anything else must be labelled *experimental* or use a generic name.

## Levels

| # | Name shown in app | Notes (per chord) | Status | Attribution allowed? |
|---|---|---|---|---|
| 0 | Root | Root only. Melody wording appears only when a melody exists. | generic | n/a |
| 1 | Root + 3rd | R, 3 | generic (guide-tone basics) | n/a |
| 2 | Root + 5th | R, 5 | generic | n/a |
| 3 | Root + 7th | R, 7 | generic | n/a |
| 4 | Guide tones: 3rd + 7th | 3rd and 7th only (no root), shown as 3‑7 or 7‑3 so a common tone holds and the 7th resolves to the next 3rd by half step on ii→V→I. Name must NOT say "shell" (a shell includes the root). | convention (guide-tone lines are standard teaching; the app has no single-line mode yet) | n/a |
| 5 | Split chord: 1‑7 then 5‑3 | First half: root + 7th. Second half: 5th + 3rd (3rd above the 5th). The two shapes never sound together, so do not claim "hand independence". | **experimental** — attribution to Kurt Rosenwinkel **unverified** (forum recollection of a Gdańsk clinic on Body and Soul; no primary source; octave/order/rhythm unconfirmed). See `research/rosenwinkel.md` | **No.** Show: "Sometimes attributed to Kurt Rosenwinkel; exact method unverified." |
| 6 | Open stack 1‑5‑7‑3 | R, 5, 7, 3 (+octave) together | generic, no named source | No |
| 7 | Closed inversions, smooth hand | Inversions of R‑3‑5‑7; 5th may be dropped (jazz convention) — tag shapes that omit it. Chosen by the app to minimise hand movement. | principle = convention; *algorithm* = the app's own | No. Say "chosen by the app". |
| 8 | Rootless voicings A/B + bass root | See table below | **convention overall** (verified only for maj7, m7, dom7; 7♭9, m7♭5, dim7 = convention; 7+ = unverified). The status chip must say *convention* and the per-quality caveat must be visible on screen, not in a tooltip. | No attribution to Evans/Levine (origin disputed). Say "rootless voicings, types A and B". |

Note on the "why" text of level 8: the rootless voicing sits in the right-hand register with the bass root below; do not call it "left-hand".

## Level 8 tones (semitone-exact tables are in `research/voicings.md`)

| Quality | Type A (3rd or ♭3 lowest) | Type B (7th or ♭7 lowest) | Status |
|---|---|---|---|
| maj7 | 3‑5‑7‑9 | 7‑9‑3‑5 | verified |
| m7 | ♭3‑5‑♭7‑9 | ♭7‑9‑♭3‑5 | verified |
| dom7 | 3‑13‑♭7‑9 | ♭7‑9‑3‑13 | verified (13th replaces 5th) |
| 7♭9 | 3‑5‑♭7‑♭9 (a dim7 shape) | ♭7‑♭9‑3‑5 | convention (no 13th) |
| m7♭5 | ♭3‑♭5‑♭7‑**R** | ♭7‑**R**‑♭3‑♭5 | convention (two sources); includes the root, no 9th |
| dim7 | all four notes, any inversion (not rootless) | — | convention |
| 7+ (7♯5) | **no standard rootless form found** → show shell 3‑♯5‑♭7 over bass root, labelled "shell" | — | unverified |

Rules: alternate A and B when the roots move by a 4th/5th (verified), so the 7th lands on the 3rd.
Register: lowest note ≥ D3 (MIDI 50), highest ≤ A4 (MIDI 69) (HMC); sources allow up to C5 (72) — use 72 as the hard cap. The choice of *which type to start on* is an implementation rule (nearest to the hand's home position), **not** a book rule.

## What the app must NOT say
- Level 4 is "Rosenwinkel's method" · Level 7 is "Bill Evans's / Levine's voicing" · "type A on roots in range X" is a rule
- m7♭5 or dim7 are 3‑5‑7‑9 · there is a standard rootless 7♯5 · minimal movement is "what educators teach" · the open 1‑5‑7‑3 stack is a named practice

## Chart labelling decisions
- Bo7 (bar 32): the owner's pencil mark reads "VII HM" (vii°7 of harmonic minor). Show the owner's reading; the passing-diminished reading may sit beside it.
- Chord spelling: spell each chord from its LOCAL key-center zone (fewest-accidentals major key for the zone tonic), so a ii–V–I stays in one accidental family. Sharp keys may therefore contain flat blocks (the owner's own A♭ chart already has E-major names). Non-diatonic roots use the pitch-class rule.
- Bo7 (bar 32): spell as the leading tone of the chord it resolves to (D♯°7 in C), never with double flats.
- Off-keyboard notes (e.g. level-8 bass below C3) get an on-screen tag.
- Interval labels come from the semitones (♭3, ♭5, ♭7, °7, ♭9, 13), never a fixed 3/5/7/9.
- Keyboard register: default C2–C5 (MIDI 36–72), the Reface's factory slider position 0; roots placed C2–B2. Both this default and the displayed keyboard window follow the Reface octave-slider control in Settings (2026-12-21; was a hard-coded C3–C6/+1 assumption, see docs/HANDOVER.md).

## Open questions (owner input welcome)
- Rosenwinkel: does the owner remember the octave, the rhythm (per beat? per bar?), or the source (video title)? If yes, upgrade level 4.
- Melody: no source loaded yet; record it by playing, or provide a clear treble-clef chart / MIDI file.
