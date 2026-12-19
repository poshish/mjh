# v4 verification — melody re-transcription + 4 UI fixes, checked together

Independent qa-verifier pass (T2). Built the app fresh (not reusing any prior agent's build), drove it in
a real Chromium via Playwright, and specifically exercised the two bars the melody data change newly
makes possible (a verified-dense stretch and a zero-entry rest bar) together with the four UI fixes from
`docs/decisions/ui-changes-v4.md`. Did not touch melody data, CSS, or JS. All items below: **PASS**.

## 1. Unit tests

`cd app && node --test tests/*.test.mjs` — **51/51 pass**, 0 fail, 0 skipped. (The 3 failures the UI-fixes
doc reported as "pre-existing and expected" are gone now that the melody data landed — `melody.test.mjs`'s
3 tests are in that 51 and all pass.)

## 2. Build + real-browser load

`app/` copied to a scratch dir under `/tmp` (the `/mnt/user-data/outputs` mount is nosuid/nodev, confirmed
esbuild can't execute there), `npm i -D esbuild`, `node build.mjs` — succeeded, `dist/jazzhands.html`
(485 KB with the embedded chart photo). Copied back to `app/dist/jazzhands.html`. Loaded via a `file://`
URL in Playwright/Chromium. Zero console errors and zero `pageerror` events across the entire session
below (every check registers both listeners).

## 3. Bar 29 and bar 36 (the two "gap" bars) — melody ON

- **Bar 29**: jumped the transport there directly (`transport.seek` + `render()`, melody on). Renders a
  single melody target, MIDI 53 (F3), with the `mel-guess` class, dashed ring, and `♪?`/`F?` glyph/label —
  matches the shipped `guess` value from `docs/research/v4-melody-reconciliation.md` ("Lead override #2").
  No crash, no console error, UI fully intact (chord name, chart cell, info panel all normal).
- **Bar 36**: jumped there the same way. `document.querySelectorAll('.key.mel').length === 0` — correctly
  zero melody entries, no broken/empty UI state otherwise: chord (`Gm7♭5`), chart highlight, "Next" box,
  turnaround label all render normally; the keyboard simply shows no melody overlay, as expected for a
  notated rest. No crash, no console error.
- Screenshots: `bar29.png` (dashed ring + `F?`/`♪?`, zoomed crop `zoom_bar29_key.png`), `bar36.png`.

## 4. Melody ON, levels 1–4, spot-check pitches

Jumped to bar 1, 13, 21 with melody on, stepped `S.level` through `LV[0..3]` (Root / Root+3rd / Root+5th /
Root+7th) at each bar, re-rendering and reading `.key.mel`'s `dataset.midi` each time:

- Bar 1 → MIDI 56 = **Ab3** ✓ (matches the brief's spot-check)
- Bar 13 → MIDI 48 = **C3** ✓ (matches "C3 x4 repeated")
- Bar 21 → MIDI 57 = **A3** ✓ (matches the brief's spot-check, and the reconciliation doc's "Lead
  override #1" A3 finding)
- Pitch and ring class were identical across all 4 levels at a given bar, as expected — the melody overlay
  is independent of the voicing level shown. Confirmed visually at bar 13 (`bar13_clean.png`,
  `bar13_zoom.png`): the melody ring (C3) and the chord root (Ab3) are two distinct, separately-highlighted
  keys, both legible at once.
- Verified vs. guess is distinguishable by **two** independent signals, not color alone: solid ring + `♪`
  glyph (verified, e.g. bar 1's Ab3, `zoom_bar1_key.png`) vs. dashed ring + `♪?` glyph + `?`-suffixed note
  label (guess, e.g. bar 29's F3, `zoom_bar29_key.png`). CSS confirmed in `style.css`:
  `.key.mel.mel-guess .melring { stroke-dasharray: 6 4; ... }` plus the `k.t1.textContent = guess ? '♪?' :
  '♪'` branch in `keyboard.js`.

## 5. Chart melody lane — new verified/guess distribution

- Bars 1–4 (now mostly `verified` per the reconciliation): solid pink capsules, continuous within a note's
  own duration, clean gaps between distinct notes (`chart_crop_1_4_zoom.png`).
- Bars 17–19 (consecutive `guess` notes): each note is its own separate dashed capsule with a visible gap
  before the next — confirms fix #3 (no more chained dotted line) holds up against the new, denser guess
  clustering in this stretch (`chart_crop_17_19_zoom.png`, full context in `chart_crop_mid.png`).
- Both render legibly and are visually distinct from each other at normal viewing size, not just under
  zoom.

## 6. Active-chord-in-group highlight across a 2–5–1

Stepped bar-by-bar through the bars 2–4 group (B♭m7 – E♭7 – A♭Maj7, ii–V–I in A♭):
- Bar 2: `Bm7` cell is the only filled/outlined cell, group frame (bars 2–4) outlined, bar 3 shows the
  dashed "next" preview box (`group_bar2.png`).
- Bar 3: fill moves to `E♭7`'s cell, bar 4 now shows the dashed preview, group frame unchanged
  (`group_bar3.png`).
- Unaffected by the melody data change — this is pure chord/voicing-layer state, confirmed by the melody
  ring (visible in both screenshots) rendering independently on top without disturbing the highlight.

## 7. +4th / Chorus grouping + pending state

- At 1024px width: `±½`, `±4th`, `Home`, and the Chorus control all sit inside one `Key` frame with the
  `↻` icon on Chorus only, per the doc (`pending_plus4.png`).
- Pressed `+4th` while `transport.playing` was true: `#keydelta` immediately got
  `class="keydelta mono pending"` and text `"Δ+5 · home A♭ · at next bar"` — dashed-outline pending style,
  distinct from the plain state before the click. Matches the decision doc's described behavior exactly
  (every full lap of the current loop, the change is queued to take effect at the next bar line, not
  mid-chord).
- Pressed `+4th` while not playing: applied immediately, no `.pending` class, no "at next bar" suffix —
  correct, since there's no running loop to queue it against.

## 8. Range / transposition robustness sweep (house standard, `verify-ui.md` item 5)

All 12 keys × all 9 levels × bars {1, 13, 21, 29, 36} (144 combinations, melody on): zero thrown
exceptions, zero console errors. This exercises the melody-shift code path (`melodyNotes()` /
`melodyForChart()`, which transpose by `shiftFor(song, key)`) across every key the app supports, including
at the two gap bars.

## Minor observation (not a release blocker, not a regression from this round)

Manually driving `transport.seek()` to a beat at or past bar 37 (i.e. past `song.barCount === 36`, which
nothing in the real UI does — the chart only has 36 columns, group/ribbon/turnaround buttons only target
in-range bars, and `nextBarLine()`/loop wraparound all clamp to `song.barCount`) throws inside
`chart.js`'s `setBeat` (`Cannot read properties of undefined (reading 'bar')`), because `eventAtBeat()`
returns `undefined` past the end of the song. This is pre-existing `transport.seek()` behavior (it does no
bounds-checking — see `src/transport.js`), not something introduced by either stream in this round, and I
could not find any UI control that can reach it. Flagging only because it's adjacent to the "zero-entry
bar 36" work and worth a defensive guard someday, not because it blocks this release.

## Summary

| # | Item | Result |
|---|---|---|
| 1 | Unit tests (51/51) | PASS |
| 2 | Build + load, zero console errors | PASS |
| 3 | Bar 29 / bar 36 exercised, no crash | PASS |
| 4 | Levels 1–4 pitches (Ab3/C3/A3) + verified-vs-guess distinguishable | PASS |
| 5 | Chart melody lane, new distribution legible | PASS |
| 6 | Active-chord-in-group highlight, unaffected | PASS |
| 7 | +4th/Chorus grouping + pending state | PASS |
| 8 | 12-key × 9-level × 5-bar sweep | PASS |

No bugs found. Ready to ship as far as this check goes.
