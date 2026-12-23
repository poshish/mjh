# My Jazz Hands design system

The one place for how the app looks and behaves. Everything else in `core design/` is for reading. Open `my-jazz-hands-design-system.html` to see it.

**The idea:** time moves; everything else holds still.

Your hands are on the keys and your eyes are away for most of a bar. When you look up, one glance has to say: which chord, which keys, where in the bar, what comes next.
So the page is still, and the only thing moving is the music.

## Our five decisions
| | |
|---|---|
| Idea | Time moves; everything else holds still |
| Sign | **The line.** Under a word: on. At a left edge: you are here. Upright and lime: now. Dashed: next |
| Grid | A fixed frame of six places, the same on every page |
| Ground | Black, on purpose: it sits beside a music stand, and colour has to carry facts. No light version |
| Colour | Every colour is a fact about the music. None is decoration |

## 1. Two distances
Every size answers one question: do you read it from the piano, or from the chair?

| Read from | Size | Weight | For |
|---|---|---|---|
| the piano | now, 64 | light | the chord you are on |
| the piano | next, 38 | text | the chord that comes |
| the piano | key, 26 | strong | the number on a key |
| the chair | lead, 21 | text or strong | first line of an explanation, chord names in the chart |
| the chair | body, 16 | text | everything else, note names on keys |
| the chair | label, 13 | text, Plex Mono | small heads, bar numbers |

"From the piano" means at least 16 minutes of arc at 70 cm, the usual ergonomic minimum. Letters on black keys reach 13, because the key is too narrow for more; colour and position do the rest.
Half-width windows and phones use smaller steps; you sit closer to a phone.

**Typeface.** IBM Plex Sans for words, IBM Plex Mono for labels, in three weights: 300, 400, 500. This part is shared with Poweb and PXD.
**Rank by tone, then weight, then size.** A label is grey before it is small. No capitals for style: ii and II are different chords.
**Our own signs.** Plex has no ♭ ♯ ♮. We drew them, in the same three weights (`fonts/make_signs.py`), so they look the same on every computer.

**Space.** Distance says what belongs together. Pieces of one control: 2. Things that belong together: 8. A label and what it names: 12. Separate groups: 20. Columns: 32.
Nothing on the page sits between 2 and 8: at that distance two things look like one mistake. A line under a word keeps 5 to 7 of air, and is as wide as the word.
Raised signs are kerned to the letter before them: A leans away, so its ♭ moves closer.

## 2. Colour
| Colour | Means |
|---|---|
| lime | now: Play, the beat, the playhead, the current bar |
| pink | the melody |
| white, amber, green, blue, violet | root, 3rd, 5th, 7th, 9th. On keys and their legend only |
| red | something is wrong |
| greys | everything else; brighter matters more right now |

Colour is never the only signal. A chord tone has its number, the melody has ♪, a problem has `!`, a question `?`, a checked bar ✓.

## 3. The frame
1. **Place**: where you are. 2. **Time**: play, tempo, loop. 3. **What you practise.**
4. **Stage**: the chord on the left, what you look at in the middle, the next chord on the right.
5. **Map**: the whole tune in one strip. 6. **Chart and detail**: 36 bars, and the words about them.

Places 1 to 5 are the banner. It has one height on every page and stays put; the chart moves up under it. "Closer" and "Contrast" on Melody are the only things that make it taller.

## 4. Parts
| You want to | Part | Looks like |
|---|---|---|
| start time | `.play` | lime |
| do the one next step | `.main` | white; one per page |
| pick one of several | `.choice` | words, a line under the chosen one |
| turn something on | `.switch` | a grey button, a line under it when on |
| do a small action | `button` | a grey button |
| go somewhere | `.link` | a word, a line under it when you point or when you are there |

## 5. When several things move at once
1. **Each speed has its own place.** Beat: the beat row. Chord: its name and the keys. Bar: the chart. Key center: the map. A fast change never redraws a slow place.
2. **One clock.** Sound, playhead, keys, beat and chart follow the same one.
3. **Same time, same position.** A note on the staff sits under its printed note, and one line runs through both.
4. **Now is filled, next is only a dashed line.** The next key's own outline turns dashed; nothing is drawn inside it. The same beside the keys and in the chart.
   The dashes are one pixel fine, 3 on and 2 off, everywhere.
5. **Two hands, two directions.** Chord colour rises from the front of the key and fades. Melody falls from the back and fades. A key they share shows both,
   without a border between them. The chord writes at the front, the melody puts its ♪ at the back.
   A right note in another octave is an empty key in its colour's line, with its name and an arrow to where it is shown. A wrong key is full red with a ✕.
