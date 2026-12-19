# V4 design hierarchy — four scoped fixes

Role: visual-designer, T2, design-research mode. Status: **proposal**. No app code changed here — a developer implements this
next. Scope is exactly the four problems below; nothing else in the Console system (docs/v3/DESIGN-SYSTEM.md) is touched.

Files read: `harness/roles/visual-designer.md`, `docs/v3/DESIGN-SYSTEM.md`, `app/style.css`, `app/src/chart.js`,
`app/src/keyboard.js`, `app/index.html`, `app/src/app.js`.

All four fixes stay inside the existing token set (`:root` in `style.css`) — no new chromatic token is introduced except where
stated, and the house rule holds throughout: **color is never the only signal.**

---

## Problem 1 — three-level hierarchy for a 2-5-1 / 6-2-5-1 key-center group

### What exists now
- **(a) Key-center label**: `.keylab` — mono 12, 700, `--ink-mid`, text `"KEY " + zoneName`. Lives in lane A of the zone's first
  bar cell. Code: `chart.js` lines 73–75, CSS line 343.
- **(b) Group bracket**: `.lane-b::before/::after` — a 1px `--rule-3` horizontal line + end-ticks across the group's cells,
  turning 2px `--accent` (lime) only while the group holds the playhead (`.active-group`). CSS lines 346–356.
- **(c) Active chord**: `.chord.now` — `box-shadow: inset 0 -2px 0 var(--accent)`, i.e. a 2px lime underline on the chord's own
  cell. CSS line 364.

