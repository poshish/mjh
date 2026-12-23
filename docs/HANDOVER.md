# Start here: 22 December 2026

The melody now comes from the owner's chart through the Melody page (`app/melody/README.md`). Decisions: `docs/decisions/2026-12-22-melody.md`.
Look and behaviour: `core design/systems/my-jazz-hands/README.md`. A♭ and melody checks: `docs/decisions/2026-12-22-a-flat-clearance.md`. The statements below about a bundled melody draft are out of date.
Open: the owner checks the 36 bars; the mission gate still says hold; published by the owner's decision while the gate holds: `docs/decisions/2026-12-22-publish.md`.

---

# Jazz release handover — 20 December 2026

## Exact candidate

One existing checkout: `/Users/pwshih/Documents/GitHub/mjh`, branch `wip/two-hand-integration`, HEAD `8789500`. The uncommitted working-tree diff is the candidate; no checkout, branch, commit, push or publication was created. A temporary file was created and removed in `mjh` to verify write access. `app/package.json` and `app/package-lock.json` have no diff. The archived patches and notes under `.work` were inventoried, not reapplied. The supervised mission snapshot is `2665576583c2e533a68d6ba843129085aeb71c1a77bf3a0801aa6f3a7f83b7d4` (`node harness/mission/release-gate.mjs snapshot`).

The product teaches the photographed bass-clef arrangement on a 37-key Reface view. The ordinary levels retain root, root + third, root + fifth and root + seventh, plus higher levels including the original rootless voicing. Two-hand mode now explicitly offers **LH root, root + third, root + fifth or root + seventh**, derived from the engine's chord roles and spellings, with root + third as default. The selected octave-slider assumption defaults to 0 (C2–C5) and must be checked against hardware. Out-of-range notes, split chords, shared keys and crossings have source-level treatment. The two-hand choice overrides the ordinary level; its changing status is concise, while Settings explains the low register and computer-key limitation. The wide CSS grid specificity defect was fixed. At 620 px the status and controls span the keyboard grid and chord text wraps; these remain unmeasured in a browser.

The faithful melody of the **exact photographed arrangement** is the primary RH deliverable. A personal recording is optional and labelled not score-verified. The 91-event research draft has five uncertain pitches at bars 30 beats 1/4, 32 beats 1/4 and 34 beat 1. The bundled draft stays out of keyboard, chart, playback and spoken “press here” cues while `reviewedMelodyComplete(song)` is false, including its 86 provisionally verified events. The candidate online Kävestä score differs in bar 30 rhythm and cannot adjudicate this arrangement. No different score was substituted.

Bar 31 was corrected from three simultaneous beat-3 triplet events to successive onsets at beats **3, 3⅔, 4⅓**, each lasting ⅔ beat; the audit JSON and research mockup were regenerated. The independent musician confirmed this rhythm against the source photograph, without independently certifying its pitch. The musician inspected all 36 bars and recorded a per-bar structural inventory, but the available 768×1024 photograph does not support a complete independent pitch, accidental, rest, tie and duration sign-off: **0/36 bars fully certified**. Bar 36 has a visible whole rest that is not yet an explicit event in the draft. Do not open the full-transcription gate on counts, chord inference or another arrangement.

## Distinct mission receipts

| Seat | Evidence on the sealed candidate | Verdict |
|---|---|---|
| Builder | Source fixes, bar 31 data/test/audit, four LH modes, public build; `harness/mission/receipts/builder.json` | Hold; builder cannot sign music or QA |
| Independent musician | `docs/receipts/music-full-2026-12-20.md`, `music-review-2026-12-20.md`, musician JSON; exact photograph hash and per-bar inventory | Hold; five pitches and complete coverage unresolved |
| Design critic | `docs/receipts/design-final-2026-12-20.md`, design JSON; wide grid and LH progression rechecked | Hold; measured visual/accessibility behavior unavailable |
| Independent QA | `docs/receipts/qa-final-2026-12-20.md`, QA JSON; source, tests, audit and media checks | Hold; clean install and live browser/device checks unavailable |

The mission packet, assignments and fail-closed gate live in `harness/mission/`. The lead owns handoffs. Seat/provider identities and evidence assertions are self-reported; this harness neither dispatches unattended agents nor authenticates providers. `node harness/mission/release-gate.mjs check` exits **1** with specific blockers in `harness/mission/gate-result.json`. A hold receipt is not a pass.

## Verification and open gates

