# V2 lead decisions (after research round 1)
Inputs: PRD.md, PLAN.md, ../research/v2-ux.md, v2-musician.md, v2-baseline.md.

1. **Keyboard**: fixed, never moves. MIDI 48-84 (C3-C6, the Reface CS's 37 keys). Octave bands C3|C4|C5 labelled; the band holding the
   current chord's lowest note is the "target octave" (tinted + text). Why: owner request; baseline shows all notes of levels 0-7 and all but
   34 level-8 bass notes (B2 = 47) fit.
2. **Out of range is never silent**: notes (target or pressed) outside 48-84 get an edge chip: arrow, count, note name, left/right. Level-8 B2 bass uses it.
3. **Matching** (conflict: tech-pm said exact MIDI for levels 4-8; musician found no source treating another octave as wrong).
   Decision: default = pitch classes in ANY octave count as correct (this is V1's behaviour and the sourced position). A pressed note that is a
   chord tone but not at the displayed octave is drawn amber (not red cross). New setting "Exact octave" (off by default, for experts) makes
   other-octave notes wrong. One pure function in `src/match.js`, used by the card and by the keys so they cannot disagree. Extra notes still allowed (as V1).
4. **Layout >= 1000px**: sticky header (controls, now/next band, keyboard). Below it: chart ~60% | info panel ~40% (sticky aside). Photo
   (local build only) replaces the info panel >= 1100px. < 1000px: one column, info panel as a collapsed `<details>` after the keyboard... after the chart.
5. **Info panel (prototype)**: key-center ribbon in the current key; ii-V-I list for the song in the current key with major/minor ii-V derived from
   chord qualities, the current one highlighted, click to jump/loop; "now": guide tones 3rd -> 7th half-step fall and what resolves next; "what changed"
   line at a zone boundary. Beginner view hides Roman numerals. NOT shown: scale suggestions, cycle-of-fifths.
6. **Data/label fixes** (musician): group labels derived from chords (fixes the fixed "-> Fm7" turnaround label that is wrong outside A-flat);
   major vs minor ii-V derived from qualities; Bo7 wording fixed ("passing diminished"). Zone of bar 24 and the bar-36 grouping: NOT changed in the
   prototype - the owner's chart wins until the owner confirms (open question).
7. Single `style.css` kept (no build change). Prototype lives in the same files; V1 stays live at jazz.shih.pw until V2 passes verification.

Open for the owner: Reface lowest key = C? octave buttons change MIDI notes? bar 24 zone label? 
