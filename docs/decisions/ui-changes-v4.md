# UI changes, V4 (developer, T2). Implements `docs/research/v4-design-hierarchy.md`'s four scoped fixes exactly, no further redesign.

## 1. Active-chord-within-group fill
`style.css` `.chord.now`: replaced the 2px lime `box-shadow` underline with `background: var(--ink-hi)` (the
system's one "selected/on" fill token) + a 1px `outline: 1px solid var(--on-color)` hairline frame (so the cue
survives grayscale/CVD simulation as a shape change, not just a colour swap) + `.cname`/`.rn`/`.rnalt` recoloured to
`var(--on-color)` (black) so text stays legible on the light fill. `.keylab` (key-centre label) and `.lane-b`
(group bracket) are untouched, as scoped — they stay the quiet, stable per-group visual the owner asked to keep.

**Deviation from the doc**: the doc's CSS referenced `.chord.now .ca, .chord.now .cq` — those classes don't exist in
the actual DOM (`chart.js` only emits `.cname`/`.rn`/`.rnalt` per chord cell, confirmed by reading the chord-cell
build loop). Dropped the `.ca`/`.cq` selectors; `.cname` alone covers the chord name text.

Verified in a real browser (Playwright/Chrome, 1024×900 and 1280×900): the active chord (e.g. `Fm7` at bar 1) is
the only filled, outlined cell in its row and visibly pops against its unfilled neighbors, including the dashed
`.chord.next` preview box in the adjacent group — see screenshot crop, bar 1 vs. bar 2.