### The gap
(a) and (b) already work and are intentionally quiet (the spec's own rule: zones carry no color, §2.2). But (c) is also just a
thin 2px line — visually in the same family as the group bracket's line and barlines — so "which chord, right now, inside this
outlined group" does not jump out. The owner's ask ("rolling core got a white background") is correct: the *active chord* needs
a fill, which nothing else at L4/L5 currently uses (per the hierarchy table in DESIGN-SYSTEM.md §8, fill is reserved for state,
and this is exactly a state).

### Proposal
Keep (a) and (b) exactly as they are — they are already a stable, consistent, per-group visual that doesn't change per chord,
which is what the owner asked to preserve. Change only (c):

```css
/* Problem 1(c): the active chord gets a fill, not just a line. Replaces .chord.now's box-shadow-only treatment. */
.chord.now {
  background: var(--ink-hi);              /* #F2F2F2, the system's one "selected/on" fill (DESIGN-SYSTEM.md §2.2) */
  box-shadow: none;                        /* drop the old underline: the fill is the new cue */
}
.chord.now .cname, .chord.now .ca, .chord.now .cq { color: var(--on-color); }  /* #000 text on the light fill, kept legible */
.chord.now .rn, .chord.now .rnalt { color: #000; opacity: .72; }               /* Roman numeral stays readable on white */
```

Why `--ink-hi` (white) and not `--accent` (lime): lime is reserved app-wide for *playhead/time* (DESIGN-SYSTEM.md principle 3 —
"one reserved accent: lime = the playhead"), and it already marks the active *group* bracket and the active *beat*. Reusing it
for the active *chord* would collapse two different levels (group vs. chord) onto one hue, which is the opposite of what's being
asked for. `--ink-hi` is the system's existing "selected / on, not time" fill (used for loop chips and the stopped cursor bar,
§2.2's role table), so this is consistent reuse, not a new meaning.

Non-color cue beyond the fill itself: the fill is a *shape change* (the whole cell becomes a filled card, corners square per
§7), not a color swap alone — so it reads under grayscale/CVD simulation as "this cell is a different kind of object," which
satisfies the house rule. Add one more belt-and-suspenders cue so a colorblind learner never relies on luminance alone:

```css
.chord.now { outline: 1px solid #000; outline-offset: -1px; } /* a hairline frame at the fill's own edge, visible even if fill≈bg at low contrast settings */
```

**Resulting three-level read, outside→in:**
1. `KEY E` — mono 12 ink-mid text, quiet, names the zone.
2. A 1px rule-3 bracket with down-ticks spans the whole ii–V–I group — unchanged, stable, never re-colored per chord.
3. The one chord sounding now is a solid white card inside that bracket — the only filled cell in the row — so at a glance:
   "we're in E, here's the whole ii–V–I shape, and THIS is where we are in it."

Contrast check: black text (`--on-color`) on `--ink-hi` `#F2F2F2` = 17.7:1 (already in the DESIGN-SYSTEM.md §2.4 table) — passes
WCAG AAA. No collision with the 8-role keyboard colors: this fill only ever appears on a **chart chord-name cell**, never on a
keyboard key, so it can't be mistaken for a role swatch (role colors are reserved for the keyboard + 8px chart swatches per §2.3).

---

## Problem 2 — melody "press here" cue: gradient instead of flat fill

### What exists now
`keyboard.js` line 234: `.key.mel:not(.on) .body { fill: var(--mel); }` — a flat `#FF5CC8` fill over the entire key body rect
when a melody target is shown but not yet pressed. This is the only flat chromatic fill used on an *idle* key anywhere in the
keyboard system (every other idle-key cue in DESIGN-SYSTEM.md §5 is a stroke/outline/ring, reserving fill for *pressed* states),
so it visually outranks the role-color fills that only appear once a key is actually pressed — which is the "competes with the
role colors" complaint.

### Proposal
Replace the flat fill with a **linear gradient, opaque at the bottom of the key and fully transparent at the top**, attached
as an SVG `<linearGradient>` so it can sit under the existing ring/dashed-ring verified/guess cue without replacing it.

**Gradient defs** (added once, beside the existing hatch-pattern defs in `keyboard.js`'s `defs` block, around line 81):

```js
// Problem 2: a vertical "press here" gradient for melody keys, replacing the flat --mel fill.
// Solid at the key's base, fading to nothing toward the top, so it reads as a cue without
// competing with a role-color fill once the key is actually pressed.
const melGrad = el('linearGradient', { id: 'mel-press', x1: 0, y1: 1, x2: 0, y2: 0, gradientUnits: 'objectBoundingBox' }, defs);
el('stop', { offset: '0%',  'stop-color': 'var(--mel)', 'stop-opacity': 0.95 }, melGrad);
el('stop', { offset: '55%', 'stop-color': 'var(--mel)', 'stop-opacity': 0.45 }, melGrad);
el('stop', { offset: '100%','stop-color': 'var(--mel)', 'stop-opacity': 0 }, melGrad);
```

Three stops, not two: a flat 0%→100% linear fade reads as "weak color" everywhere, including near the bottom where it should
read as solid/confident. The 55% midpoint stop keeps the bottom third visually close to full `--mel` strength (0.95→0.45 over
the lower half) and only the top half does the heavy fading (0.45→0 over the upper half) — so the cue still reads as "press
near the bottom of this key," not as a uniformly washed-out tint.

**CSS change** (replaces the flat-fill rule at style.css line 234):

```css
.key.mel:not(.on) .body { fill: url(#mel-press); }
```

**Keeps intact, unchanged:**
- `.key.mel .melring` (solid ring, verified) and `.key.mel.mel-guess .melring` (dashed ring, guess) — style.css lines 235, 239 —
  still draw on top of the gradient exactly as before; the ring sits near the key's upper third (`cy: degY - 6`), which is
  now the *most transparent* part of the gradient, so the ring gets more contrast against the dark key body behind it, not less.
- `.key.on .body, .key.mel .body { stroke: var(--on-color); stroke-width: 2; }` (line 230) — the pressed-state stroke is
  unaffected; it draws on the `.body` rect regardless of what fill is behind it.
- The role-color fill that replaces this gradient the instant the key is actually pressed (`.key.on .body` paints solid role
  color over the same rect) — no change needed there; a gradient `fill` and a solid `fill` on the same element already just
  swap via the class toggle that exists today.

One addition for the colorblind/low-vision backstop the house rule requires (a gradient alone is a lightness cue, which is
*allowed* per DESIGN-SYSTEM.md's own rules since it's not the sole signal — the ♪ glyph + note name already present per §2.2
remain the non-gradient, non-color cue): no change needed here, the glyph/name already satisfies it, just confirming it isn't
accidentally dropped when the fill rule changes.

---

## Problem 3 — the "one continuous dotted line" bug in the melody lane

### Root cause (confirmed in code)
`style.css` lines 369–374:

```css
.meln { position: absolute; height: 3px; background: var(--mel); border-radius: 0; transform: translateY(-50%); }
.meln.guess { background: transparent; border-top: 3px dashed var(--mel); height: 0; }
.meldot { position: absolute; width: 7px; height: 7px; border-radius: 50%; background: var(--mel); transform: translate(-50%, -50%); }
.meldot.guess { background: transparent; border: 2px dashed var(--mel); }
```

`.meln.guess` is a `border-top: dashed` with `width: calc(${width}% - 2px)` set inline per note (`chart.js` line 196) — the
`-2px` was meant to create separation, but CSS dashed borders don't guarantee a gap exactly at the segment's own two ends (the
dash pattern tiles from the border's start with no end-cap control), so when ~33 of 39 notes are `guess` and sit edge-to-edge
or near-edge-to-edge across a phrase, the dash phase of one note's border frequently lines up with the next note's, and zoomed
out they read as one unbroken dotted line with no visible note boundaries — exactly the owner's complaint.

### Proposal: discrete per-note marks, not a border-line
Stop drawing guess notes as a `border-top` (which has no concept of "this segment", only "this element's edge"). Draw every
melody note — guess or sourced — as a **capsule shape with a real gap carved out of its own geometry**, so adjacent notes can
never visually fuse regardless of dash-phase alignment.

```css
/* Problem 3: replace border-top dashed lines with discrete note capsules that always have a visible gap
   at both ends, independent of dash-phase alignment between adjacent notes. */
.meln {
  position: absolute; height: 4px; border-radius: 2px; transform: translateY(-50%);
  background: var(--mel);
  /* real gap at each end: the element's own box is inset from the onset/duration rect chart.js already computes */
  left: calc(var(--x) + 1.5px);
  width: calc(var(--w) - 3px);               /* was `calc(${width}% - 2px)`: now always ≥3px short on both sides combined */
}
.meln.guess {
  background: transparent;
  border: none;
  /* a dashed OUTLINE of the whole capsule (not a border-top), so the dash pattern starts fresh at each note's own corner */
  box-shadow: inset 0 0 0 2px var(--mel);
  -webkit-mask-image: repeating-linear-gradient(90deg, #000 0 4px, transparent 4px 7px);
  mask-image: repeating-linear-gradient(90deg, #000 0 4px, transparent 4px 7px);
}
```

If the masked-dash approach is more than the developer wants to take on this round, the simpler and still-correct fallback is:
**don't try to dash the fill at all — dash only the capsule's outline via `border` on an element sized to the note's own rect**
(not full-bleed to the cell edge), which already fixes the bug because each `border` starts its own dash phase at its own
element's corner:

```css
/* simpler fallback: per-note dashed outline, own element, own corners — never spans into the next note */
.meln.guess { background: transparent; border: 2px dashed var(--mel); border-radius: 2px; height: 8px; }
```

Either way, the two things that must both be true:
1. **Every note is its own element with its own box**, inset from both the cell edge and the next note's box (minimum 3px
   total horizontal gap — already achievable: `chart.js` line 196 just needs the inset bumped from `-2px` to `-3px` combined
   with a `left` inset, shown above as `var(--x) + 1.5px` / `var(--w) - 3px`).
2. **No dash pattern is a `border-top` run across a shared baseline.** A `border-top` has no "this is one note" boundary; an
   outline/mask on the note's own bounded box does.

**Onset dot** (`.meldot` / `.meldot.guess`, lines 373–374) is unaffected — it was already a discrete circle per note, not a
line, and circles 7px apart with 7px diameters already have a visible gap. No change needed there; it's the capsule/border-top
that needs the fix.

**Result:** zoomed out, a phrase of mostly-guess notes now reads as a row of short rounded dashed-outline capsules with visible
gaps between them (a piano-roll), not a single horizontal dotted rule. The verified/guess distinction (solid fill vs. dashed
outline) is unchanged, per the house rule that this must stay non-color-dependent.

---

## Problem 4 — "+4th" (one-time) vs. "Chorus: +4th" (recurring) need to read as different mechanisms

### Confirmed: the mechanism is already correct, this is purely a legibility problem
`app.js`: `shiftKey`/`selectKey` (lines 491–504) apply **once**, immediately if stopped or at `nextBarLine()` if playing.
`chorusNextKey` + `S.keyMode === 'fourths'` (lines 139–143, checked again at line 130) is a **recurring** mode that keeps
advancing a fourth every chorus until the mode is turned off. `S.pendingKey`/`S.pendingBar` (lines 31–32) already track a
queued one-time change. The gap is purely visual: in `index.html`, `.keygrp` (the ±½/±4th/Home buttons, line 34) and `.kmode`
(the Chorus select, line 45) are two separate sibling `<div>`s inside the same `ctl1` row — adjacent, but with no shared visual
language saying "these two things both change the key, one does it once, one repeats."

### Proposal (a): group them under one shared frame with a "once vs. repeating" icon pair
Wrap both in a single module frame (the system already has a module-framing convention — `data-label` + 1px `--rule-3` box,
DESIGN-SYSTEM.md §8 L2) instead of two separate unframed `.grp` rows:

```html
<!-- Problem 4(a): one module frame around both the one-time buttons and the recurring toggle,
     so proximity + a shared frame says "these both affect the key" -->
<div class="grp keygrp module" data-label="Key" role="group" aria-label="Key">
  <button id="keydown" class="sq" ...>−½</button>
  <select id="key" ...></select>
  <button id="keyup" class="sq" ...>+½</button>
  <span class="keydiv" aria-hidden="true"></span>              <!-- NEW: 1px --rule-2 vertical divider, 16px tall -->
  <button id="key4d" class="sq" ...>−4th</button>
  <button id="key4" class="sq w" ...>+4th</button>
  <button id="keyhome" class="sq" ...>⌂ Home</button>
  <span id="keydelta" class="keydelta mono"></span>
  <span class="keydiv" aria-hidden="true"></span>              <!-- NEW -->
  <label class="kmode-inline" title="What happens to the key each time the whole tune loops round">
    <span class="kmode-icon" aria-hidden="true">↻</span>        <!-- NEW: "repeating" glyph, shared visual language -->
    <select id="keymode" aria-label="Key on each chorus">
      <option value="fixed">Chorus: stay</option>
      <option value="fourths">Chorus: +4th</option>
      <option value="semitone">Chorus: +½</option>
      <option value="random">Chorus: random</option>
    </select>
  </label>
</div>
```

```css
.keydiv { width: 1px; height: 16px; background: var(--rule-2); margin: 0 4px; align-self: center; }
.kmode-inline { display: inline-flex; align-items: center; gap: 4px; }
.kmode-icon { font-size: 13px; color: var(--ink-lo); }    /* ↻ sits to the left of the select, reads as "this one repeats" */
```

The one-time buttons (`±½`, `±4th`, `Home`) get **no icon** (their shared visual language is simply "a button you press once");
the recurring control gets the **only** ↻ glyph in the module, so the single new icon is the entire "once vs. repeating"
vocabulary — no icon inventory to maintain, no new meaning added to the icon system in DESIGN-SYSTEM.md §6 beyond one glyph.
This keeps everything inside the existing KEY module (no new chrome), per the brief's constraint.

### Proposal (b): an on-screen "applies now / applies at next bar" cue while a change is pending
Today `paintKeyDelta()` (app.js lines 464–469) always shows the *target* key in `#keydelta`, whether it's already applied or
still queued (`shownId = S.pendingKey ?? S.keyId`) — so there's no visible difference between "the key is X" and "the key is
about to become X at the next bar line." Make the pending state visually distinct, using `S.pendingKey`/`S.pendingBar` that
already exist:

```js
// Problem 4(b): paintKeyDelta — show a distinct "pending" state while S.pendingKey is queued.
function paintKeyDelta() {
  const pending = S.pendingKey !== null;
  const shownId = S.pendingKey ?? S.keyId;
  const shift = shiftFor(song, keyById(shownId));
  const sign = shift > 0 ? '+' : shift < 0 ? '−' : '±';
  const base = shift === 0 ? `home ${keyLabel(keyById(song.key))}` : `Δ${sign}${Math.abs(shift)} · home ${keyLabel(keyById(song.key))}`;
  $('keydelta').textContent = pending ? `${base} · at next bar` : base;   // NEW: words, not just a hover tooltip
  $('keydelta').classList.toggle('pending', pending);                     // NEW
  $('keyhome').disabled = shownId === song.key;
}
```

```css
/* Problem 4(b): a pending key change gets the system's existing "not yet, but about to" language —
   the same dashed ink-hi treatment already used for NEXT chord/key everywhere else (DESIGN-SYSTEM.md §2.2/4.5/5) */
.keydelta.pending { color: var(--ink-hi); border: 1px dashed var(--ink-hi); padding: 0 4px; border-radius: 2px; }
```

This reuses the dashed = "next, not yet" language the rest of the system already uses for the NEXT chord in the chart and the
NEXT key preview on the keyboard (§2.2's "Next chord tone" row, §4.5), so a learner who already knows that convention reads
"dashed outline on the key readout" as "this hasn't happened yet" without learning a new symbol. The word "at next bar" is the
concise on-screen (not hover-only) cue the brief asked for; it disappears the instant the bar line passes and `S.pendingKey`
clears (existing logic, app.js line 114), at which point `.pending` is removed and the delta reads as a plain, already-applied
value again.

**What stays a tooltip only:** the existing `title="Key. A change while playing starts at the next bar."` on the `<select>`
(index.html line 38) can stay as supplementary hover detail — it's not the primary cue anymore, `#keydelta`'s pending state is.

---

## Summary of files touched (for the developer, not done here)
- `app/style.css`: `.chord.now` (Problem 1), `.key.mel:not(.on) .body` (Problem 2), `.meln`/`.meln.guess` (Problem 3), new
  `.keydiv`/`.kmode-inline`/`.kmode-icon`/`.keydelta.pending` (Problem 4).
- `app/src/keyboard.js`: add the `mel-press` `linearGradient` to the existing `defs` block (Problem 2).
- `app/src/chart.js`: adjust the inline `left`/`width` inset on `.meln` from `-2px` to the `-3px`-combined scheme (Problem 3).
- `app/index.html`: wrap `.keygrp` + `.kmode` with dividers and the ↻ icon (Problem 4a).
- `app/src/app.js`: `paintKeyDelta()` — add the `pending` branch and class toggle (Problem 4b).

No melody *data* is touched (per the brief); no token in `docs/v3/DESIGN-SYSTEM.md` §2.1 is added or renamed, only reused.
