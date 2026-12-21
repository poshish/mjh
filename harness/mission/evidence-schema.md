# Score-transcription evidence schema

Used by the `score-transcriber-a`/`score-transcriber-b`/adjudicator seats (see `harness/ROSTER.md`
"Score-transcription mission pattern"). Files live under `harness/mission/evidence/<song-id>/`
(git-ignored — pixel coordinates are only meaningful alongside the unpublished source photo).

## `reader-{a,b}.json` — one independent transcriber's reading
```json
{
  "seat": "score-transcriber-a",
  "sourceSha256": "<sha256 of the exact photographed page this reading was made against>",
  "sourceDims": { "w": 768, "h": 1024 },
  "method": "Direct visual read of the photographed page only. No chord-symbol inference, no OMR output, no substitute arrangement consulted.",
  "bars": [
    {
      "bar": 1,
      "confidence": "clear",
      "events": [
        {
          "beat": 1, "dur": 3, "symbol": "note",
          "pitch": "F3", "midi": 53, "accidental": null, "tie": null, "tuplet": null,
          "bbox": { "x": 0, "y": 0, "w": 0, "h": 0 },
          "noteText": "optional free-text observation"
        },
        { "beat": 4, "dur": 1, "symbol": "note", "pitch": "Eb3", "midi": 51, "accidental": "flat", "bbox": {"x":0,"y":0,"w":0,"h":0} }
      ]
    }
  ]
}
```
- `symbol`: `note` | `rest` | `tie-continuation` (the sounding-through half of a tie, still needs a bbox at the tie arc) | `tuplet-start`/`tuplet-end` wrapping a group of `note` events with `tuplet: {n: 3, over: 2}` or similar.
- `bbox`: pixel box in the *exact* `sourceDims` image, top-left origin — enough for a human to re-crop and look again, not pixel-perfect.
- `confidence` per bar: `clear` or `ambiguous` (with `ambiguityNote` explaining what's unclear and why — a smudge, a page crease, an engraving choice that could be read two ways).
- Every beat of every bar must be accounted for (note or rest), same beat-continuity rule as `melody-source.js`'s `reviewedMelodyComplete`.

## `disagreements.json` — built by diffing `reader-a.json` against `reader-b.json`
```json
{
  "sourceSha256": "...",
  "entries": [
    {
      "bar": 30, "beat": 1,
      "readerA": { "pitch": "A3", "midi": 56, "bbox": {...} },
      "readerB": { "pitch": "G3", "midi": 55, "bbox": {...} },
      "agree": false
    }
  ]
}
```
Only disagreements are listed; agreeing bars/beats are not duplicated here (they pass straight through
to `adjudication.json` as confirmed).

## `adjudication.json` — the expert-musician seat's resolution
```json
{
  "seat": "adjudicator",
  "tier": "T3",
  "escalationReason": "two T2 readers disagreed on 5 beats",
  "resolutions": [
    {
      "bar": 30, "beat": 1,
      "resolved": true,
      "pitch": "A3", "midi": 56, "conf": "verified",
      "reasoning": "Stem direction and spacing in the source photo at this position match A3, not G3; reader B's bbox crop confirms a stem-up note a third below the one at beat 2.",
      "evidence": "bbox cross-reference, both readers' crops"
    },
    {
      "bar": 32, "beat": 4,
      "resolved": false,
      "conf": "unverified",
      "reasoning": "Both readers flagged the same page crease crossing exactly this notehead; neither bbox is legible enough to call a pitch.",
      "evidenceNeeded": "A rescan or a sharper photo of this bar at a flatter angle, or the original fakebook edition's errata/alternate printing if one exists."
    }
  ]
}
```
Every bar/beat gets a `resolutions` entry, not just disagreements — the adjudicator is the one who signs
off on the whole reading, agreements included, since it owns the final `receipts/musician.json`.
`resolved: false` entries keep `conf` out of `"verified"`, which is what keeps them out of teaching cues
via `reviewedMelodyComplete`'s all-or-nothing gate — one unresolved beat withholds the whole song's melody,
by design, not a bug.
