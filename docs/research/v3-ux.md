# V3 UX research: melody integration + return-to-original-key (ux-designer, T2, read-only)

Brief: `docs/v2/REQUEST.md` + owner transcript relayed in the spawn prompt (no `docs/v3/REQUEST.md` exists yet — this doc
treats the relayed owner transcript as the v3 request and cites it directly). Code read: `app/src/app.js`, `app/src/keyboard.js`,
`app/src/chart.js`, `app/index.html`. App served read-only on :8793, Chromium 1440×900, no interaction beyond opening the Settings
popover. Shots: `docs/research/shots-v3ux/` (idle_1440.png, settings_popover_1440.png, keygrp_closeup_1440.png). Current build has
**no melody loaded** for this song (`melrow` hidden, `hasMelody()` false), so the melody ring itself could not be screenshotted live —
all melody judgments below are from reading `keyboard.js`/`app.js` and the one song with a real melody is still to be recorded.

## Task 1 — melody integration

### What exists today
Melody is a third note-set drawn on the keyboard, same as chord/next: `keyboard.update({ now, next, pressed, melody, exactOctave })`
loops over `melody` and adds a `mel` class with a ring glyph (`melring` circle, `♪` label) to any key not already `on`. The toggle is
a checkbox in the Settings popover, `<label id="melrow" hidden><input id="melodyon"> Show melody</label>`, wired
`bind('melodyon','melodyOn', render)`, and the row is only un-hidden once `hasMelody()` is true (there is stored/recorded melody data
for this song). The popover (see `settings_popover_1440.png`) is a dense list of ~10 unrelated checkboxes (count-in, metronome click,
hear chord shapes, Roman numerals, preview, exact octave, announce to screen reader, chart photo, MIDI input…) with no visual grouping —
"Show melody" would sit lost among them, two clicks away (open `#morebtn`, then find the row), and it is **global**, not level-aware,
even though melody only matters pedagogically at levels 0–3 where the chord shape is 1–2 notes and the ear has room for a third line.

### Three options

**(a) Keep the ring, add a pre-emptive "upcoming melody note" indicator (like the existing next-chord preview)**
`nextInfo()`/`S.preview` already computes the next shape and draws it as a dashed outline (`next` class) ahead of time; the same
pattern — look ahead to the next `melody` entry whose `at` is within the current beat window, outline it — is a small, local addition:
one more lookahead array merged into `keyboard.update`, one more CSS class (e.g. `mel-next`, dashed ring instead of solid).
- Beginner: low cost, but a second "what's coming" signal (chord-next + melody-next) competing for attention on top of a keyboard that
  is already carrying root/3rd marks, badges, edge chips. Risk of exactly the clutter `learner-levels.md` warns about ("clutter that
  hides the form") for the one group (levels 0–3) that most needs melody.
- Intermediate/expert: useful — it is consistent with how they already read the keyboard for chord lookahead, so it is "free" to learn.
- Levels 1–4 specifically: at levels 0–3 the shape is 1 or 2 keys lit; a melody ring (plus now a *dashed* pre-emptive ring) has plenty of
  clean, unused keys to land on — this is the easiest level band for this option, not the hardest. It gets harder at level 8 (rootless
  voicings, 4+ keys lit) but that is out of scope for "start simple."
- Cost: low (half a day) — reuse `nextInfo`'s pattern, one keyboard.js branch, CSS.

**(b) A tiny 4-note contour glyph directly on the bar card (`chart.js`)**
Each `.bar` card has `barnum`, `chords` (chord name + Roman numeral per event), and a `foot` row with `glabel` (group label, e.g.
"ii–V–I · A♭") and `dots` (one `<i>` per beat — the "little underline" the owner is referring to). Bar height is 112px (124px under
720px), width ~190–230px in the 4-column grid at desktop widths (see `idle_1440.png`); the foot row already carries two lines of text/
dots in that space, so there is roughly 16–20px of vertical room left before the card has to grow. A 4-note contour (one tick per
beat, vertical offset ∝ scale degree, no pitch names) fits in a strip ~100×14px, replaceable *in place of* or stacked tightly above the
existing beat dots (same conceptual role — "what happens on beats 1–4 of this bar" — so merging them is more honest than adding a
third row).
- Beginner: strong fit — it answers "is there a tune here, and does it move up or down" without extra reading, and it is spatially
  tied to the chord it belongs to (no cross-referencing a strip or a keyboard).
- Intermediate: good — reading melodic shape against the ii–V–I group label in one glance is exactly the "see voice-leading between
  this chord and the next" need in `learner-levels.md`.
- Expert: low marginal value (they read notation already) but harmless and literally free once drawn (it's part of the card they
  already glance at).
- Levels 1–4: independent of level — the chart doesn't change per level, so this view is a constant "here's the tune" layer sitting
  above whatever chord-tone level is selected on the keyboard. That is actually a virtue: it decouples "what to play" (keyboard, level-
  gated) from "what the tune does" (chart, always on at low cost).
- Cost: medium — needs per-bar melody notes bucketed by beat (`melody.filter(n => n.at bar-relative)`), a small SVG/canvas sparkline
  per bar (36 of them), and it only draws anything once a song's melody is recorded, same gating as now.

**(c) A persistent mini melody strip under the sticky header, spanning the current phrase**
A new UI element, not reusing the keyboard or the chart. Shows e.g. 4–8 bars of melody as a continuous contour/staff-like strip.
- Beginner: redundant with (b) if (b) exists; on its own it's one more place to look (sticky header is already flagged **too tall** in
  `docs/research/v2-critique-ux.md` finding 1 — adding a new persistent strip fights that finding directly).
