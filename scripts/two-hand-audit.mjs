#!/usr/bin/env node
// Regenerate the event-level audit and standalone mockup from the live song/engine.
// --check compares bytes without writing; output lives in docs/research/.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSong } from '../app/src/song.js';
import { buildPlan, LEVEL, midiFor } from '../app/src/voicing.js';
import { chordInfo, midiName } from '../app/src/theory.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'docs/research');
const song = loadSong(JSON.parse(fs.readFileSync(path.join(root, 'app/songs/all-the-things-you-are.json'))));
const plan = buildPlan(song.events, song.songKey, LEVEL.ROOTLESS, { bass: 'keyboard' });
const sliders = [-2, -1, 0, 1, 2].map((pos) => ({ pos, low: 36 + pos * 12, high: 72 + pos * 12 }));
const rows = song.melody.filter((mel) => mel.rest !== true).map((mel) => {
  const at = (mel.bar - 1) * song.bpb + mel.beat - 1;
  const ev = song.eventAtBeat(at);
  const shape = plan[ev.idx].shapes.find((s) => at - ev.beat0 >= s.from && at - ev.beat0 < s.to) ?? plan[ev.idx].shapes.at(-1);
  const lh = shape.notes.map((n) => n.midi).sort((a, b) => a - b);
  const info = chordInfo(ev.chord, song.songKey);
  const root = midiFor(info.pc, 36);
  const twoHand = [{ midi: root, role: 'R' }, { midi: root + info.q.t, role: '3' }];
  return {
    bar: mel.bar, beat: mel.beat, dur: mel.dur, chordEvent: ev.idx, chordBeat: ev.beat0,
    chord: info.name, lhNotes: lh, lhMidiNames: lh.map(midiName),
    twoHand, melMidi: mel.midi, melName: midiName(mel.midi), confidence: mel.conf,
    collisions: lh.filter((m) => m === mel.midi),
    perSlider: sliders.map((s) => ({ pos: s.pos, label: `${midiName(s.low)}–${midiName(s.high)}`,
      lhOut: lh.filter((m) => m < s.low || m > s.high),
      melOut: mel.midi < s.low || mel.midi > s.high ? [mel.midi] : [],
      twoHandOut: twoHand.filter((n) => n.midi < s.low || n.midi > s.high).map((n) => n.midi) })),
  };
});
const bars = Array.from({ length: song.barCount }, (_, i) => ({
  bar: i + 1,
  events: song.events.filter((e) => e.bar === i + 1).map((ev) => ({ idx: ev.idx, beat: ev.beat0 % song.bpb + 1, chord: plan[ev.idx].info.name,
    lh: plan[ev.idx].shapes[0].notes.map((n) => ({ midi: n.midi, role: n.role })) })),
  melody: rows.filter((r) => r.bar === i + 1).map((r) => ({ beat: r.beat, dur: r.dur, midi: r.melMidi, conf: r.confidence, chordEvent: r.chordEvent })),
}));
const audit = JSON.stringify(rows, null, 2) + '\n';
const mockupData = JSON.stringify(bars);
const mockupPath = path.join(out, 'two-hand-mockup.html');
const oldMockup = fs.readFileSync(mockupPath, 'utf8');
const mockup = oldMockup.replace(/^const BARS = .*;$/m, `const BARS = ${mockupData};`);
if (mockup === oldMockup && !oldMockup.includes(`const BARS = ${mockupData};`)) throw new Error('mockup BARS anchor missing');
const outputs = [[path.join(out, 'two-hand-audit-data.json'), audit], [mockupPath, mockup]];
if (process.argv.includes('--check')) {
  for (const [file, content] of outputs) if (fs.readFileSync(file, 'utf8') !== content) throw new Error(`stale generated file: ${path.relative(root, file)}`);
} else for (const [file, content] of outputs) fs.writeFileSync(file, content);
console.log(`${rows.length} melody events, ${bars.length} bars; ${rows.filter((r) => r.confidence === 'guess').length} uncertain; rootless crossings ${rows.filter((r) => r.melMidi < Math.max(...r.lhNotes) && !r.collisions.length).length}; verified low-shell crossings ${rows.filter((r) => r.confidence === 'verified' && r.melMidi < r.twoHand[1].midi && !r.twoHand.some((n) => n.midi === r.melMidi)).length}`);
