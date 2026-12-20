# Independent UI/UX critique — My Jazz Hands, core single-key practice screen (home key A♭)

**Scope note**: per correction from the project owner, this pass covers ONLY the core single-key practice experience at the song's home key (A♭ major, untransposed) — chord/key-center display, the SVG keyboard, bar strip/level stepper, playback controls, and layout/typography at 1440/1000px. Two-hand mode, the Reface octave slider, and any key-shift/transposition states are explicitly out of scope and not covered here.

**Method**: cleared persisted app state and reloaded to confirm true defaults (Key = A♭, Two Hands unchecked), then drove the live build (`raw.githack.com/poshish/mjh/wip/two-hand-integration/index.html`) at 1440×1000 and 1000×900 — idle state, Play → count-in → playing, chord-to-chord transitions, stepping through practice levels 1→9 to see the keyboard's full chord-tone coloring — while cross-reading `app/style.css` (558 lines) and `app/src/app.js` against `docs/research/2026-12-20-design-language-portable.md`.

---

## 1. Structural / systemic (fix first)

**1.1 — Every interactive and playback state change is instant; the system has no motion language.**
Across the whole stylesheet there are exactly three `transition` declarations: chart opacity (`.chart { transition: opacity .15s; }`), the key-center playhead sweep (`.zhead { transition: left .08s linear; }`), and the key-change flash, which is a CSS `animation`, not a transition. Everything else relevant to core play — the Play/Pause icon swap, the beat dots lighting on each click (`.beats i.on`), the bar highlight moving from one bar to the next (`.bar.current`), the chord name swapping in the transport header, and the chord-tone fills relighting on the keyboard each time the chord changes — snaps with zero easing. For an app whose entire purpose is internalizing *time*, every visual cue about time is abrupt. Fix direction: a 100–150ms `ease-out` transition on `background-color, border-color, box-shadow, color` for `.bar`, `.key .body`, `.chord`, `.beats i`, and the chord-name text block; keep `prefers-reduced-motion` stripping it (already wired).

**1.2 — The count-in numeral is cramped into the step-indicator strip rather than given its own clear moment.**
`body.countin .bigcount { display:flex }` is meant to show a large countdown digit, but in the live build the "1" renders inline with the level-step dots (where "1 2 3 4" bar-step indicators normally sit), not as the dedicated full-width takeover its CSS (`position:absolute; inset…`) suggests was intended — it reads as a stray oversized digit wedged next to small UI chrome rather than a clear "get ready" moment. Combined with 1.1 (no transition), the count-in is the single worst-communicated state in the whole core flow, despite being the first thing every practice session shows. Fix direction: verify `.bigcount`'s containing block actually spans the beat/step area as designed at all the widths tested, and give it a scale/opacity entrance so each digit (3→2→1) reads as a deliberate pulse rather than a text swap.

**1.3 — No `:active`/pressed state exists anywhere in the CSS.**
`style.css` has `:hover` and `:focus-visible` rules but no `:active` rule except on one unrelated `#keyhome:disabled`. Play, Stop, tempo ±, level prev/next, and every bar-jump button give no visual confirmation of a click beyond default browser behavior, which is mostly invisible here since background/border/radius are all explicitly set. Fix direction: `button:active, .bar:active { transform: scale(.97); }` with an 80ms transition.

**1.4 — Typographic scale (7 steps, clean 4:3 ratio) is well-specified on paper but under-used in practice, so hierarchy reads as positional, not scaled.**
On the core screen, text mostly alternates between `--fs-1` (12px — bar numbers, roman-numeral labels, key-center ribbon) and `--fs-chord` (50px — the current chord name), with the intermediate sizes (`--fs-3/4/5`) reserved for secondary elements (Next-chord name, info-panel headers) that are already visually subordinate by position. The research doc the team is using explicitly frames this as a legitimate option — DSI's "one huge size jump... almost no intermediate step" — but the build doesn't commit to it cleanly: inside the 36-bar chart, the info panel, and the key-center ribbon, everything sits at the same small size and weight, so within those zones nothing tells the eye where to look first. Fix direction: promote one more tier — e.g. the "Now" info-panel chord name and the active bar's chord name to `--fs-4` instead of `--fs-lg`/`--fs-md` — so there's a visible middle step between the giant transport chord and the small mono labels.

