#!/usr/bin/env node
// Reproduces docs/research/2026-12-20-two-hand-reface-audit.md and the data embedded in
// two-hand-mockup.html, using the app's own song/voicing engine unmodified.
//
// Run from the repo root:
//   node docs/research/scripts/two-hand-audit.mjs
//
// Writes two files next to this script's cwd:
//   two-hand-audit-data.json   (one row per melody event, full range/crossing detail)
//   two-hand-mockup-data.json  (one row per bar, the shape the mockup HTML embeds)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSong } from '../../../app/src/song.js';
import { buildPlan, LEVEL } from '../../../app/src/voicing.js';
import { midiName } from '../../../app/src/theory.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '../../..');
const json = JSON.parse(fs.readFileSync(path.join(repoRoot, 'app/songs/all-the-things-you-are.json')));
const song = loadSong(json);

// Left hand: the app's own existing "Rootless voicings A/B + bass root" engine (level 8,
// bass:'keyboard'), unmodified - see docs/practice-spec.md for its status/convention.
const plan = buildPlan(song.events, song.songKey, LEVEL.ROOTLESS, { bass: 'keyboard' });

// Reface CS octave-slider states. Sources in the companion learning doc.
const SLIDER = [
  { pos: -2, low: 12, high: 48, label: 'C0-C3' },
  { pos: -1, low: 24, high: 60, label: 'C1-C4' },
  { pos: 0, low: 36, high: 72, label: 'C2-C5 (factory default)' },
  { pos: 1, low: 48, high: 84, label: "C3-C6 (app's current modeled range)" },
  { pos: 2, low: 60, high: 96, label: 'C4-C7' },
];

const melodyByBar = new Map();
for (const m of json.melody) {
  if (!melodyByBar.has(m.bar)) melodyByBar.set(m.bar, []);
  melodyByBar.get(m.bar).push(m);
}

const rows = [];
for (const entry of plan) {
  const bar = entry.ev.bar;
  const shape = entry.shapes[0];
  const lhNotes = shape.notes.map((n) => n.midi).sort((a, b) => a - b);
  const melNotes = melodyByBar.get(bar) || [];
  for (const mel of melNotes) {
    const collisions = lhNotes.filter((m) => m === mel.midi);
    const perSlider = SLIDER.map((s) => ({
      pos: s.pos,
      label: s.label,
      lhOut: lhNotes.filter((m) => m < s.low || m > s.high),
      melOut: mel.midi < s.low || mel.midi > s.high ? [mel.midi] : [],
    }));
    rows.push({
      bar,
      beat: mel.beat,
      chord: entry.info.name,
      lhNotes,
      lhMidiNames: lhNotes.map(midiName),
      melMidi: mel.midi,
      melName: midiName(mel.midi),
      isGuess: mel.conf === 'guess',
      collisions,
      collisionNames: collisions.map(midiName),
      perSlider,
    });
  }
}

const outDir = process.cwd();
fs.writeFileSync(path.join(outDir, 'two-hand-audit-data.json'), JSON.stringify(rows, null, 1));

const barsOut = [];
for (let bar = 1; bar <= song.barCount; bar++) {
  const evsInBar = plan.filter((p) => p.ev.bar === bar);
  const chords = evsInBar.map((p) => p.info.name);
  const lh = evsInBar.length ? evsInBar[0].shapes[0].notes.map((n) => n.midi).sort((a, b) => a - b) : [];
  const melody = (melodyByBar.get(bar) || []).map((m) => ({ beat: m.beat, midi: m.midi, conf: m.conf }));
  barsOut.push({ bar, chords, lh, melody });
}
fs.writeFileSync(path.join(outDir, 'two-hand-mockup-data.json'), JSON.stringify(barsOut));

console.log(`Audited ${rows.length} melody events across ${barsOut.length} bars.`);
console.log(`Out of range at home range (slider +1): ${rows.filter((r) => r.perSlider[3].melOut.length || r.perSlider[3].lhOut.length).length}`);
console.log(`Out of range at factory default (slider 0): ${rows.filter((r) => r.perSlider[2].melOut.length || r.perSlider[2].lhOut.length).length}`);
console.log(`Hand-crossing (melody at/below LH top, not a unison): ${rows.filter((r) => r.lhNotes.length && r.melMidi <= Math.max(...r.lhNotes) && !r.collisions.length).length}`);
console.log('Wrote two-hand-audit-data.json and two-hand-mockup-data.json');
