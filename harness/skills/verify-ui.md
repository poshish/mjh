# Skill: verify-ui
1. Build or serve: `cd app && node --test tests/engine.test.mjs` then serve (`bash run.sh`) or open the built single file.
2. Playwright (python, chromium). Collect console errors; fail on any.
3. Screenshots at 1440x900, 1000x700, 620x800. Look at each; list clipped text, overlaps, text < 12px.
4. Keyboard-range sweep: send MIDI-style note events (call the app's `onNote` via `window.mjh`) for the lowest key, the highest key, the key
   just outside each edge, and a chord spanning two octaves. Required: nothing throws, nothing is silently dropped, an out-of-range note
   gives a visible cue, in-range notes light the right key at the right octave.
5. Transposition sweep: for all 12 keys x levels 0-8, the notes the plan asks for must all be on the visible keyboard (or flagged), and
   `offKeyboard` must agree with what is drawn.
6. Report pass/fail per item with the screenshot path. Never fix.
