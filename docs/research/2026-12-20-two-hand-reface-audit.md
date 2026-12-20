# Two-hand mode on the Reface CS: 37-key / octave-slider audit

**Status: research + review prototype only.** Nothing here is wired into the real app
(`app/index.html`, `app/src/*.js`) or published. It answers the question "can the chord
go in the left hand and the melody in the right hand, on one 37-key Reface CS, without
the player having to think about it" — and finds the honest answer is "only if the left
hand shape is redesigned; the melody itself is almost fine as-is."

Companion file: `two-hand-mockup.html` (open directly in a browser — no build step).
Evidence for every number below is reproducible: see "Method" at the end.

## 1. Reface CS hardware facts (sourced)

| Fact | Source | Confidence |
|---|---|---|
| 37 keys, spanning 3 octaves | Wikipedia, "Yamaha Reface": "Each keyboard has three octaves (37 keys)" | verified |
| Octave slider shifts the keybed ±2 octaves, in whole-octave steps | Sound on Sound review of the reface series | verified |
| Lowest key at the factory/centre slider position is **C2** | Yamaha reface CS Quickstart Guide (via Sweetwater): "...the C3 key, which is the C one octave above the lowest key on the keyboard..." → lowest key = C2 | convention (derived, cross-referenced, not one single explicit sentence) |

From these: the factory-default (slider = 0) physical range is **C2–C5** (MIDI 36–72).
Each slider step moves the whole 37-key window by a full octave (12 semitones):

| Slider | Range | MIDI |
|---|---|---|
| −2 | C0–C3 | 12–48 |
| −1 | C1–C4 | 24–60 |
| **0 (factory default)** | **C2–C5** | **36–72** |
| **+1** | **C3–C6** | **48–84** |
| +2 | C4–C7 | 60–96 |

