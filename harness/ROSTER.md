# Roster: roles x tiers

Every role can be staffed at three tiers. The lead (the main Claude session) picks the tier per task using the size table below.
**Fable is never used.** Opus needs a one-line reason written in the task brief.

| Role | T1 Haiku (bounded, mechanical) | T2 Sonnet (default judgement) | T3 Opus (arbitration, novel design) |
|---|---|---|---|
| product-manager | Keeps backlog/changelog tidy, checks scope against the PRD | Writes PRDs, personas, acceptance criteria, prioritises | Re-scopes the product, resolves conflicts between roles |
| music-theory-researcher | Link/quote/citation checks, collects candidate sources | Researches one question, rates confidence, writes `docs/research/` | Reconciles conflicting sources, rules on what may be called "verified" |
| tech-pm | Builds file-ownership and task tables from a plan | Architecture gaps, interface contracts, task decomposition, test plan | Harness or architecture restructure, cross-cutting migrations |
| developer | Mechanical edits, renames, CSS tweaks from an exact spec | Implements a feature or rule with tests, owns named files | Rewrites a core module (e.g. the keyboard model), hard bugs |
| expert-musician | Checks a chord/voicing table against the spec; plays through the checklist | Reviews levels and voicings as a teacher; judges playability at the keys | Final say on a practice claim, style or voice-leading dispute |
| ux-designer | Walks a scripted flow, lists friction | Designs and reviews flows for a given learner level (beginner / intermediate / expert) | Information architecture for the whole app, trade-offs between learner levels |
| visual-designer | Contrast, size and clipping sweeps at set widths | Layout, hierarchy, colour, density at half-screen and full-screen | A new visual system or a layout redesign |
| qa-verifier | Runs tests, screenshots, console and range sweeps, fills the checklist | Drives exploratory sessions, spec-vs-app tables, finds edge cases | Audits the verifier's own coverage before a release |
| critic | Lists obvious omissions | Red-teams a deliverable against the PRD and the non-negotiables | Final release audit |

## Size -> staffing
| Size | Example | Staffing |
|---|---|---|
| S | one CSS fix, one chord label | lead + developer T1/T2, qa T1 |
| M | a new panel, a new practice level | PM T2 -> tech-pm T2 -> developer T2 -> qa T1 -> musician/UX T2 review |
| L | V2 layout + keyboard model | all roles T2 in research mode, tech-pm T2 plan, developer T2 x2 (disjoint files), qa T1+T2, critic T2 |
| XL | harness or architecture restructure | T3 for tech-pm and critic only; everything else T2; a T3 audit at the end |

## Escalation (tier up) and de-escalation
Tier up when: two agents at the same tier disagree · a claim would be shown to the learner as `verified` · a change touches the
spec, the song data or the voicing rules · a T1 agent reports it could not finish the bounded task · the same bug survives two fix loops.
Tier down when: the task has become a checklist (once the plan is fixed, QA sweeps go to T1).
Never use a higher tier to avoid writing a clear brief.

## Rules every agent gets in its brief
1. Read `CLAUDE.md` and `docs/HARNESS.md` first. 2. You own only the files named in the brief. 3. The builder never signs off its own work.
4. Report: what you did, evidence (command output, screenshot path), what you could not confirm. 5. Paraphrase sources; quote at most 15 words.
