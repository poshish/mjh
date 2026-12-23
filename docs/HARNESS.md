# Harness: how work gets done here

## Stages and who runs them
1. **Frame** (lead): write the question, what would change the build, what "done" looks like.
2. **Research** (music-researcher ×N, parallel, mid tier): one narrow question each. Output → `docs/research/<topic>.md`
   with: claim · source URL · quote ≤15 words or paraphrase · confidence · what could not be confirmed.
3. **Decide** (lead): merge into `docs/practice-spec.md`. Each practice level gets: definition in notes, source(s), status, how the app
   labels it. Conflicts between sources are recorded, not hidden.
4. **Build** (engine-builder, ux-designer, visual-designer): disjoint file ownership —
   engine: `src/voicing.js`, `src/theory.js`, `tests/`; look: `core design/systems/my-jazz-hands/` (copied to `system/`); pages: `index.html`, `practice.css`, `melody/`, `src/app.js`, `src/chart.js`, `src/keyboard.js`.
5. **Verify** (qa-verifier, a *different* agent): tests, browser run, spec-vs-implementation table, accessibility spot checks.
6. **Critique** (pedagogy-reviewer + ux-designer + visual-designer as reviewers): written findings ranked by severity.
7. **Fix → re-verify.** One loop is the norm; stop when the checklist is green.
8. **Learn** (lead): run the `learn` skill. Each mistake gets a guard in `harness/LESSONS.md`; `node harness/learn.mjs check` must pass before the next scope.

## Roles x tiers (v2 harness)
See `harness/ROSTER.md` (matrix, size->staffing, escalation), `harness/modes.md` (research / plan / prototype / build / test / critique / retro) and `harness/skills/`.
The lead spawns agents with the Agent tool: `model` = haiku (T1), sonnet (T2, default), opus (T3, reason required). Never fable.

## Model tiers (cost discipline, v1 summary)
- Mid (sonnet): research, building, design review, pedagogy review — the default.
- Low (haiku): run tests, screenshot sweeps, link/format checks, file bookkeeping.
- High (opus): arbitration of source conflicts, final audit. Needs a one-line reason.
Parallelise only independent work; give each agent a self-contained brief and a file it owns.

## Definition of done (checklist the verifier fills)
- [ ] Every named practice in the UI maps to a `verified` entry in `docs/practice-spec.md` (or is labelled generic / experimental)
- [ ] Unit tests encode each source's worked example; all pass
- [ ] Chart chords match the photo (bar-by-bar table checked against the image)
- [ ] Browser: loads with no console errors; play / pause / stop / key change / level change work
- [ ] Screenshots reviewed at 1000px and ~620px (half-screen) widths; text legible, nothing clipped
- [ ] Keyboard-only operation and non-colour cues (labels) confirmed
- [ ] Known limitations are written in the README, not hidden

## Confidence vocabulary
`verified` · `convention` · `unverified` (see CLAUDE.md). The UI may only state `verified`/`convention` as practice facts.

## Using the roles
The role definitions live in `harness/roles/*.md` (older v1 role files are kept in `harness/_old/`) (frontmatter: name, description, model tier, tools). To use them as Claude Code
subagents, copy them to `.claude/agents/`. Otherwise brief a general-purpose agent with the role file's text plus the task.
