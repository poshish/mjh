# My Jazz Hands V2 - Product Requirements (PRD)

Owner: product-manager. Status: draft for owner review. Scope: ONE song, All the Things You Are (A-flat major, 36 bars).
Source of the request: `docs/v2/REQUEST.md`. Musical rules: `docs/practice-spec.md` and CLAUDE.md apply unchanged.

## 1. Problem and audience
V1 shows a moving 2-4 octave keyboard stretched over the full desktop width, so it looks like one octave with huge keys. If the owner plays
the target chord below or above that window, nothing lights up and the app gives a wrong answer. The chord chart takes the whole width, and the
space that could teach (ii-V-I, key center) is not used.
For: one learner who practises beside sheet music on a 3-octave keyboard (Yamaha Reface CS) and trusts what the app says.
Tag key: **B** beginner, **I** intermediate, **E** expert. Priority: M must, S should, C could. **[P]** = PM proposal, not asked for by the owner.

## 2. Personas (one song)
- **Beginner (Bea):** finds notes but cannot hear harmony yet. Job: "Tell me the one thing to play now, and warn me before it changes."
- **Intermediate (Ivan):** knows chord spelling, learning ii-V-I. Job: "Show me which bars form a ii-V-I and which key center I am in, so I learn the form, not 36 separate chords."
- **Expert (Eva):** wants speed. Job: "Run the tune in any key with exact-octave feedback and no hand-holding."
Test for every screen: each persona can say what to do within 5 seconds and nothing misleads the other two.

## 3. Requirements and acceptance criteria
Acceptance criteria (AC) are written so QA can check them in a browser (Chrome, desktop 1440px and half-screen ~620px).

### A. Keyboard
**R1 (B I E, M) Fixed 3-octave keyboard.** The keyboard always shows exactly 3 octaves and never scrolls or resizes its range when chords change.
- AC1.1: Step through all 36 bars in 3 different keys; the visible lowest and highest key labels do not change.
- AC1.2: The number of octaves visible is 3 (default range C3-C6 per practice-spec; see Q1).
- AC1.3: Key width is natural: at 1440px the keyboard is not wider than its container and white keys are no wider than about 2.5x their height.

**R2 (B I E, M) Octave visibility.** Octave boundaries are labelled (e.g. C3, C4, C5) and the three octaves are visibly distinct (left / centre / right).
- AC2.1: Each C key carries a text label with its octave number; the octave is not shown by colour alone.
- AC2.2: A screenshot shows all three octave labels without zooming.

**R3 (B I E, M) Target octave shown.** The app shows which octave the target chord sits in (text such as "Play in octave 4", plus lit keys).
- AC3.1: For any bar, the displayed octave text matches the octave of the lowest lit key.
- AC3.2: Changing key (e.g. A-flat to C) updates the octave text and lit keys together.

**R4 (B I E, M) Out-of-range feedback.** A chord note that cannot be shown inside the 3 octaves is never silently dropped. The app tags it (e.g. "bass root below C3") and says how to reach it.
- AC4.1: Level 8 in a low-root key shows an on-screen tag for any off-keyboard note; no lit note is missing without a tag.
- AC4.2: Console has no errors while sweeping all 12 keys x all levels.

**R5 (B I E, M) Played-note feedback in any octave.** With MIDI, a note played outside the 3 shown octaves, or the right pitch class in a wrong octave, gets a visible message ("right note, wrong octave: play in octave N" or "below/above the keyboard shown"). It never shows a plain wrong answer or nothing.
- AC5.1: Play C below and above the shown range (simulated MIDI, e.g. note 36 and 96); a message appears each time.
- AC5.2: Playing the target shape in the target octave still shows the check mark.
- Whether wrong-octave counts as correct depends on Q2.

### B. Desktop layout
**R6 (B I E, M) Chart width.** At desktop width (>= 1000px) the chord chart occupies 55-65% of the content width.
- AC6.1: At 1440px and 1000px, measured chart width / content width is within 0.55-0.65.
- AC6.2: All four sections (A1, A2, B, A3) and 36 bars are visible without horizontal scrolling.

