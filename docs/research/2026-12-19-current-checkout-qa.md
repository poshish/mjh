> **SUPERSEDED**: see `docs/research/2026-12-19-release-candidate.md` for the current, reconciled state of the melody transcription and release QA. This file is kept for history only.

# Current mjh checkout QA — 19 December 2026

This receipt describes the live uncommitted tree based on `a7f4b9c`, including edits made after the consolidated patch. It does not supersede the historical QA of the earlier candidate.

## Diff and dependency review

- The Jazz patch was already applied; it was not reapplied. The current tree also changes `app/songs/all-the-things-you-are.json`, `app/package.json`, and adds `app/package-lock.json`.
- The package and lockfile both request `esbuild ^0.28.2`, locked at 0.28.2. The installed `node_modules` has the AIX binary rather than the required macOS arm64 binary. Direct `node build.mjs` fails with “You installed esbuild for another platform”; using the available 0.25.12 binary with the 0.28.2 host fails with “Host version 0.28.2 does not match binary version 0.25.12.” The build succeeded using the matching 0.25.12 host and binary temporarily, then the preexisting 0.28.2 installation was restored. This verifies the source build, not a clean install from this lockfile.
- The post-patch song edits reduce the draft from 92 to 91 events and change confidence labels (68 `verified`, 23 `guess`). Two tests asserted the older inventory and failed. `app/tests/melody.test.mjs` now checks event bounds, explicit confidence, and that the production selector keeps the draft unavailable, without endorsing the changing counts as source truth.

## Checks on current tree

- `node --test tests/*.test.mjs`: 59 passed, 0 failed.
- `node build.mjs` with a matching temporary esbuild host/binary: local single-file HTML 488 KB and public `index.html` 197 KB. The generated public file is in the uncommitted diff.
- `git diff --check`: pass.
- Source inspection: the chart adds 2/5/1 step badges and an active chord aria label; the stable group bracket remains. The one-time fourth buttons describe next-bar shifts, while the whole-tune mode has active/paused status. The melody ring preserves the underlying key and chord-role fill. Reduced-motion CSS exists. These are source findings, not observed browser behavior.
- `selectMelodySource()` returns no bundled notes because the draft has no `melodyStatus: transcribed`; recorded takes remain available. The review metadata check is declarative and does not authenticate a musical source or reviewer.

## Open gates

- The newer song-data edits mark bars 19 and 29 `verified` despite the adjudication file's unresolved structural/pitch concerns, and alter bar 34 pitches. This remains research data behind the gate. Do not promote the current draft to score guidance or describe its 68 `verified` labels as independently established.
- Browser automation refused the local `file://` build under its URL policy. No fresh 1440/1000/620 px playback, contrast, keyboard, reduced-motion, screen-reader, or MIDI hardware result is claimed. Existing V4 browser evidence predates these edits. A permitted manual browser review of this exact build is still needed.
- No separate verifier or musician assessed the exact live tree in this run. The supplied adjudication and earlier QA refer to earlier revisions. The full 36-bar source-position, note/rest/tie and rhythm map remains unresolved.
- Installing from the current lockfile on this Mac and rebuilding with its own 0.28.2 binary remains to be verified; the existing installation is platform-incomplete.