## 2. Melody "press here" cue — gradient, not flat fill
`keyboard.js`: added an SVG `<linearGradient id="mel-press">` to the existing `defs` block (three stops — 95%→45%
opacity over the lower half, 45%→0% over the upper half, per the doc's "don't wash out the bottom" reasoning), right
after the per-role hatch patterns. `style.css`: `.key.mel:not(.on) .body { fill: url(#mel-press); }` replaces the old
flat `fill: var(--mel)`.

Left untouched, confirmed still working: `.key.mel .melring` (solid ring, verified) / `.key.mel.mel-guess .melring`
(dashed ring, guess) draw on top of the gradient unchanged; `.key.on .body, .key.mel .body { stroke: var(--on-color)
}` (the pressed-state stroke); the solid role-color fill `.key.on .body` paints over the same rect the instant the
key is pressed, same class-toggle mechanism as before.

Verified in Chrome: a melody target key (Ab) shows the gradient — solid pink at the key's base, fading to transparent
near the top where the ♪ glyph/ring sits — and the solid ring is now higher-contrast against the darker (less pink)
area behind it, as the doc predicted.

## 3. Guessed-melody dashes no longer chain into one line
Root cause confirmed exactly as the doc describes: `.meln.guess` was a `border-top: 3px dashed`, i.e. one
continuous border run across the lane, with no per-note gap guarantee — adjacent guess notes' dash phases lined up
and read as one unbroken dotted line.

Fix (took the doc's full proposal, not the simpler fallback): every melody note is now its own boxed capsule with a
real gap on both ends, independent of dash-phase alignment.
- `chart.js` `paintMelody()`: the inline inset changed from `left: ${left}%; width: calc(${width}% - 2px)` to
  `left: calc(${left}% + 1.5px); width: calc(${width}% - 3px)` — each note's own box is now inset 1.5px from its
  computed onset/duration rect on both sides (3px combined), so neighboring notes can never share a pixel edge.
- `style.css`: `.meln` → `height: 4px; border-radius: 2px` solid capsule (was a 3px flat bar with square corners).
  `.meln.guess` → `border: 2px dashed var(--mel); border-radius: 2px; height: 8px` (own-element dashed outline,
  its own corners — not a `border-top` on a shared baseline). This is the doc's "simpler fallback" geometry
  (no CSS mask), chosen over the `mask-image: repeating-linear-gradient` version: it gets the same correctness
  guarantee (every dash pattern starts fresh at its own element's corner) with far less risk of a browser-specific
  mask/stacking bug, and the doc explicitly offered it as an equally-correct option.
- `.meldot`/`.meldot.guess` (onset dots): unchanged, as scoped — they were already discrete circles, not a line.

Verified in Chrome: screenshotted bar 5 (6 consecutive guess notes, dashed) at 2x zoom — each note is now a visibly
separate short dashed capsule with a real gap before the next one, not a continuous dotted rule. The solid/dashed
verified-vs-guess distinction is unchanged.

## 4. +4th / Chorus:+4th legibility
`index.html`: the ±4th buttons were already siblings of the Chorus `<select>` inside `.ctl1`, but in two separate
unframed wrappers. Moved the Chorus control (`#keymode` + its `<label>`) inside the existing `.keygrp.module
data-label="Key"` frame, added two `.keydiv` vertical dividers (one after `+½`, one before the Chorus control) and
one `↻` glyph (`.kmode-icon`) — the only repeat-glyph in the module, applied only to the recurring control, exactly
per the doc's "one new icon, no inventory" rule. The one-time buttons (±½, ±4th, Home) get no icon.

**Kept the `.kmode` class** on the relabeled Chorus `<label>` (`class="kmode-inline kmode"`) in addition to the new
`kmode-inline` class — the doc's snippet dropped the old `.kmode` class, but `style.css` already has a responsive
swap keyed on it (`@container col (max-width:599px) { .kmode { display:none } }` and `@media (min-width:1100px) {
.ctls .kmode { display:none } .kmode2 { display:flex!important } }`, where `#keymode2` is a second, pre-existing
copy of the same control living in the Settings popover for narrow/wide extremes). Dropping `.kmode` would have
left the merged control permanently visible in the header at all widths, fighting that existing swap and
duplicating the control with Settings' `#keymode2` at ≥1100px viewport width. This is a deviation from the doc's
literal HTML, done to not break pre-existing responsive behavior the doc didn't mention — flagging for the
visual-designer/critic in case the swap-to-Settings-at-desktop-width behavior is itself something the owner wants
reconsidered (at ≥1100px viewport, the merged Key module the owner can see no longer contains a Chorus control at
all; it's one click away in Settings). I did not change that swap — out of scope for this round.

`app.js` `paintKeyDelta()`: added the `pending` branch exactly as specced — `S.pendingKey !== null` drives both the
text (`"... · at next bar"` appended) and a `.pending` class toggle on `#keydelta`. `style.css`:
`.keydelta.pending { color: var(--ink-hi); border: 1px dashed var(--ink-hi); padding: 0 4px; border-radius: 2px }`
reuses the existing dashed "next, not yet" language from `.chord.next`/`.key.next`, as the doc intended.

Verified in Chrome at 1024×900 (the width where `.kmode` is visible in the header, not swapped to Settings):
pressed Play, then `+4th` mid-song — `#keydelta` immediately shows a dashed-outlined box reading `Δ+5 · home A♭ ·
at next bar`, visibly distinct from the plain (no border) state before the click.

## Verification
- `cd app && node --test tests/*.test.mjs`: 48 pass, 3 fail — all 3 failures are in `melody.test.mjs`, pre-existing
  and expected per the task brief (its data is mid-replacement by another agent; not touched here, confirmed no
  `melody.test.mjs` or `all-the-things-you-are.json` edits were made).
- Build: `node build.mjs` requires `esbuild`, which cannot execute from `/mnt/user-data/outputs` (that mount is
  `nosuid,nodev` — a FUSE/rclone mount — so the downloaded `esbuild` binary gets `EACCES` on spawn). Built instead
  by copying the `app/` source to a scratch dir under `/tmp`, installing `esbuild` there, and running `node
  build.mjs` from the scratch copy; the build succeeded (`dist/jazzhands.html`, 485 KB) and the resulting
  single-file bundle was used for all Playwright verification above. The built `dist/jazzhands.html` was copied
  back into `app/dist/`. No `node_modules` directory was left in the real `app/` tree.
- Playwright screenshots (Chrome, `--no-sandbox`, served via `python3 -m http.server` against the built bundle) at
  1280×900, 1024×900, and 420×800 — confirmed all four fixes render correctly and the 420px-wide layout (where
  `.kmode` is hidden by the pre-existing narrow-container rule) isn't broken by the new dividers/icon markup.

## Known gaps / flags
- The `.kmode`/`.kmode2` desktop-width swap (item 4 above) means the "grouped under one frame" fix is only visible
  in the header between roughly 600px and 1099px viewport width; at ≥1100px the Chorus control still lives in
  Settings, separate from the ±4th buttons. Flagging for visual-designer/critic — fixing that would mean touching
  the responsive swap itself, which is beyond this round's scope.
- Did not touch `app/src/voicing.js` (off-limits per the developer role) or any melody data/`melody.test.mjs` (owned
  by the parallel data-correction agent), per the brief.