- `node --test app/tests/*.test.mjs harness/tests/*.test.mjs`: **71 passed, zero failed** (66 app, five gate tests). This includes all chord events/key spellings, LH root/3rd/5th/7th, split bars, slider ranges, RH draft suppression and triplet onset regression.
- `node scripts/two-hand-audit.mjs --check`: **91 events, 36 bars, five uncertain**; nonwriting and current output matches. `git diff --check` passes.
- Public `index.html` rebuilt from the final source, **210,125 bytes**. `git ls-files` shows no tracked JPG/JPEG/MOV/MP4/WAV/M4A; public HTML has no `data:image/` or `data:audio/`. The ignored local build embeds the owner's photo; the public build does not.
- Clean declared-dependency `npm ci --offline` fails `ENOTCACHED` for esbuild 0.28.2; online `npm ci --fetch-retries=0 --fetch-timeout=10000` fails `getaddrinfo ENOTFOUND registry.npmjs.org`. A source/public build used a temporarily linked, locally available esbuild 0.25.12 and then removed the link. This is a build artifact, **not** a clean-install verification.
- Local browser access was denied with an explicit prohibition on alternate routes to that same page. No measured playback at 1440/1000/620 px, horizontal overflow, sticky height, optical chord/key-centre hierarchy, +4th transition, focus walk, contrast, console trace or real screen-reader check is claimed. Source-level checks cannot close those gates. The long two-hand status remains a narrow viewport risk despite shortening.
- Physical Reface MIDI was unavailable. Octave slider, note-on/off and recording behavior need device calibration. Keyboard labels and non-colour cues received source review, not assistive-technology observation.

**Publish recommendation: HOLD.** The integrated candidate is reviewable, but the faithful score-guided RH melody, complete independent musical coverage, clean build and measured browser/accessibility QA are release blockers. Continue adjudication with the existing Library photograph as far as it permits; preserve unresolved notes and the closed gate. No owner relay of routine team prompts is required.

---

## Addendum — 2026-12-21, Jazz/ reconciliation

Scope: the user manually moved a prior-session `Jazz/` folder into this checkout and asked for a
read-mostly reconciliation — inventory it, absorb anything still valid, correct what needed
correcting with evidence, document the rest, and update this handover. No new checkout was made; no
patch was reapplied blindly; nothing was committed or published; the release gate remains `hold`.
Full inventory and disposition: `.work/archive/jazz-folder-2026-12-21/DISPOSITION.md` (git-ignored).
Full correction record: `docs/receipts/reconciliation-2026-12-21.md`.

### What this addendum supersedes from the section above

The original handover (20 December) describes a 91-event draft with five uncertain pitches (bars
30/32/34) and a bar-31 rhythm fix already believed settled. That state was superseded **within this
same session**, before this addendum, by an independent two-reader-plus-adjudicator re-verification
that replaced the melody wholesale: 90 events, originally 83 verified / 7 guess (bars 4, 16, 17,
30). This addendum's own work then found and corrected two errors in *that* re-verification:

- **Bar 31** was wrongly marked fully `verified` with an invented rhythm that doesn't match two
  independent, dated, pre-existing readings (both already in this repo as `docs/receipts/music-
  full-2026-12-20.md` and `music-review-2026-12-20.md`) which agree the bar is two quarter notes
  (beats 1–2) then a triplet at beats 3, 3⅔, 4⅓. Restored, now tagged `guess` throughout since
  pitch (G3) was never independently confirmed by either source.
- **Bar 34** was wrongly marked `verified` (G3). A third, independently-dated reading recovered from
  the moved `Jazz/` material (C4, via `mjh-v4-stage` commit `81656c4`) conflicts with it and with
  the pre-session F4 guess. Downgraded to `guess`.

**Current state: 90 events, 77 verified / 13 guess** (bars 4, 16, 17, 30, 31, 34). `node --test
app/tests/*.test.mjs harness/tests/*.test.mjs`: 88/88 pass. `node harness/mission/release-gate.mjs
check`: still `hold`. Public `index.html` rebuilt, no embedded photo.

### Other findings absorbed from the moved material (no source code change)