---

## 2. Component-level polish

**2.1 — The keyboard's chord-tone coloring is functionally correct but, once more than two roles are lit (levels that show rootless voicings, e.g. level 9/9), reads as a flat multi-color strip with no visual ranking.**
Stepping through practice levels to level 9 ("Rootless voicings A/B + bass root") lights the root (white, outlined), 3rd (amber `#FFC233`), 5th (green `#3DD68C`), 7th (blue `#3F7FFF`) and 9th (lavender `#D4B3FF`) simultaneously across two octave clusters. All five hues sit at similar saturation and lightness, so nothing marks the root — the note a beginner most needs to find first — as more important than the others; it's distinguished only by being white instead of colored, which is a weaker signal than the color-coding carries for every other tone. This matches the research doc's central finding in reverse: "Color is reserved for exactly one purpose at a time... pick one semantic meaning for color in your interface chrome, use it nowhere else, and let content carry the rest." The keyboard is content, not chrome, so multi-color use is justified, but there's no secondary cue (size, glow, z-order) making the root win the eye first. Fix direction: give the root key a subtle outer glow (`filter: drop-shadow`) or a slightly larger highlighted area so it's legible before the viewer has to parse which hue is which interval.

**2.2 — The "Ledger" 36-bar chart is the strongest, most successful screen in the build** — hairline row dividers, no per-cell borders, the current bar carries an inset accent stripe rather than a boxed ring, and the ii–V–I bracket/step-dot system reads cleanly at both 1440 and 1000px. This is the one place the system fully commits to the "lines not fills" principle from the design-language reference. No fix needed; it's the bar the rest of the UI should be brought up to.

**2.3 — The info panel's "Now" block duplicates the transport header's chord name** (e.g. both show "A♭Maj7 · Imaj7" within ~400px of each other, at two different type treatments) without adding new information beyond guide tones. Fix direction: drop the chord name in the info panel to a smaller, label-style treatment (`--fs-sm`) since the transport header already owns that announcement, and let the info panel lead with the guide-tones/ii–V–I context that's unique to it.

**2.4 — The level-status ladder (`.stchip`: VERIFIED/CONVENTION/GENERIC/EXPERIMENTAL as border-weight and style, never color)** is genuinely good, accessible craft — worth calling out as a pattern to reuse elsewhere rather than something to fix.

---

## 3. Nits

- `button:hover` only changes `border-color` (to a mid-gray `--line2`) against the dark `--panel2` fill — a very subtle delta. Consider also lightening the fill a few percent on hover for clearer feedback from mouse users who don't trigger `:focus-visible`.
- At 1000px the "Settings and MIDI" / "shortcuts" icon buttons and the level stepper sit close together with little breathing room; not broken, just tighter than the rest of the layout's spacing rhythm.
- The "!" glyph visible in the header area in several captures (appears to be a settings/status indicator) has no visible tooltip or label in the accessibility tree at a glance — worth a pass to confirm it's always meaningfully labeled.

---

## Verdict against a shipped music-education product

Compared to Yousician, Simply Piano, or Soundslice, the two gaps that matter most are exactly 1.1 and 2.1 above: those products animate every note-hit and beat tick (nothing pops instantly), and they give the single most important element on screen — root note, current beat, active phrase — unmistakable visual priority over everything else lit at the same time. My Jazz Hands' "Ledger" design language is genuinely well-reasoned on paper and the 36-bar chart proves the team can execute it cleanly. But the core practice loop — the thing a user stares at for the whole session — currently changes state with no motion and lights multiple same-weight colors on the keyboard with no hierarchy, which reads as a well-specified prototype rather than a polished instrument. Fixing 1.1–1.3 (transitions, count-in clarity, pressed states) would close most of the "not good enough yet" gap on its own, without touching scope outside this core screen.
