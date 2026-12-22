# Melody page

See, hear, correct and check the tune one line at a time. The photo sits above the notes, and every note sits under its printed note. The Practice page uses the same melody.

**Open:** `cd app && bash run.sh`, then press Melody. Or double-click `app/dist/melody.html`: your own copy, with photo and tune inside.

**To check a line:** compare it with the photo, then press "Bars 1–4 match the photo". To fix a note, drag it or select it.

**What is published and what is not.** The page is public; the tune is not. The notes and the chart photo stay in `local/` and `app/songs/*.jpg`, both
git-ignored. On jazz.shih.pw the page asks for your melody file, and keeps it in that browser only. Save one with "Save" on your own computer.

| File | Purpose |
|---|---|
| `logic.js` | all music rules: pitch, accidentals, ties, bar checks, MIDI and JSON export |
| `page.js`, `melody.css`, `index.html` | the page; its look comes from `app/system/` |
| `local/review-seed.json` | the reading of the photo, with your three decisions. After a change run `node app/melody/local/make-seed.mjs` |

**How it reaches the Practice page.** Every valid change is written to this browser as `mjh.scoreMelody`. If there is none, a page running on your own computer
reads `local/melody.json`. Either way it is labelled "from your chart" with the number of bars you have checked, never "reviewed".

**Tests:** `node --test app/tests/*.test.mjs`, and `app/tests/browser/run.mjs` for a real browser.