- Intermediate/expert: marginal benefit over (b) — a phrase-level view is nice but these learners already read the chart's groups.
- Levels 1–4: no particular benefit tied to level.
- Cost: high — new component, new vertical space exactly where the header-height critique already says there is none to spare, and a
  second source of truth for "where does the melody sit" alongside the chart.

### Recommendation
**Primary: (b), the per-bar contour glyph on the chart**, because it sits where the owner already reads the tune (sheet music is on
paper, chart is the "form" reference) rather than adding density to the already-busy keyboard or growing the sticky header. Combine
with **(a)** at low cost once (b) ships, restricted to **levels 0–3 only** (where the keyboard has the spare visual room
`learner-levels.md` implies — "no jargon, nothing that punishes," i.e. don't make the beginner's keyboard busier than it has to be) and
gated off by default above level 3. Do **not** build (c) — it directly contradicts the still-open header-height finding in the v2
critique.

### "Show melody" control
The current checkbox fails two of its own stated jobs: it is **buried** (inside a ~10-item unrelated settings list, two clicks deep)
and it is **not level-aware** even though melody is pedagogically tied to levels 0–3. Recommend replacing it with a small toggle pill
placed in the `ctl2` row next to the level stepper (`#levelprev`/`#levelface`/`#levelnext`, see `index.html` line 58–65) — e.g. a `♪`
icon pill, same visual language as the `loopchips`, that: (1) only renders once `hasMelody()` is true (same gating as today, so it
costs nothing when there is no melody data), (2) auto-suggests itself (not forces) off at level ≥ 4 with a one-line reason in its
title attribute ("melody is clearest at levels 1–4"), and (3) keeps the Settings-popover checkbox as a secondary route for
screen-reader/keyboard-only users who tab through Settings anyway — don't remove the old control, just stop treating it as the primary
one.

## Task 2 — "back to original key" control

### What exists today
`S.startKey` is set once at load (`S.uiKeyId = S.startKey = S.keyId`) and again every time the owner explicitly picks a key
(`selectKey` sets `S.startKey = id`), and `stopAndReset()`-style reset already restores it: `S.pendingKey = null; S.randNext = null;
S.keyId = S.startKey; … S.uiKeyId = S.keyId; applyKeyUi(); render();` (around line 609). So "stop" already returns to the
*last manually chosen* key, not necessarily the song's own key (A-flat) — `S.startKey` drifts to whatever the owner last picked, it
is not the owner's "suggested/song key." The owner's actual ask — a way back to the *song's own* key (A-flat) regardless of where a
chorus auto-change (`keyMode` fourths/semitone/random) has wandered to — has no existing control; only forward moves exist
(`−½`, `+½`, `+4th`, random-by-chorus).

