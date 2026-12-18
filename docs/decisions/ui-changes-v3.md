# UI changes, V3 (developer, T2). Implements docs/v3/DECISIONS.md items 1-3, built against docs/v3/DESIGN-SYSTEM.md.

## Part B — melody (ships first, it's what everything else renders)
1. **Data.** `app/songs/all-the-things-you-are.json`'s `melody` array now holds all 39 note-events (36 bars, 3 split)
   from `docs/research/v3-melody.md`'s JSON block, each with a `conf` field: `verified` (7 entries — bar 6 beat 3,
   bars 7/8, bars 23/24/25, and the architectural A1→A2-down-a-4th relationship spanning bars 1-16),
   `convention` (folded into `guess` here — see gap below), and `guess` (32 entries, explicitly labelled
   chord-tone guesses, per the research doc's own "do not present as fact" finding).
2. **app.js**: `melody` now carries `conf` end to end (`melodyNotes()`, the new `melodyForChart()`, the recorder —
   a learner's own recording is tagged `conf:'recorded'`, since it's a fact they played, not a guess).
   `keyboard.js`: the melody ring is solid for anything but `guess`, dashed for `guess`
   (`.key.mel.mel-guess .melring { stroke-dasharray }`) — a non-colour cue per CLAUDE.md rule 1/2.
3. **Disclosure**: added a `<p id="melnote">` under the Settings "Show melody" checkbox with the exact sentence from
   `docs/v3/DECISIONS.md` item 1, and a line in the Help popover's legend note ("solid = sourced, dashed = a
   chord-tone guess"). **voicing.js is off-limits (not touched)**, but its level-0 `note` text
   ("Melody is shown only when the song has melody data (none loaded yet).") is now stale — melody data exists.
   **Proposed replacement text for the lead to apply in `voicing.js`** (level 0's `note` field):
   `"Melody is shown at every level as an experimental chord-tone guess (solid ring = independently sourced,
   dashed = guess) — see Settings for which notes are which."`
4. **Levels 0-3 auto-suggest** (`autoMelodyForLevel()`): melody defaults on at levels 0-3 and off at 4+, but never
   overrides an explicit choice — a new `S.melodyExplicit` flag (persisted) is set the first time the learner uses
   either the new `♪ Melody` pill (header, next to the level stepper, `hasMelody()`-gated) or the Settings checkbox;
   after that, level changes never touch `S.melodyOn` again. Matches `docs/v3/PLAN.md` (b) exactly.
5. **Integration chosen**: both (1) keyboard ring (existing) and (2) a new chart melody lane (`chart.js`
   `setMelody()`/`paintMelody()`, lane D, piano-roll dashes — solid for sourced, dashed for guess), per
   `docs/v3/DECISIONS.md` item 1 and `docs/research/v3-ux.md`'s recommendation (b). Did **not** build a persistent
   header strip (option (c)/(3)) — both research docs independently reject it against the header-height budget.
6. **Zone-6/bar-24 mismatch flagged by the researcher** (zone says bar 24, melody phrase says bar 25): left
   unchanged, as instructed — still open, flag to the owner.

## Part A — visual system ("Console", docs/v3/DESIGN-SYSTEM.md)
1. **Tokens**: `style.css` `:root` replaced with the spec's 8 role colours + 11 neutrals (exact hex). Root is white
   (`--role-1`/`--r`), wrong is `--wrong` (#FF4433), accent is lime (`--accent`, #C8F03C), reserved for "now" only
   (play, playhead, current-bar frame, active beat/bracket, zone-change flash — no more per-zone chart colour).
   Every old literal hex in the file was re-pointed at a token (verified by grep — none left outside the `:root`
   block itself). One correction while doing this: several *non-root* "red" usages in the old V1/V2 palette
   (recording indicator, wrong-note badge, bad edge-chip) had been riding on the same `--r` variable that *used* to
   mean root-red; since root is now white, those were redirected to the real `--wrong` token so they don't go white.
2. **Fonts**: V2 only named Atkinson Hyperlegible in the CSS stack and never loaded a file (confirmed: no
   `@font-face` existed). Self-hosted both cuts as woff2 — `app/fonts/AtkinsonHyperlegibleNext-{400,700,800}.woff2`
   and `AtkinsonHyperlegibleMono-{400,700}.woff2` (SIL OFL, `app/fonts/LICENSE.txt`), fetched via `npm pack
   @fontsource/atkinson-hyperlegible-next` / `-mono` (this environment's proxy blocks font CDNs directly; the npm
   registry was reachable). Verified via Playwright `document.fonts.check(...)` → both `true`, `document.fonts.status
   === 'loaded'` at all three widths. Type scale (12/16/21/28/38/50/67, `--fs-1..7`) applied; the old `--fs-xs/sm/md/
   lg/xl/chord` aliases now point at the nearest scale step (several old ad-hoc overrides — 44px/48px/42px/40px/17px
   — were snapped onto the scale, e.g. `--fs-5`/`--fs-2`, so nothing non-scale remains).
3. **Keyboard** (`keyboard.js` + `style.css`): flat square cells (`rx:0`), white `#141414`/1px rule-2 dividers, black
   `#000`/1px rule-3 outline, no gradients/shadows. Added the three voice rails (BASS/VOICING/MELODY) under the keys
   — `rail` rects per key, coloured per role, drawn/cleared every `apply()`. Hatch pattern for "right note, other
   octave" moved off two hardcoded hex pairs onto **per-role** CSS-variable patterns (`h-R`/`h-3`/.../`h-M`, 7
   patterns) — this is the one JS-structural touch PLAN.md's (e) flagged, done via adding a `role` class to the
   pattern rects, not new hex. Melody ring: solid/dashed per `conf` (above). Next = single dashed `nxB` outline (the
   old double `nxA`+`nxB` stroke removed). 13th keeps its dashed inset. Kept all V2 functionality: fixed 48-84 range,
   bands + target tint (now textual/no-fill per spec — "no tint fill" was explicit), edge chips, pressed/wrong/octave
   states, aria-label.
4. **Chart** (`chart.js` + `style.css`): rebuilt as a ruled, gapless table (`gap:0`, border-collapse-by-negative-
   adjacent-borders trick) with 5 lanes per bar (A form/B group-bracket/C chord/D melody/E beat-ruler), replacing the
   old `::after` patch connector with a continuous `lane-b` bracket line that's one CSS rule per contiguous cell (no
   more sub-pixel seam). Barline weight ladder: 1px rule-2 normal, 2px rule-3 at a key-centre change, double 1px
   ink-hi lines at a section start. Key centres carry **no colour** anywhere now (zone map, ribbon, bar cells) — only
   the `KEY X` text label, per spec §2.2; `ZONE_COLORS` is gone from `chart.js`, and `app.js`'s zone-swatch `<i>`
   elements were removed (zoneline now reads `KEY <name>` as text). Kept the existing ii-V-I/zone/group data wiring
   from V2 unchanged (`markGroupRows`, `groupLabel`, the key-relative chord spelling) — this was a visual rebuild of
   `chart.js`, not a logic change to `song.js`/`theory.js` (neither file touched).
5. **Header** (`index.html` + `style.css`): TRANSPORT / KEY / LOOP modules with a silkscreen label on the frame
   line (`.module` + `data-label`, matching `header-modules.svg`). Added the `⌂ Home` button (`backToHomeKey() =
   selectKey(song.key)` — pure reuse, inherits the existing pending-at-bar-line/immediate-when-stopped split for
   free; `docs/v3/PLAN.md` (d) had already shown `S.startKey` only needed `selectKey`'s existing unconditional
   `S.startKey = id`, so no new state was needed) and a `−4th` button (`shiftKey(7)`, the same semitone math the
   existing `ArrowLeft` shortcut already used). Added the `Δ+n · home X` key-offset readout (`paintKeyDelta()`,
   mono). **Did not** frame NOW/NEXT/KEYBOARD as bordered modules — see the header-height note below; they kept
   their V2 layout/behaviour, just the new token palette and type scale.

## Header-height budget — measured, not hidden
`docs/decisions/ui-changes-v2.md` fixed a ≤230px (1440×900) / ≤189px (620×800) budget. With the voice rails (+22px
real screen space, an explicit owner ask) and the TRANSPORT/KEY/LOOP module frames (+~20px: 1px border ×2 + 2px
padding ×2 + 3px margin, ×2 rows), the sticky header now measures **~274px at 1440×900 and ~277px at 620×800**
(level 1, no caption; level 0's caption state is a few px taller, as in V2). That is **over the V2 budget by
roughly 44px**, almost entirely accounted for by those two explicitly-requested features. I tightened what I could
without removing them (module padding 2px/margin 3px/label font 9px, rail height shrunk from the spec's implied
~32px total to 22px, sticky's own padding trimmed) and deliberately did **not** add module framing to NOW/NEXT/
KEYBOARD (which `header-modules.svg` also shows as framed) specifically to protect what budget I could. I'm flagging
this rather than claiming compliance: the qa-verifier/critic should decide whether this trade (rails + header
modules vs. the old height budget) is accepted, revisit the rail height further, or ask UX to shrink/collapse a
header row at narrow heights the way V2's `body.cap`/`body.exp` already do.

## Known gaps
- Chord x-position in a split bar (lane C) still uses equal flex division, not the spec's literal
  `x = 8 + w·(b-1)/4` beat formula — every split bar in this song (6, 14, 36) happens to split exactly in half, so
  the two are visually identical for this song's data; not verified against an uneven split.
- Voice rails have no per-rail text label (BASS/VOICING/MELODY) — the 6px rail height left no room for 9px+ mono
  text without growing the header further; the `.kwrap`'s own aria-label and the Help legend describe them instead.
  Flag to visual-designer if this is considered insufficient.
- `docs/research/v3-melody.md`'s two `convention`-confidence findings (bar 1's opening A♭, bars 9-11/11-12 passing
  tones) were folded into the `guess` bucket rather than added as a third visual tier, to avoid a 4th ring style —
  flag to the music-theory-researcher/critic if `convention` should be visually distinct from `guess`.
- The Home-button/`S.startKey` behaviour and the melody auto-suggest logic are exercised by reading the code path
  (both reduce to functions already covered or trivially correct, per `docs/v3/PLAN.md` (d)'s own analysis) but are
  **not** unit-tested — `app.js` does a top-level `fetch`+DOM wire-up that isn't easily importable in Node; this
  was verified only by the Playwright pass described below, not a headless unit test. Flagged for qa-verifier.

## Fix pass (lead's 6-item list, in response to qa-verifier/musician critique)
1. **Header height.** Gated `.module` framing (border + label + the extra padding it needs) to `@media (min-width:
   1100px)` — below that, TRANSPORT/KEY collapse to a bare, unlabelled row (no border/label) exactly as asked.
   `#loopchips` is now `display:none` below 1100px unless `[data-active]` (non-default loop mode), toggled by
   `paintLoop()`. `#levelcap` (caption/note row) is hidden below 1000px via `@media (max-width: 999px)`, same
   precedent as V2's `body.cap`/`body.exp`. Measured in-browser (idle, served app, not the scratch build) after
   these edits: **1440×900 = 281px** (level 0, caption shown) / **272px** (levels 1-3, no caption) — essentially
   unchanged from before this fix pass, because 1440px is ≥1100/≥1000 so none of the three gated rules fire there;
   the module frames and loop row are an explicit, requested feature at that width and I did not strip them.
   **620×800 = 259px at every level** (down from the ~277-316px QA measured pre-fix) — loopchips and levelcap now
   both drop out as intended. **480×800 = 300px** — worse than 620 because `#ctl1` wraps to 3 rows at that width;
   not specifically budgeted for in the original ask (which only named 1440/620) and not further trimmed here.
   Still over the V2 budget (≤230/≤189) at every width measured — flagging honestly rather than claiming
   compliance; closing the rest of the gap at 1440/1100+ would mean dropping the module frames or loop row the
   owner explicitly asked for, which I did not do without a decision from the lead.
2. **Melody disclosure.** Added `#melodycap` (`<span class="melodycap" hidden>`), independent of `voicing.js`'s
   level-0-only `note` field, wired in `paintMelodyPill()`: `$('melodycap').hidden = !(S.melodyOn && hasMelody())`.
   Confirmed in-browser at levels 1/9 through 4/9 (displayed `#levelnum`) that `#melodycap.hidden === false`
   whenever melody is on — the caption no longer vanishes at levels 1-3. Also thickened the guess-ring dash
   (`stroke-dasharray: 6 4`, was `3 2`) and added a non-stroke-pattern cue: guess notes render `♪?` instead of `♪`
   and italicize the note-name text.
3. **Contrast.** Deleted the two leftover V1/V2 override rules that forced white ink on root/7th
   (`.key.role-R text, .key.role-7 text { fill: var(--ink-hi) }` and the matching melring stroke override) so all
   roles fall through to the one correct rule, `.key .deg/.nm { fill: var(--on-color) }` (black). Re-verified via
   WCAG luminance calc against each role's fill token: root 21.0:1, 3rd 13.02:1, 5th/13th 11.2:1, 7th 5.69:1,
   9th 11.69:1, melody 7.62:1, wrong 6.13:1 — all ≥4.5:1 (was 1.12:1 on root, 3.30:1 on 7th).
4. **C4 band/label collision.** `keyboard.js` no longer hardcodes a pixel offset for the hint text; it now measures
   the label's actual rendered width via `t.getBBox()` and positions the hint at `labelEnd + 10`. Confirmed in the
   idle screenshot (`shots-v3dev2/band_c4_check.png`) — the C4 band label and the "C4 (middle C)" hint coexist
   without overlap.
5. **Font embedding.** `build.mjs` now base64-embeds each referenced woff2 as a `data:font/woff2;base64,...` URI
   before inlining `style.css`. Rebuilt both `dist/jazzhands.html` and the repo-root `index.html` (esbuild run from
   a scratch copy with a borrowed `node_modules`, since this sandbox can't create the symlinks `npm install
   esbuild` needs — note for whoever runs this fix pass next, in case their sandbox has the same limitation).
   Verified via Playwright at `file://` on both built files: `document.fonts.status === 'loaded'`, both
   `Atkinson Hyperlegible Next`/`Mono` `check() === true`, zero console errors. Also replaced the stale repo-root
   `index.html` QA had flagged (V-6).
6. **Chart melody lane.** Grew `.chart.mel-on .lane-d` from 14px to 22px and added a `.meldot`/`.meldot.guess`
   onset dot per note (in `chart.js`'s `paintMelody()`), alongside the existing sustain bar, so direction reads
   from dot position even when the pitch range compresses the bars.

Screenshots: `docs/research/shots-v3dev2/idle_{1440x900,1000x700,620x800,480x800}.png`,
`docs/research/shots-v3dev2/band_c4_check.png`. Tests: 51/51 green after all six fixes
(`cd app && node --test tests/*.mjs`). Console clean (zero errors) at all four widths.

## Post-QA2: lead fix (accessibility, round 3)
QA round 2 found two contrast fails on "next"-preview key labels (the dashed-outline pre-emptive chord preview):
- `.nm` (note name) had no override for the `.next:not(.on)` state at all, so it stayed `--on-color` (black) on a plain
  dark unpressed key: ~1.0-1.14:1. Fixed: added `.nm` alongside `.deg` in the existing next-preview override.
- A key that is BOTH `.mel` and `.next` keeps its light `--mel` (#FF5CC8) fill even while unpressed, so the `--ink-hi`
  override meant for a plain dark key dropped to 2.46:1 on the pink. Fixed: a `.key.mel.next:not(.on)` rule (more
  specific, wins by cascade) forces `--on-color` (black) instead, which measures 7.6:1 on that fill (computed, see
  commit). Verified via Playwright: a forced `.mel.next` key now computes `fill: rgb(0,0,0)` for both labels.
Re-ran all 51 tests (green) and rebuilt the public/local single-file artifacts; confirmed via Playwright at file://
that both fonts report `document.fonts.status === 'loaded'` and all 36 bars render with zero console errors.
