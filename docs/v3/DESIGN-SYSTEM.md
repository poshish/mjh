> **Older proposal.** The current reference is [core design/systems/my-jazz-hands](../../core%20design/systems/my-jazz-hands/README.md).

# V3 design system — "Console"

Role: visual-designer, T3, design-research mode. Status: **proposal**. No app code has been changed. A developer builds it, and a
separate verifier checks it in a browser (CLAUDE.md rule 5).
Reference images: `docs/v3/design-assets/` (`swatches.svg`, `chart-system.svg`, `keyboard-octave.svg`, `header-modules.svg`).

Inputs read: CLAUDE.md, harness/roles/visual-designer.md, harness/skills/learner-levels.md, docs/v2/DECISIONS.md,
docs/research/v2-critique-ux.md, app/style.css, app/index.html, app/src/keyboard.js, app/src/chart.js, plus the V2 QA screenshot
`docs/research/shots-v2qa2/match_C_lv8_bar6_47_1440x900.png`.
`docs/v3/REQUEST.md` (part 2) and `docs/v3/PLAN.md` arrived while this was being written. I re-checked against both:
part 2's "underline system under the keyboard" idea is answered in §5.1. **Conflict with PLAN.md T4/T5:** the plan's acceptance
criterion is "new token palette with ZERO JS changes". This spec needs JS in chart.js (§4: gapless cells, lanes, chord x by beat,
bracket) and keyboard.js (§5: hatch per role, rails). The tokens and keyboard styling alone *can* ship as CSS-only, as a first slice.
The chart rebuild cannot. The PLAN also names `docs/design/visual-system-v3.md` as the path; this file is the same deliverable.

**Precedents (principles only, described in my own words):** (a) the front panel of a hardware test instrument or synth module:
printed labels sitting on thin frame lines, controls grouped in framed modules, numbers on fixed-width readouts; (b) an engraved lead
sheet: barlines, double barlines at sections, beats placed proportionally, brackets over chord groups; (c) a transit/wiring diagram:
uniform line weights, square geometry, and each colour reserved for exactly one meaning.

---

## 0. What is wrong now (measured, not adjectives)

| Problem the owner named | Cause in the code | Measurement |
|---|---|---|
| "Greenish/brownish/purplish gray" — changes don't read | `ZONE_COLORS` in chart.js: six low-chroma hues at the same lightness, mixed 20% into `--panel` | Pairwise OKLab ΔE between zone colours is **2.4–6.1** (≈2 is barely noticeable). Under deuteranopia z1/z4 = **0.7**, z4/z6 = **0.5**: the same colour. |
| Too many gray layers | `--bg #101215`, `--panel #181b21`, `--panel2 #222833`, `--cur #2b3345`, `#2f3646`, `#12151a`, `#1b2029`, `#3b3421`… all blue-tinted | panel/panel2 ΔE 5.5, panel2/cur ΔE 4.7: four "levels" you can't tell apart, so hierarchy reads as mud |
| Underline/connector between bars | `.bar.in-group { border-bottom: 5px }` + `.bar.g-cont::after` (a 9×5px patch bridging the 8px grid gap) | It's a patch over a gap: it breaks at row ends, at 2 columns, and when zoomed (sub-pixel seam) |
| Semi-realistic keyboard | `rx:4` rounded keys, cream `#e8e5de` whites, red `border-top` "felt" strip, `rx:10` frame | Colour fills on cream keys look like stickers. The next-chord dashed outline has to fight a light background (needs a 4px black + 2px white double stroke) |

---

## 1. Principles (stated in our own words; no brand, logo, icon or product is copied)

1. **Lines, not fills, carry structure.** Containers, cells and groups come from rules (1–2px lines) on one dark ground.
   A fill always means *state* (current, on, a sounding note), never *structure*.
2. **Neutrals have no hue.** Every gray is exactly achromatic (R=G=B). Hue is spent only on meaning, so any colour you see is a signal.
3. **One reserved accent: lime = the playhead.** It marks only "where time is now" (Play while playing, current bar, active beat,
   active group bracket, zone-map playhead). Nothing else is lime.
4. **Panel silkscreen.** Every module has a small uppercase monospaced label sitting *on* its frame line, like the printing on an
   instrument's front panel. Labels name things; values are big.
