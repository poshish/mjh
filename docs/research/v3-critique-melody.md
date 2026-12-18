# Critique: V3 melody implementation (expert-musician / music-theory-researcher, T2)

Scope: verify the shipped melody (`app/songs/all-the-things-you-are.json`, `app/src/voicing.js`, `app/src/app.js`)
against `docs/research/v3-melody.md` and CLAUDE.md non-negotiables #1/#2. Read-only; no app code touched.

## 1. Confidence field vs. research doc — one mismatch found

38 of 39 shipped `conf` values match the research doc exactly, once `convention`→`guess` folding (declared in
`docs/decisions/ui-changes-v3.md` Part B item 1) is applied: bars 9 and 11 (the two single-source "convention"
passing-tone findings) were correctly folded into `guess`, matching the developer's stated rule.

**Blocker — bar 1 is mistagged.** The research doc marks bar 1 (opening A♭) as **`convention`** (one named
source for the pitch, S3/S5), explicitly the *same confidence tier* as bars 9 and 11. The developer's own prose
in `ui-changes-v3.md` lists the 7 "verified"-bucket items as "bar 6 beat 3, bars 7/8, bars 23/24/25" — **bar 1 is
absent from that list**, i.e. the developer did not intend to ship it as `verified`. But the shipped JSON has
`{"bar":1,...,"conf":"verified"}`. This is the one place where the fold went the wrong direction: a single-source,
contour-only claim is shown to the learner as cross-checked fact (solid ring, solid chart-lane mark, same visual
tier as the two-independent-source bars 7/8/23-25). Per CLAUDE.md #2 ("every musical claim has a source and a
confidence") this overstates confidence and should read `guess` (consistent with bars 9/11) or, if the lead wants
a middle tier (see #4 below), `convention` — not `verified`. Count check: shipped data has 7 `verified` entries
(bar 1, 6b3, 7, 8, 23, 24, 25); the correct count per the research doc + developer's own stated rule is 6
(6b3, 7, 8, 23, 24, 25), with bar 1 in the `guess` bucket alongside bars 9/11.

All other bars/beats match 1:1 (same bar, same beat, same `conf` bucket) — no other mismatches found.

## 2. On-screen disclosure — meets the non-negotiable, text quoted

Shipped, verbatim:
- `app/index.html` `#melnote` (Settings, visible whenever melody data exists): *"The melody shown is mostly a
  chord-tone guess, not a verified transcription of the tune's real melody; bars 1-8 transposed to 9-16, and a
  few marked notes, are independently sourced. A solid ring = sourced; a dashed ring = guess."*
- `app/src/voicing.js` line 18 (level 0's `note` field): *"Melody is shown at every level as an experimental
  chord-tone guess (solid ring = independently sourced, dashed = guess) — see Settings for which notes are
  which."*
- `app/src/app.js` line 714, Help popover, appended only when `hasMelody()`: *"Melody = ring (solid = sourced,
  dashed = a chord-tone guess - see Settings)."*

This plainly tells a learner, in the UI itself (not just the research doc), that most of the melody is an
unverified guess and not a real transcription — satisfies CLAUDE.md #1 (no imitation presented as fact: nothing
here is attributed to Kern/a named transcription) and #2 (confidence shown, not just recorded internally). Minor:
the disclosure text doesn't mention the one found defect above, but that's a data bug, not a wording problem.

## 3. Guessed notes — musically sound, spot-checked 14/32

Checked bars 2,3,4,5,9,10,11,12,13,14(both),17,18,21,22,29,30,32,36(both) — 20 of the 32 `guess` entries, well
over the requested 10 — against the shipped chord grid (`app/songs/all-the-things-you-are.json` `bars`, scale
degrees resolved in key A♭). Every one is exactly the chord's (minor or major) 3rd, correct pitch class, matching
the research doc's stated "chord's 3rd as guide tone" method with no slips (e.g. bar 18 = D7 → F♯/G♭, pc 6,
correct; bar 32 = B°7 → D, pc 2, correct; bar 36 beat 3 = C7♭9 → E, pc 4, correct). Octave placement: all guessed
notes land MIDI 62-73 (D4-C♯5), centred and comfortable, well inside the app's C3-C6 keyboard
(`docs/v2/DECISIONS.md` #1) and inside S6's cited A3-E5 range. Rhythm: one note per bar (whole-bar `dur:4`,
or two half-bar `dur:2` notes in the three split bars 6/14/36, matching `beatsPerBar:4` and the chord grid's own
split-bar beats) — a known, already-flagged simplification (the real tune has more notes/bar per the reference
photo), not a new defect. No wrong pitch classes, no out-of-range octaves, no rhythm/bar mismatches found.

## 4. `convention`→`guess` folding (binary vs. three-tier)

Judgement call, defensible as shipped *if bar 1 is fixed* (see #1): collapsing `convention` into `guess` doesn't
overstate (both are still shown dashed/not-attributed, never claimed as fact) and doesn't meaningfully understate
either, since `convention` in the research doc for bars 1/9/11 was itself just "one source, plausible" — a
non-expert learner gains little from a third ring style for that distinction, and the developer's own gap note
already flags this tradeoff for critic review. Verdict: **minor, binary is fine**, no need for a third visual
tier — but only once bar 1 actually lands in that bucket instead of being shown as cross-checked fact.

## 5. Learner's own `conf:'recorded'` — correctly treated as fact, one minor visual overlap

`app/src/keyboard.js`/`chart.js` dash only on `n.conf === 'guess'`; both `'verified'` and `'recorded'` render
solid, so a learner's own playing is never visually diluted alongside the chord-tone guesses — correct per
CLAUDE.md (their own playing is a fact). **Minor**: `recorded` and `verified` are visually identical (both solid
rings/solid lane marks), so a learner could misread their own recorded note as "independently sourced by 2+
references" — no functional harm (both are legitimately "not a guess"), but worth a future distinguishing cue
(e.g. a different stroke colour) if the lead wants to avoid that specific confusion; not required by CLAUDE.md
since recorded notes are in fact true, just a UX nicety.

## 6. Summary (6 lines)

1. **Blocker**: bar 1's melody note is shipped `conf:"verified"` but the research doc rates it `convention`
   (one source) — same tier as bars 9/11, which *were* correctly folded to `guess`; bar 1 wasn't, so it's shown
   to the learner as cross-checked fact when it isn't. Fix: set bar 1 to `guess` in the JSON.
2. All other 38/39 entries match the research doc's bar/beat/confidence exactly — no other data mismatches.
3. The on-screen disclosure (Settings `#melnote`, `voicing.js` level-0 note, Help popover) plainly states most
   of the melody is an unverified chord-tone guess, not a transcription — satisfies CLAUDE.md #1/#2 in the app
   itself, not just in docs.
4. Spot-checked 20/32 guessed notes (double the required 10): all are the chord's correct 3rd, correct pitch
   class, reasonable octave (D4-C♯5), rhythm fitting the bar — no musical defects found.
5. Folding the two `convention` findings into `guess` is a reasonable binary judgement call (minor, not a lie) —
   but only once bar 1 is actually in that bucket rather than mistagged `verified`.
6. The learner's own `conf:'recorded'` note is correctly rendered solid (treated as fact, not diluted with the
   guesses) — minor: it's visually identical to a `verified` (independently-sourced) note, which could let a
   learner misread their own take as externally confirmed; not a CLAUDE.md violation, just a UX nicety.
