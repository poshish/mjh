---
name: learn
description: Close a round of work in My Jazz Hands by turning what went wrong into a guard. Use after the owner corrects something, after a test catches a mistake, when the owner asks for a retrospective, and before moving to the next scope.
---

# Learn

A note nobody reads changes nothing. A lesson counts only when something will stop the mistake next time.

## Before work
`node harness/learn.mjs brief design` (or melody, sound, harness, reporting). It prints one line per rule. Follow them.

## After a round
1. **Collect.** Go through the owner's messages, failed tests and your own corrections. One line each: what happened, not why it was understandable.
2. **Find the cause.** Ask what would have caught it earlier. "Be more careful" is not an answer.
3. **Seen before?** Look in `harness/LESSONS.md`. If it is there, raise `Again` and strengthen the guard. Do not add a second entry.
4. **Guard it**, first option that fits:
   - a test that fails on the old mistake (undo the fix, see it fail, put it back)
   - a tool or design token that makes the mistake impossible
   - one question to answer before finishing. At most 8 of these; one that comes back must become a test.
5. **Write the entry**, then run `node harness/learn.mjs check` and `node --test harness/tests/*.test.mjs`.
6. **Remove.** Delete an instruction that a test now covers, or that nobody used. The harness should get stronger, not longer.
7. **Report** `node harness/learn.mjs score` to the owner in one or two sentences. The number to watch: how many mistakes the owner had to catch.

## What the harness may change by itself
Lessons, tests, briefs, role notes and skills.

## What only the owner changes
The non-negotiables in `CLAUDE.md`, the release gate and its receipts, "checked by you" marks, anything that publishes, and removing or loosening a guard.
Propose these in plain words and wait. Never record your own work as independently reviewed.

## A repeated procedure becomes a tool
Done by hand twice: write the steps into a skill. Done three times: make it a script with a test.
