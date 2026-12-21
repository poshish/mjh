# Independent QA — LH reachability and melody conflict revision

21 December 2026. Read-only app/source review in the existing `mjh` checkout, branch `wip/two-hand-integration`, HEAD `7e15746`; no app, score, test, or build files edited by this reviewer. Candidate snapshot at inspection: `1d3435ea9617ac7b8c3355052c21b118d739e54197b54c0d06f135a3dc3f34a7`. SHA-256: song JSON `edb4900e586b923448d36c4eaa20a5704e9316156c0bab9dc87c0d4b46e965d9`; two-hand source `81df9230f30f66e04253a125c599d504b342bae0d626bf5447804bda25de9225`; app JS `6c67c7d8209228c2dd9f8743fc923713a2157b06770100a6674f81177561ca25`; CSS `ca9db2d48cbea25bc87dd649026bf340e95708ee3661952f615b5e0bb9d55f19`; public HTML `26ae7ea75af2506211def55db6ddfd2dca66661b27cf0aac3a19edd4074788ca`. Recheck these markers after any candidate-path edit.

## Checks

| Check | Result and evidence |
|---|---|
| Tests | `node --test app/tests/*.test.mjs harness/tests/*.test.mjs`: **90 pass, 0 fail**. Includes all five slider positions × four LH choices × selectable keys × chord events, negative draft gate, triplet timing and harness negative tests. |
| Audit | `node scripts/two-hand-audit.mjs --check`: **89 pitched melody events**, 36 bars, 23 uncertain pitches. Song JSON has 90 events including one explicit rest. The nonwriting comparison passes. |
| LH exact pitch | `leftHandShell()` anchors low pitches independently of the slider. `leftHandReachability()` compares those exact targets to C0–C3 through C4–C7 windows. At an unreachable current chord, `app.js` prefixes `LH UNPLAYABLE`, names the outside notes/range, recommends slider 0, and says pitches are not shifted. `matchState()` continues exact-octave matching. The keyboard SVG's ARIA label independently lists out-of-range targets. This is a coherent source contract, not a physical device observation. |
| Visibility/accessibility source | `#twohandstatus` has `role="status" aria-live="polite"`. `.twohandstatus.unreachable` overrides the ordinary single-line ellipsis with wrapping, visible text and a border. Normal blocked-score source text begins with the withholding message. Actual screen-reader announcement and optical placement at 620 px are unverified. |
| Bundled RH | `twoHandAt()` uses `selectMelodySource()`; song remains below the full-transcription gate. Downgrading contradictory installed pitches to `guess` cannot turn on score guidance. The optional personal take is labelled separately. |
| Public media | `git ls-files` yields no JPG/JPEG/MOV/MP4/WAV/M4A; `index.html` has no `data:image/` or `data:audio/`. The generated public file exists, but this reviewer did not independently reproduce a clean declared-dependency build. |
| Build | Direct `node app/build.mjs` failed: installed esbuild 0.28.2 contained `@esbuild/linux-arm64` but this host is Darwin ARM64. `npm ci --offline --cache /tmp/jazz-npm-cache` failed `ENOTCACHED`; online `npm ci` with a 10-second fetch timeout failed `getaddrinfo ENOTFOUND registry.npmjs.org`. Builder regenerated public HTML using locally available esbuild 0.25.12. **Clean declared-dependency build remains open.** |
| Release gate | `node harness/mission/release-gate.mjs check` returns `hold`, including stale packet digest/receipts, 23 unverified score events, missing music coverage and live QA. This is correct. |

## Limits and verdict

No local browser route was used after the earlier explicit local-file/browser denial. I cannot attest to measured 1440/1000/620 px playback, overflow, focus or real screen-reader behavior. No physical Reface was available. The photo-based bar 18/20/23 and further prior-coordinate conflicts require separate independent musician review; this receipt makes no pitch adjudication.

**QA verdict: HOLD.** The source-level LH contract and tests are materially improved; full score truth, clean build, browser/device checks and fresh revision-bound four-seat receipts are required before publication.

## Exact final-candidate recheck

Rechecked against `node harness/mission/release-gate.mjs snapshot` = `64d64a321dc43b1b6ef2a8279f58acede084528ec9d78916640a4c6cd0e7272c`. The six individual source/public hashes listed above are unchanged from the earlier inspection. `node --test app/tests/*.test.mjs harness/tests/*.test.mjs` again reports **90 pass, zero fail**; `node scripts/two-hand-audit.mjs --check` again reports **89 pitched events, 36 bars, 23 uncertain**; `git diff --check` passes. The `leftHandReachability` status, `role="status"`, and `.unreachable` wrap override remain in source. This is an independent source/test recheck of the final digest, not a browser or assistive-technology observation.

At this recheck, `node harness/mission/release-gate.mjs check` still returns **hold**, including a packet digest mismatch and stale four-seat pass receipts, as well as the closed score gate. The lead must reseal the packet to this digest and commission genuinely distinct final receipts; merely changing digest fields is not an independent sign-off. The clean build, measured browser playback, physical Reface MIDI and real screen-reader gates remain unverified. **QA verdict: HOLD.**