5. **Metric = monospaced.** Anything you count or compare (BPM, bar number, beat, interval, octave, key offset, level n/9) is set in
   tabular monospaced figures so it never jitters while it changes.
6. **Diagram, not photograph.** The keyboard, beat grid and brackets are drawn like a schematic: flat cells, square corners, true
   rules, no bevels, gradients, shadows or rounded "real object" shapes.
7. **Notation where notation exists.** The chart behaves like a lead sheet: contiguous bars, barlines, double barline at a
   section, beat positions proportional to time. A learner's eye then transfers to the paper chart beside the screen.
8. **Full density, strict order.** Nothing is removed to look "clean". Density is managed by lanes (fixed horizontal strips with one job each)
   and a weight ladder (§7), not by hiding things.

---

## 2. Colour system

### 2.1 Tokens (drop-in replacement for the `:root` block in style.css)

```css
:root {
  /* neutrals — achromatic only */
  --ground:   #0A0A0A;  /* page */
  --surface:  #161616;  /* sticky header ONLY (the one lifted surface) */
  --key-w:    #141414;  /* white key cell */
  --key-b:    #000000;  /* black key */
  --rule-1:   #2E2E2E;  /* decorative only, never the sole boundary */
  --rule-2:   #636363;  /* barlines, key separators, control borders (>=3:1) */
  --rule-3:   #8F8F8F;  /* module frames, beat-1 tick, inactive bracket */
  --rule-4:   #F2F2F2;  /* selection, section double barline */
  --ink-hi:   #F2F2F2;  /* values, chord names */
  --ink-mid:  #B8B8B8;  /* body, Roman numerals */
  --ink-lo:   #8F8F8F;  /* labels (silkscreen), bar numbers */
  /* chord-tone roles — keyboard keys + 8px role swatches only */
  --role-1:   #FFFFFF;  /* root */
  --role-3:   #FFC233;
  --role-5:   #3DD68C;  /* also 13th, with dashed inset */
  --role-7:   #3F7FFF;
  --role-9:   #D4B3FF;
  --melody:   #FF5CC8;
  /* feedback + time */
  --wrong:    #FF4433;
  --accent:   #C8F03C;  /* playhead only */
  --on-color: #000000;  /* text on any role/accent/wrong fill */
}
```

That is **8 chromatic tokens** (root white counts as a role; 13th reuses `--role-5`) plus **11 neutrals**, down from
V2's ≈30 hex values (6 zone hues, 9 tinted grays, separate amber/teal/orange chip colours).

### 2.2 Every semantic role: one value + its non-colour cue

| Role | Value | Where it appears | Non-colour cue (always present) |
|---|---|---|---|
| Root | `#FFFFFF` fill | key | numeral **1** + 8×8 black **■** at the key top |
| 3rd | `#FFC233` | key, role swatch | numeral 3 / ♭3 |
| 5th | `#3DD68C` | key, swatch | numeral 5 / ♭5 / ♯5 |
| 7th | `#3F7FFF` | key, swatch | numeral 7 / ♭7 / maj7 |
| 9th | `#D4B3FF` | key, swatch | numeral 9 / ♭9 / ♯9 |
| 13th | `#3DD68C` + 2px black dashed (3 3) inset 5px | key | numeral 13 + dashed inset |
| Melody (not a chord tone) | `#FF5CC8` fill | key; chart melody lane | **♪** glyph + note name |
| Melody (is a chord tone) | role fill kept; ring: circle r 8, 2px black stroke, 4px `#FF5CC8` centre | key | ring ○ |
| Next chord tone | no fill; 2px `--ink-hi` dashed rect (4 3), inset 4px | key; chart (1px, dash 3 2) | dashed outline + numeral in ink-hi |
| Pressed, right | r 5 dot: `#FFF` fill, 1.5px black stroke (on the root key: black dot, white stroke) | key | the dot itself |
| Pressed, wrong | `#FF4433` fill | key, edge chip | **✕** (two 2px black strokes, 10×10) |
| Right note, other octave | 45° hatch: 3px role colour / 3px `--key-w`, 6px period | key, edge chip | **⇅** on a black 22×20 badge; edge chip "⇅ right note, other octave" |
| Accent / now | `#C8F03C` | Play (playing), current bar frame, beat, active group bracket, zone-map head | position + 2px frame weight |
| Selected / on (not time) | `--ink-hi` fill, black text | loop chip on, cursor bar when stopped (2px frame) | inversion |
| Target octave | 2px `--ink-hi` bar under the band label + "PLAY HERE ▾" | keyboard strip | text |
| Key-centre zone | **no colour** | chart, zone map | `KEY E` label at the zone's first bar + 2px `--rule-3` barline; map segments labelled |
| Level status (verified/convention/generic/experimental) | **no colour** | level face, menus | border ladder: `✓ VERIFIED` 1px ink-hi solid · `CONVENTION` 1px rule-3 · `GENERIC` 1px rule-2 dotted · `! EXPERIMENTAL` 1px ink-hi dashed |

