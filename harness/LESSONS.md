# Lessons

What went wrong, and what now stops it. Read by `node harness/learn.mjs`; how to add one: `.claude/skills/learn/SKILL.md`.

`Caught by`: owner, test or self. `Guard`: a file and the exact name of a test in it, or `ask:` and one question to answer before finishing.
`Again`: how many times it has come back.

## Read the picture, not the ruler
- Area: melody
- Date: 2026-12-22
- Caught by: owner
- Happened: straight guide lines over a curved page gave wrong notes; only 12 of 36 bars were right, and readable notes were called unreadable.
- Rule: follow the printed staff itself, then lay the reading back over the photo.
- Guard: app/tests/browser/run.mjs | every note sits under its printed note, in all nine lines
- Again: 1

## The next step must be obvious
- Area: design
- Date: 2026-12-22
- Caught by: owner
- Happened: the first melody helper worked but the owner could not tell what to do with it.
- Rule: one main action on the page, named with what it does.
- Guard: ask: could the owner do the next step without reading instructions or asking?
- Again: 0

## The eye should not have to adapt
- Area: design
- Date: 2026-12-22
- Caught by: owner
- Happened: Melody was white while Practice was dark, with its own layout.
- Rule: every page uses the same six places in the same order.
- Guard: app/tests/browser/run.mjs | shared parts sit at the same place on both pages
- Again: 1

## The banner does not grow
- Area: design
- Date: 2026-12-22
- Caught by: owner
- Happened: switching to Melody made the banner 120 px taller and pushed the chart down.
- Rule: what you look at has one height on every page.
- Guard: app/tests/browser/run.mjs | the banner is the same height on both pages, and stays put while the chart moves under it
- Again: 0

## Big where the hands are
- Area: design
- Date: 2026-12-23
- Caught by: self
- Happened: the number and name on the key to press were among the smallest lettering on the page.
- Rule: anything needed while playing is sized for the piano, not for the chair.
- Guard: app/tests/browser/run.mjs | from the piano: what the hands need is big enough to read at 70 cm
- Again: 0

## Controls hold still
- Area: design
- Date: 2026-12-22
- Caught by: test
- Happened: turning the chosen word bold pushed the Melody switch 4 px sideways.
- Rule: a state may change weight, colour or mark, never width.
- Guard: app/tests/browser/run.mjs | starting, stopping and changing level or mode never moves another control
- Again: 0

## One name, one thing
- Area: design
- Date: 2026-12-22
- Caught by: test
- Happened: noteheads and the page header were both called "head", so the notes lost their heads on narrow screens. Screenshots had been looked at and missed it.
- Rule: drawn shapes never borrow the name of a frame place.
- Guard: app/tests/design-system.test.mjs | no drawn shape borrows the name of a frame place
- Again: 0

## One number, one place
- Area: design
- Date: 2026-12-22
- Caught by: test
- Happened: the photo's left edge was set in two files that disagreed just above 700 px, so notes slid 30 px off the photo.
- Rule: a measurement two things share is set once.
- Guard: app/tests/browser/run.mjs | notes stay under the photo at every width
- Again: 0

## Both hands, one instrument
- Area: sound
- Date: 2026-12-22
- Caught by: owner
- Happened: the root faded to almost nothing by beat 3 while each melody note came in loud, so they sounded like two things.
- Rule: chord and melody share one piano, and a held note stays audible.
- Guard: app/tests/browser/run.mjs | a held root stays audible under the melody for its whole bar
- Again: 0

## Measure before naming the cause
- Area: reporting
- Date: 2026-12-22
- Caught by: self
- Happened: the owner was told two copies of a pitch were cancelling; measuring showed that was rare and the fade was the cause.
- Rule: call it a guess until something has been measured.
- Guard: ask: which measurement or screenshot shows the cause I am about to name?
- Again: 0

## The tune stays private
- Area: melody
- Date: 2026-12-22
- Caught by: self
- Happened: a test file spelled out the whole tune and was about to be tracked.
- Rule: expected notes live with the private files; tests read them from there.
- Guard: app/tests/private.test.mjs | no tracked file spells out the tune
- Again: 0

