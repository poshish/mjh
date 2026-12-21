# Handover — My Jazz Hands, 2026-12-20

A harness scan of everything done this session, checked against `docs/HARNESS.md`'s
Definition of Done and `harness/ROSTER.md`'s rules, for whoever (human or agent) picks
this up next. Read `CLAUDE.md` and `docs/HARNESS.md` first — this doc assumes them.

## 1. Repo state (verified via `git fetch origin`, all branches confirmed to match origin)

| Branch | Head | Ahead of `main` | Pushed? |
|---|---|---|---|
| `main` | `8789500` | — | yes (untouched all session) |
| `wip/ledger-visual-pass` | `c3b3991` | 5 commits | yes |
| `wip/two-hand-reface-audit` | `0d6b275` | 2 commits | yes |
| `chore/library-reorg` | `e51f1cc` | 1 commit | yes |

**None of these branches is merged into `main`.** `main` and `jazz.shih.pw` (GitHub Pages)
are exactly as they were at the last release (`8789500`). All three WIP branches are
sitting ready for your review/merge decision — nothing has been decided on your behalf.

**Platform constraint, confirmed repeatedly this session**: this session's device-bridge
shell cannot `git push` (Cowork blocks it at the network level — "only clone, fetch and
plain downloads work here"). Every commit above was made here, then pushed by the user
from their own Terminal. **Whoever continues this work needs to know that pattern**: commit
locally in-session, hand the user the exact `git push` command, then verify with
`git fetch origin` — don't assume a push succeeded just because the command was run.

## 2. Workstream status against the Definition of Done

### `wip/ledger-visual-pass` — visual redesign ("Ledger")
- [x] Research: are.na + Design Systems International, both the static marketing sites
  and (via two user screen recordings, frame-extracted with ffmpeg) the signed-in,
  dynamic product interfaces.
- [x] Two directions compared ("Ledger" vs "Grid"), one chosen with a stated reason.
- [x] Implemented in the real app (`app/style.css`, `app/index.html`, rebuilt
  `index.html`), not just mocked up.
- [x] Browser-tested at 1440 / 1000 / 620px via `raw.githack.com` + the built-in browser
  (play/pause/resume, key-shift callout, bar-36 turnaround/wraparound, keyboard
  focus-visible ring, Settings→Melody gate message) — no bugs found.
- [x] 61/61 unit tests pass; build succeeds; photo-exclusion confirmed (0 `data:image`
  bytes in the public `index.html`); melody gate and song JSON confirmed byte-identical
  to the pre-pass commit.
- [ ] **Not done: merged to `main`.** Explicitly held for your review per your own
  instruction ("Leave a reviewable result for my approval before pushing or publishing").

### `wip/two-hand-reface-audit` — left-hand-chord/right-hand-melody research
- [x] Reface CS facts researched and sourced (37 keys/3 octaves — Wikipedia; octave
  slider ±2 octaves whole-step — Sound on Sound; factory-default C2–C5 — Sweetwater
  Quickstart Guide, cross-referenced not single-sourced).
- [x] **A real discrepancy surfaced, not hidden**: the app's own existing code
  (`voicing.js`, `keyboard.js`) hardcodes C3–C6, matching octave-slider position **+1**,
  not the factory default. Flagged in the doc as needing your confirmation — not resolved
  unilaterally.
- [x] Full per-bar, per-event audit (99 melody events × 5 slider positions) using the
  app's own `song.js`/`voicing.js` unmodified — not a re-implemented or guessed engine.
- [x] A genuine problem found and reported honestly rather than smoothed over: the
  existing rootless-voicing level, reused unmodified as "the left hand," crosses hands
  with the melody in 77 of 99 events — it was designed as a single-hand comping shape,
  not for a two-hand split. A narrower LH voicing is recommended but **not built**.
- [x] Interactive HTML mockup (`docs/research/two-hand-mockup.html`), standalone, no
  build step, with a live-MIDI listener for hardware testing.
- [x] Audit script (`docs/research/scripts/two-hand-audit.mjs`) committed and verified
  to regenerate the committed JSON byte-for-byte — the claims are reproducible, not
  asserted.
- [ ] **Not done: opened in an actual browser at 1440/1000/620px from this session** (the
  file exists and is responsive by construction, but hasn't been screenshotted/driven
  the way the Ledger pass was — would need the same push-branch → raw.githack workflow).
- [ ] **Not done: tested with real Reface CS MIDI hardware** — needs your hands and your
  keyboard; the mockup supports it, this session cannot drive it.
- [ ] **Not done, and explicitly out of scope per your instruction**: no new LH voicing
  built, nothing wired into the real app. This is a research/review deliverable only.

### `chore/library-reorg` — file organization
- [x] 37 loose, UUID-named book-page photos at the repo root identified individually
  (contact-sheet review, not inferred) and renamed to their actual song titles. **Note
  for the record**: the first pass at this wrongly assumed all 37 were the project song;
  caught and corrected in the same session once you flagged it.
- [x] Confirmed only one of the 37 (`all-the-things-you-are.jpeg`) is this project's song;
  confirmed it's a different file from the one the app actually embeds
  (`app/songs/all-the-things-you-are.jpg`), which was never touched.
- [x] Two screen recordings moved and renamed for their actual content (design research,
  not song material).
- [x] `.gitignore` hardened (`library/`, `*.mov` added) as a redundant safety net on top
  of the existing `*.jpeg`/`*.jpg` rule — this material was already untracked, so the only
  real git diff is the `.gitignore` line itself.
- [x] Tests (61/61) and build re-verified after the move — nothing broke.

## 3. Pre-existing issue noticed, not caused by this session's work
`README.md` line 46 still says "No melody yet. The photo's melody isn't transcribed." —
stale since the round-1 melody re-transcription (86/91 verified, committed at `8789500`).
Not touched here (out of scope for any of this session's three tasks), but worth fixing
whenever `main` is next updated.

## 4. Decisions that need you, not an agent
1. **Octave-slider assumption** (two-hand audit, §2 above): is your Reface CS normally at
   +1, or should the app's modeled range move to the factory default (0)? This changes
   a real, sourced finding (5 melody notes go out-of-range at +1; 0 go out-of-range at
   factory default).
2. **Merge or hold** each of the three WIP branches — none has been merged to `main`.
3. If you want the two-hand mode pursued further: a new, narrower left-hand voicing
   needs designing (root+7th or root+3rd, kept low) and this audit re-run against it —
   not started.

## 5. Where everything lives (all paths relative to repo root, all on the branches above)
```
docs/design/2026-12-19-visual-design-pass.md          Ledger: research + decision + implementation
docs/design/2026-12-20-arena-dsi-design-language.md   are.na/DSI findings, MJH-specific framing
docs/research/2026-12-20-two-hand-reface-audit.md     Reface CS audit + findings
docs/research/two-hand-mockup.html                    interactive review mockup
docs/research/two-hand-audit-data.json                raw audit output
docs/research/scripts/two-hand-audit.mjs              reproducibility script
docs/research/2026-12-20-design-language-portable.md  portable are.na/DSI design-language reference (new, see below)
docs/HANDOVER.md                                       this file
library/sheet-music-source/                            37 correctly-titled fake-book photos + manifest.json
library/screen-recordings/                             the two research recordings
```

## 6. Non-negotiables this handover re-affirms (from `CLAUDE.md`, unchanged)
No imitation pedagogy presented as fact · every musical claim sourced and confidence-tagged
(`verified`/`convention`/`unverified`) · the agent that builds never signs off its own work ·
UI changes verified in a real browser · no copying copyrighted notation/text · **the
photographed book pages must never be published** (all 37 remain git-ignored, confirmed).
