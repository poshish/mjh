# A visual design language, read from are.na and Design Systems International

> First study. The current rules are in `DESIGN-LANGUAGE.md`.

This is a dedicated reading of the two sites' real, signed-in/dynamic interfaces — built by stepping through two screen recordings the user made of their own are.na account and of Design Systems International's project pages, frame by frame, rather than the public marketing pages alone. It is organized as a design-language reference (tokens and rules), not as a narrative — use it to check any future MJH screen against a real, observed precedent rather than a remembered impression. Where MJH's own "Ledger" pass (`2026-12-19-visual-design-pass.md`) already applies one of these rules, that's noted inline.

## 1. Ground and ink
- **are.na**: true black (`#000`) page background everywhere, in every state observed (channel, profile, block detail, explore feed). Primary text is a warm off-white, never pure white. Two further steps of gray carry secondary text (captions, metadata labels) and tertiary text (timestamps, placeholder copy). No background tint, no gradient, no texture.
- **DSI**: also true black, but with harder-edged white (cooler, less warm than are.na's). Gray is used more sparingly — DSI prefers full black/white contrast and lets photographic color carry warmth instead.
- **Color is reserved, in both, for exactly one purpose at a time**: are.na's own app uses a single muted green fill on one highlighted index row (a "special/pinned" marker) — the only non-achromatic UI chrome observed anywhere in either recording. Everywhere else, color appears only inside user content (photos, video, pink hero gradients in DSI case studies). *MJH already follows this rule for musical state; this is independent confirmation it's the right rule, not a compromise.*

## 2. Typography and hierarchy
- Neither site builds hierarchy primarily from color or boxes. are.na leans on **type weight and one brightness step** (bold + full white vs. regular + dimmed gray); DSI leans on **one huge size jump** (small nav type directly beneath a headline roughly 4-5x larger, with almost no intermediate step).
- Both avoid a long ladder of in-between sizes. DSI's hierarchy is binary (small label / huge statement) more often than graduated.
- Captions and metadata run small and gray under or beside content, never competing with it: a thumbnail's filename, a block's added-by line, a column's "Info"/"View" header — all quiet, left-aligned, no emphasis.

## 3. Grid and layout
- **DSI**: a persistent tri-column grid with full-height hairline verticals, carried through the header, hero media, and the body — the grid is the layout, not a decoration on top of one. Content can span columns, but the dividers never disappear.
- **are.na**: a looser, implicit grid. Its clearest literal grid appears in a profile's four-column meta row (Info / View / Owned-by / Privacy, or Info / View / Collaborators / Appears-in depending on the page) — a single hairline rule under the column headers, no verticals between them. Below that, content is a masonry/flow grid, not a strict column grid.
- **Takeaway for MJH**: a light, single-row column grid (used already in the info panel's section headers) reads as "are.na"; a full-height persistent column grid (not adopted this pass) reads as "DSI" and is a stronger, more graphic statement — correctly set aside as Direction B.

## 4. Navigation and wayfinding
- **Breadcrumbs** (are.na, confirmed live on channel and block pages): `Root / Middle / Current`, separated by a plain slash. Root segment dimmed gray, middle segment(s) plain ink, current segment bold and full brightness. This is a hierarchy device, not a back-button.
- **Sibling tabs** (are.na's top nav: `Feed · Explore · Profile`) use a **middle dot**, not a slash, and the active tab is bold/full-bright while the others are dimmed — visually distinct from the breadcrumb's slash-hierarchy so a reader can tell "these are alternatives" from "this is a path" at a glance.
- **Selected-option marker**: in every real settings/filter list observed (View, Filter, Sort, Owned-by, Privacy), the active choice is marked by one small square dot to its left — nothing else changes (no bold, no fill, no pill). This is the single most consistent idiom across the whole are.na app. *MJH's `.stepmark` now uses an equivalent dot-based marker for the ii–V–I step; the same dot convention could later extend to the loop/key-mode/level selectors if the current approach (checkmarks/selected-state borders) is ever revisited.*
- **DSI's secondary nav** sits at the top of each grid column (`Work / Ideas`, `Information / Archive`, under the column's own header word) — navigation is addressed by *position in the grid*, not by a separate nav bar.

## 5. Lists and rows
- The dominant are.na list idiom, seen in a group's channel index and in a block's "Connections" panel: **rows grouped under a small muted header** (an alphabet letter, or a month like "July 2020"), each row a dark, slightly-rounded pill containing a name, a muted count, and sometimes a second linked name or small icon on the right. Rows have **no border between them**; separation is the header grouping plus a little vertical gap.
- Hover state on a row is a simple, low-contrast lightening of its fill — no border appears, no color shift, no icon change.
- A text metadata block (Added / Modified / By / Source, seen in the block-detail panel) is a plain two-column label/value list: label muted-gray and left, value white and right-aligned (or just bold), no rule between rows, no border around the block. *This is exactly MJH's existing `dl.keys` pattern — confirms it rather than changing it.*

## 6. Cards, shelves and media
- A **channel-of-channels "shelf"**: a label block (title, byline, count, timestamp) on the left, a horizontally-scrolling strip of thumbnails on the right, the whole shelf wrapped in one very-low-contrast hairline border. This is the one place are.na *does* box something for grouping, and it boxes the whole shelf once rather than each thumbnail inside it.
- Individual content cards in the plain grid view are **borderless** — just an image (any aspect ratio, true masonry) and one caption line below (filename or title, small, gray). The hairline-bordered, rounded-corner "card" look from the marketing site turns out to be used sparingly in the live app, mainly for compact text-only blocks (a black fill, centered text, byline below) sitting inside a grid of otherwise-borderless photo blocks.
- **Hover-to-reveal metadata**: at rest, a grid block shows only its image and caption. On hover, a scrim and a small panel fade in over the block — Name / Content type / File size as a label/value list, plus `Source` and `Connect →` buttons. The information is hidden until the user's attention is actually on that item.
- DSI's media is always **full-bleed** — no padding, no rounded corners, edge to edge within its grid column. Every image or video in DSI's work carries a tiny monospace corner tag (`DSI.TEA.IMG.195`) top-left, confirmed on both polished case-study hero media and informal in-page photos — it's a consistent system-wide signature, not a one-off case-study flourish.

## 7. Buttons and controls
- are.na uses exactly **two button styles**: a filled light/primary button (dark text on a light fill) and a filled-dark/bordered secondary button (light text, visible border, dark fill) — seen consistently as `Follow`/`Connect →`, `Source`/`Connect →`, and the marketing page's `Sign up`/`Download the app`. No ghost/text-only third style for primary actions — a plain text link (`Read case study →`, DSI) is used instead when an action is meant to feel lighter than a button.
- Pill-shaped suggestion chips (DSI's "I want to learn X" examples) use a **border only, transparent fill**, muted text — a third, quieter affordance reserved for suggestions/options rather than commands.
- A comment/input field (are.na's block detail) is a flat, borderless, slightly-lighter-than-background fill with muted placeholder text and a send icon that sits dim until there's text to send — confirms "flat fill over visible border" as the preferred input style in the live app, which MJH's existing `.pop`/settings inputs already lean toward.

## 8. Tabs and segmented state
- The `Connections / Comments` toggle on a block's detail panel is **underline-style**: both labels sit at the same weight and position, the active one gets a thin border/rule beneath it — no pill, no background swap. This is the plainest possible tab idiom and is consistent with the dot-marker philosophy above: state is shown by one small, consistent visual delta, never by re-coloring or re-shaping the whole control.

## 9. What DSI adds that are.na doesn't
- **Addressable, technical identity**: the `Index.00N` / `CLO.IDS.VID.007`-style codes are not just labels — on hover they resolve from a masked placeholder (`###`) to real digits in a small contextual menu (`View Details`, `View all assets for client/project`...). It's a deliberate "this is a systems-literate studio" signature: playful, slightly dense, closer to a professional tool's internal ID scheme than to editorial writing.
- **One dominant headline per screen**: DSI rarely has more than one huge statement visible at a time; everything else recedes to small type. are.na is more conversational and multi-register by comparison (several paragraph-weight statements can coexist).
- Read together, DSI reads as **confident and slightly performative** (a design studio selling its own systems thinking); are.na reads as **quiet and functional** (a tool people use for hours, where the chrome has to get out of the way). MJH's brief — "calmer, editorial, make the instrument the centre of attention" — points at the are.na reading, which is why "Ledger" (already implemented) draws mostly from are.na and treats DSI's addressable-ID language and full-height grid as a distinct, bolder alternative rather than blending the two.

## Summary table

| Aspect | are.na (live) | DSI (live) | MJH "Ledger" (this pass) |
|---|---|---|---|
| Ground | true black, warm off-white ink | true black, cooler white | unchanged (achromatic ramp) |
| Hierarchy device | weight + one brightness step | one huge size jump | chord stays the one dominant size; key-centre line dimmed |
| Grid | implicit, one hairline row for meta | persistent full-height tri-column | single hairline rules, no full-height grid |
| Active-state marker | small dot, left of label | — | stepmark: small filled dot |
| Lists | grouped rows under muted header, no inter-row borders | — | `.isec` sections: hairline divider instead of boxed card |
| Cards | borderless in-grid; hairline only for a "shelf" | full-bleed, no card at all | chart bars: borderless, single row rule |
| Color | one reserved semantic use (not decorative) | zero in chrome, all in content | unchanged: accent reserved for "now", role colors unchanged |
| Identity device | none beyond breadcrumbs | `Index.00N` addressable codes | not adopted (kept for a possible Direction B) |
