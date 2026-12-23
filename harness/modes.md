# Modes (what an agent is doing)

| Mode | Who | Output | May edit app code? |
|---|---|---|---|
| research | researcher, musician, UX, tech-pm (read-only) | `docs/research/<topic>.md` with claim / source / confidence / unknowns | no |
| design-research | visual-designer | a concrete design-system spec (tokens, type scale, grid, iconography rules) in `docs/research/` or `docs/v*/DESIGN-SYSTEM.md` | no |
| plan | product-manager, tech-pm | `docs/v2/PRD.md`, `docs/v2/PLAN.md` (scope, contracts, acceptance criteria, file ownership) | no |
| prototype | developer | smallest thing that answers an open question; lives in `prototypes/` or behind a flag | only the files it owns |
| build | developer | the feature + tests, logged in `docs/decisions/` | only the files it owns |
| test | qa-verifier | `docs/research/verification-<n>.md` with a filled checklist and evidence | never |
| critique | musician, UX, visual, critic | ranked findings (blocker / major / minor) with a repro or a screenshot | never |
| learn (was: retro) | lead, after every round | an entry with a guard in `harness/LESSONS.md` | tests and harness files only |

Loop: research -> plan -> prototype -> test -> critique -> build -> test -> critique -> ship -> learn. One loop is normal; two max before escalating a tier.
