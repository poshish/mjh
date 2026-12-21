# Reconciliation receipt — moved Jazz/ material and docs/receipts/ cross-reference

2026-12-21. Same-session continuation of the wip/two-hand-integration work, reconciling the
2026-12-21 melody re-adjudication (90 events, 83 verified/7 guess, installed earlier this session)
against (a) a user-moved `Jazz/` folder of prior-session checkouts and loose files, and (b) eight
pre-existing, already-committed `docs/receipts/*-2026-12-20.md` files that had not yet been read
this session. This is not a new transcription pass; no new pixels were examined.

**Migration evidence, now in two places on purpose, for two different readers.**
`docs/archive/jazz-folder-2026-12-21/` is **tracked** and appears in this diff: it holds the three
files judged genuinely unique and worth keeping (two 2026-12-19 research docs recovered from an
unmerged commit, and a 2026-12-20 cross-branch handover recovered from a second unmerged branch),
each with a `MANIFEST.md` row proving, by sha256 of the exact git blob versus the kept copy, that
it is byte-identical to its source — not summarized, not re-typed. `.work/archive/jazz-folder-
2026-12-21/DISPOSITION.md` stays git-ignored (as all of `.work/` is, by long-standing project
convention, since `.work/` is scratch space) and gives the fuller narrative disposition of every
single item in the 41 MB moved `Jazz/` folder, including the parts judged not worth tracking. The
moved `Jazz/` directory itself (41 MB, five checkouts: `core-stage/` 9.6M, `core-work/` 6.1M,
`mjh-v4/` 9.8M, `mjh-v4-stage/` 3.7M, `mjh-work/` 11M) remains untracked at the repo root and is
**not** part of this diff; `docs/archive/.../MANIFEST.md` accounts for every item in it by hash and
recommends it can now be deleted without losing anything — that deletion is the owner's call, not
made here.

## What changed and why

### Bar 31 — corrected from an uncontradicted internal claim to a documented, cited restoration

The 2026-12-21 adjudication (`app/songs/all-the-things-you-are.json` as installed earlier this
session) placed an eighth-note/triplet-eighth figure in beats 1–3 of bar 31 and its own test
asserted, in writing, that "no notation for beats 3–4 could be located in the photograph at all
(not even an ambiguous mark)." That claim was made without consulting two pre-existing, dated,
independent readings that directly contradict it:

- `docs/receipts/music-full-2026-12-20.md`: "G3 quarters at 1/2; three G3 triplet quarters at 3,
  3⅔, 4⅓ ... Five repeated-height heads; bracketed '3' over final three ... **Successive triplet
  onsets and ⅔ duration confirmed**; pitch G3 not independently calibrated."
- `docs/receipts/music-review-2026-12-20.md`: "A bracketed three-note triplet follows two quarter
  notes. Its three attacks are successive, spanning two beats ... Corrected events start at beats
  3, 3⅔ and 4⅓, each duration ⅔. The first two quarter notes remain at beats 1 and 2 ... **Timing
  defect resolved in this exact JSON**; the photographed pitch has not received an independent
  calibrated check here."

Both are explicit that this exact rhythm was already correctly encoded in the pre-session (Dec 20)
song data, and both are explicit that only the rhythm — not the pitch — was confirmed. The
2026-12-21 rewrite lost this rhythm and replaced it with an unrelated, uncorroborated figure while
marking all five resulting events `verified`.

**Fix applied**: `app/songs/all-the-things-you-are.json` bar 31 now has five events — quarter notes
at beats 1 and 2, then a triplet at beats 3, 3⅔ and 4⅓ (each ⅔ beat, ending at beat 5, full bar
covered) — all pitched G3 (midi 55) per the "repeated-height heads" reading, **all tagged `guess`**,
not `verified`, since neither Dec-20 source certifies the pitch. `app/tests/melody.test.mjs` and
`app/tests/two-hand.test.mjs` were updated to assert this exact structure and to cite both sources.
`docs/research/two-hand-audit-data.json` was regenerated (`node scripts/two-hand-audit.mjs`).

### Bar 34 — downgraded from `verified` to `guess` on a newly-surfaced third conflicting reading

The 2026-12-21 adjudication's bar 34 (G3, midi 55, `verified`) is now known to conflict with a
specific, dated, independent reading never consulted at adjudication time:
`Jazz/mjh-v4-stage` commit `81656c4` → `docs/research/2026-12-19-melody-adjudication.md`
(archived at `.work/archive/jazz-folder-2026-12-21/unmerged-commit-81656c4/`): "the opening open
notehead appears on the ledger line above the bass staff, which is **C4** [midi 60], with no
visible flat sign ... a ledger-line C is natural under the four-flat key signature." This is a
third candidate pitch, distinct from both the pre-session draft's F4 (midi 65) guess and the
2026-12-21 adjudication's G3. Per this project's own confidence-tier discipline, a genuinely
disputed reading cannot carry `verified`. **Fix applied**: bar 34's single event downgraded to
`guess` in the song JSON; `app/tests/melody.test.mjs` updated to cite all three readings and assert
`guess`.

### Everything else checked and left unchanged

- Bars 19, 23, 29: a 2026-12-19 critique in the same archived document independently corroborates
  (does not contradict) the 2026-12-21 adjudication's readings for these bars — now cited as
  corroboration in `melody.test.mjs`, values unchanged.
- Bar 30: a 2026-12-20 pixel re-examination (`music-full-2026-12-20.md` addendum) independently
  suggests the first notehead sits higher than the old pre-session guess, in the C4–E4 region —
  directionally consistent with (not a certification of) the 2026-12-21 adjudication's F4 guess at
  that beat. Left as `guess`, unchanged, now cited.