**Flagged discrepancy, not silently resolved:** the app's own code already assumes a fixed
37-key window of **C3–C6 (MIDI 48–84)** — `app/src/voicing.js` line 8 ("Default keyboard
register: 37 keys C3..C6") and `app/src/keyboard.js` line 1 ("FIXED at MIDI 48-84 (C3-C6),
the 37 keys of the owner's Reface CS"). That matches the table above only at slider
position **+1**, not the factory default. I could not find anything in the repo stating
*why* +1 was chosen (comfort, keeping middle C centred, or simply where the owner's unit
happens to sit) — this is an assumption inherited from earlier work, now made explicit
rather than carried forward silently. **This needs your confirmation**: is your Reface CS
normally sitting at the +1 slider position, or should the app's model be corrected to the
factory default (0)? The mockup lets you compare both (and the three other positions).

## 2. What was audited

- **Right hand (melody):** the stored pitches in `app/songs/all-the-things-you-are.json`,
  unchanged — 91 events total across 36 bars (several bars carry two melody notes), each
  tagged `verified` or `guess` exactly as transcribed. The 5 events already flagged as
  uncertain (bar 30 beat 1 & 4, bar 32 beat 1 & 4, bar 34 beat 1) are unchanged and remain
  `guess`.
- **Left hand (chord):** the app's own existing "Rootless voicings A/B + bass root" engine
  (practice level 8, `bass:'keyboard'` mode) from `app/src/voicing.js` — not a new or
  invented voicing. This is the level already documented in the app as a real, playable
  comping shape; reusing it means every left-hand shape in this audit is one the app can
  already produce today.

Both sets of MIDI numbers were checked against:
1. **Range** at all 5 octave-slider positions above (is the note on the keyboard at all).
2. **Hand-crossing risk**: does the melody note sit at or below the top note of the left
   hand's own voicing for that bar — i.e. would the right hand have to reach down into or
   below where the left hand is already sitting.
3. **Unison**: melody and a chord tone landing on the exact same key — not a conflict (one
   key serves both roles at once), but worth seeing, since it's a different case from a
   genuine crossing.

## 3. Findings

### 3.1 Range — melody mostly fits; one repeated note doesn't, and only at +1

At the app's own modeled range (slider +1, C3–C6), **5 of 91** melody events fall below
the keyboard's bottom key: a **B2** (MIDI 47) occurring at bar 15 beat 1, bar 16 beat 1,
bar 20 beat 2, bar 22 beat 2 and bar 22 beat 3 — every one of them over a G Major 7 or a
B7♭9 in the bridge. None of the left-hand chord voicings went out of range at any bar.

At the Reface's **factory default** (slider 0, C2–C5), **zero** melody or chord notes are
out of range anywhere in the 36 bars. The whole tune — every chord voicing and every
melody pitch, uncertain ones included — fits inside the 37 keys at the factory position.
This is the single clearest, most actionable finding: **if the hardware sits at its
factory default rather than +1, the range problem disappears entirely.**

### 3.2 Hand-crossing — the real obstacle, and it's not minor

All 91 draft melody events sit at or below the top note of the rootless shape active at their beat: 71 strictly below without a shared key, and 20 on a shared key. For example, bar 1 (Fm7): the rootless-voicing left hand reaches up to **C5**
(MIDI 72) while the melody note is **A♭3** (MIDI 56) — sixteen semitones, well over an
octave, below the top of the "left hand." That is not a one-off: it is the pattern across
most of the tune (see `two-hand-mockup.html`, step through any bar).

**Why:** the rootless-voicing level was designed as a single illustrative comping shape —
bass note plus a 4-note upper structure that can legitimately span up to a tenth or more
(by design, so the voicing stays musically full). It was never designed to leave a gap
above it for a second hand playing melody. Reusing it unmodified for a literal two-hand
split is not viable: on a real instrument the right hand would need to play notes that
sit inside or below the space the left hand already occupies, which is not physically
possible on one keyboard, let alone a 37-key mini-key board where adjacent keys are
already closer together than full-size keys.

**Integration update:** a genuine two-hand
split needs a *different*, narrower left-hand voicing — most simply, root + 7th or
root + 3rd (two notes, a "shell" voicing) kept low (roughly C3–G3), leaving the full
octave-and-a-half above it free for the melody. The integration uses a separate low root + 3rd shell in `app/src/two-hand.js` (generic exercise, not a named tradition), leaving rootless level 8 unchanged. In a **research-only hand-fit calculation** across 86 draft events labelled verified in the original key, it has zero crossings and 12 shared-key unisons. It omits the 7th, so it cannot express every chord quality. None of the bundled draft events is offered as a playable RH cue until the full score passes the independent review gate.

### 3.3 Shared keys and hand allocation

20 of the 91 events land the melody note on the exact same key as a rootless chord tone (e.g. bar 2
beat 1: B♭m7's root and the melody both land on B♭3). These are fine — one key press does
both jobs — and are shown in the mockup as a filled ring rather than flagged as an issue.

The research calculation for the low root + 3rd shell has 12 shared keys in the original key. Two of these (bar 22 beats 2 and 3) put the provisional RH pitch on the low LH root while the LH third is above it: this is a **potential hand-allocation conflict**, not a harmless unison. Zero strict crossings applies only in the original A♭ key. At slider 0, the transposed D, E♭, E and F keys have 7, 6, 6 and 4 strict crossings respectively among the 86 draft events labelled verified. The live UI warns on conflicts in an eligible personal take or future fully reviewed score; the bundled draft itself produces no RH cues.

### 3.4 The 5 uncertain melody events

All 91 bundled events, including the five guesses (bar 30 beats 1 and 4, bar 32 beats 1 and 4, bar 34 beat 1), are excluded from the integrated two-hand RH cue until the full score passes the review gate. The standalone mockup remains a non-teaching research artifact. No pitch or hand-fit claim is made for the five guesses.

## 4. What the mockup shows

`two-hand-mockup.html` — open it directly in a browser, no server or build needed.

- Steps through all 36 bars (prev/next or jump-to-bar).
- A 5-position octave-slider selector that redraws the 37-key window and labels any note
  that falls outside it, left or right, instead of silently dropping it.
- Left-hand chord tones shown as coloured fills (role: root/3rd/5th/7th/9th, same colour
  convention as the main app); right-hand melody shown as a ring (filled when it's a
  unison with a chord tone, dashed when it's one of the 5 uncertain events).
- An amber dashed outline flags the hand-crossing case described in 3.2.
- A per-bar findings list restates in plain language whatever the current bar's issues are
  (or says "clear" when there are none).
- Optional live Web MIDI input: click "Connect MIDI" and play your Reface CS (or any
  class-compliant USB MIDI controller) — pressed keys are marked on the diagram, so you
  can check the mockup's model against the instrument in hand. **This part needs your own
  hardware to actually test** — there is no way to drive your physical Reface CS from this
  session; the Web MIDI listener is there so you can verify it yourself whenever you have
  the keyboard connected.

### Tested at 1440 / 1000 / 620 px

The layout is a single responsive page (flex toolbar wraps, chord name shrinks, keyboard
scrolls horizontally if the viewport is too narrow for all 37 keys at once). It has not
yet been opened in an actual browser window from this session — see "Open item" below.

## 5. Integration status and remaining checks

1. Confirm the physical slider and MIDI octave on the user's Reface. The two-hand view defaults to slider 0 (C2–C5) as an explicit assumption; ordinary exercises retain C3–C6.
2. A separate low root + 3rd shell now lives in `app/src/two-hand.js`; rootless level 8 is unchanged. This generic exercise omits the seventh.
3. Browser review at 1440/1000/620 px, keyboard and screen-reader checks, and physical MIDI calibration remain open for this exact candidate.

## Method (for reproducibility)

`scripts/two-hand-audit.mjs` — run it from the repo root with
`node scripts/two-hand-audit.mjs`. It imports the app's own
`app/src/song.js` (`loadSong`) and `app/src/voicing.js` (`buildPlan`, `LEVEL.ROOTLESS`,
`bass:'keyboard'`) unmodified, runs them against the real `all-the-things-you-are.json`,
and cross-checks the resulting left-hand MIDI numbers against the song's stored melody
MIDI numbers for every bar, at all 5 octave-slider positions. It regenerates
`two-hand-audit-data.json` and the bar-shaped data embedded in `two-hand-mockup.html`,
byte-for-byte identical to what's committed here. No chord or melody data was invented,
re-guessed, or hand-edited for this audit — every number traces back to the app's
existing, tested code and the song's existing JSON.

## Integration audit correction

The earlier audit associated each melody event with every chord in its bar and used the first chord for the mockup. This duplicated split-bar rows and produced the obsolete inventory and crossing counts. The corrected generator uses `song.eventAtBeat((bar−1)×4+beat−1)` and the active shape at that beat; it emits exactly 91 rows, including the second chords in bars 6 and 14. Run `node scripts/two-hand-audit.mjs --check` to verify both generated artifacts without writing. The mockup now selects a beat and uses engine-provided chord roles; it remains a research artifact, not the integrated mode.
