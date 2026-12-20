// Click volume and swing subdivision, added alongside the metronome's existing clickOn/clickVol.
// Uses a fake Web Audio graph (no real AudioContext in node:test) to count scheduled clicks and
// their timbres/volumes without any sound output.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Transport } from '../src/transport.js';

function fakeCtx(now = 0) {
  const nodes = [];
  return {
    currentTime: now,
    createOscillator() {
      const n = { type: null, frequency: { value: 0 }, connect(x) { this._out = x; return x; }, start() {}, stop() {} };
      return n;
    },
    createGain() {
      const g = { gain: { calls: [], setValueAtTime(v, t) { this.calls.push(['set', v, t]); }, exponentialRampToValueAtTime(v, t) { this.calls.push(['ramp', v, t]); } }, connect(x) { this._out = x; nodes.push(this); return x; }, destination: true };
      return g;
    },
    destination: {},
    _nodes: nodes,
  };
}

test('_andFrac is straight (0.5) with no swing and moves toward 2/3 (full triplet swing) as swing rises to 1', () => {
  const t = new Transport({});
  t.swing = 0;
  assert.equal(t._andFrac(), 0.5);
  t.swing = 1;
  assert.ok(Math.abs(t._andFrac() - 2 / 3) < 1e-9);
  t.swing = 0.5;
  assert.ok(t._andFrac() > 0.5 && t._andFrac() < 2 / 3);
});

test('_andFrac clamps swing outside 0..1', () => {
  const t = new Transport({});
  t.swing = -5;
  assert.equal(t._andFrac(), 0.5);
  t.swing = 5;
  assert.ok(Math.abs(t._andFrac() - 2 / 3) < 1e-9);
});

test('with subdiv off, one beat schedules exactly one click gain node (no "and" subdivision)', () => {
  const t = new Transport({ bpm: 120, beatsPerBar: 4, countIn: false, loop: { start: 0, end: 4, enabled: true } });
  t.ctx = fakeCtx(0);
  t.playing = true;
  t.nextBeat = 0;
  t.nextTime = 0;
  t.countLeft = 0;
  t.ending = false;
  // _tick schedules every beat whose time is within the lookahead window of currentTime+0.12
  t.ctx.currentTime = 0.5; // wide enough to pull in a few beats at 120bpm (spb=0.5)
  t._tick();
  assert.equal(t.ctx._nodes.length, 2, 'two quarter-beat clicks scheduled, no subdivision clicks');
});

test('with subdiv on, each beat also schedules a quieter "sub" click at the and-position', () => {
  const t = new Transport({ bpm: 120, beatsPerBar: 4, countIn: false, loop: { start: 0, end: 4, enabled: true } });
  t.ctx = fakeCtx(0);
  t.playing = true;
  t.nextBeat = 0;
  t.nextTime = 0;
  t.countLeft = 0;
  t.ending = false;
  t.subdiv = true;
  t.swing = 1;
  t.ctx.currentTime = 0.5;
  t._tick();
  // two beats scheduled in this window, each with a main click + a sub click = 4 gain nodes
  assert.equal(t.ctx._nodes.length, 4, 'main click + swung sub click scheduled per beat');
  // sub click volume uses the 0.18 multiplier vs 0.35 for the main click; both scaled by clickVol
  const vols = t.ctx._nodes.map((g) => g.gain.calls.find((c) => c[0] === 'ramp' && c[1] > 0.0001)?.[1]);
  const expectedMain = 0.35 * t.clickVol, expectedSub = 0.18 * t.clickVol;
  assert.ok(vols.some((v) => Math.abs(v - expectedMain) < 1e-9), 'a main-click volume is present');
  assert.ok(vols.some((v) => Math.abs(v - expectedSub) < 1e-9), 'a quieter sub-click volume is present');
});

test('clickVol scales both main and sub click volume', () => {
  const t = new Transport({ bpm: 120, beatsPerBar: 4, countIn: false, loop: { start: 0, end: 4, enabled: true }, clickVol: 0.2, subdiv: true, swing: 0 });
  t.ctx = fakeCtx(0);
  t.playing = true;
  t.nextBeat = 0;
  t.nextTime = 0;
  t.countLeft = 0;
  t.ending = false;
  t.ctx.currentTime = 0.12;
  t._tick();
  const vols = t.ctx._nodes.map((g) => g.gain.calls.find((c) => c[0] === 'ramp' && c[1] > 0.0001)?.[1]);
  assert.ok(vols.some((v) => Math.abs(v - 0.35 * 0.2) < 1e-9));
  assert.ok(vols.some((v) => Math.abs(v - 0.18 * 0.2) < 1e-9));
});

test('triplet mode schedules two equally-spaced sub clicks per beat (three total), independent of swing', () => {
  const t = new Transport({ bpm: 120, beatsPerBar: 4, countIn: false, loop: { start: 0, end: 4, enabled: true } });
  t.ctx = fakeCtx(0);
  t.playing = true;
  t.nextBeat = 0;
  t.nextTime = 0;
  t.countLeft = 0;
  t.ending = false;
  t.triplet = true;
  t.swing = 1; // should be ignored while triplet is on
  t.ctx.currentTime = 0.12; // pulls in exactly one beat at 120bpm (spb=0.5)
  t._tick();
  assert.equal(t.ctx._nodes.length, 3, 'main click + two triplet sub clicks scheduled for the beat');
});

test('triplet mode takes precedence over the swung "and" subdivision when both subdiv and triplet are on', () => {
  const t = new Transport({ bpm: 120, beatsPerBar: 4, countIn: false, loop: { start: 0, end: 4, enabled: true } });
  t.ctx = fakeCtx(0);
  t.playing = true;
  t.nextBeat = 0;
  t.nextTime = 0;
  t.countLeft = 0;
  t.ending = false;
  t.subdiv = true;
  t.swing = 0.5;
  t.triplet = true;
  t.ctx.currentTime = 0.12;
  t._tick();
  // still exactly 3 nodes (main + 2 triplet subs), not 2 (main + swung sub)
  assert.equal(t.ctx._nodes.length, 3, 'triplet wins over the swing subdivision for the same beat');
});

test('with triplet off, swing subdivision behaves exactly as before (one sub click)', () => {
  const t = new Transport({ bpm: 120, beatsPerBar: 4, countIn: false, loop: { start: 0, end: 4, enabled: true } });
  t.ctx = fakeCtx(0);
  t.playing = true;
  t.nextBeat = 0;
  t.nextTime = 0;
  t.countLeft = 0;
  t.ending = false;
  t.subdiv = true;
  t.swing = 1;
  t.triplet = false;
  t.ctx.currentTime = 0.12;
  t._tick();
  assert.equal(t.ctx._nodes.length, 2, 'main click + one swung sub click, unchanged by the triplet feature');
});
