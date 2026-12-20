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
