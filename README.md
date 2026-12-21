# My Jazz Hands

A practice companion that sits next to your sheet music. It plays a metronome, walks through a tune bar by bar, and shows the
chord on a keyboard, in any key you choose. First song: **All the Things You Are** (chart photo included).

## Run it

```bash
cd app
bash run.sh          # serves http://localhost:8080 and opens it
```

Use **Chrome or Edge** (Web MIDI isn't in Safari). Plug the Reface in over USB *before* opening the page and allow MIDI.
No Logic Pro is needed. Computer-key piano (A–K) is **off by default**; turn it on in Settings if you have no keyboard attached
(it disables the letter shortcuts while on).

Engine tests: `cd app && node --test tests/engine.test.mjs`

## What it does

- **Any key.** Chords are stored key-relative; changing the key re-spells every chord, key-centre label and Roman numeral.
  Each chord is spelled from the key centre it belongs to (so a ii–V–I stays in one accidental family).
- **Key centres + ii–V–I.** A strip shows A♭ → C → E♭ → G → E → A♭; each ii–V–I is bracketed; the banner warns one bar
  before a key-centre change.
- **Transport.** Metronome, count-in, pause that holds your place, loops (whole tune / section / key centre / this ii–V–I),
  key change queued to the next bar, optional key change every chorus (stay / +4th / +½ / random).
- **Keyboard view.** The chord's keys lit with interval labels (1, ♭3, ♭7, ♭9, 13 …) plus a next-chord outline.
  With a MIDI keyboard, a ✔ shows when you play the target shape. The drawn range and every level's register follow one
  **Reface octave slider** setting (Settings → MIDI keyboard; factory default C2–C5) in both modes.
- **Two practice modes.** **Chord tones** is the ordinary, flexible single-hand level ladder (0–8) above. **LH position**
  is a separate mode for a low, exact left-hand shell (root/3rd/5th/7th) at the Reface's real register, optionally paired
  with the right-hand score melody - or, as a secondary, clearly subordinate alternative, your own recorded take (see below).
- **Metronome options.** Count-in, click volume, swing, and a triplet subdivision click for bars with triplet rhythm.

## Practice levels — what each one is, and how sure we are

Source of truth: [`docs/practice-spec.md`](docs/practice-spec.md). Evidence: [`docs/research/`](docs/research/).

| # | Level | Status |
|---|---|---|
| 0 | Root | generic |
| 1–3 | Root + 3rd / + 5th / + 7th | generic |
| 4 | Guide tones: 3rd + 7th | convention |
| 5 | Split chord: 1‑7, then 5‑3 | **experimental** — sometimes attributed to guitarist Kurt Rosenwinkel; we could not verify the exact method |
| 6 | Open stack 1‑5‑7‑3 | generic |
| 7 | Closed inversions, smooth hand | convention for the principle; the *choice* of inversion is the app's own |
| 8 | Rootless voicings A/B + bass root | convention overall: verified for maj7 / m7 / dominant 7; convention for 7♭9, m7♭5, dim7; no standard rootless form for +7 (shown as a shell) |

## Known limitations (read before trusting)

- **Melody transcription is partial.** Of 90 transcribed events, 77 are independently verified and 13 remain `guess`
  (disputed bars, cross-checked against dated receipts in `docs/receipts/`); the bundled score melody stays withheld from
  playable RH cues until a note-by-note independent review passes in full (`app/src/melody-source.js`). In the meantime,
  LH position mode can instead play back your own recorded take - an optional, secondary aid, not a release substitute
  for the reviewed score.
- **Rosenwinkel's "1‑7, 5‑3"** could not be traced to a primary source — level 5 is a generic, experimental version.
  If you remember the masterclass (octave, rhythm, video title) tell us and the level can be upgraded.
- **Levels 7 and 8 are mechanical.** What a working pianist omits or reorders is a matter of taste; check with a teacher.
- **Sharp keys** (D, E, B, F♯) contain some flat-spelled blocks, because each ii–V–I is spelled from its own key centre —
  your own A♭ chart already does the same (F♯m7♭5 B7♭9 EMaj7). Choose G♭ instead of F♯ if you prefer flats.
- **Level 8's bass root** can fall below the lowest key of a 37-key keyboard; the UI tags those notes (use the Reface octave button).
- Not yet: rhythm/comping patterns, a single guide-tone line mode, hand (L/R) marks, ii–V–I drills across all 12 keys, other songs.
- Not tested: real MIDI hardware, screen-reader use, colour-blind simulation of the final palette.

## How the project is run

[`CLAUDE.md`](CLAUDE.md) and [`docs/HARNESS.md`](docs/HARNESS.md): research → decide → build → independent verify → critique,
with mid-tier agents by default. Every musical claim needs a source and a confidence rating; nothing carries a teacher's name
unless verified.

## Layout

`app/songs/*.json` song data · `app/src/theory.js` spelling & chords · `voicing.js` levels · `transport.js` metronome ·
`keyboard.js`, `chart.js` views · `midi.js` input · `docs/` spec, research, decisions.
