# A portable design language, read from are.na and Design Systems International

**For any project, not just this one.** This is a reusable design-system reference —
principles, tokens and patterns — distilled from the real, signed-in/dynamic interfaces
of two live products: are.na (a research/archiving tool) and Design Systems
International, a design studio's own site. It was built by stepping frame-by-frame
through screen recordings of both products in actual use, not from their marketing pages
or from memory. Nothing here names or depends on any particular project's code, so a
team evaluating a fresh interface, or deciding whether to redesign one, can use it as a
checklist against two different, well-executed real-world answers to the same questions.

**How to use this doc**: read §1–8 as a set of *options observed in the wild*, not rules
— each aspect shows what are.na chose, what DSI chose, and why they differ. §9 is a
decision framework for picking a direction. §10 is a token starter-set you can adapt.
§11 is a list of anti-patterns both products avoid, which are a cheap, high-value set of
defaults regardless of which direction you pick.

## 1. Ground and ink (background + text color)

- **are.na**: true black (`#000`) everywhere, in every state. Primary text is a warm
  off-white, never pure white. Two further gray steps carry secondary text (captions,
  metadata labels) and tertiary text (timestamps, placeholders). No background tint, no
  gradient, no texture, anywhere.
- **DSI**: also true black, but with a cooler, harder-edged white. Gray is used more
  sparingly — DSI prefers hard black/white contrast and lets photographic content carry
  whatever warmth exists, rather than warming the UI chrome itself.
- **Color is reserved for exactly one purpose at a time, in both products.** are.na uses
  a single muted green fill on one highlighted row (a "pinned/special" marker) — the
  *only* non-achromatic UI chrome observed anywhere, in either product, across both
  recordings. Everywhere else color appears only inside user content (photos, video,
  gradients in case studies). This is the single strongest, most consistent finding in
  this whole study: **pick one semantic meaning for color in your interface chrome, use
  it nowhere else, and let content carry the rest.**

## 2. Typography and hierarchy

- Neither product builds hierarchy primarily from color or from boxes.
- **are.na's approach**: weight + one brightness step (bold and full-bright vs. regular
  and dimmed). A small, flat toolkit — most of the UI only ever needs two states.
- **DSI's approach**: one huge size jump — small navigation type sits directly beneath a
  headline roughly 4–5× larger, with almost no intermediate step. Hierarchy is often
  binary (small label / huge statement) rather than graduated.
- Both avoid a long ladder of in-between sizes. If your type scale has five or six steps
  all in active use on one screen, neither of these real products would support that
  choice — pick fewer, more decisive jumps.
- Captions and metadata run small and gray, left-aligned, never competing with the
  content they describe, in both products.

## 3. Grid and layout

- **DSI**: a persistent tri-column grid with full-height hairline verticals, carried
  through the header, hero media and body alike — the grid *is* the layout, not a
  decoration over one. Content can span columns, but the dividers never disappear.
- **are.na**: a looser, mostly implicit grid. Its clearest literal grid is a profile
  page's four-column metadata row (e.g. Info / View / Owned-by / Privacy) — one hairline
  rule under the column headers, no verticals between them. Below that, content flows as
  masonry, not a strict column grid.
- **Takeaway**: a light, single-row column grid (a hairline under section headers, no
  full-height verticals) reads as quiet and are.na-like. A full-height persistent column
  grid is a stronger, more graphic, more "this is a designed system" statement — closer
  to DSI. Neither is more correct; they signal different things about the product.

## 4. Navigation and wayfinding

- **Breadcrumbs** (are.na): `Root / Middle / Current`, plain slash separators. Root
  dimmed, middle plain, current bold and full-bright. A hierarchy device, not a
  back-button.
- **Sibling tabs** (are.na's top nav): a middle dot, not a slash — deliberately distinct
  from the breadcrumb's slash so a reader can tell "these are alternatives" from "this is
  a path" at a glance, using punctuation alone.
- **Selected-option marker** (are.na, every settings/filter list observed: View, Filter,
  Sort, Owned-by, Privacy): a small square dot to the left of the active choice — nothing
  else changes. No bold, no fill, no pill. This is the single most consistent idiom in
  the whole product and is cheap to copy: **one small, fixed-position marker, reused
  everywhere a single choice is selected from a list**, beats a different treatment per
  control.
- **DSI's secondary nav** sits at the top of each grid column (e.g. `Work / Ideas` under
  that column's own header) — navigation addressed by *position in the grid* rather than
  a separate nav bar. This only works if you already have a strong persistent grid (§3).

## 5. Lists and rows

- are.na's dominant list idiom: rows grouped under a small muted header (an alphabet
  letter, or a month like "July 2020"), each row a dark, slightly-rounded pill with a
  name, a muted count, sometimes a secondary link or icon on the right. **No border
  between rows** — separation comes from the header grouping and a small vertical gap,
  not from a rule per row.
- Hover state on a row: a simple, low-contrast lightening of its own fill. No border
  appears, no color shift, no icon change. One visual delta, applied consistently.
- A metadata block (label/value pairs, e.g. Added / Modified / By / Source): a plain
  two-column list, label muted-gray and left, value bright and right-aligned (or bold),
  no rule between rows, no border around the block. The plainest possible version of a
  "details panel" — resist the urge to box it.

## 6. Cards, shelves and media

- A "shelf" pattern (are.na): a label block (title, byline, count, timestamp) on the
  left, a horizontally-scrolling strip of thumbnails on the right, the whole shelf
  wrapped in one very-low-contrast hairline border. This is the one place are.na *does*
  box something — and it boxes the whole group once, rather than each item inside it.
