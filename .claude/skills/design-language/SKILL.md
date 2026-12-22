---
name: design-language
description: Apply the My Jazz Hands visual language. Use before adding or changing anything visible on the Practice or Melody page, or when asked to study a design reference for this project.
---

# Apply the design language

1. Read `docs/design/DESIGN-SYSTEM.md`. It holds the three levels, the coordination rules and the steps for adding something. Do not copy them from memory.
2. Take a screenshot of the page as it is, at 1440 and 390 px.
3. Name the one large thing on the screen and the one next action. If your change adds a second of either, change the plan.
4. Build from the levels in `app/system/`: foundations, parts, frame. Page files (`app/practice.css`, `app/melody/melody.css`) hold only the keyboard and the score.
   No new colour, size, part or place unless the document gains a rule for it first.
5. Screenshot 1440, 1000, 620 and 390 px and look at each one. Compare with step 2 and go through "Adding something new" in the document. If you changed a shared part, look at both pages.
6. Run `node --test app/tests/*.test.mjs`, then `node app/tests/browser/run.mjs`. They fail if the pages drift apart, controls move or overlap, or the page scrolls sideways.

## Studying a new reference
- Put the recording in `docs/design/references/`. Videos are git-ignored and stay local.
- A video is for movement. Take one still per scene for layout, and 5 stills a second around each hover or page change:
  `ffmpeg -ss 7.6 -t 2.4 -i in.mov -vf "fps=5,scale=900:-1,tile=2x6" -frames:v 1 out.jpg`
- Record only what you saw, with its time. Keep guesses out, or mark them.
- Add a row to the table only if it changes a rule. Borrow the principle, never a logo, typeface, image or whole layout.
