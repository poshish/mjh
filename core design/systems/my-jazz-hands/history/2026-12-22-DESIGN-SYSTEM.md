# Design system

One system for the Practice and Melody pages. Updated 22 December 2026. It replaces `DESIGN-LANGUAGE.md`, and the visual parts of
`docs/v3/DESIGN-SYSTEM.md` where they differ.

**The aim:** while your hands are busy, one glance tells you which chord, which keys, where in the bar and what comes next. Moving between pages, your
eye finds each of these in the same place.

## Three levels

| Level | File | Holds | A page may |
|---|---|---|---|
| 1 Foundations | `app/system/1-foundations.css` | colours, type sizes, spacing, speeds | use them, never write its own |
| 2 Parts | `app/system/2-parts.css` | button, choice, switch, link, label, rows, layer, chord name, beats, signs | combine them, never restyle them |
| 3 Frame | `app/system/3-frame.css` | the six places, the chart, two breakpoints (1100, 700) | fill the places, never add a seventh |

Below these, `app/practice.css` holds only the keyboard and `app/melody/melody.css` only the score.

## Level 1: one colour, one meaning

| Colour | Means | Appears on |
|---|---|---|
| lime | now | Play, beat, playhead, current bar |
| pink | melody | its key, its line in the chart, its switch, the sounding note |
| five chord-tone colours | root, 3rd, 5th, 7th, 9th | keys and the small legend beside the next chord |
| red | something is wrong | problem signs, a broken tie, a wrong key |
| white, greys | everything else | brighter means more important now |

Colour is never the only signal: a chord tone has its number, melody has ♪, a problem has `!`, a question `?`, a checked bar `✓`.
Text sizes are 12, 16, 21 and 28 px, and 64 px for the chord you are on. Only one thing per page has the largest size.

## Level 2: each kind of control has one look

| You want to | Part | How it looks |
|---|---|---|
| start time | play | lime |
| do the one next step | main | white; at most one on a page |
| pick one of several | choice | small square before the active word |
| turn something on or off | switch | bar along the bottom when on (melody: pink) |
| do a small action | button | dark grey |
| go somewhere else | link | white wipes in from the left on hover |

## Level 3: six places, always in this order

1. **Place**: where you are.
2. **Time**: play, tempo, loop.
3. **What you practise**: the choices for this page.
4. **Stage**: chord, beat and bar on the left; the thing you look at in the middle (keyboard, or photo and staff); the next chord on the right.
5. **Map**: where you are in the whole tune.
6. **Chart and detail**: 36 bars on the left, words on the right.

Places 1 to 5 are the banner. It has the same height on every page (`--view-h` sets the height of the thing you look at) and stays put; the chart moves up under it.
Only "Closer" and "High contrast" on the Melody page make it taller, because you asked for a bigger picture.

## Coordination: what happens when several things move at once

1. **Each speed has its own place.** Beat: the beat row. Chord: the chord name and keys. Bar: the chart. Key center: the map. A fast change never redraws a slow place.
2. **One clock.** Both pages use the same transport, so sound, playhead, key, beat and chart cannot drift apart.
3. **Same time, same position.** On the Melody page a note sits exactly under its printed note, and one line runs through both.
4. **Now is solid, next is dashed.** On the keys, in the chart and at the next chord.
5. **Two facts on one key.** The chord tone keeps the upper part, melody takes a pink foot with ♪ and the note name. This happens often: at level 7
   (Open stack) 56 of the 85 melody notes share a key with the chord.
6. **One slot for controls that depend on a mode.** Tones shows the level there; Low left hand shows its interval there. Nothing else moves.
7. **Controls hold still.** Starting, stopping or changing level or mode moves no control. The active word gets heavier without getting wider.
8. **One instrument.** Chord and melody go through one piano (`app/src/piano.js`). Held notes stay audible under the melody, and one key never sounds twice at once.
9. **Words come after pictures.** Explanations stay in the detail column, not on the stage.

| State | What changes |
|---|---|
| Stopped | current bar and first beat marked in lime |
| Count-in | the number covers the stage |
| Playing | Play turns into a dark Pause; beat, playhead and current bar move |
| Note selected (Melody) | outline round the note; its tools appear under "Melody in this bar" |
| Problem | `!` on the bar, the reason in the detail column, the main button is off |
| Nothing to show | one sentence and one button |

## Adding something new

1. Which of the six places does it belong to? If none fits, it probably belongs on another page.
2. How often does it change: beat, chord, bar or key center? Put it with the things that change at that speed.
3. Which part is it? Use that one. A new part needs a row in the table above first.
4. Does it need a colour? Only if it is one of the meanings above.
5. Does it depend on a mode? Then it goes in the slot.
6. Run the checks below, and look at it at 1440, 1000, 620 and 390 px.

## What keeps it true

- `app/tests/design-system.test.mjs`: raw colours only in level 1, one meaning per colour, no page restyles a part, same frame on both pages, text contrast at least 4.5:1.
- `app/tests/browser/run.mjs`: shared parts sit at the same pixel on both pages, controls hold still, nothing overlaps or runs off the side from 1440 to 390 px,
  every note sits under its printed note.

## Where the principles come from

Two screen recordings, kept locally in `../references/`: Design Systems International (`dsi-2026-12-20.mov`) and are.na (`arena-2026-12-20.mov`).
Times are minutes:seconds. We borrow principles, not logos, typefaces, images or layouts.

| Seen | Where | Became |
|---|---|---|
| A white bar wipes in from the left behind a hovered word | DSI 0:07-0:10 | the link |
| One very large line, tiny labels, little between | DSI 0:07, 1:17 | one largest size per page |
| Fact rows: small mono label, plain value | DSI 1:18 | label and rows |
| Columns stay fixed while the content changes | DSI throughout | the frame |
| Header and options stay put; only the results change | are.na 0:15-0:18 | controls hold still |
| Selected option has a small light square | are.na 0:15-0:18, 2:00 | choice |
| Empty frames hold the layout while content loads | are.na 0:16 | reserved space for the slot, next chord and melody line |
| Colour only marks a category of channel | are.na 2:00 | one colour, one meaning |

Neither recording shows music or anything timed to a beat. The coordination rules about time are our own, from working through this tune.

## Known limits

- Phones: controls scroll away and only the stage stays. Zoomed in on the photo, it scrolls away too on a phone or a short window.
- Not tested: Safari, Firefox, touch dragging, a screen reader, or a person reading it from the piano bench.
