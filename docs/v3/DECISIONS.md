# V3 lead decisions (after research round)
Inputs: REQUEST.md, docs/research/v3-melody.md, docs/v3/DESIGN-SYSTEM.md (+design-assets/), docs/research/v3-ux.md, docs/v3/PLAN.md.
Owner confirmed by direct question: ship the full melody as chord-tone-guess, clearly marked experimental (not silently as fact).

## 1. Melody
- Build `app/songs/all-the-things-you-are.json`'s `melody` array from docs/research/v3-melody.md's JSON block, all 36 bars.
- Every entry carries a confidence (`verified` ~9 entries / `unverified` guess, the rest). Store it per-note (add a `conf` field) so the UI can
  show the guessed majority as visually distinct from the ~9 cross-checked notes (e.g. melody ring solid for verified, dashed/hollow for guessed).
- Settings/help text must say plainly: "the melody shown is mostly a chord-tone guess, not a verified transcription of the tune's real melody;
  bars 1-8 transposed to 9-16, and a few marked notes, are independently sourced." Mirrors how level 5 is labelled experimental.
- Integration (per UX + tech-pm, who independently agreed): primary = a small per-bar contour glyph on the chart's bar-card foot row (new
  "melody lane", also specified visually in DESIGN-SYSTEM.md's chart-system.svg) + the existing keyboard ring with a pre-emptive dashed
  "upcoming melody note" outline, same mechanism as the next-chord preview. No persistent melody strip (both UX and tech-pm reject it; fights
  the header-height budget fixed in V2).
- Control: add a small "♪" toggle pill next to the level stepper (visible only when hasMelody()), defaulting on the first time melody data is
  present; keep the existing Settings checkbox as the secondary/keyboard-accessible route. Auto-suggest it (not force it) at levels 0-3.
- Zone-boundary question the researcher independently flagged (bar 24 vs 25 for the return to Ab) is NOT changed here - still open, flag to owner.

## 2. Visual system - adopt docs/v3/DESIGN-SYSTEM.md
Reviewed the 4 SVGs myself (rendered and inspected): the chart system directly answers the "underline connector feels unpolished" complaint
(replaced with a continuous bracket + ruled beat grid + piano-roll melody lane), the keyboard spec directly answers "do keys need to be
white/black" (flat diagrammatic cells, not realistic, not outline-only) and directly delivers the owner's "underline rows" idea as three
explicit voice rails (bass / voicing / melody) under the keys. Colour count goes from ~30 hex values to 8 role colours + 11 neutrals, each
with a stated perceptual distance and a non-colour cue. Accept the spec as-is, including:
- Root changes colour from red (V1/V2) to white; red becomes exclusively "wrong". This is a real behaviour change the learner will notice -
  acceptable, and better (red-for-root was never semantically about correctness).
- Keep the lime accent (#C8F03C) as the sole "now/playhead" meaning.
- Self-host Atkinson Hyperlegible Next + its Mono companion (V2 referenced Hyperlegible but never actually loaded the font file - fix that).
- Reserve (don't yet fully wire) the Home-key button and offset readout shown in header-modules.svg; its behaviour is item 3 below.
- This requires real JS changes in chart.js (lane/bracket/beat-ruler rebuild) and keyboard.js (flat-cell rendering, voice rails, hatch
  colours moved to CSS vars) - tech-pm's PLAN.md assumption of "zero JS changes" for T4/T5 is overridden; both files are in scope.

## 3. Back to original key
- One `.sq` icon button in `#keygrp` after `+4th`: label "⌂ Home", title "Back to the song's own key (A-flat)...". Calls the existing
  `selectKey(song.key)` path (reuses pending/bar-boundary + immediate-when-stopped behaviour for free).
- Fix the bug UX found: `S.startKey` must be set to `song.key` on Home so a later Stop doesn't revert to the last manually-picked key instead.
- Also add a `-4th` button next to `+4th` (UX's diagnosis: the lack of an undo for an overshoot is likely why the owner asked for this at all).
- Home does not force `S.keyMode` back to `fixed` - leave the chorus auto-key-change mode as the learner set it (smaller, reversible choice;
  if it feels wrong in verification, UX can flag it for a follow-up, not a blocker now).

## Process note
One size-XL build pass, same discipline as V2: one T2 developer builds visual system + features together (they touch overlapping files -
index.html, app.js - in a shared pass rather than two developers merging into the same files), then independent QA + UX/visual + musician
critique, then a fix pass, then re-verify, same as the V2 loop.

## Post-build: header-height trade accepted
Fix pass recovered 620px idle from ~277-316px to 259px (real win for the "beside sheet music" use case) and fixed all other
blockers (contrast, C4 label collision, font embedding, melody disclosure, chart lane). 1440px idle stays ~272-281px and 480px
~300px, both over the V2 budget (<=230/<=189) - the developer declined to drop the TRANSPORT/KEY/LOOP module framing or the
permanent melody-disclosure line to hit that number, and the lead agrees: those are features added at the owner's explicit
request (module grouping = the owner's own design inspiration; the disclosure line is the fix for a real non-negotiable-rule
violation) that V2's budget was never calibrated to include. Looked at the actual screenshots (not just the numbers): both
widths read cleanly, nothing clipped, chart visible without excessive scrolling even at 480. Accepting this trade rather than
cutting a requested feature to chase a number. Flag to the owner in the summary; revisit only if they say it feels cramped.