**One colour = one meaning (role-file rule): how white is kept unambiguous.** `--ink-hi`/white is the neutral *ink*, not a semantic
hue. Where white is used as a *fill*, a second channel says which meaning it has, and the meanings never share a region:
on a **key**, a white fill = root, always, plus the ■ marker and numeral 1. In the **controls**, a white fill = "on" (a toggle button
shape, words). In the **chart**, a white fill = section tag (a 26×16 mono tag at a double barline). As a **dashed line**, white = next
(keyboard and chart). The dot = pressed. No two of these can be confused, because each lives in a different region with a different shape.

Why zones and status lose colour: they are the main source of the "grayish hues". A key centre is a *name* ("E"), and the learner
needs the name, not a tint they must decode. Status is about trust, so it should be read in words, not guessed from a hue.

### 2.3 Measured distances (script: OKLCH, OKLab ΔE×100, WCAG 2 contrast; CVD = Machado 2009, severity 1.0)

Lightness ladder of the roles (OKLCH L): root 100 · 3rd 84.7 · 9th 82.2 · 5th 77.9 · melody 72.1 · wrong 66.2 · 7th 62.5. Accent 89.6.

Closest pairs that **can appear together on the keyboard** (the only place roles meet):

| Pair | ΔHue | ΔL | ΔE normal | deutan | protan | Backstop |
|---|---|---|---|---|---|---|
| melody / wrong | 46° | 6.0 | 18.6 | 17.9 | 21.2 | ♪ vs ✕ |
| 9th / melody | 40° | 10.1 | 18.7 | 9.9 | 17.3 | numeral 9 vs ♪ |
| 3rd / 5th | 74° | 6.8 | 20.8 | 13.4 | **8.5** | numerals |
| 7th / melody | 81° | 9.7 | 29.5 | 20.5 | **8.8** | numeral vs ♪ |
| 7th / 9th | 42° | 19.7 | 24.2 | 24.4 | 18.7 | (fixed from 3.4 protan in my first draft by lightening the 9th) |
| 5th / wrong | 128° | 11.8 | 37.1 | **12.4** | 27.8 | ✕ |

Pairs that **never share a context** (accent is never on a key):
3rd/accent ΔE 13.3, deutan **4.5**; 5th/accent ΔE 16.4. Rule that keeps this safe: role colours never appear in the chart
except as 8px swatches with a numeral beside them, and the accent never appears on the keyboard.

For comparison, V2's zone colours were ΔE 2.4–6.1 apart. Every pair in V3 that appears together is ≥18.6.

### 2.4 Contrast (WCAG 2)

| Text / fill | on `--ground` | on `--surface` | on `--key-w` | black text on it |
|---|---|---|---|---|
| ink-hi `#F2F2F2` | 17.7 | 16.2 | 16.5 | — |
| ink-mid `#B8B8B8` | 10.0 | 9.1 | 9.3 | — |
| ink-lo `#8F8F8F` | 6.1 | 5.6 | 5.7 | — |
| root `#FFFFFF` | 19.8 | — | 18.4 | 21.0 |
| 3rd `#FFC233` | 12.3 | — | 11.4 | 13.0 |
| 5th `#3DD68C` | 10.6 | — | 9.8 | 11.2 |
| 7th `#3F7FFF` | 5.4 | — | 5.0 | **5.7** (lowest; still ≥4.5) |
| 9th `#D4B3FF` | 11.0 | — | 10.3 | 11.7 |
| melody `#FF5CC8` | 7.2 | — | 6.7 | 7.6 |
| wrong `#FF4433` | 5.8 | — | 5.4 | 6.1 |
| accent `#C8F03C` | 15.1 | — | 14.0 | 16.0 |
| rule-2 `#636363` (non-text) | 3.3 | 3.0 | — | — |
| rule-1 `#2E2E2E` (decorative) | 1.5 | 1.3 | — | — |

