# My Jazz Hands — visual design pass, 2026-12-19

## Research: what was studied, and what was taken from it

### are.na (https://www.are.na)
Visited live. Screenshots on file in this pass (not committed to the repo — see "Evidence" below).

- **Ground/ink**: pure black background, warm off-white ink (not pure `#fff`) for primary text, two steps of gray for secondary/tertiary text. No accent color anywhere in the chrome — color only appears inside user content (photos, embeds).
- **Lists as hierarchy, not boxes**: the "Are.na is a/b/c" statement is a plain lettered list (`a.`, `b.`, `c.`) with the letters in a quieter gray than the text — no bullets, no card borders, no background fill. Hierarchy comes from type weight and the letter being visually subordinate, not from a container.
- **A vertical stepper for "current step in a sequence"**: the "How it works" section (Capture → Arrange → Search → Connect → Network) is a plain vertical line with a dot per step; the active step's dot and label are full-brightness white, the rest are dimmed gray. No pills, no numbered badges, no background highlight — just one line, five dots, one brightness contrast.
- **Cards only where content is literally a card** (the channel grid, the quote block): a single hairline 1px border, generously rounded corners (~10–12px), no shadow, comfortable internal padding. Never used for navigation or controls.
- **Buttons**: small, modest padding, two states only — filled light (primary) and filled dark-with-border (secondary) — no third "ghost" style.
- **Breadcrumb-as-navigation** inside the product screenshot (`Are.na / Pierre Marteau / Commonplace`) — plain text, slashes, bold only on the current/last segment.
- **Rhythm**: very generous paragraph and section spacing; short paragraphs (2–4 lines) separated by full line-height gaps rather than packed text blocks.

### Design Systems International (https://www.designsystems.international)
Visited live.

- **A strict column grid with persistent hairline dividers**: full-height 1px vertical rules split the page into (usually 3) columns, carried through the header, the hero media row, and the work grid below. The grid itself is the structuring device — not boxes, not cards.
- **One huge type-scale jump**: small nav links (~14px) sit directly above a giant bold headline (~56–64px) with almost nothing in between. Hierarchy is carried by size contrast, not by weight or color steps.
- **Modules are indexed, not boxed**: every content block carries a small monospace "Index.00N" tag and a short hex-like id, set in a tiny mono type — a technical, systems-literate signature that never competes with the content next to it.
- **Full-bleed media, zero color in UI chrome**: photos/video run edge-to-edge with no padding; all interface color is monochrome (black/white/gray) — any color in the page comes only from the photographic content.

### What this pass takes from them, and what it deliberately does not
Taken: hairline dividers over boxes; a vertical dot-and-line stepper for "where are we in this sequence"; one dominant size jump for the single most important number on screen; lettered/numbered markers that stay visually quiet; generous rhythm between groups instead of borders around them.

Not taken (and why): neither site's literal palette, wordmark treatment, or grid proportions — MJH is an instrument read at a glance during live playing, not a marketing site read at leisure, so legibility constraints (chord-tone color coding, black/white key contrast, screen-reader labels) stay exactly as they are. Nothing here is a reskin of either site; both are translated into *structural* moves (fewer boxes, one clear size hierarchy, a line-based "current step" indicator) rather than copied surface style.

## The design goal, restated as constraints
1. Key centre → current chord → active ii–V–I step → next action on the keyboard must read as one continuous hierarchy, not four separate widgets.
2. Supporting controls (tempo, loop, key-shift, settings) must be visually quieter than they are now, without losing discoverability or any existing keyboard shortcut/ARIA label.
3. The spatial position of each piece of state must not move between playback states — nothing should reflow or jump bar to bar.
4. The dotted ii–V–I bracket and the melody lane must read as two distinct, separately-labeled systems, not as more marks in the same lane.
5. Pitch, chord-role color and black/white key contrast must be pixel-for-pixel unchanged from the already-verified V4 system (`docs/v4-design-hierarchy.md`, `docs/v4-verification.md`) — this pass changes layout, type and chrome, not the color-coding logic.
6. A visual sense of "done" or "verified" must never attach to the melody draft — the gate stays closed and the UI must keep saying so.

## Two directions

### Direction A — "Ledger" (chosen)
A calmer, text-forward reading of the current system: hairline rules replace bordered module boxes everywhere in the sticky header and the chart grid; the current chord becomes the one dominant size jump on the page (closer to the DSI headline move); the ii–V–I step becomes a small line-and-dot marker next to the chord (the are.na stepper move) instead of a bordered numeral badge; chart bars lose their individual cell borders in favor of a single baseline rule per 4-bar row, so a page of 36 bars reads as a ledger/score rather than a spreadsheet. Supporting controls (tempo, key, loop) sit in one unboxed toolbar row, separated only by thin vertical dividers.

**Why this one.** It directly answers "make the instrument the centre of attention" — removing ~30 visible borders per screen (one per bar, one per chord badge, one per header module) leaves only the chord, the step, and the keyboard with real visual weight. It costs nothing in the areas the brief protects (color-coding, contrast, screen-reader structure are untouched — this is a layout/typography/border pass over the same DOM and the same JS state).

### Direction B — "Grid" (documented, not implemented)
A bolder reading closer to DSI itself: a persistent full-height column grid (one column per beat, or one per 4-bar system) with hairline verticals running the full page height; the current chord set in a very large, page-dominating weight at a fixed position at the top of the stage, independent of which bar is playing; small monospace "index" tags (`Bar 014`, `A2 · Eb`) in place of the current boxed key/section chips.

**Why not chosen now.** It is a bigger structural change — a true full-height column grid under a 36-bar chart competes with the chart's own 4-bars-per-row rhythm and would need the chart layout re-derived from scratch rather than adjusted, which is a larger and riskier change to make in one pass without a design partner to react to it live. It is recorded here as the next direction to try if Direction A, once lived with, turns out not to be enough.

## Direction A, implemented: the system

- **Type scale**: unchanged ratio (4:3, base 16 — `--fs-1` … `--fs-7`), but the current chord now reliably renders at `--fs-chord` everywhere it appears as the primary focus (stage + info panel "Now"), and every secondary label drops one step versus its old size so the jump reads clearly.
- **Surfaces**: `--module-border` is gone from the sticky header; groups are separated by a 1px `--rule-1` vertical divider (`.divider`) with 10px of padding either side, not a box.
2 **Chart**: the per-bar cell border (`border-left`/`border-bottom` on `.bar`) is removed; a single 1px `--rule-1` rule sits under each 4-bar row (`.chart` itself), and the current bar is marked by a left accent rule + bold chord name rather than an inset box-shadow ring.
- **ii–V–I step marker**: `.stepmark` keeps its existing markup/ARIA (`aria-label` additions are untouched) but renders as a small dot-on-a-line rather than a bordered square badge, matching the group bracket below it so the two read as one continuous "you are here" device.
- **Melody lane**: gets a permanent small caption, `melody · draft, unreviewed` in `--ink-lo`, visible whenever `.chart.mel-on`, so the lane never reads as confirmed guidance — this is in addition to, not instead of, the existing Settings-panel note and the `melodycap` text.
- **Color**: unchanged. `--accent` (lime) stays the single reserved "now/playhead" color; chord-tone role colors, melody magenta, and the achromatic neutral ramp are untouched.
- **Motion / reduced motion / focus**: unchanged behaviour, re-verified in QA below.

## Decision
Direction A implemented in `app/style.css` (and the small amount of `app/index.html` / `app/src/chart.js` markup needed for the stepper and the melody caption). See the evidence section for before/after screenshots at 1440/1000/620px and the full playback QA pass.