### Design
Add a **"Home key" button** in `#keygrp`, after `+4th`: icon a stylized house/anchor or the text glyph `⌂` with label `Home`, title
`"Back to the song's own key (A♭)"`. It calls `selectKey(song.key)` — the same function every other key control already uses, so it
automatically inherits the existing immediate-vs-queued split:
- **While playing**: `selectKey` already queues (`S.pendingKey = id; S.pendingBar = nextBarLine()`) when the target differs from the
  current key and a chorus hasn't already queued one — i.e. it waits for the next bar line, same rule as picking from the `#key`
  dropdown or pressing `−½`/`+½`/`+4th`. No new logic needed.
- **While stopped**: `selectKey`'s `!transport.playing` branch applies immediately (`S.keyId = S.uiKeyId = id; S.pendingKey = null;`).
Button should be **disabled/hidden when already at `song.key` with no pending change** (`keyById(S.pendingKey ?? S.keyId).id ===
song.key`) so it doesn't sit there doing nothing after a reset, and should also **set `S.startKey = song.key`** so the next Stop
doesn't silently undo it (closing the gap described above).

### Placement on narrow screens
`#keygrp` is already four controls (`−½`, key select, `+½`, `+4th`) in a `role="group"` row; a fifth `.sq` button pushes width.
Cheapest fix: reuse the existing `w` (wide) class pattern already used on `+4th` vs the plain `.sq` buttons — make Home a `.sq` (icon
only, no text, same width as `−½`/`+½`) so it adds one icon-button's width, not a labelled button's. At ≤720px (where `.chart` already
reflows, see `style.css` line 303) consider collapsing `−½`/`+½` into a single "±" stepper if width is still tight — that's a bigger
change, flag it as a follow-up rather than bundling it with this task.

### Other small gaps noticed in the key controls while reading this
1. **No visible distinction between "the key I'm in" and "the key I'll be in at the next bar line."** `applyKeyUi()` sets
   `$('key').value = S.pendingKey ?? S.keyId` — the dropdown already jumps to the *pending* value, so mid-playback the owner sees the
   future key in the select before it has actually taken effect, with nothing marking it as "pending." A small dashed-outline state on
   the `#key` select (consistent with the "dashed = next" language already used for the next-chord preview and recommended melody-
   next ring in Task 1) would remove this ambiguity cheaply.
2. **`+4th` always moves up** (`shiftKey(5)`), there is no `−4th` / "back a fourth," so overshooting by a fourth (a one-button press)
   has no one-button undo — the owner has to use `−½` six times or pick from the dropdown. Given the owner explicitly asks about "how
   do I go back" after "plus the fourth," a `−4th` (or Alt-click on `+4th`) is a very small, high-value addition to bundle with the
   Home-key button.
3. **`keymode`/`keymode2` (chorus auto-change) and the manual key controls are visually identical weight** — nothing on screen says
   "the key you see now might change again automatically at the next chorus," which is exactly the confusion in the owner's "how do I
   get back to original" question when the drift was actually `keyMode: fourths/semitone/random`, not a manual move. Recommend the
   Home-key button's title text explicitly name this case ("back to A♭, including after an automatic chorus key change") so the single
   control also resolves that confusion rather than needing separate UI.

## Summary (6 lines)
1. Melody: build the per-bar contour glyph on the chart (`chart.js` bar `foot`, reusing the beat-dots space) as the primary view;
   add a pre-emptive dashed melody-next ring on the keyboard (same pattern as the existing next-chord outline) as a cheap add-on,
   auto-off above level 3; do not build a new persistent header strip (fights the open header-height finding).
2. Replace/augment "Show melody" with a `♪` toggle pill next to the level stepper in `ctl2`, shown only when `hasMelody()`, keep the
   Settings-popover checkbox as a secondary route.
3. Key-return: one `.sq` "Home" button in `#keygrp` after `+4th`, calling the existing `selectKey(song.key)` — it inherits the
   pending-at-bar-line-vs-immediate-when-stopped behaviour for free, and should set `S.startKey = song.key` so Stop doesn't undo it.
4. Other findings: no visual mark for "pending" key changes on the `#key` dropdown; no `−4th`/undo for an overshoot on `+4th`; chorus
   auto-key-change and manual key-change look identical, which is likely the actual source of the owner's "how do I get back" confusion.