## Try the last step first
- Area: harness
- Date: 2026-12-22
- Caught by: self
- Happened: the owner asked to publish; only after all the work did it turn out this session cannot push to GitHub.
- Rule: test access to the final step before starting.
- Guard: ask: have I tried the last step (push, install, open) with something harmless?
- Again: 0

## Instructions age
- Area: harness
- Date: 2026-12-23
- Caught by: self
- Happened: the harness still told agents to edit a deleted stylesheet and run one old test file; the release gate listed that same deleted file.
- Rule: every file the harness names must exist.
- Guard: harness/tests/learn.test.mjs | the real lessons and the harness instructions are sound
- Again: 1

## Spelled as printed
- Area: melody
- Date: 2026-12-23
- Caught by: self
- Happened: Practice called the D♭ in bar 2 "C♯", because the Melody page passed on key numbers without the printed names.
- Rule: a note travels with its spelling, and is transposed with its key center.
- Guard: app/tests/browser/run.mjs | melody notes are spelled as printed: D♭ in bar 2, not C♯
- Again: 0

## The same signs on every computer
- Area: design
- Date: 2026-12-23
- Caught by: self
- Happened: ♭ ♯ ♮ were in none of our fonts, so each computer showed its own. Screenshots looked fine and hid it.
- Rule: every sign on screen is in a font we ship.
- Guard: app/tests/browser/run.mjs | every sign on screen comes from our own fonts, on both pages
- Again: 0

## Look like ourselves
- Area: design
- Date: 2026-12-23
- Caught by: owner
- Happened: the chosen-option square and the sliding link came from the references and are also Poweb's, so our pages could pass for theirs.
- Rule: borrow how a system thinks, not its signs.
- Guard: ask: could this page be mistaken for one of the systems beside ours in core design?
- Again: 0

## One source, not three
- Area: harness
- Date: 2026-12-23
- Caught by: owner
- Happened: the design lived in docs, in app and in core design, and the copies had started to differ.
- Rule: the look is edited in core design/systems/my-jazz-hands and copied from there.
- Guard: app/tests/design-system.test.mjs | the app has the current copy of the design from its one source
- Again: 0

## No box inside a box
- Area: design
- Date: 2026-12-23
- Caught by: owner
- Happened: the next key had a second dashed frame inside its own outline, and the melody on a shared key was a block inside the key.
- Rule: use the line or the surface that is already there before adding one.
- Guard: app/tests/browser/run.mjs | next draws nothing inside the key; chord colour rises, melody falls
- Again: 0

## Never hide what comes first
- Area: design
- Date: 2026-12-23
- Caught by: self
- Happened: the count-in number covered the first chord and its keys, exactly when the player needs them.
- Rule: a message never covers what the hands need next.
- Guard: app/tests/browser/run.mjs | during the count-in the first chord and its keys stay in view
- Again: 0

## Space is a decision
- Area: design
- Date: 2026-12-23
- Caught by: owner
- Happened: words sat 2 px from their line and from the button beside them, and ♭ in medium weight was wider than the space it reserved, so ♭7 and B♭ touched.
- Rule: things are 2 apart (one control) or at least 8; a line keeps 5 to 7 from its word.
- Guard: app/tests/browser/run.mjs | nothing crowds: in the banner two things are 2 apart (one control) or at least 8
- Again: 0

## Say it once
- Area: design
- Date: 2026-12-23
- Caught by: owner
- Happened: octaves were named above the keys, on the keys and in a sentence, and a caption line under the keys was empty most of the time.
- Rule: one fact, one place; no reserved space that is usually empty.
- Guard: app/tests/browser/run.mjs | the ruler names each octave once, with air above the line and above the keys
- Again: 0

## Every state is designed
- Area: design
- Date: 2026-12-23
- Caught by: owner
- Happened: a pressed key in another octave had grey letters on yellow stripes. Earlier reviews looked only at keys nobody was pressing.
- Rule: review pressed, wrong, other octave, count-in and empty states, not only the calm one.
- Guard: app/tests/browser/run.mjs | a right note in another octave is readable and points to its place; a wrong one is marked
- Again: 0
