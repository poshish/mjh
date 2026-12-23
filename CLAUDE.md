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

## Roles and tiers (see `harness/ROSTER.md`, `harness/roles/`, `harness/modes.md`, `harness/skills/`)
Nine roles, each staffed at T1 haiku / T2 sonnet (default) / T3 opus. Fable is never used. T3 needs a written reason.
Roles: product-manager, music-theory-researcher, tech-pm, developer, expert-musician, ux-designer, visual-designer, qa-verifier, critic.
Pick the tier from the size table in ROSTER.md. Builders never sign off their own work.

## Loop (definition of done in `docs/HARNESS.md`)
research → decide (write to `docs/practice-spec.md` / `docs/decisions/`) → build (disjoint files per agent) →
independent verify → critique → fix → re-verify. Stop when the verifier's checklist is all green and no
open `unverified` claim is presented to the user as fact.

## Learning (every round)
Start: `node harness/learn.mjs brief` and follow what it prints. End: the `learn` skill (`.claude/skills/learn/SKILL.md`). A correction from the owner becomes a guard, not a note.
Anything visible follows `core design/systems/my-jazz-hands/README.md`, the one source of the look.

## Commands
- Tests: `node --test app/tests/*.test.mjs harness/tests/*.test.mjs`
- Browser tests: `cd app && node tests/browser/run.mjs` (needs Playwright; see the top of the file)
- Serve: `cd app && bash run.sh` (Chrome/Edge; Web MIDI needs localhost)