6. **One slot for controls that depend on a mode.** Nothing else moves.
7. **Controls hold still.** On and off change tone and line, never width.
8. **One instrument.** Chord and melody share one piano sound. A held note stays audible.
9. **Spelled as printed.** A note keeps the name on the page and moves with its key center: D♭ in A♭ becomes F in C.
10. **Words come after pictures.** Explanations stay in the detail column, the level's included. A short message about the keys stands under the next chord, where there is always room.
11. **Say it once.** Octaves are named in the ruler above the keys and nowhere else.

| State | What changes |
|---|---|
| Stopped | the current bar and beat are marked in lime |
| Count-in | the number stands in the place of the next chord; the first chord and its keys stay in view |
| Playing | Play becomes a dark Pause; beat, playhead and bar move |
| Note selected | an outline; its tools appear under "Melody in this bar" |
| Problem | `!` on the bar, the reason in the detail column, the main button off |
| Nothing to show | one sentence and one button |

## 6. Change something
1. Edit the files **here**: `1-foundations.css` (values), `2-parts.css` (parts), `3-frame.css` (places). Never in `app/system/`: that is a copy.
2. `node "core design/systems/my-jazz-hands/sync.mjs"`, then `cd app && node build.mjs`.
3. `node --test app/tests/*.test.mjs` and `cd app && node tests/browser/run.mjs`.
4. Look at 1440, 1000, 620 and 390 px. `node "core design/systems/my-jazz-hands/build_reference.mjs"` rebuilds the page you can open.

**Something new?** Which of the six places? How fast does it change? Which part is it already? Which distance is it read from? Does it need a colour that already has a meaning?
If tone, the line or an existing part does the job, use that.

## 7. What keeps it true
| Rule | Checked by |
|---|---|
| Values only in foundations, three weights, no capitals, nothing slides, one meaning per colour, contrast 4.5 | `app/tests/design-system.test.mjs` |
| The app uses the current copy | `app/tests/design-system.test.mjs` |
| Readable from the piano; letters stay inside their keys | `app/tests/browser/run.mjs` |
| Only beat, playhead and melody key change inside a chord | `app/tests/browser/run.mjs` |
| Lettering readable on every fading colour; chord rises, melody falls; next draws nothing inside the key | `app/tests/browser/run.mjs` |
| Nothing crowds: no gap between 2 and 8 in the banner; signs never touch their neighbours |  `app/tests/browser/run.mjs` |
| Same places and banner height on both pages; controls hold still | `app/tests/browser/run.mjs` |
| Every sign comes from our own fonts | `app/tests/browser/run.mjs` |
| Words after pictures, one main step | a person has to judge |

## 8. What we took, and what we left
| From | Took | Left |
|---|---|---|
| Poweb and PXD | Plex, three weights, few sizes, tone before size, labels without capitals; keeping a list of what was dropped | their grids, the square, the ink wipe, the plate, paper and blue |
| Design Systems International | columns that stay while content changes; facts in a fixed place | heavy type, capitals, asset codes, the sliding bar |
| Are.na | options that hold still while results change; colour as status | rounded rows, the dot on a rail, its colours |

Neither recording has anything timed to a beat. Section 5 is our own, from working through this tune.

**Where we leave the shared rules** in `core design/README.md`: our one sign is a line, not a square (rule 4), nothing wipes (rule 5), and there is no light version (rule 10).

## 9. Tried and dropped
| Tried | Why it went |
|---|---|
| Atkinson Hyperlegible in bold | Clear, but everything shouted; replaced by Plex at the owner's request |
| A small square for "chosen", ink sliding behind links | Poweb's signs. With them, our pages could be mistaken for theirs, and something other than time moved |
| A square on the root key | The number 1 and the white key already say it |
| Stripes for "right note, other octave", with a boxed ⇅ | The name could not be read, and the stripes said nothing (owner) |
| "Play in octaves C2–C4" above the keys, and C2, C3, C4 on them | The same fact three times. The bright part of the ruler says it |
| A caption line under the keyboard | Empty most of the time, so it looked like a mistake (owner) |
| A second dashed frame inside the next key | Two outlines for one key. The key's own line is enough (owner) |
| Flat colour, with a pink block at the foot for melody | A box inside a box. Direction says the same with less (owner) |
| The count-in number over the whole stage | It hid the chord you were about to play |
| A white Melody page | The eye had to adapt between pages |
| Making the chosen word bold | It got wider and pushed its neighbours |
| 12 px names on the keys | Fine from the chair, unreadable from the piano |
| Melody two octaves higher | Most notes fell off the 37 keys |

## 10. Limits
- Not tested in Safari or Firefox, by touch, or with a screen reader. Nobody has yet read it from a piano bench; the sizes are calculated for a 14-inch laptop.
- At half width the numbers on the keys fall below 16 minutes of arc, because the keys get narrower.
- On a phone only the stage stays in view.

Older notes are in `history/`.
