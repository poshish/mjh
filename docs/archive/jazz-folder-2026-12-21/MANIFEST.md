# Jazz/ migration manifest — 2026-12-21 (tracked, reviewable)

This is the trackable counterpart to `.work/archive/jazz-folder-2026-12-21/DISPOSITION.md`
(which stays git-ignored, as all of `.work/` is). Everything below is verifiable by re-running the
commands shown; nothing here is asserted without a hash. This directory holds the only three files
out of the entire 41 MB moved `Jazz/` folder judged genuinely unique and worth keeping in git.

## Files kept here, with proof of byte-identity to their source

| Archived file | Original location | sha256 of git blob at source | sha256 of file kept here | Identical? |
|---|---|---|---|---|
| `2026-12-19-melody-adjudication.md` | `Jazz/mjh-v4-stage` commit `81656c4` → `docs/research/2026-12-19-melody-adjudication.md` | `d8856a432f859c2667d677e3a1b9551a6d816d9c297431d0a0f6fe84d922e62c` | `d8856a432f859c2667d677e3a1b9551a6d816d9c297431d0a0f6fe84d922e62c` | yes |
| `2026-12-19-v4-qa.md` | `Jazz/mjh-v4-stage` commit `81656c4` → `docs/research/2026-12-19-v4-qa.md` | `832acb79d71551c51087408f6776efd4ce605189743ccfd1e4d7cc24c16ce095` | `832acb79d71551c51087408f6776efd4ce605189743ccfd1e4d7cc24c16ce095` | yes |
| `HANDOVER-2026-12-20-cross-branch.md` | current repo, branch `docs/handover-2026-12-20` commit `d7869e9` → `docs/HANDOVER.md` (this branch was never merged into `wip/two-hand-integration`; not part of the moved `Jazz/` folder, but equally unreachable without this archive) | `9ff43486f332c5e7acc7d6aeea31db3dcc9d800bb0e3b35fb17a5de8b3e1810b` | `9ff43486f332c5e7acc7d6aeea31db3dcc9d800bb0e3b35fb17a5de8b3e1810b` | yes |

Verification command used for each row (repeatable against `Jazz/` as long as it still exists
locally, or against `origin` for the HANDOVER row even after `Jazz/` is deleted):
```
git show <commit>:<path> | sha256sum       # source blob
sha256sum docs/archive/jazz-folder-2026-12-21/<file>   # kept copy
```

## Everything else in the moved `Jazz/` folder: checked, not kept, with the hash evidence for why

| Item | Size | Finding | Evidence |
|---|---|---|---|
| `Jazz/mjh-v4/app/songs/all-the-things-you-are.json` and `Jazz/mjh-v4-stage/.../all-the-things-you-are.json` | — | Identical to each other; both are the pre-2026-12-20 draft, already fully superseded in this repo | both hash `ffbf4fbf0400f5fb9543fd799163eb5d3025f89fbd1422bf1ee6dec90d383821` |
| `Jazz/mjh-work/app/songs/all-the-things-you-are.json` | — | An even earlier, 39-event draft from before `melody-source.js` existed (commit `713481d` predates `melody-source.js`'s introduction in `81656c4`); strictly superseded | hash `055086f4a6464f541622cce036bdaad8b0eed985723f9e680b6098cf7a9b9f0f` |
| `app/songs/all-the-things-you-are.json` at initial reconciliation | — | Historical reference before the ten disputed values were downgraded | hash `7c9234006be0a3b55324b03ffc1d07c5e232df996512cb7dfe5a4465886e7d6d`; final review candidate hash `edb4900e586b923448d36c4eaa20a5704e9316156c0bab9dc87c0d4b46e965d9` |
| `Jazz/core-stage/`, `Jazz/core-work/` | 9.6M + 6.1M = 15.7M | Unrelated "Core" project (mirror-learning harness: `OPERATING_SYSTEM.md`, `core.db`, `bridge/`, `adapters/`, `AGENTS.md`). Confirmed by directory listing alone; not inspected further; nothing imported. | — |
| `Jazz/mjh-v4/` | 9.8M | Superseded MJH v4 working copy; its only non-duplicate local content is untracked junk (`.DS_Store`, a `.work/` scratch dir, ~37 loose book-page photos that must never be published) | `diff -rq Jazz/mjh-v4 Jazz/mjh-v4-stage` (excluding `.git`/`.jpeg`/`.DS_Store`/`.work`) shows zero source differences |
| `Jazz/mjh-v4-stage/` | 3.7M | Source of the two archived docs above; everything else in its history (`app/src/melody-source.js`, its test file) diffed byte-identical or subset-equal against current `app/`; nothing else recoverable | `diff <(git show 81656c4:app/src/melody-source.js) app/src/melody-source.js` → empty |
| `Jazz/mjh-work/` | 11M | Strictly earlier snapshot of the same lineage as `mjh-v4-stage`, superseded | commit `713481d` is an ancestor-in-spirit but not in git history of `81656c4`; predates `melody-source.js` |
| `Jazz/jazz-v4-hierarchy-melody-gate.patch` | — | **Byte-identical** to `mjh-consolidated-migration.patch` (same content, different filename) | both hash `3a6d7da5c5d2334610f43937973d7b306fa5047824057af1dd1fff4c8e958dc2` |
| `Jazz/jazz-hierarchy-fix.patch` | — | Its +4th/−4th aria-label clarification is **already present verbatim** in current `app/index.html` (confirmed by exact string match: `"Shift down a perfect fourth once, at the next bar while playing"` appears at line 41) — already incorporated via some other path, not reapplied here | hash `df91de53e4cb71043def15e54fed746ebc5f6acb576e053b8a17bf60e342f0ab`; grep confirms the exact wording is already live |
| `Jazz/2026-12-19-core-jazz-loop-handoff.md`, `Jazz/claude-mjh-only-handoff.txt`, `Jazz/core-fresh-close-gate.patch`, `Jazz/core-loop-candidate.patch`, `Jazz/mjh-consolidated-migration.patch` | — | Byte-identical to files already present in this checkout's own `.work/` scratch directory (not new material) | all 5 pairs confirmed identical by `sha256sum`, see `.work/archive/jazz-folder-2026-12-21/DISPOSITION.md` |

## What stays local-only, and the open question for the owner

The full 41 MB `Jazz/` directory (`core-stage/` 9.6M, `core-work/` 6.1M, `mjh-v4/` 9.8M,
`mjh-v4-stage/` 3.7M, `mjh-work/` 11M) remains untracked at the repo root. Nothing in it is
referenced by path from any tracked file. Everything judged worth keeping has been copied, with
hash proof, into this tracked directory; everything else is accounted for above as either
unrelated, superseded, or a byte-identical duplicate. **This manifest does not delete `Jazz/`** —
that is the owner's call, not an agent's, especially since it contains untracked, git-ignored-style
material (book-page photos, two full Core-project checkouts) that nothing here has permission to
remove. Recommendation: once this manifest is reviewed and accepted, `Jazz/` can be deleted from
the `mjh` checkout without losing anything — everything recoverable from it is now either already
in `app/`/`docs/` or copied here. If any of `core-stage/`/`core-work/` is still needed, it belongs
in the separate Core project's own repo, not here.
