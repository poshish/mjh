# 2026-12-19 Jazz release candidate — consolidated record

This document supersedes `2026-12-19-melody-adjudication.md`, `2026-12-19-v4-qa.md`,
`2026-12-19-current-checkout-qa.md`, and `2026-12-19-bar-adjudication.md` for all claims
about the melody transcription and the release-readiness of this checkout. Those four
files were written by different agents/passes over the course of one long session and
partly disagree with each other and with the data now in
`app/songs/all-the-things-you-are.json`; a short pointer has been added to the top of
each superseding it. This file describes **the one checkout as it stands now**,
uncommitted, at the tip of `a7f4b9c`.

## 1. Musical truth: full 36-bar re-transcription

Method: for each of the 9 four-bar staff systems, the 5 staff-line y-pixel centers were
located fresh from `app/songs/all-the-things-you-are.jpg` by row-by-row ink-density
scanning (not reused from any earlier pass, to avoid propagating a prior calibration
error). Each note's y-centroid was then measured directly and compared to the
calibrated grid; chord-tone plausibility and the ChatGPT-session's parallel transcript
were **not** used to break ties or infer pitch, per your explicit instruction. Where a
centroid was ambiguous or the source ink was obscured (by a chord-symbol annotation
printed directly over the note, or by genuinely unclear engraving), the entry was left
`guess` rather than forced to `verified`.

Starting state this round: 68 `verified` / 23 `guess` (91 events total).
Ending state: **86 `verified` / 5 `guess`** (91 events total).

### Corrections made this round (all re-measured from the photo, not inferred)

| Bar | Beat(s) | Before | After | Basis |
|---|---|---|---|---|
| 5 | 1–4 | F3, `guess` ×4 | F3, `verified` ×4 | Pitch was already correct; centroid confirms all 4 at the same line |
| 10 | 4 | E3, `guess` | E3, `verified` | Centroid confirmed in the E3 space |
| 14 | 2.5 | F3, `guess` | **C3**, `verified` | Centroid sits exactly at the D3/B2 line midpoint, not the F3/D3 midpoint |
| 15 | 1 | **A3**, `verified` | **B2**, `verified` | Oval symmetric on the B2 line, with a natural sign; earlier "A3" read was wrong |
| 16 | 1 | A3 (tied from old bar 15) | B2 | Tie partner of the bar 15 correction above |
| 16 | 2 | Bb3, `guess` | **Db3**, `verified` | Centroid on the D3 line; key-signature flat applies, no accidental shown |
| 16 | 3 | C4, `guess` | **F3**, `verified` | Centroid at the F3 line; accidental glyph shape (natural vs. sharp) is still unclear, but the line position is not |
| 16 | 4 | D4, `guess` | D4, `verified` | Centroid confirms, matches the natural sign shown |
| 17 | 1 | Bb3, `guess` | **C4**, `verified` | No accidental; same centroid as beat 3 |
| 17 | 2.5 | F3, `guess` | **B3 (Cb4)**, `verified` | Flat sign on the same line position as the C4 notes either side of it |
| 17 | 3 | Bb3, `guess` | **C4**, `verified` | Same centroid as beat 1; tied into bar 18 beat 1 (visible tie slur) |
| 18 | 1 | F3, `guess` | **C4**, `verified` | Tied continuation of bar 17 beat 3 — confirmed by the tie slur crossing the barline at identical height |
| 18 | 3 | F3, `guess` | **E3**, `verified` | Natural sign; centroid in the E3 space, same height as beat 2 |
| 18 | 4 | G3, `guess` | **C4**, `verified` | Centroid matches the other C4 notes in this system exactly |
| 20 | 1 | Bb3, `guess` | Bb3, `verified` | Confirmed by the tie slur from bar 19's whole note |
| 20 | 3 | F3, `guess` | **G3**, `verified` | Centroid in the G3 space below A3, not on the F3 line |
| 22 | 2 | C3, `guess` | **B2**, `verified` | Centroid symmetric on the B2 line |
| 31 | 1, 2, 3×triplet | **Eb3** (midi 51), `verified` ×5 | **G3** (midi 55), `verified` ×5 | All 5 notes (2 quarters + a bracketed triplet of 3) sit at one measured height; the recorded pitch was simply wrong. This is **not** a duplicate-entry bug — the five identical values were correct as duplicates, just the wrong pitch. |

