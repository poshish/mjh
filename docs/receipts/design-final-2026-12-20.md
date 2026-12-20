# Independent design critique — Jazz two-hand candidate

Date: 20 December 2026. Role: visual designer / design critic, source-level read of the existing `wip/two-hand-integration` checkout. This is separate from builder and musician receipts. Reviewed source SHA-256: `app/src/app.js` `2f31c9fe9b5fb048c898614686393cfbcad30d0571f5af3d662af398f352b022`; `app/style.css` `4a992ad44b55e0b254a8eb7ad425177d17ca98415974b5dc96063dfeec7744c8`; `app/index.html` `d63d65406e71735ef214a3018e6e88c023a9a24302924e3b0379a3bbbcb6f0db`; `app/src/keyboard.js` `0985afc518ebd7c05d6d074fecb818c9242e8018dad01acfb2f71b1ec092a879`; public `index.html` `b36fc01b1f125e55380cd4c02fc9c938ad45f29ae6563a88384933755497257f`.

## Findings

| Severity | Area | Source evidence | Action / limit |
|---|---|---|---|
| Blocking | Wide stage grid | Base `.kwrap .twohandbar, .kwrap .twohandstatus {grid-column:1/-1}` has higher specificity than wide `.twohandbar/.twohandstatus {grid-column:2}`. At ≥1100px, `display:contents` puts the children in `.stage`, so the controls and long status span all three columns, contrary to the intended central keyboard column. | Strengthen the wide selectors to `.kwrap .twohandbar/.twohandstatus`, rebuild and measure at 1440px. No visual sign-off until then. |
| Material | Narrow viewport | At ≤800px, chord wraps and the controls/status span both keyboard grid columns. This fixes the known structural half-width placement, but the verbose status can push the sticky region deep into a 620px viewport. | Measure horizontal scroll width, sticky height, chord/status bounding boxes and remaining chart visibility during playback at 620px. Consider a short visible status with details elsewhere if cramped. |
| Material | Primary teaching progression | `LEVEL.ROOT`, `ROOT_3`, `ROOT_5`, `ROOT_7` provide separate root-plus-tone exercises. Two-hand mode disables the level selector and forces low root + third, omitting fifth and seventh. | The user's basic roots/thirds/fifths/sevenths Reface flow is available in ordinary levels but cannot be combined with the two-hand setting. Builder should decide and label the intended progression; avoid implying the two-hand shell teaches all four roles. |
| Open | Score melody | The selector blocks the 91-event draft; the chart and keyboard receive only selected reviewed data or a personal take. The visible setting and help say the draft is withheld. | Correct for musical trust. The recorded take is a secondary personal option, not a substitute for the photographed score. Do not open the gate on visual grounds. |
| Open | Key semantics | `+4th`/`−4th` buttons are a one-time change (next bar while playing); the `↻` whole-tune control and `paintKeyCycle()` label the persistent cycle and paused state. | Distinct in source; play and loop-wrap behavior unobserved. |

## Design reference application

The current Ledger treatment uses are.na's hairlines, low chrome density and restrained active marker; the current chord's large type jump borrows DSI's dominant statement without copying its full-height grid. Current chart chord uses a strong achromatic fill, ii–V–I step uses a small dot, and lime remains reserved for the playhead. Key-centre text is subdued below the chord. These are source-level structural matches to `docs/design/2026-12-20-arena-dsi-design-language.md` and `docs/research/2026-12-20-design-language-portable.md`. Optical hierarchy at 1440/1000/620px during playback has not been observed.

The SVG keyboard has dynamic `aria-label` text and names the LH in two-hand mode. Focus rules exist for controls and chart bars. A real keyboard-only focus walk and screen-reader session are still required; static markup is not a substitute for those checks.

The previous local `file://` browser attempt was explicitly denied with a prohibition on alternate routes to the same page. I did not attempt to bypass that policy. This receipt has no measured browser playback, overflow, contrast, focus or assistive-technology evidence. Verdict: **revise; no publish sign-off**.

## Recheck of the integrated builder revision

The builder fixed the wide selector specificity with `.kwrap .twohandbar` and `.kwrap .twohandstatus` at ≥1100px. Those selectors now match the base specificity and win by later source order, putting controls and status in central column 2 above the keyboard. The Reface two-hand controls now offer root, root + 3rd, root + 5th and root + 7th, generated from the engine's actual tone semitones; the ordinary level progression remains available separately. The visible status is shorter and says the bundled score melody is withheld pending independent review, with an **optional** personal take. These source fixes resolve my two blocking/material implementation findings, but they have not been measured optically.

Exact candidate digest: `2665576583c2e533a68d6ba843129085aeb71c1a77bf3a0801aa6f3a7f83b7d4` from `node harness/mission/release-gate.mjs snapshot`. SHA-256: `app/src/app.js` `0eca69324eb0fd4dd7474b4c8a38b2b2a5612929e00316911027d879fe4236a5`; `app/style.css` `5da0b586582de0c8a7e16a423f0ab3be0857194392c1447927218fa2345eaf97`; `app/index.html` `492bfbfcabd38c8cb34d0f7809b714b66e578f08ff193ab0ae80538702c96962`; `app/src/two-hand.js` `84e3c2f6b4583ce60ccf960066682abfde22d21fca0ea9e79c8dedf460bc62e8`; public `index.html` `58f0ec6daa932cd433b5a270302acb81bd4c856f487e7748ef75cd1a940228bc`. `node --test app/tests/*.test.mjs harness/tests/*.test.mjs`: **71/71 pass**.

Design verdict on this exact revision: **source-level fixes accepted; publish hold** pending measured 1440/1000/620px playback, 620px overflow and sticky-height check, keyboard-only focus traversal, contrast and screen-reader announcements. No musical transcription sign-off is implied.
