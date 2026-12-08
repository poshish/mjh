# My Jazz Hands — working rules (read first)

Goal: a practice companion that sits beside sheet music and shows chords on a keyboard, in any key, for learning jazz.
The owner is a learner who will trust what the app teaches. **A wrong or imitated musical practice is worse than a missing one.**

## Non-negotiables
1. **No imitation pedagogy.** A practice level may only be presented under a teacher's/tradition's name (Rosenwinkel, Bill Evans, Barry Harris …)
   if `docs/practice-spec.md` lists it as **verified** with a source. Otherwise it is labelled generically
   ("Root + 7th", "Closed inversions") or marked *experimental*, and the UI says so.
2. **Every musical claim has a source and a confidence**: `verified` (primary or ≥2 independent reputable sources),
   `convention` (widely taught, sources agree on the shape but not on a named origin), `unverified` (could not confirm).
3. **Research ≠ building ≠ checking.** The agent that builds never signs off its own work. A separate verifier re-derives the facts.
4. **Test what you claim**: engine rules need unit tests that encode the source's example (e.g. the exact notes the source shows).
5. **Look at it**: any UI change is verified in a real browser (Playwright screenshot at desktop and half-screen width) and critiqued.
6. Don't copy copyrighted text/notation from sources — paraphrase, cite, link.

## Roles (see `harness/roles/`)
| Role | Model tier | Does |
|---|---|---|
| music-researcher | mid (sonnet) | Finds and cites sources, rates confidence, never guesses |
| pedagogy-reviewer | mid (sonnet) | Expert musician: checks the app's levels/voicings against `practice-spec.md` and actual playability at the keyboard |
| engine-builder | mid (sonnet) | Implements rules in `src/voicing.js`/`theory.js` + tests |
| ux-designer | mid (sonnet) | Task flow, learnability, practice-at-the-piano ergonomics, accessibility |
| visual-designer | mid (sonnet) | Hierarchy, colour, typography, density at half-screen next to sheet music |
| qa-verifier | low–mid (haiku → sonnet) | Runs tests, drives the browser, screenshots, checks claims vs spec |
| critic / arbiter | high (opus) — rarely | Only to settle disputes or for a final audit |

Default to **mid**. Use low for mechanical checks. Escalate to high only with a stated reason.

## Loop (definition of done in `docs/HARNESS.md`)
research → decide (write to `docs/practice-spec.md` / `docs/decisions/`) → build (disjoint files per agent) →
independent verify → critique → fix → re-verify. Stop when the verifier's checklist is all green and no
open `unverified` claim is presented to the user as fact.

## Commands
- Tests: `cd app && node --test tests/engine.test.mjs`
- Serve: `cd app && bash run.sh` (Chrome/Edge; Web MIDI needs localhost)