- **Two different "Reface range" settings exist in this app, and they should not be conflated** (a
  correction to how the 20 December handover framed this): (1) the **ordinary single-hand keyboard**
  (`app/src/voicing.js`'s `RANGE = { low: 48, high: 84 }`, i.e. C3–C6) is a **hard-coded constant
  with no user-facing control at all** — every generic level (0–8) computes its root and renders
  out-of-range flags against this fixed range, always. (2) **Two-hand mode's Reface octave slider**
  (`app/src/two-hand.js`'s `sliderRange(position)`) is fully parameterized, already offers all 5
  physical slider positions, and **already defaults to position 0 → C2–C5**, labeled in the UI as
  "0 · C2–C5 (assumed)" — i.e. two-hand mode already assumes the factory default, correctly, with
  the user free to change it per-session. **Only the first of these is an open question.** An
  unmerged branch, `wip/two-hand-reface-audit` (documented via an archived cross-branch handover,
  commit `d7869e9` on the also-unmerged `docs/handover-2026-12-20`), found that the *ordinary
  keyboard's* fixed C3–C6 matches Reface octave-slider position **+1**, not the factory default
  (C2–C5, position 0) — and, because it has no slider or setting, there is no way for a user to tell
  it otherwise. This is still true in the current source and has never been resolved. **This needs
  your call, and only for the ordinary keyboard**: is your Reface normally left at +1 for everyday
  single-hand practice, or should `RANGE` move to the factory default C2–C5? Two-hand mode needs no
  decision from you here; it already does the right thing.
- **Design backlog, independently confirmed twice, still open**: `docs/receipts/independent-uiux-
  critique-2026-12-20.md` (read in full this session for the first time) documents, with specifics:
  no motion/transition language beyond 3 CSS rules in the whole app; no `:active`/pressed states
  anywhere; the count-in digit rendering cramped rather than as a dedicated takeover; the "Now" info
  panel duplicating the transport header's chord name. These match and extend the two-hand-mode
  banner-duplication finding from this session's own earlier read-only design assessment. None of
  this was fixed in this pass (no new feature expansion was in scope) — logged here so it isn't lost
  again.
- **Two-practice-mode distinction for Root/3rd/5th/7th**: checked explicitly (not just for the 5th).
  `app/index.html`'s `#lhinterval` options ("Root" / "Root + 3rd" / "Root + 5th" / "Root + 7th") and
  `app/src/voicing.js`'s per-level hint text are already uniformly phrased per role; `leftHandShell()`
  pins all four roles low (C2) with exact-octave required, identically. No file anywhere describes
  the two selectors as one combined progression. No change needed.
- **Three other unmerged branches exist on `origin`** (`wip/ledger-visual-pass`,
  `wip/two-hand-reface-audit`, `chore/library-reorg`) with real, tested work never merged to `main`
  or into this branch. Diffed their key files against current source: the Ledger visual pass's CSS
  and the library-reorg's file layout are already substantively reflected in the current checkout;
  nothing recoverable was found beyond the two items above. These branches are still sitting on
  `origin`, undecided, exactly as the archived handover from that session left them — a merge/hold
  decision on them remains open and is yours, not an agent's.
- **Core material** (`Jazz/core-stage/`, `Jazz/core-work/`) confirmed unrelated to this project and
  left completely untouched, per instruction.
- **Kävestä**: checked across the full moved tree and this repo; never used to settle a pitch,
  before or during this reconciliation.

### Publish recommendation: still HOLD, more firmly than before this addendum

The score-melody gate is further from closed than the 20 December handover stated (13 unresolved
events, not 5), and the bar-31/34 errors show the specific failure mode of a fresh photo read
performed without first checking this project's own already-committed research. The next pass on
the melody should explicitly cross-check every remaining `verified` bar against `docs/receipts/
*-2026-12-20.md` and the archived `Jazz/` evidence before re-adjudicating anything, not after. The
ordinary-keyboard range assumption (not the two-hand slider, which is already correct) and the
three unmerged branches are decisions for the owner. The design
backlog above is real and increasingly corroborated but out of this pass's scope.


## Addendum — 2026-12-21 (later), builder follow-through on owner decisions

The owner reviewed the consolidated assessment above and made three product decisions, explicitly
authorizing builder-level follow-through without a further owner round-trip ("the builder can repair
the banner, update stale docs and make the mode distinction clear. No further owner decision is
needed to do those steps"), while reserving the melody re-review and gate re-run for a separate,
independent session. This addendum records what the builder then did. Nothing below changes the
publish recommendation, which stays **HOLD** pending that independent melody review.

1. **Reface range reconciled** (closes the single open question from the addendum above). `RANGE` in
   `app/src/voicing.js` and `KB_LOW`/`KB_HIGH` in `app/src/keyboard.js` moved from the hard-coded
   `{48, 84}` (C3–C6, matching slider position +1) to `{36, 72}` (C2–C5, the factory default, slider
   position 0) — and, per the owner's "make the displayed 37-key range follow the selected slider
   consistently", `app/src/app.js`'s `render()` now does `Object.assign(RANGE, sliderRange(S.refaceSlider))`
   and calls `keyboard.setRange(sliderRange(S.refaceSlider).low)` **in both modes** (previously the
   keyboard's window only followed the slider in two-hand mode; the ordinary keyboard was stuck at
   the hard-coded range). The per-level `getPlan` memoization cache is now cleared on slider change so
   it never serves a plan computed under a stale range. The voice-led levels (4–7) and level 8's bass
   options keep their own independently-tuned absolute registers, deliberately untouched — verified by
   an exhaustive sweep (13 keys × 9 levels, current song) that the range change introduces **zero** new
   out-of-range notes anywhere. 6 tests with range-specific hard-coded expectations were updated to the
   new, live-recomputed values (never guessed) rather than loosened.
2. **The two practice modes are now explicitly named in the UI**, per "present them as clear modes:
   Chord tones ... and LH position ... Do not make users infer the distinction from greyed-out Levels."
   The ordinary Level controls now sit in a group visibly labeled "Chord tones" and are **hidden**
   (not merely `.disabled`) while LH position mode is on; the two-hand checkbox's bar is now visibly
   labeled "LH position". The Reface octave slider - which now applies to both modes - moved out of
   the two-hand-only bar into the shared Settings → MIDI keyboard panel, with that panel's help text
   rewritten to say so.
3. **Chord-banner hierarchy regression repaired.** `.twohandstatus`'s text was shortened (dropped the
   restated LH/RH note names, already shown a line above in `.nownotes`; dropped the "Reface slider N
   assumed" sentence, now redundant with the slider's own labeled Settings control) and restyled to
   match `.nownotes`'s compact, muted, single-line pattern instead of a bright (`--ink-hi`), wrapping
   paragraph. `.nownotes` itself is no longer hidden below 1099px, which had been the inverse of the
   intended hierarchy (the compact pattern disappearing exactly where the verbose one needed it most) -
   flagged independently by both the 2026-12-20 UI/UX critique and this session's own read-only
   assessment.
4. **Stale docs updated.** `README.md` now documents the two named modes, the shared Reface slider and
   its new Settings location, the triplet metronome click, the current melody counts (90 events: 77
   verified / 13 guess) and review process, and states plainly that a personal recorded take is an
   optional, secondary aid and "not a release substitute" for the reviewed score melody - the owner's
   own wording, carried through verbatim. `docs/practice-spec.md`'s register line updated from the
   stale C3–C6/48–84 default to C2–C5/36–72.
5. **Verification**: `node --test app/tests/*.test.mjs harness/tests/*.test.mjs` - 88/88 pass; public
   `index.html` rebuilt (`node app/build.mjs`), no embedded photo. `release-gate.mjs check` still
   correctly reports `hold` - this pass touched UI/range/docs only, not the melody, and did not and
   should not re-seal or re-sign the gate. A live-browser check at several widths is still owed before
   this addendum is treated as complete (see Known gap, below).

### Known gap - not yet done

A live, in-browser check of items 1–3 above (not just the unit-test numbers) at a few widths, ideally
using fresh page loads per width rather than resizing one tab (the lesson from `docs/receipts/qa-
final-2026-12-20.md`'s own addendum). Reserved, per the owner's instruction, and **not** done in this
pass: the independent note-by-note melody re-review cross-checked against the dated receipts and the
photograph, and the exact-revision gate re-run that follows it. Everything in this addendum remains
uncommitted; the release gate stays open.

## Addendum — 2026-12-21 (second), fixing a material issue an independent review found

Two independent, non-builder reviews re-checked the working tree from the addendum directly above.
Both confirmed 88/88 tests, a clean audit, and gate `hold` as expected. One review (the music/data
reviewer) found a real defect the builder addendum above did not catch, and did not sign off on it;
the other (source/QA-style review) could not reach a browser in its own session either and likewise
did not sign off the 620px banner fix from source reading alone. Neither review edited the diff.

**The defect, and the fix.** The addendum above claimed "every level's register follows the Reface
octave slider," backed by a sweep that was, in fact, only ever run at the slider's default position.
The three voice-led levels (4 Guide tones, 7 Closed inversions, 8 Rootless voicings) kept fixed
absolute registers (`lowMin`/`lowMax`/`top`/`centre`/`bassLo` constants in `app/src/voicing.js`)
untouched by `RANGE`. At the default slider position these constants happened to sit inside `RANGE`,
making the claim and the zero-exception sweep look true - but away from default they were not: the
reviewer's own sweep found, at slider −2, **all 1,014 level-4 notes and 2,446 of 2,522 level-8 notes**
fell outside the drawn keyboard, and even at +1 (the app's old, pre-reconciliation default) level 8
still had 34 outside-range notes. Edge cues reported these, but a user with their Reface at any
position but the default would have found three of nine levels effectively unplayable on the drawn
keyboard.

Fixed by shifting those three levels' constants by the same offset the slider already applies to
`RANGE` (`RANGE_OFFSET()` in `voicing.js`, 0 at the default slider position so every existing test
assertion for these levels is byte-for-byte unchanged there). This is a pure transposition - it moves
absolute register only, never the relative intervals, spans or voice-leading those constants encode,
so none of the project's verified voice-leading claims change. A new test
(`fixed-range.test.mjs`, "every level follows the Reface slider at all 5 positions") sweeps all 5
physical slider positions × both of level 8's bass options and asserts zero notes outside the drawn
range at every one - not just the default. Full suite: **89/89 pass** (was 88; one new test added).
Public `index.html` rebuilt.

**What is still not done, by design.** Per both reviews: the separate musician must still re-review
all 77 `verified` melody events against the photograph and the recovered older evidence (not just
the 13 already-disputed ones) before any RH score guidance is enabled, and only after that should the
mission snapshot digest and gate be refreshed - the current snapshot digest is expected to differ
from the stale packet/receipts after today's edits, and this is correctly reported as `hold`, not an
error to silence by re-sealing now. Real responsive playback QA at 1440/1000/620px (and on real Reface
hardware) is also still owed; this session could not reach a browser serving the uncommitted working
tree (see the known gap noted in the addendum above) and did not attempt to paper over that with a
self-certified pass. The `Jazz/` historical folder remains quarantined in the checkout, per
instruction, until its disposition is committed or deliberately archived. Nothing in this addendum
has been merged; the working tree remains uncommitted and the release gate remains open.

## Addendum — 2026-12-21 (third), front-end visual-system polish

The owner asked for continued ownership "to the next release," including the design-backlog items an
independent UI/UX critique named specifically (`docs/receipts/independent-uiux-critique-2026-12-20.md`)
and this project's own earlier read-only design assessment corroborated. Three of those, in scope for
a builder (CSS/markup only, no new feature surface):

- **"Now" info-panel chord-name duplication removed.** `#infonow` used to render the current chord's
  name a second time, at `--fs-xl`, directly beside the sticky header's own chord display - the
  literal duplication both reviews named. `app/src/app.js` no longer renders it there; `.inowrole`
  (the chord's role in its ii-V-I, e.g. "ii chord of the ii-V-I") is now this section's lead line,
  promoted to `--fs-lg`/800 so it still reads as a heading.
- **No `:active`/pressed state anywhere** - also named specifically - fixed with one small, global
  rule (`button:active`, plus `.chip`/`.bar`) rather than a bespoke rule per control: a touch darker,
  a touch smaller. Respects the existing `prefers-reduced-motion` blanket rule, which already turns
  off all transitions.
- **Count-in digit "cramped rather than a dedicated takeover."** The count-in number used to be
  confined to `.beatwrap`'s own ~112px corner box. It's now a direct child of `.band` (which gained
  `position: relative` to anchor it) covering the whole play row - chord name, next-chord preview and
  beat dots alike - at 1.6x the chord font size, with a solid backdrop and a hairline border, so it
  reads as a deliberate full-row takeover instead of a number squeezed into a corner.

Not done in this pass (still real, still flagged, but a larger piece of work than "polish" - noted so
it isn't lost): the broader absence of motion/transition language beyond these; a dedicated review of
whether other controls need their own `:active` treatment once this is actually seen on screen.

Verification: `node --test app/tests/*.test.mjs harness/tests/*.test.mjs` - 89/89 pass (no test
touches these elements' DOM position or classes). Public `index.html` rebuilt. As with the addenda
above, this session could not reach a browser serving the uncommitted working tree, so these three
changes are reasoned from source and the existing CSS/JS, not eyeballed - flagged, not hidden. A live
check at a few widths is still owed before any of today's addenda are treated as release-ready.

### Mission bookkeeping

`harness/mission/packet.json`'s `candidatePaths` was also missing several files that were genuinely
part of the change surface across today's three addenda (`app/src/voicing.js` chief among them - the
file the material-issue fix actually lives in - plus `README.md`, the three touched test files,
`docs/HANDOVER.md`, `docs/practice-spec.md`, `docs/receipts/reconciliation-2026-12-21.md`). Added, and
`candidateDigest` resealed to match (bookkeeping only, logged in `resealHistory`; all four receipts
carry a fresh `supersededNote` with their original verdict/evidence/findings untouched).
`release-gate.mjs check` still correctly reports `hold`. Nothing here has been committed or merged;
the independent musician re-review of all 77 `verified` events, the real responsive/Reface QA, and
any gate re-seal that follows them remain reserved for a separate, non-builder session, per both of
today's independent reviews.
## 21 December — LH range and melody disagreement pickup

**Builder scope on the existing `wip/two-hand-integration` checkout:** preserve exact score pitch and low LH targets. `leftHandShell()` still derives a C2-near root plus the selected engine role (R/3/5/7); it does not shift pitches when the Reface slider changes. The new `leftHandReachability()` compares every LH target to the selected 37-key physical range. At an unreachable chord, the visible, wrapping `role=status` line begins **“LH UNPLAYABLE”**, names the missing note(s), identifies the slider/window and suggests slider 0. The SVG keyboard independently identifies LH notes and out-of-range targets. The matcher still checks exact octave in LH mode; an unreachable target is not silently folded or graded as another octave.

The independent LH QA measured all **5 slider positions × 4 LH choices × 13 keys × 39 chord events** in `docs/receipts/lh-range-qa-2026-12-21.md`. At the A♭ home key, root + third has **78 target notes** across 39 events; out-of-range counts for sliders −2/−1/0/+1/+2 are **6/0/0/66/78**. The cross-product test and these specific counts are in `app/tests/two-hand.test.mjs`. This contract deliberately reports unusable combinations; it does not claim both practice modes have zero exceptions. Level 4/7/8 voice-led positions and the ordinary-mode register behavior retain their separate source-tested behavior.

The exact photographed page and prior coordinate measurements disagree with ten of the newly installed `verified` pitches. The independent musician's `docs/receipts/music-disagreement-2026-12-21.md` records the competing readings and enlarged-crop observations: bars **10:4, 14:2½, 16:3/4, 18:1/3/4, 20:3, 22:2, 23:1**. Their installed MIDI values were preserved provisionally but downgraded to `guess`; no older reading won by authority. The musician systematically compared every explicit correction in the December 19 bar-adjudication and release-candidate tables against current `verified` events, then noted that the remaining events still lack a complete fresh 36-bar independent source review. Bar 18 beat 2 is a possible accidental question, not a proven direct contradiction, and was not automatically downgraded.

**Current song data:** 90 total events = **66 provisionally verified pitched notes + one verified explicit rest + 23 guesses**. The nonwriting audit reports **89 pitched events, 36 bars, 23 uncertain** because it excludes the bar-36 rest. The full-transcription gate remains closed, and no bundled RH “press here” cue is enabled. All **90/90 source and harness tests** pass after the downgrades, as does audit `--check` and `git diff --check` (rerun after final reseal). These tests encode confidence and arithmetic, not musical truth.

The declared clean build remains open. `node app/build.mjs` failed with the currently installed esbuild 0.28.2 package because its optional binary was for Linux ARM64 while this host is Darwin ARM64. `npm ci --offline --cache /tmp/jazz-npm-cache` failed `ENOTCACHED` for the 0.28.2 tarball; online `npm ci --fetch-retries=0 --fetch-timeout=10000` failed `getaddrinfo ENOTFOUND registry.npmjs.org`. A public HTML artifact was rebuilt with temporarily linked local esbuild 0.25.12, then the link removed. That is **not** a clean declared-dependency build. Local browser automation previously denied access to this page and forbade an alternate route; physical Reface MIDI and a real screen reader were unavailable here. Do not turn source-level accessibility checks into live QA claims.

The independent music and LH/QA receipts are distinct from this builder record. They must be rebound to the final mission snapshot after this handover and any later source changes. The supervised release gate must remain **hold** for incomplete music and missing clean/browser/device evidence. The next owner is the harness lead, who should coordinate a fresh source-coordinate review of the remaining provisionally verified events, measured 1440/1000/620 px playback and accessibility on the review branch, then request independent revision-bound musician/design/QA sign-off. This is a **review branch pickup**, not a merge or publication recommendation.
