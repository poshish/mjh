# V3 critique: UX + visual (round 1)
Agent report only (the agent did not write this file itself before handing back; reconstructed verbatim from its
hand-back report by the lead, since its own screenshots were in an ephemeral /tmp path and are not preserved).

Served app/, Playwright at 1440x900/1920x1080/1000x700/620x800/480x800, exercised window.mjh plus real UI (level
digits, #key select, #key4/#keyhome, Settings/Help popovers). Zero console errors/warnings at any size.

1. BLOCKER - Header height, confirmed worse than the builder's own self-report. Measured via real
   `#sticky.getBoundingClientRect()` after triggering real level changes: 1440x900 = 272-281px; 620x800 =
   277-298px; 480x800 = 40-42% of viewport. Root cause by weight: (a) TRANSPORT/KEY/LOOP stacking into 3 full-width
   rows below 1100px - the single biggest cost at the widths "beside sheet music" targets; (b) the 22px rail strip;
   (c) module frame+padding x2 rows. Fix: below 1100px, collapse TRANSPORT+KEY into one unlabelled row (frames only
   earn their keep when modules sit side-by-side at >=1100px); move LOOP into the "..." menu or a second row only
   when a non-default loop mode is active; shrink/hide the caption row below 1000px (V2 precedent).
2. MAJOR - Melody confidence legibility failed "at a glance" at exactly the levels requested (1-4/root+3rd/5th/7th):
   the disclosure caption only existed at level 0 (voicing.js's note field), empty at 1-3; the only remaining cue
   (solid vs dashed ring) was imperceptible at natural ~16px size. A real instance of "no guess presented as fact"
   at the moment a beginner is most likely to be looking. Fix: an independent persistent disclosure whenever melody
   is on, regardless of level/caption plumbing; thicker dash or a distinct glyph, not stroke-pattern alone.
3. MINOR - Chart melody lane collapsed to ~5px of pitch movement in practice (not enough lane height for the pitch
   range), reading as a flat line not a contour. Fix: grow the lane or add a per-note tick/dot.
4. Colour clarity: PASS. Machado-2009 deuteranopia/protanopia sims on the dense level-8 keyboard show role hues do
   converge under CVD as the design doc's own distance table predicts, but every key still carries a numeral/letter
   that stays legible in both sims - the non-colour backstop works as designed. No blocker.
5. Keyboard: PASS. Flat-cell diagrammatic style reads clearly as a piano at natural size; 2/3 black-key grouping,
   octave labels present; better than V2's semi-realistic keys for "what to press now", no information lost.
6. Voice rails (level 8 checked): legible once you know to look (3 distinct rows), but marginal at real resolution
   (6px bars, 2px gaps, no labels - the builder flagged this gap itself). Minor-to-major depending on how much the
   feature is meant to be self-teaching; a label would cost ~9-12px the header budget can't currently spare.
7. Home/+4th/Delta cluster: PASS. +4th -> "Delta+5 . home Ab", +4th again -> shortest-distance wrap, Home clears
   the delta and syncs the dropdown. Not crowded at 620 or 480, no clipping. Closes the "back to original key" ask.
8. Chart/bracket: PASS. Continuous bracket + double-barline section tags read noticeably cleaner than V2's
   border-bottom+::after patch; no seam or sub-pixel break at row wraps. No clipping at 620 or 480.

Not checked: real MIDI hardware/QWERTY note entry, actual audio/transport playback animation, touch targets,
screen-reader/keyboard-only navigation, Safari/Firefox, the photo-mode overlay, whether S.melodyExplicit correctly
freezes after an explicit toggle (code path read only, not exercised end-to-end).

Status: items 1 and 2 were fixed in the round-2 fix pass (see docs/decisions/ui-changes-v3.md); item 1 was then
explicitly accepted as a partial trade by the lead (see docs/v3/DECISIONS.md, "header-height trade accepted");
item 3 was fixed (lane grown 14px->22px with per-note dots); item 6 (rail labels) remains an open minor gap.