Bars 1–4, 6–9, 11–13, 19, 21, 23–29, 33, 35–36 were given a sanity pass (do they still
look like what's recorded) but were not re-measured from scratch pixel-by-pixel, since
they were already independently verified in at least one earlier round of this project
and nothing in this pass contradicted them. This is a deliberate scope trade-off, not
an oversight.

### Still unresolved (kept at `guess`, melody gate stays closed)

| Bar | Beat(s) | Why it couldn't be resolved |
|---|---|---|
| 30 | 1, 4 | The chord-symbol annotation ("Dbm7") is printed directly over these notes in the source photo; the ink of the text and the ink of the notehead/ledger lines overlap enough that a centroid measurement is not trustworthy. |
| 32 | 1, 4 | Same system, same problem ("Bo7" label over the notes). |
| 34 | 1 (first note only; beat 3 was fixed in an earlier pass) | Residual ledger-line/line-count ambiguity between adjacent candidate pitches, already documented in `docs/research/2026-12-19-bar-adjudication.md` §bar 34. |

No chord-plausibility or cross-arrangement inference was used to try to close these
five. Per your instruction, they are left explicitly unresolved rather than labeled
`verified` to pass the gate.

### Audio / independent-review items not completed

- **Listening check**: I did not play back the rendered melody through an audio pipeline
  and listen to it in this pass — I have no audio-output tool in this environment, only
  visual browser/code inspection. This should be done once a browser session is
  available (see §3).
- **Separate musical review**: no second, independently-sourced musical opinion was
  obtained in this pass. There is no mechanism available to me for a genuinely
  different reviewer to check this transcription; the closest available precedent
  (`2026-12-19-melody-adjudication.md`) was an earlier same-session pass and is now
  superseded by the re-measurements above. This is a real limitation, not a check that
  passed.

### Gate status

`app/src/melody-source.js`'s `reviewedMelodyComplete()` gate is **unchanged and still
closed**: `song.melodyStatus` is not set, so `selectMelodySource()` still returns `[]`
for the bundled draft regardless of confidence labels, and only a full `recorded` take
can drive score-guided playback. This is correct and intentional — 5 events are still
`guess`, so the gate must stay closed. 61/61 tests pass, including a new test
(`app/tests/melody.test.mjs`) that locks in every correction in the table above and
asserts the remaining 5 `guess` entries are exactly the ones listed.

## 2. Interface and interaction

No interface code (`app.js`, `chart.js`, `keyboard.js`, `style.css`, `index.html`)
changed in this pass — only `app/songs/all-the-things-you-are.json` and the test files.
The interface work (melody-source gate wiring, ii–V–I stepmark badges, the +4th/Chorus
status line, the melody-key contrast fix, container-query layout at the
600–1099px/1100px+/800px- breakpoints) was reviewed and live-verified with Playwright
earlier in this session, against the same code that is in this checkout now.

**This pass could not re-run that live verification against the freshly rebuilt
artifact.** Two independent paths were tried and both are blocked in this specific
session:

- The built-in browser (`mcp__remote-devices__Claude_Browser__*`) runs on your Mac but
  cannot open `file://` URLs or reach a local server — only `https://` addresses.
- A fresh Playwright/Chromium install was attempted directly on the device shell;
  `pip install playwright` succeeded, but `playwright install chromium` is blocked by
  this session's network allowlist (`cdn.playwright.dev` returns
  `403 Connection blocked by network allowlist`), and there is no system Chromium or
  root access to install one another way.

Because of this, items 2 (hierarchy at 1440/1000/620px, dotted group bracket and melody
lane legibility, ±4th mode switching/pause/resume/last-bar behavior, keyboard/focus/
reduced-motion/contrast/screen-reader labels, and the qwerty-as-MIDI-proxy recording
path) are **carried forward unverified against this exact build**, not newly confirmed.
The code implementing all of it is unchanged from the version that was live-verified
earlier this session, so regression risk is low, but this is a real gap, not a
checked-and-passed item — do not treat it as done.

**Recommended before you publish:** open `index.html` (or `app/dist/jazzhands.html` for
the full local version) in a real browser at ~1440px, ~1000px and ~620px during
playback, and skim the ±4th/Chorus control and melody lane once. This should take a few
minutes and would close the one real gap in this release candidate.

## 3. Release QA

### Clean dependency install

```
cd app
mv node_modules node_modules.bak   # or rm -rf, if you have delete permission
npm ci
```

Result on this Mac-connected session: `npm ci` added the 2 packages (esbuild +
sub-dependency) cleanly. `npm warn cleanup` lines appeared for the non-matching
`@esbuild/<platform>` optional-dependency folders — **this is npm pruning optional
platform binaries it doesn't need, not an esbuild/project bug.** In this session's
specific device-bridge sandbox, deleting files in a connected folder is blocked by
default, so the prune step's cleanup failed and left the stray folders in place; running
`npm ci` in your own Terminal (not through this bridge) will not hit that restriction
and should prune them normally. Verified the install was otherwise healthy:

```
$ node_modules/.bin/esbuild --version
0.28.2
```

No "host version does not match binary version" error occurred. The
`2026-12-19-current-checkout-qa.md` report's esbuild-mismatch finding was therefore a
symptom of this bridge's delete restriction during its own test, not a defect in
`app/package.json` / `app/package-lock.json`. No code or lockfile change was needed.

### Build and test

```
$ cd app && node build.mjs
local  dist/jazzhands.html 488 KB (with photo)
public ../index.html       197 KB (no photo)

$ node --test app/tests/*.test.mjs
# tests 61
# pass 61
# fail 0
```

Both artifacts inspected directly:
- `index.html` (public, repo root): 0 occurrences of `data:image` — confirmed the chart
  photo is not embedded. **"Don't push the photo" still holds.**
- `app/dist/jazzhands.html` (local, git-ignored): 1 occurrence of `data:image` — the
  photo is present, as intended for local practice use only.

### What was not run this pass

- No new browser screenshots against the final rebuilt artifact (see §2 — blocked by
  this session's network/browser-access limits, not skipped by choice).
- No recording/MIDI-input exercise against the final rebuilt artifact, for the same
  reason.

## 4. Scoped release decision

Musical transcription: 86/91 events (94.5%) are now `verified` from direct photo
measurement, up from 68/91 (74.7%) at the start of this pass. The remaining 5 events
(bars 30 and 32's first/last notes, and bar 34's first note) cannot be read with
confidence from this source image — two are physically obscured by printed chord
symbols, one has a genuine line-count ambiguity already documented. **The melody gate
stays closed** (`song.melodyStatus` unset), so none of this — verified or guess — drives
score-guided playback; only a user's own recorded take does. This is the right scoped
outcome per your instruction: ship the interface with the melody gate closed rather than
loop indefinitely chasing full certainty on an image that won't give it up.

The interface itself is unchanged from the already-reviewed V4 diff and is believed
correct, but a live re-check against this exact rebuilt artifact at the three target
viewports is the one concrete thing I'd ask you (or a future session with browser
access) to do before calling this fully verified.
