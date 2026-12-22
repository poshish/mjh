---
name: read-sheet-music
description: Read a photographed or scanned one-line score (lead sheet, melody) into exact notes and MIDI. Use when notes, rhythm or accidentals must be read from a picture of sheet music, or a transcription must be checked against one.
---

# Read sheet music from a photo

Do not judge pitch by eye from the whole page. Photos curve, so a straight guide line drifts off the printed staff and gives
wrong notes that look certain. The script follows each staff along its curve, so you read a note's name off a labelled ruler.

`scripts/score.py` sits beside this file; call it by its full path. It needs `opencv-python-headless` and `numpy`.
PHOTO is the picture, OUT is any empty working folder.

## 1. Look at the whole page
Open the photo. Write down: clef, key signature, time signature, number of staves, bars on each staff, repeats or endings.
If you cannot tell the clef or key signature, stop and ask.

## 2. Trace
`python3 scripts/score.py trace PHOTO OUT --clef bass` (or `treble`)
- The number of staves must match your count.
- Open a strip. The thin blue lines must lie on the printed lines from end to end. They are hard to see over dark print, so judge by the
  gaps in the print and by zooming at the left end, middle and right end. If they drift off, do not read from it.

## 3. Read each strip, left to right
Open every `staffNN-left.png` and `staffNN-right.png`. They overlap in the middle: do not count a note twice.
For each bar find the barlines first. A barline runs from the top line to the bottom line with no notehead on it.
A line with a notehead at one end is a stem, even if it is just as tall. Barlines are where most bad readings start.

For each note record:
- **pitch**: letter and octave from the ruler, at the centre of the notehead. Write what the position says (`D3`), not what it sounds.
  Blue names are lines, red names are spaces. The line runs through the middle of a line note; a space note sits between two.
- **beats**: from the shape. Hollow, no stem = 4. Hollow with stem = 2. Solid with stem = 1. Solid with a flag or beam = 0.5.
  A dot after it adds half again. Notes under a bracket with a 3 are a triplet: multiply by 2/3 and set `triplet`.
- **sign**: `sharp`, `flat` or `natural` only if one is printed right beside this note, in brackets or not. Never fill one in.
- **tie**: `true` on the first of two notes joined by a curve at the same height, including across a barline.
- **x**: its position on the ruler under the strip. The numbers are photo pixels, the same ones `zoom` takes.
- **rest**: a block hanging under a line is a whole-bar rest; sitting on a line is a half rest.

Read only the picture. Do not use the chord names, a tune you remember, or what would sound right.
If anything is small, smudged or touching a line, zoom before deciding: `score.py zoom PHOTO OUT STAFF X0 X1`, for example
`... 5 115 200` for staff 5 between x 115 and 200. It prints the name of the picture it wrote.
Always zoom on notes above or below the staff, and count the short ledger lines.
A damaged solid notehead can look hollow: compare it with its neighbours, and see which length makes the bar add up.

## 4. Write the reading
```json
{"key": -4, "beats_per_bar": 4, "bars": [
  {"bar": 1, "staff": 1, "notes": [{"pitch": "A3", "beats": 4, "x": 140}]},
  {"bar": 2, "staff": 1, "notes": [{"pitch": "B2", "beats": 2, "x": 300, "sign": "natural", "tie": true}, {"rest": true, "beats": 2}]}
]}
```
`key`: number of flats as a negative, sharps as a positive.

## 5. Check, then fix from the picture
- `score.py check READING.json`: every bar must add up. A wrong total means a misread stem, dot, flag, or barline.
- `score.py verify PHOTO OUT READING.json`: compares every notehead's height with the photo.
Zoom in on everything they report and look again. Never change a note just to make a check pass.
If a correct second look still disagrees, keep it and list it as uncertain.

Both checks can pass on a wrong reading: `verify` cannot see rhythm, signs, or a note you left out. So finish by going through the
strips once more and counting the noteheads in each bar against your file.

## 6. Accidentals
- The key signature applies to that letter in every octave.
- A printed sign lasts to the end of **its own bar**, at that height only. The next bar starts again from the key signature.
- A note tied over from the bar before keeps its sound without a new sign.
- A sign in brackets is a reminder and changes nothing new.

`check` prints `ASK` when a letter was altered shortly before but has no sign now. By the rule the key signature is back, but handwritten
and photocopied charts do leave signs out. It compares letters only, so ignore it when the earlier sign
was in another octave or the next note prints its own sign. Otherwise do not settle it yourself: see whether this chart repeats signs in
neighbouring bars, then give the person both versions and what the page shows.
Record their answer as `"owner_sounds": 0` (`-1` flat, `0` natural, `1` sharp) on that note, and keep `sign` as printed.

## 7. Hand over
`score.py midi READING.json out.mid` writes the MIDI file. Say how many notes were read, what was uncertain with bar and beat, and that it is one
reading until a person or a second, separate reader has compared it with the page. A second reader must not see the first reading.
The photo and the notes may be under copyright: keep both off public sites unless the owner says otherwise.

## What this was tested on
22 December 2026, "All the Things You Are" (36 bars, phone photo, 768 x 1024). Claude Sonnet, given only the photo and this skill, produced the
same 92 notes and rests as Claude Opus 5.6, with the same rhythm, ties and printed signs. Its brief had contained the owner's remarks about bars 16
and 17, so it was not blind on those three notes. Staff tracing also worked on five other photos from the same book; their notes were not read.
Not tested: treble clef, chords or two voices on one staff, handwriting, or smaller models.
