# Score-to-Reface transcription workflow (reusable for the next song)

> **22 December 2026:** readers now follow `.claude/skills/read-sheet-music/SKILL.md`. Reading by eye or with straight guide lines gave 24 wrong bars out of 36 here.
> The two-reader comparison below still applies.

This is the lane a new song's melody transcription follows, start to finish. It extends the existing
supervised harness (`CLAUDE.md`, `docs/HARNESS.md`, `harness/ROSTER.md`) rather than replacing it — the
release gate (`harness/mission/release-gate.mjs`) still only ever looks at the single `musician` receipt;
everything below is how that receipt gets built honestly.

## 0. Before starting
- The song's photographed page lives in the owner's local library (`library/sheet-music-source/`) and
  gets copied once into `app/songs/<song-id>.jpg` — this copy is the pinned source for the whole mission.
  Record its sha256 in `harness/mission/packet.json`'s `sourceSha256` field. Both locations stay
  git-ignored (`*.jpg`, `*.jpeg`, `library/`) — **the photographed page itself is never published.**
- Evaluate OMR (Audiveris or equivalent) as a *possible* draft aid, never as proof. See
  `docs/receipts/omr-evaluation-2026-12-20.md` for the full method if you want to repeat the attempt on a
  new photo — in short: it needs ~300 DPI-equivalent resolution and a genuinely clean, flat scan to be
  worth anything at all; a phone photo of a real fakebook page usually isn't, and even "runs without
  error" isn't the same as "output is trustworthy" (check real pitch values, not just exit code).

## 1. Two independent readers
Spawn two genuinely separate agent sessions (the `score-transcriber-a`/`score-transcriber-b` seats —
see `harness/ROSTER.md` "Score-transcription mission pattern"). Each:
- Gets only the exact pinned image (plus an upscaled copy of the *same* file — never a different photo),
  its sha256 to self-verify, the bar count and beats-per-bar.
- Is explicitly told **not** to infer pitches from chord symbols, not to consult any other edition,
  recording, or training-data memory of the tune, and not to see the other reader's work or any prior
  draft of this song's melody.
- Produces one JSON file per `harness/mission/evidence-schema.md`'s `reader-{a,b}.json` shape: every
  bar, every beat accounted for by a note or rest, each event's bbox in the pinned image's own pixel
  coordinates, and a per-bar confidence (`clear`/`ambiguous` with a concrete reason).

## 2. Disagreement register
Diff the two readings bar-by-bar, beat-by-beat. Anywhere pitch, duration, rest/note, or accidental
differs, record an entry in `disagreements.json` (schema in `evidence-schema.md`) with both readers'
values and bboxes. Agreements don't need a register entry — they pass straight through.

## 3. Adjudication (expert-musician, escalated tier)
A third, separate agent — the ROSTER's "two agents at the same tier disagree" escalation rule applies
here by design — receives the disagreement register (and, for context, both full readings) and resolves
each entry using only the evidence: which bbox/crop the source photo actually supports, never a vote or
a convention. Every bar gets a resolution, not just the disputed ones, since this seat is the one that
ultimately owns `receipts/musician.json`. An entry that the photo genuinely can't settle stays
`resolved: false` with a concrete `evidenceNeeded` (what would resolve it — usually "a higher-resolution
or flatter-angle re-photograph of this bar").

## 4. Canonical score -> app events
Only resolutions with `resolved: true` (and therefore eligible for `conf: "verified"`) can feed
`app/songs/<song-id>.json`'s `melody` array. The schema there (`melody-source.js`'s
`reviewedMelodyComplete`) is intentionally all-or-nothing: **one unresolved beat anywhere in the song
withholds the melody everywhere**, including from the keyboard and any two-hand right-hand cue — this is
the existing, correct design, not something this workflow needs to change. Set `melodyStatus:
"transcribed"` and `melodyReview: {source, reviewer}` only once every beat is genuinely `verified`.

## 5. Tests
`app/tests/melody-engine.test.mjs` is song-independent (coverage, rests, ties, tuplets, transposition,
37-key range) and needs no changes for a new song. Add a song-specific regression file (see
`app/tests/melody.test.mjs` for the pattern) pinning the exact resolved pitches once adjudication is
final, so a later edit can't silently drift from what was actually verified.

## 6. QA + receipts
Run the full browser check (`requiredChecks` in `release-gate.mjs`) with the new melody live, then have
separate agent sessions (not the builder) write `receipts/musician.json` and `receipts/qa.json` bound to
the exact `release-gate.mjs snapshot` digest. Builders never sign off their own work — this is not
optional, the gate can't verify it, but the harness's own prior audit
(`docs/receipts/harness-audit-2026-12-20.md`) found that *spawning genuinely separate sessions* is the
only real enforcement, not anything in the gate script itself.

## 7. Report
Whatever remains unresolved, say so plainly and specifically: which bar/beat, what the two readers saw,
and what evidence (a rescan, a different edition's errata, etc.) would actually settle it. A closed gate
with an honest reason is a correct outcome, not a failure to finish.