- **The ordinary single-hand keyboard's** fixed range (`app/src/voicing.js`'s `RANGE = { low: 48,
  high: 84 }`, C3–C6, with no user-facing control) matches Reface octave-slider position +1, not
  the factory default — a real, sourced, still-open owner decision surfaced by an unmerged branch
  (`wip/two-hand-reface-audit`, documented via the archived cross-branch handover). **Two-hand
  mode's Reface octave slider is a separate setting and is not part of this open question**: it is
  already fully parameterized (`app/src/two-hand.js`'s `sliderRange(position)`) and already defaults
  to position 0 → C2–C5, the factory default, labeled "(assumed)" in the UI. Only the ordinary
  keyboard's hard-coded range is unresolved; **not changed** here; flagged precisely (not as a
  blanket "Reface range" statement) in `docs/HANDOVER.md` as needing the owner, not an agent.
- "Unrelated Core material" (`Jazz/core-stage/`, `Jazz/core-work/`) was identified and left
  completely untouched; nothing from it was read in depth or imported.
- No file from `Jazz/mjh-v4/`, `Jazz/mjh-v4-stage/`, or `Jazz/mjh-work/` was reapplied as a patch or
  copied over current source; the only material taken from them is the two archived research
  documents (data, not code) cited above.
- The Kävestä prohibition was checked across the whole moved tree and the current repo: no pitch or
  rhythm in the installed data traces to it; both existing mentions correctly decline to use it.

## Verification run after the fix

- `node --test app/tests/*.test.mjs harness/tests/*.test.mjs`: **88/88 pass** (was 85/88 before
  the test updates above; the 3 failures were the two-hand audit assertions that needed recomputing
  against the corrected data, not a sign the fix was wrong — recomputed values are cited inline in
  the test file, not forced to match a preconceived number).
- `node scripts/two-hand-audit.mjs --check`... superseded by a full regenerate (`node
  scripts/two-hand-audit.mjs`, no `--check`) since the melody data changed; output now **89 melody
  events, 36 bars, 13 uncertain**. **These two counts describe different, overlapping sets, not the
  same set twice**: the song JSON's `melody[]` array has **90 total events** (bar 36's explicit
  `{ rest: true }` event included); the audit script's "89" excludes that one rest event because a
  rest has no chord-tone mapping to audit, leaving 89 *playable* events. Of the 90 total events,
  **77 are `verified` and 13 are `guess`** (up from 7 `guess` before this reconciliation — honestly
  more, not fewer, because two of the previously-`verified` claims did not hold up against evidence
  this session had not yet consulted). The audit script's own "13 uncertain" count is identical in
  value to the song-JSON guess count by coincidence of this song having no `guess`-tagged rests, not
  because the two tools compute the same thing — a future song with an uncertain rest would make
  them diverge.
- `node harness/mission/release-gate.mjs check`: still exits 1 (`hold`), now correctly listing bar
  31's five beats and bar 34's one beat among the incomplete/unverified beats, plus all previously
  open QA/browser gates (unchanged, not re-evidenced in this pass).
- `node app/build.mjs`: rebuilt successfully; public `index.html` **no `data:image` occurrences**
  (photo-exclusion intact); `git ls-files` shows no tracked JPG/JPEG/MOV/MP4/WAV/M4A.
- Snapshot digest after this reconciliation: `node harness/mission/release-gate.mjs snapshot` →
  `c89f48b0ae42e4ed24f2725af14d0aaf31c596b19b96282bd83b271839038868`.
- File hashes after this reconciliation: song JSON
  `7c9234006be0a3b55324b03ffc1d07c5e232df996512cb7dfe5a4465886e7d6d`; `melody.test.mjs`
  `6b4ace972a574158191c3559a512b5f6f1295a68bb7a52e4e4ecb56c57890345`; `two-hand.test.mjs`
  `1fed71e806d0ffb80b3ae28e6918ec9b44efa4eddec829f442345488319013e3`; two-hand audit data
  `5617da1f96d45d21b9f148307948d359f7560f83f1aa4d8cb3dbac1cb92006ee`; public `index.html`
  `03cfaa27508d9073359900aea68b6e2c4240020f4386e1c5b9d15092239a842c`.

## Why this does not reopen or close the release gate

This was a correction of a factual transcription error and a confidence-tier downgrade, found by
cross-referencing evidence that already existed in this repository and in material the user had
separately preserved, not a new transcription attempt and not new corroboration of either bar's
pitch. The gate was closed before this reconciliation and remains closed after it — if anything,
more honestly so, since the uncertain-event count rose from 7 to 13. **This reconciliation also
casts reasonable doubt on the blanket reliability of the 2026-12-21 adjudication's other 77
remaining `verified` events**: the exact failure mode that produced the bar-31 and bar-34 errors
(a fresh read of the photo performed without first checking this project's own prior, already-
committed research) is a known, systemic gap, not a one-off. A fresh pass that explicitly
cross-checks every remaining `verified` bar against `docs/receipts/*-2026-12-20.md` and the
archived `Jazz/` evidence before (not after) adjudicating is recommended as the next step toward
closing the gate — see `docs/HANDOVER.md`.

## Explicit boundary checks for this pass

No checkout was created; no patch was reapplied; no newer file was overwritten with an older one
(the two files changed, `all-the-things-you-are.json` and its tests, were changed with inline
citations to older evidence, not wholesale reversion); Core material was documented, not merged;
the Kävestä edition was not used to settle any pitch; the personal-recording mechanism was not
touched or treated as fulfilling the RH score requirement; distinct Root/3rd/5th/7th wording in the
UI (`app/index.html`'s `#lhinterval` options) and in `app/src/voicing.js`'s per-level hints was
checked and found already uniform across all four roles, not singling out the 5th — no change
needed there. Nothing was committed or published; the release gate remains open (`hold`).