- Individual cards in a plain grid: borderless. Just an image (any aspect ratio, true
  masonry) and one small gray caption line below. A hairline-bordered, rounded-corner
  "card" look (common on marketing sites) turns out to be used sparingly in the live
  product — mostly for compact text-only items sitting inside a grid of otherwise
  borderless photo items.
- **Hover-to-reveal metadata**: at rest, a grid item shows only image + caption. On
  hover, a scrim and a small panel fade in with Name / Type / Size and action buttons.
  Information stays hidden until the user's attention is actually on that item — a cheap
  way to keep a dense grid visually quiet without deleting the metadata.
- DSI's media is always full-bleed — no padding, no rounded corners, edge-to-edge within
  its grid column. Every image/video carries a tiny monospace corner tag (e.g.
  `DSI.TEA.IMG.195`) top-left, on both polished hero media and informal in-page photos —
  a consistent system-wide signature, not a one-off flourish on the best pieces.

## 7. Buttons and controls

- are.na uses exactly **two** button styles: filled-light/primary (dark text on light
  fill) and filled-dark/bordered-secondary (light text, visible border, dark fill). No
  third ghost/text-only style for primary actions — a plain text link with an arrow
  (`Read more →`) is used instead when an action should feel lighter than a button.
  **Two button styles plus a plain link is usually enough**; a third or fourth button
  style is a sign the hierarchy needs rethinking, not a new component.
- Pill-shaped suggestion chips (DSI): border-only, transparent fill, muted text — a
  third, quieter affordance reserved specifically for *suggestions/options*, never for
  commands.
- An input field (are.na's comment box): flat, borderless, slightly lighter than the
  page background, muted placeholder, a send icon that stays dim until there's text to
  send. Confirms "flat fill over a visible border" as the calmer default for text input.

## 8. Tabs and segmented state

- are.na's two-way toggle (e.g. `Connections / Comments`): underline-style. Both labels
  sit at the same weight and position; the active one gets a thin rule beneath it — no
  pill, no background swap. Consistent with the dot-marker philosophy in §4: **state is
  shown by one small, fixed visual delta, never by re-coloring or re-shaping the whole
  control.**

## 9. What DSI adds that are.na doesn't — and when you'd want it

- **Addressable, technical identity**: codes like `Index.00N` / `CLO.IDS.VID.007` that
  resolve from a masked placeholder (`###`) to real values on hover, with a small
  contextual menu (`View Details`, `View all assets…`). A deliberate "systems-literate"
  signature — playful, slightly dense, closer to a professional tool's internal ID
  scheme than to editorial writing. Use this if your product's personality is "confident
  expert tool," not if it's "quiet daily-use utility."
- **One dominant headline per screen** vs. are.na's more conversational, multi-register
  layouts (several paragraph-weight statements can coexist on one are.na screen).

## 10. Decision framework — which direction fits your product

Ask: is the chrome meant to **get out of the way** of hours of daily use (are.na's
answer), or to **make a confident, slightly performative statement** about the
product/studio itself (DSI's answer)? Most long-session tools (editors, dashboards,
practice/reference tools, research archives) want the are.na answer. Most
portfolio/landing/one-time-impression surfaces want some of the DSI answer. You can take
individual patterns from either column without taking the whole package — e.g. are.na's
dot-marker (§4) and two-button-style discipline (§7) are cheap, low-risk adoptions for
almost any product; DSI's full-height grid (§3) and addressable-ID system (§9) are
higher-commitment, more opinionated choices.

## 11. Anti-patterns both products avoid (adopt regardless of direction)

- A border or background box around every list row (both use grouping + gaps instead).
- More than two primary button styles.
- Color used decoratively in UI chrome (both reserve it for exactly one semantic state).
- A graduated five-plus-step type scale all visible on one screen.
- A different "selected" treatment per control type (both reuse one marker idiom
  everywhere a single choice is made from a list).
- Hiding metadata nowhere, all the time — both products degrade information to
  secondary/hover/metadata-panel status rather than cramming everything into primary view.

## 12. Token starter-set (adapt names/values to your own system)

```css
/* Ground + ink — pick ONE semantic use for an accent color, nowhere else in chrome */
--ground: #0A0A0A;         /* true/near-true black */
--ink-hi: #F2F2F0;          /* primary text — warm for a quiet/daily tool, cool for a bold one */
--ink-mid: #9A9A96;         /* secondary text, captions, metadata labels */
--ink-lo: #6A6A66;          /* tertiary text, timestamps, placeholders */
--rule-1: #262626;          /* hairline dividers — the only "border" most rows need */
--accent: #___;             /* reserved for exactly one UI-state meaning; never decorative */

/* Markers and state — one idiom, reused everywhere */
--selected-marker: dot;     /* small filled dot, fixed position, left of the active item */
--tab-state: underline;     /* thin rule under the active label; no pill, no fill swap */

/* Buttons — two is usually enough, plus a plain link */
--btn-primary: filled-light;
--btn-secondary: filled-dark-bordered;
--link-style: plain-text-with-arrow;
```

## Method (for anyone extending this doc)

Derived by extracting frames (ffmpeg, ~1 frame per 2 seconds) from screen recordings of
real, signed-in sessions in each product — not the public marketing pages, which tend to
show a cleaner, simplified version of the product than daily use does. Every claim above
traces to something actually seen in those frames, not to a remembered impression of
either brand. If you extend this doc with a third product, use the same method: record a
real session, extract frames, and write down what's actually there before reaching for
what you remember the brand "feels like."
