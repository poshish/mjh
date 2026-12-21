# OMR (Audiveris) evaluation — 2026-12-20

**Verdict: not usable, even as a draft aid, for this source.** Documented here per instruction to evaluate
Audiveris/MusicXML as a draft/validation tool, never as automatic musical proof.

## What was tried
- Audiveris 5.11.0 (official `.deb`, extracted without installing — it ships its own bundled JRE,
  `bin/Audiveris` runs standalone). Confirmed working: `java -version` → OpenJDK 21 present on the host;
  Audiveris launches and runs batch jobs without error.
- Run 1 — the exact pinned source (`app/songs/all-the-things-you-are.jpg`, sha256
  `38bb2e15279edf81ff25b132db7c8b859c66c977737cf361647457d44a2bb7d3`, matching `packet.sourceSha256`):
  **refused to process.** Audiveris measured an interline (staff-line spacing) of only 6 pixels and
  explicitly warned: *"picture resolution is too low (try 300 DPI); this interline value is NOT RELIABLE"*,
  then flagged the sheet invalid and aborted. The photographed page is 768×1024px — a phone photo of a
  full fakebook page, not a 300 DPI scan.
- Run 2 — a higher-resolution single-system crop found in local scratch work (`.work/sys0.jpg`, 1536px
  wide; **not** the hash-pinned source, used only to test whether resolution alone was the blocker).
  Audiveris accepted the scale (interline ~12–13px) and exported a MusicXML file — but the extracted
  pitches were nonsensical (e.g. octave numbers of 13–14, outside any valid MIDI/MusicXML range),
  confirming the output is not trustworthy even when the engine completes without error.

## Conclusion
Two independent, concrete failure modes, not one network/install problem:
1. The pinned source's resolution (768×1024, ~6px interline) is below what Audiveris's own scale
   detector considers reliable (it asks for ~300 DPI).
2. Even a 2x-higher-resolution crop of the same physical page produces garbage pitch data — a phone
   photo of a handwritten/engraved-but-imperfect fakebook page is a different quality class from a clean
   print scan, and OMR's staff/clef/pitch model does not hold up on it.

**What would settle this differently:** a real flatbed scan (or a much higher-resolution, well-lit,
flat photograph — no page curl/perspective skew) of the same page, at roughly 300 DPI. Short of that,
OMR should not be used here even as a cross-check; this round relies entirely on independent human
(agent) reading against the actual image, which is what the mission packet's `musician.sourceIdentity`
field already requires ("exact" match, hash-pinned).