All text is ≥5.6:1. All role fills are ≥5.0:1 against an idle key (WCAG 1.4.11 needs 3:1). Only rule-1 is below 3:1, and it is
banned from carrying information.

### 2.5 The one decision the owner must confirm: root goes from red to white

In V2 the root was red. On a line-drawn keyboard where idle white keys are dark cells, a key lit **solid white** is the brightest,
most obvious thing on screen, so the most important note gets the most salient colour. It also frees red for "wrong", which is what red
means everywhere else. **Fallback if the owner prefers red:** root `#FF4433` with the ■ marker, and "wrong" becomes a white
45° hatch with ✕. Every other token stays the same.

---

## 3. Typography

**Two cuts of one family:** Atkinson Hyperlegible Next for words and chord symbols, and Atkinson Hyperlegible **Mono** for labels and
numbers. (Mono is the Braille Institute's 2025 monospaced companion to Next, under the SIL Open Font License.)
Why: the app already chose Atkinson for legibility (it tells 1/l/I, 0/O, b/6 apart, which matters for "♭6" and "b9"). The Mono cut
gives the instrument-panel voice (tabular, engineered) without a second design language. Note: V2 never loaded the font. It is only
named in the stack, so most machines draw Segoe UI or the system font. **Self-host both as woff2 in `app/fonts/`** (Next 400/700/800,
Mono 400/700) with `font-display: swap`.

```css
--font: "Atkinson Hyperlegible Next", "Atkinson Hyperlegible", system-ui, sans-serif;
--mono: "Atkinson Hyperlegible Mono", ui-monospace, "SF Mono", Consolas, monospace;
```

**Scale: ratio 4:3 (1.333, a perfect fourth, the interval the app cycles keys by), base 16, rounded to whole px:**

| Token | px | Line height | Use |
|---|---|---|---|
| `--fs-1` | 12 | 16 | silkscreen labels (mono, UPPERCASE, tracking +0.08em), bar numbers, numerals in pills, RN alt |
| `--fs-2` | 16 | 20 | body, buttons with words, key degree numerals (mono 700), Roman numerals in the header |
| `--fs-3` | 21 | 24 | chord name in a bar cell, next-chord RN |
| `--fs-4` | 28 | 32 | NEXT chord name, info-panel "Now" chord |
| `--fs-5` | 38 | 40 | now-chord at ≤800px |
| `--fs-6` | 50 | 52 | NOW chord name (default) |
| `--fs-7` | 67 | 68 | NOW chord name at ≥1700px |

Floor: nothing under 12px (role rule). Chord quality and accidentals keep the V2 typesetting (root at full size, ♭/♯ raised to
0.6em, quality at 0.64em), but the quality never goes below 12px.

**Weight rules:** 400 = labels and body. 700 = every value (chord names, BPM, key, numerals). 800 = the NOW chord name only. No italics.
No weight is used to mean state (state = fill, frame or accent).

**Mono / tabular is used for:** BPM, bar numbers, beat counter, level "9/9", key-offset readout ("Δ+5 · home A♭"), transpose
buttons (−½ +½ +4), octave labels (C3 C4 C5), interval numerals on keys and pills, edge-chip counts, every silkscreen label.
**Proportional (Next) is used for:** chord symbols, note names, sentences, buttons with words.

---

## 4. The bar: lanes and a beat ruler (replaces dots, the bottom border and the `::after` connector)

See `design-assets/chart-system.svg`.

**4.1 The chart is a ruled table.** Set `.chart { gap: 0 }`. Bars in a row are contiguous cells. A "system" (row) has a 1px `--rule-2`
top and bottom rule. Cells have **no border of their own and no radius**. Barlines are drawn on each cell's left edge:

| Barline | Treatment |
|---|---|
| normal | 1px `--rule-2` |
| key-centre change (zone start) | 2px `--rule-3`, plus `KEY E` (mono 12, 700, ink-mid) in the form lane |
| section start (A1/A2/B) | double barline: two 1px `--ink-hi` lines 4px apart, plus the inverted section tag (ink-hi fill, black mono 12 700, 26×16) |
| last bar of the system | 1px `--rule-2` right edge |

**4.2 Lanes (cell height 112px = 28 × 4px; 124px at ≤720px):**

| Lane | y (px) | Content |
|---|---|---|
| A form | 0–20 | section tag · KEY label · bar number (mono 12, right-aligned, ink-lo; ink-hi 700 in the current bar) |
| B group | 20–36 | ii–V–I / turnaround bracket |
| C chord | 36–78 | chord name (21px, 700) + Roman numeral (mono 12, ink-mid) |
| D melody | 78–94 | melody piano-roll (only when melody is on; collapses to 0 otherwise) |
| E beat ruler | 94–112 | the 4-beat grid |

**4.3 Beat ruler (lane E):** inner width w = cell width − 16 (8px padding each side). Baseline at y 104: 1px `--rule-2`.
Ticks at x = 8 + w·k/4 for k = 0..3. **Beat-1 tick:** 8px tall, 1px `--rule-3`. **Beats 2–4:** 4px tall, `--rule-2`. Beat k occupies
segment [w·(k−1)/4, w·k/4]. 3/4 or 2/4 time = the same formula with `bpb`.
- **Active beat:** filled `--accent` block, 6px tall, sitting on the baseline, inset 2px from each tick.
- **Sounding chord's span:** 2px `--accent` line just under the baseline, spanning that chord's beats.
- Not playing: no accent. The stopped cursor bar gets a 2px `--ink-hi` inset frame.

**4.4 Chord placement by time:** a chord that starts on beat b sits at x = 8 + w·(b−1)/4 and gets width w·(beats)/4. So "F♯m7 B7"
on beats 1 and 3 splits the cell in half, and a chord on beat 4 sits in the last quarter, exactly over its ruler segment.
(V2 used `flex: 1 1 0`, which split space equally whatever the rhythm.)

**4.5 Now / next chord in the chart:** NOW = accent ruler span (4.3). The chord text stays ink-hi with **no tint fill** (V2 used a yellow
20% tint). NEXT = 1px `--ink-hi` dashed box (dash 3 2) around the chord name and RN. This is the same "dashed = coming next" language
as the keyboard.

**4.6 Group bracket (lane B), replacing the underline + connector:** because the cells touch, one bracket is one continuous line.
1px `--rule-3` horizontal at y 28 from the group's first cell (+8px) to its last cell (−8px), with 6px down-ticks at both ends.
Label (mono 12, ink-mid) sits on the line, left-aligned 8px in, on a `--ground` knock-out: "ii–V–I → E". When a group wraps to the
next system, draw an open end (no tick) at the row end and repeat the label at the start of the next row (this rule already exists in
`markGroupRows`). **Active group** (it holds the playhead): 2px `--accent` line and ticks, label in accent 700.

**4.7 Melody lane (lane D, when a melody is recorded):** each note is a 2px-tall `--melody` dash. x = onset in beats, width = duration − 2px,
y = pitch mapped linearly across the song's melody range into the 14px lane. This is a contour you can read in the chart, aligned to the
same beat ruler. On the keyboard, melody keeps the ♪ fill / ring (§2.2). Building it needs melody timing data. Flagged for the
developer/tech-pm. This spec only reserves the lane.

---

## 5. Keyboard: a diagrammatic line keyboard

**Decision:** flat rectangular cells, square corners, separated by rules. **Not** outline-only, because black keys stay as solid darker
blocks: the 2-and-3 grouping is how a player finds notes, and it must survive at a glance. **Not** realistic, because white keys are
dark cells, so a lit key is the only bright thing and the dashed "next" outline reads clearly with one stroke. This is the owner's
"just the lines, then the dotted lines are clearer" idea, with the black-key pattern kept intact. See
`design-assets/keyboard-octave.svg`.

| Part | Spec |
|---|---|
| Frame | no radius, no felt strip. Top "keybed" rule 2px `--rule-3`. Bottom 1px `--rule-2` |
| White key | rect fill `--key-w` `#141414`, rx 0, no stroke. Separators: 1px `--rule-2` full-height verticals on whole pixels (`shape-rendering: crispEdges`) |
| Black key | width 0.58 × white width (max 24px), height 0.60 × H, fill `#000`, 1px `--rule-3` stroke, rx 0 |
| Octave divider at each C | 1px `--ink-mid`, full height, going up through the band strip |
| Band strip (20px) | 1px `--rule-2` top line. Label mono 12 700 ink-hi "C4 · MIDDLE C", others ink-lo "C3", "C5". Target band: 2px `--ink-hi` bar on the strip's bottom edge + "PLAY HERE ▾" right-aligned. **No tint fill** (replaces the yellow `.octtint` / `#3b3421`) |
| Lit key (role) | fill = role colour over the whole key rect (white keys fill behind the black keys, so the visible shape is the real key shape). No stroke |
| Labels on a lit key | degree numeral: mono 16 700, `#000`, baseline H−30. Note name: Next 12 700 `#000`, baseline H−14. Black keys: numeral only, min(16, 0.9·w) |
| Root marker | 8×8 `#000` square, 8px from the key top |
| Next | 2px `--ink-hi` dashed rect, dash 4 3, inset 4px (white keys: only the part below the black keys). Numeral in ink-hi. Replaces V2's 4px-black + 2px-white double stroke |
| Melody | non-chord: `--melody` fill + ♪ + name. Chord tone: ring (r 8, 2px black) + 4px melody dot at y = BH+14 |
| Pressed right | dot r 5 (white) / r 4 (black) at H−50 |
| Pressed wrong | `--wrong` fill + ✕ at H−18 |
| Other octave | role hatch (pattern `h-<role>`, 6px period, 45°) + ⇅ badge at the top + numeral on a black plate so it stays readable over the stripes |
| Key height `--kh` | keep the V2 breakpoints (60 / 84 / 92 / 104) |

### 5.1 Voice rails under the keyboard (REQUEST part 2's "underline system")

Yes, build it, as **rails, not underlines on each key**. Under the keybed there are up to three 8px rails with 4px gaps (total 32px of
vertical space). The left margin carries a silkscreen label for each. Each lit note draws a segment under its key (the white-key width − 4px,
or the black-key width), in its role colour:

| Rail | Content | Shown at |
|---|---|---|
| BASS | the left-hand / lowest note (usually the root) | every level |
| VOICING | the upper-structure tones (3, 5, 7, 9, 13) | levels with more than one note |
| MELODY | melody note(s) at the playhead, in `--melody` | when melody is on |

Rail baselines: 1px `--rule-1` (decorative). Why this helps: the keys show *what* to press, and the rails show *how the hands split
and how the layers stack*. That's the thing a "root + 3-5-7" or "bass + rootless" level is teaching, and it reads like a
mini-score aligned to the keyboard. Next-chord tones can appear on the rails as 1px dashed ink-hi outlines of the same segment
(dashed = next everywhere). At ≤800px (`--kh` 60) show only BASS + MELODY. Shown in `keyboard-octave.svg`.

Edge chips (off-keyboard notes): square corners, 1px border, mono 12, `--ground` fill. Target chip = `--ink-hi` border.
Wrong = `--wrong` border, text `ink-hi`, leading ✕. Other octave = dashed `--ink-hi` border, leading ⇅. Neutral = `--rule-3` border.

---

## 6. Iconography

- 24×24 grid, 2px live-area padding (20px drawable). Rendered at 16, 20 or 24 only (never scaled in between).
- Stroke 2px at 24 (1.5px at 16), **butt caps, miter joins**, angles 0/45/90° only. No fills except the transport primitives
  (▶ play triangle, ■ stop square, ❚❚ pause): these are solid geometric shapes because they are a universal standard.
- Square corners. Circles only where the circle *is* the meaning (pressed dot, melody ring, ⋯ more).
- Musical glyphs (♭ ♯ ♪) come from the font, not drawn icons.
- New icons this system needs: ⟲ "home key" (a 3/4 circle, 2px, arrowhead at 45°), ⇅ "other octave", ✕ wrong, ▸/▾ disclosure.
  The existing `i-help` (rounded) and `i-photo` (rx 2) get redrawn square.

## 7. Spacing and grid

- Base unit **4px**. Allowed spacings: 4, 8, 12, 16, 24, 32, 48. Nothing else (V2 uses 1, 2, 3, 5, 6, 7, 9, 10, 14…).
- Control height 44px (11u). Compact rows ≤700px tall: 40px. Cell padding 8px. Module padding 8px. Gap between modules 16px.
- **Radius 0 everywhere.** (V2 has 2/3/4/6/8/9/10px radii.) Focus ring: 2px `--ink-hi` outline, offset 2px, with a 4px `--ground` halo.
- Rules land on whole pixels. 1px lines use `.5` offsets or `crispEdges`.
- Grid columns: unchanged from V2 (header 3 columns ≥1100px: 1fr | ≤880px keyboard | 1fr. Chart 4 columns, 2 columns <520px. Info panel 2fr ≥1000px).

## 8. Hierarchy as rules

The ladder, from outermost to innermost:

| Level | Element | Surface | Frame | Label | Primary text |
|---|---|---|---|---|---|
| L1 | sticky header | `--surface` (**the only filled container**) | 2px `--rule-3` bottom rule | — | — |
| L2 | header module (TRANSPORT, KEY, LOOP, LEVEL, NOW, KEYBOARD, NEXT) | none | 1px `--rule-3` box | silkscreen on the frame (mono 12 caps ink-lo, knocked out of the line) | NOW 50px / NEXT 28px |
| L2 | info panel sections (NOW, KEY CENTRES, ii–V–I LIST) | none | 1px `--rule-3` box | silkscreen on the frame | 28px / 16px |
| L3 | chart system (row of 4 bars) | none | 1px `--rule-2` top + bottom | — | — |
| L4 | bar cell | none | barlines (1px `--rule-2`, or stronger by §4.1) | form lane (mono 12) | chord 21px |
| L5 | chord in a bar | none | none (dashed only when NEXT) | RN mono 12 | 21px |
| L6 | pill / role swatch / tag | none | none | — | mono 12 |

The rules behind the table:
1. **Fill = state, never structure.** Only L1 has a surface. The fills anywhere below are: a lit key, the accent beat block,
   an "on" chip (ink-hi inversion), a section tag, the Play button.
2. **Frames get thinner going in.** A child's frame weight is ≤ its parent's (2 → 1 rule-3 → 1 rule-2 → none).
3. **Every L2 container has a silkscreen label on its top-left frame line.** No other level has one. A label is how you tell a module from a cell.
4. **Primary text drops at least one scale step per level** (50 → 21 → 12). The NOW chord name is the single biggest thing on screen.
5. **Padding = 2 × the gap inside it** (module padding 8 with 4px between controls; system → cell 8; cell → lanes 4).
6. **The accent never marks a container**, only a time position (frame of the *current* bar, beat block, span, bracket, head).

**Header grouping** (see `header-modules.svg`, which answers the owner's "group play/stop/BPM" request):
`TRANSPORT [▶ PLAY][■][−][120][+]` · `KEY [−½][A♭][+½][+4][⟲ HOME] Δ+5 · home A♭` · `LOOP [ii–V–I][SECT][CENTRE][TUNE]` · `LEVEL ‹ face ›` · `⋯ ?`.
The KEY module shows the offset from the song's written key in mono (Δ+5 = 5 semitones up) and a ⟲ HOME button that returns to it.
That is the visual slot for the owner's "how do I go back to the original key" ask. The behaviour (and whether "+4" accumulates as
Δ mod 12) is for ux-designer and developer to define.

The zone map strip becomes: a 24px strip, 1px `--rule-2` top and bottom, segment dividers 1px `--rule-2`, labels mono 12 ink-mid.
Active zone: label ink-hi 700 + 2px `--ink-hi` top rule. Playhead: 2px `--accent` vertical. The zone-change flash becomes a 2px accent
top rule on the header that fades out over 1.2s (no hue per zone).

## 9. What the developer touches (for planning; not done here)

style.css `:root` tokens and every hard-coded hex (~45 occurrences). Add `app/fonts/` + `@font-face`. chart.js: delete
`ZONE_COLORS`, set `gap:0`, render lanes, compute the chord x from `ev.beat`, and draw the group bracket as an element in lane B of
each cell (each cell draws its own segment, so the line is continuous with no `::after`). keyboard.js: `rx:0`, no realistic colours,
new hatch per role, a single dashed `nxB` (drop `nxA`), strip and target bar. index.html: header modules + labels, ⟲ HOME, Δ readout.
Verify per CLAUDE.md rule 5 at 1440, 1000 and 620px, then run the colour-blind simulation on a real screenshot.

## 10. Open questions

1. Root white (recommended) or red (fallback in §2.5)?
2. Do the melody lane and the ⟲ HOME / Δ readout get approved as features (product-manager), or reserved only?
3. Is a lime accent acceptable to the owner, or should it be swapped for an ink-hi inversion (the system works with either; lime is
   recommended because white is already "selected" and "root")?