**R7 (B I E, M) Info area placement.** An info area sits to the right of the chart and/or below the keyboard, using the remaining width; keyboard stays visible with the chart.
- AC7.1: At 1440px, info area is beside the chart; its top is within the chart's top region.
- AC7.2: Keyboard and the current chord name are visible without page scrolling at 1440x900.

**R8 (B I E, S) Narrow screens.** At half-screen (~620px) the layout stacks; nothing is clipped, text is legible, controls remain reachable.
- AC8.1: At 620px no horizontal scrollbar and no clipped text; reviewed by screenshot.

### C. Info area content
Each item states the learner level it helps. Items marked [P] are proposals for the owner to accept or cut.

**R9 (I E, M) ii-V-I extraction.** Lists the ii-V-I groups in the tune with their bar numbers and the chords spelled in the current key; the current group is highlighted. (V1 already brackets them in the strip; this makes them a readable list.)
- AC9.1: Every listed group's bars and chords match the chart table for the chosen key; clicking a group (or its keyboard equivalent) loops it.
- AC9.2: Current group highlight follows playback. Which groups exist and their names: **needs source** (researcher confirms against the chart photo, not from memory).

**R10 (B I E, M) Current key center.** Shows the current key center (e.g. "Key center: C major") and Roman numeral of the current chord within it.
- AC10.1: At each bar, the shown key center matches the chart table for the chosen key; text updates on key change.

**R11 (B I E, M) Next change.** Shows the next chord and, when a key center change is coming, how many bars away and to which key.
- AC11.1: One bar before a key-center change a visible warning appears; the next chord name equals the next bar's chord.
- AC11.2: Wrapping from bar 36 to bar 1 shows the form's start as next.

**R12 (I E, S) [P] Voice-leading hint.** One line saying how the current chord's guide tones move to the next chord. Any claim about how they resolve: **needs source** (practice-spec already lists guide-tone lines as convention; reuse that wording).
- AC12.1: The line only states notes that are actually in the current and next chord; no teacher's name appears.

**R13 (B, S) [P] "Play now" box.** Large current chord name plus the notes to play at the chosen level, in plain words (no Roman numerals required).
- AC13.1: Chord name text is at least 24px; works at levels 0-3 without jargon.

**R14 (I E, C) [P] Level label and status.** Shows the active practice level's name and its status chip (generic / convention / experimental) beside the notes.
- AC14.1: Chip text matches `docs/practice-spec.md` for every level; level 5 shows the experimental note.

**R15 (E, C) [P] Info area collapsible.** Experts can hide the info area; the chart then widens or the keyboard centres. Hidden state persists on reload.
- AC15.1: Toggle by keyboard; state persists.

### D. Cross-cutting
**R16 (B I E, M)** No new unsourced musical claim is shown as fact; everything new is labelled with its status per CLAUDE.md.
- AC16.1: Every new text string in the info area is either derived from the song data or traced to `practice-spec.md`/`docs/research/`.

**R17 (B I E, M)** V1 behaviour is not broken: play, pause, stop, key change, level change, loops, engine tests pass, no console errors, keyboard-only use works.
- AC17.1: `cd app && node --test tests/engine.test.mjs` is green; the DoD checklist in `docs/HARNESS.md` is green.

## 4. Non-goals (V2)
No new songs. No audio analysis or microphone input. No rhythm or comping-pattern training. No melody transcription. No new practice levels
or teacher-named methods. No changes to level definitions or voicing rules. No mobile-first design (half-screen desktop is the smallest target).
No ii-V-I drills across 12 keys, no hand (L/R) marks, no accounts or saving beyond local settings.

## 5. Open questions for the owner (change the build)
1. **Exact range.** README says the Reface CS is 37 keys. Show C3-C6 (37 keys, current default) or exactly 36 keys (C3-B5)? Does the target octave number follow your Reface octave button or stay fixed to written pitch?
2. **Wrong octave.** If you play the right chord one octave away but still on the keyboard, should that count as correct (with a gentle note) or not correct?
3. **Out-of-range notes.** When a level-8 bass root falls below the lowest key, show a tag only (current spec) or also offer an "play one octave up" fallback display?
4. **Info area priority.** Of proposals R12-R15, which two matter most to you? The rest drop to a later release.
5. **Narrow width.** Is a stacked layout at about 620px acceptable (info area under the keyboard), or must the side-by-side layout survive at half-screen?
