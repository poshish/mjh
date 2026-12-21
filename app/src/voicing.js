// Practice levels + voicing engine.
// A "plan" gives, for every chord event, one or more SHAPES (set of notes) and when in the chord they apply.
// Every plan note: { midi, role, name (spelled note), label (interval label from the semitones) }.
// Status of every level is defined in docs/practice-spec.md; the metadata below only mirrors it.

import { chordInfo, mod, isSharpKey, pcOf } from './theory.js';

/** Shared keyboard register for the generic (non-voice-led) levels and the SVG keyboard's display
 *  window. Defaults to the Reface CS factory octave-slider position (0 = C2..C5, MIDI 36..72) and is
 *  kept in sync at runtime with whichever Reface slider position the app (ordinary or two-hand mode)
 *  currently has selected - see app.js, which mutates RANGE.low/RANGE.high and calls
 *  keyboard.setRange() from the same shared state so the two never drift apart. Roots for levels
 *  0-3, 5 and 6 sit at RANGE.low..RANGE.low+11.
 *
 *  2026-12-21: the voice-led levels (4, 7, 8) used to keep fixed absolute registers regardless of
 *  RANGE - correct at the default slider position (where they happened to coincide with it), but an
 *  independent review's 13-position sweep found this literally unusable away from default (e.g. at
 *  slider -2, all 1,014 level-4 notes and 2,446/2,522 level-8 notes fell outside the drawn keyboard -
 *  edge cues reported it, but "every level follows the slider" was false everywhere except the
 *  default). Fixed by transposing their hardcoded constants by RANGE_OFFSET below: a uniform shift
 *  changes absolute register only, never the verified relative intervals/spans/voice-leading those
 *  constants encode, and at the default slider position RANGE_OFFSET is 0, so every existing
 *  engine-test assertion for these levels is unchanged. */
export const RANGE = { low: 36, high: 72 };
/** How far the current slider position has moved every register from the default (0 at slider 0,
 *  ±12 per step, same granularity as RANGE itself) - added to the voice-led levels' own constants so
 *  they move with the slider exactly as the generic levels and the keyboard window already do. */
const RANGE_OFFSET = () => RANGE.low - 36;
/** Hard cap for the top note of the voice-led levels at the default slider position (C5), see
 *  practice-spec "Register"; shifted by RANGE_OFFSET() at every other position. */
const TOP_CAP = 72;

export const LEVELS = [
  {
    id: 0, name: 'Root', status: 'generic',
    hint: 'Play the root of each chord.',
    why: 'Trains you to know where every chord sits in the key and to follow the changes.',
    note: 'Melody is shown at every level as an experimental chord-tone guess (solid ring = independently sourced, dashed = guess) — see Settings for which notes are which.',
  },
  {
    id: 1, name: 'Root + 3rd', status: 'generic',
    hint: 'Root and third: tells major from minor.',
    why: 'Trains the 3rd, the note that makes a chord major or minor.',
    note: '',
  },
  {
    id: 2, name: 'Root + 5th', status: 'generic',
    hint: 'Root and fifth: a hand-shape drill; it does not say major or minor.',
    why: 'Trains the root-to-fifth shape and the odd fifths (♭5, ♯5) that do change a chord.',
    note: '',
  },
  {
    id: 3, name: 'Root + 7th', status: 'generic',
    hint: 'Root and seventh: tells Maj7 from the others; add the 3rd (next level) to hear minor vs dominant.',
    why: 'Trains the 7th, the note that gives a chord its function.',
    note: '',
  },
  {
    id: 4, name: 'Guide tones: 3rd + 7th', status: 'convention',
    hint: 'The 3rd and 7th only (no root), as 3-7 or 7-3 so one note holds. In a ii-V-I the 7th then falls a half-step to the next 3rd.',
    why: 'Trains hearing the 3rd and 7th as the notes that carry a ii-V-I.',
    note: 'Guide-tone lines are standard teaching; the app shows both lines together (no single-line mode yet). The half-step fall is a ii-V-I fact, not a rule for the whole tune.',
  },
  {
    id: 5, name: 'Split chord: 1-7 then 5-3', status: 'experimental',
    hint: 'First half of the chord: root + 7th. Second half: 5th + the 3rd above it.',
    why: 'Trains finding the two chord-tone pairs of one chord, one after the other.',
    note: 'Sometimes attributed to guitarist Kurt Rosenwinkel — we could not verify the exact method, so this is a generic version.',
  },
  {
    id: 6, name: 'Open stack 1-5-7-3', status: 'generic',
    hint: 'Root, 5th, 7th, then the 3rd on top, all four together. Left hand 1 + 5, right hand 7 + 3.',
    why: 'Trains a spread four-note chord built from the chord tones in a fixed order.',
    note: 'No named source: it is the two shapes of the previous level played together.',
  },
  {
    id: 7, name: 'Closed inversions, smooth hand', status: 'convention',
    hint: 'Closed-position inversions of 1-3-5-7 chosen so your hand moves as little as possible; the 5th is sometimes left out (marked).',
    why: 'Trains voice leading: hold common tones, move by step, keep the 3rd and 7th lines clean.',
    note: 'Chosen by the app to keep your hand still — not a named school.',
  },
  {
    id: 8, name: 'Rootless voicings A/B + bass root', status: 'convention',
    hint: 'Bass root, plus four-note rootless voicings: A starts on the 3rd, B on the 7th, alternating for smooth voice leading.',
    why: 'Trains the standard comping voicings: a bass root with four notes above it, chosen so the 7th falls to the next 3rd.',
    note: 'Verified for maj7, m7, dominant 7; convention for 7♭9, m7♭5, dim7; no standard rootless form for +7 (shown as a shell).',
  },
];

export const LEVEL = { ROOT: 0, ROOT_3: 1, ROOT_5: 2, ROOT_7: 3, GUIDE: 4, SPLIT: 5, OPEN: 6, CLOSED: 7, ROOTLESS: 8 };

/** Lowest MIDI note >= lo that has pitch class pc. */
export const midiFor = (pc, lo) => lo + mod(pc - lo, 12);

/** Interval label from the role and its semitones above the root. */
export function intervalLabel(role, semis) {
  switch (role) {
    case 'R': return '1';
    case '3': return semis === 3 ? '♭3' : '3';
    case '5': return semis === 6 ? '♭5' : semis === 8 ? '♯5' : '5';
    case '7': return semis === 10 ? '♭7' : semis === 9 ? '♭♭7' : '7';
    case '9': return semis === 13 ? '♭9' : '9';
    case '13': return '13';
    default: return role;
  }
}

const NAT = { 0: 0, 2: 1, 4: 2, 5: 3, 7: 4, 9: 5, 11: 6 };
/** Spelling with at most one accidental: the correct spelling if it has one, else the enharmonic in the key's family. */
export function displayNote(n, key) {
  if (Math.abs(n.acc) <= 1) return { letter: n.letter, acc: n.acc };
  const pc = pcOf(n);
  if (pc in NAT) return { letter: NAT[pc], acc: 0 };
  return isSharpKey(key) ? { letter: NAT[pc - 1], acc: 1 } : { letter: NAT[pc + 1], acc: -1 };
}
const note = (info, role, midi) => ({
  midi, role, name: info.tones[role].note, display: displayNote(info.tones[role].note, info.key),
  label: intervalLabel(role, info.tones[role].semis), offKeyboard: midi < RANGE.low || midi > RANGE.high,
});

/**
 * Build shapes for every chord event at a level.
 * opts.bass (level 8 only): 'keyboard' (default) puts the bass root at MIDI 48 (C3) and the voicing
 *   above it; 'low' puts the bass root at MIDI 36 (C2, needs the keyboard's octave button on 37
 *   keys) and the voicing D3-C5 - at the default slider position. These are independently tuned
 *   registers for level 8's voice-leading (the relative spans and spacing are not derived from
 *   RANGE), but as of 2026-12-21 they move with the Reface slider by the same offset as RANGE, so
 *   they stay on the drawn keyboard at every slider position, not just the default.
 * opts.startType (level 8): 'A' | 'B' forces the first chord's voicing type (to reproduce a textbook example).
 */
export function buildPlan(events, key, level, opts = {}) {
  const infos = events.map((e) => chordInfo(e.chord, key));
  const off = RANGE_OFFSET();
  const top = TOP_CAP + off;
  if (level === LEVEL.GUIDE) return voiceLead(events, infos, guideCandidates, { lowMin: 53 + off, lowMax: 64 + off, top, centre: 62 + off });
  if (level === LEVEL.CLOSED) return voiceLead(events, infos, closedCandidates, { lowMin: 48 + off, lowMax: 61 + off, top, centre: 58 + off, clash: true });
  if (level === LEVEL.ROOTLESS) {
    const low = opts.bass === 'low';
    return voiceLead(events, infos, rootlessCandidates, {
      centre: 62 + off, top, bassLo: (low ? 36 : 48) + off, startType: opts.startType, dropBassIfStuck: !low,
      // window of the voicing's lowest note, given the bass note - both shifted by the same slider offset
      window: low ? () => ({ lowMin: 50 + off, lowMax: top }) : (bass) => ({ lowMin: Math.max(50 + off, bass + 1), lowMax: top }),
    });
  }

  return events.map((ev, i) => {
    const info = infos[i];
    const q = info.q;
    const R = midiFor(info.pc, RANGE.low); // root at the bottom of the current register
    const N = (role, m) => note(info, role, m);
    let shapes;
    switch (level) {
      case LEVEL.ROOT: shapes = [{ from: 0, to: ev.beats, notes: [N('R', R)] }]; break;
      case LEVEL.ROOT_3: shapes = [{ from: 0, to: ev.beats, notes: [N('R', R), N('3', R + q.t)] }]; break;
      case LEVEL.ROOT_5: shapes = [{ from: 0, to: ev.beats, notes: [N('R', R), N('5', R + q.f)] }]; break;
      case LEVEL.ROOT_7: shapes = [{ from: 0, to: ev.beats, notes: [N('R', R), N('7', R + q.s)] }]; break;
      case LEVEL.SPLIT: {
        const h = ev.beats / 2;
        shapes = [
          { from: 0, to: h, notes: [N('R', R), N('7', R + q.s)] },
          { from: h, to: ev.beats, notes: [N('5', R + q.f), N('3', R + q.t + 12)] },
        ];
        break;
      }
      case LEVEL.OPEN:
      default:
        shapes = [{ from: 0, to: ev.beats, notes: [N('R', R), N('5', R + q.f), N('7', R + q.s), N('3', R + q.t + 12)] }];
    }
    return { ev, info, shapes };
  });
}

// ---------- voice-led levels ----------

// A candidate: { c: [[role, semitonesAboveRoot], ...] ascending, pen, type?, omitted? }

// Guide tones: 3 below 7, or 7 below 3 (the 3rd an octave up).
function guideCandidates(info) {
  const { t, s } = info.q;
  return [
    { c: [['3', t], ['7', s]], pen: 0, type: '3-7' },
    { c: [['7', s], ['3', t + 12]], pen: 0, type: '7-3' },
  ];
}

// Closed inversions of R-3-5-7. The 5th may be left out only where it is not the chord's identity
// (not on m7♭5, °7, +7).
const SHELL_OK = new Set(['maj7', 'm7', '7', '7b9']);
function closedCandidates(info, qName) {
  const { t, f, s } = info.q;
  const full = [
    [['R', 0], ['3', t], ['5', f], ['7', s]],
    [['3', t], ['5', f], ['7', s], ['R', 12]],
    [['5', f], ['7', s], ['R', 12], ['3', t + 12]],
    [['7', s], ['R', 12], ['3', t + 12], ['5', f + 12]],
  ];
  const out = full.map((c) => ({ c, pen: 0 }));
  if (SHELL_OK.has(qName)) {
    const shell = [
      [['R', 0], ['3', t], ['7', s]],
      [['3', t], ['7', s], ['R', 12]],
      [['7', s], ['R', 12], ['3', t + 12]],
    ];
    out.push(...shell.map((c) => ({ c, pen: 2.5, omitted: ['5'] })));
  }
  return out;
}

// Rootless voicings A (3rd/♭3 lowest) and B (7th/♭7 lowest). Tables: docs/practice-spec.md, research/voicings.md.
function rootlessCandidates(info, qName) {
  const q = info.q;
  const asc = (l) => l.slice().sort((a, b) => a[1] - b[1]);
  if (qName === 'm7b5') { // ♭3-♭5-♭7-R / ♭7-R-♭3-♭5 (root included, no 9th)
    return [
      { c: asc([['3', q.t], ['5', q.f], ['7', q.s], ['R', 12]]), pen: 0, type: 'A' },
      { c: asc([['7', q.s], ['R', 12], ['3', q.t + 12], ['5', q.f + 12]]), pen: 0, type: 'B' },
    ];
  }
  if (qName === 'o7') { // all four chord tones, best inversion (chosen by voice leading); not rootless
    return closedCandidates(info, qName).map((x) => ({ ...x, type: 'inv' }));
  }
  if (qName === '7+') { // no standard rootless form: shell 3-♯5-♭7 over the bass root
    return [
      { c: asc([['3', q.t], ['5', q.f], ['7', q.s]]), pen: 0, type: 'A', shell: true, omitted: [] },
      { c: asc([['7', q.s], ['3', q.t + 12], ['5', q.f + 12]]), pen: 0, type: 'B', shell: true, omitted: [] },
    ];
  }
  // maj7, m7, 7, 7b9: 3-5-7-9 / 7-9-3-5, with the 13th replacing the 5th on plain dominants (7b9 keeps the 5th)
  const fifth = q.f13 !== undefined ? ['13', q.f13] : ['5', q.f];
  const A = [['3', q.t], fifth, ['7', q.s], ['9', q.n]];
  const B = [['7', q.s], ['9', q.n], ['3', q.t + 12], [fifth[0], fifth[1] + 12]];
  return [{ c: asc(A), pen: 0, type: 'A' }, { c: asc(B), pen: 0, type: 'B' }];
}

function place(info, cand, win) {
  const out = [];
  const base = midiFor(info.pc, win.lowMin - 12);
  for (let b = base; b < win.lowMax + 12; b += 12) {
    const notes = cand.c.map(([role, semis]) => ({ role, midi: b + semis }));
    const lowest = notes[0].midi, highest = notes[notes.length - 1].midi;
    if (lowest < win.lowMin || lowest > win.lowMax || highest > win.top) continue;
    out.push({ notes, pen: cand.pen, type: cand.type, omitted: cand.omitted, shell: !!(cand.omitted || cand.shell) });
  }
  return out;
}

function move(a, b) {
  const x = a.map((n) => n.midi), y = b.map((n) => n.midi);
  if (x.length === y.length) return x.reduce((s, v, i) => s + Math.abs(v - y[i]), 0);
  const [small, big] = x.length < y.length ? [x, y] : [y, x];
  const used = new Set();
  let cost = 0;
  for (const v of small) {
    let bi = -1, bd = 1e9;
    big.forEach((w, i) => { if (!used.has(i) && Math.abs(v - w) < bd) { bd = Math.abs(v - w); bi = i; } });
    used.add(bi); cost += bd;
  }
  return cost + 1.5 * (big.length - small.length);
}

// Guide-tone lines. If the previous chord's 7th is (in pitch class) a half-step above the next chord's 3rd — the classic V7 -> I and
// ii7 -> V7 guide-tone resolution — make it an actual half-step in the voicing, not a leap or an octave away.
function guideTonePenalty(a, b, ii2V) {
  let pen = 0;
  const p7 = a.find((n) => n.role === '7'), c3 = b.find((n) => n.role === '3');
  if (p7 && c3) { const d = p7.midi - c3.midi; if (mod(d) === 1 && d !== 1) pen += 100; }
  // ii7 -> V7: the ii's 3rd is the V's 7th (common tone): hold it in the same octave.
  const p3 = a.find((n) => n.role === '3'), c7 = b.find((n) => n.role === '7');
  if (ii2V && p3 && c7) { const d = p3.midi - c7.midi; if (mod(d) === 0 && d !== 0) pen += 100; }
  return pen;
}

const II = new Set(['m7', 'm7b5']), V = new Set(['7', '7b9']);
function voiceLead(events, infos, gen, cfg) {
  const { centre, top, clash, bassLo, window } = cfg;
  const bassOf = (info) => (bassLo !== undefined ? midiFor(info.pc, bassLo) : undefined);
  const bassFor = []; // bass note actually used per event
  const layers = events.map((ev, i) => {
    const info = infos[i];
    let bass = bassOf(info);
    const gather = (b) => {
      const win = { ...(window ? window(b) : { lowMin: cfg.lowMin, lowMax: cfg.lowMax }), top };
      const found = [];
      for (const cand of gen(info, ev.chord.q)) found.push(...place(info, cand, win));
      return found;
    };
    let opts = gather(bass);
    if (!opts.length && cfg.dropBassIfStuck) { bass -= 12; opts = gather(bass); } // no room above the bass: bass goes an octave down
    bassFor[i] = bass;
    if (clash && ev.chord.q === 'maj7') { // a maj7's root and 7th a half-step apart is a clashing cluster: avoid if possible
      for (const o of opts) {
        const r = o.notes.find((n) => n.role === 'R'), s = o.notes.find((n) => n.role === '7');
        if (r && s && Math.abs(r.midi - s.midi) === 1) o.pen += 100;
      }
    }
    if (i === 0 && cfg.startType) {
      const f = opts.filter((o) => o.type === cfg.startType);
      if (f.length) return f;
    }
    return opts;
  });
  layers.forEach((l, i) => { if (!l.length) throw new Error(`no voicing fits for ${infos[i].name}`); });
  // Viterbi over the cycle, minimising total hand movement (+ small pull toward the hand's home position).
  const own = (o) => o.pen + 0.15 * Math.abs(o.notes.reduce((s, n) => s + n.midi, 0) / o.notes.length - centre)
    + Math.max(0, o.notes[o.notes.length - 1].midi - o.notes[0].midi - 14);
  const cost = layers.map((l) => l.map(() => 0));
  const back = layers.map((l) => l.map(() => 0));
  layers[0].forEach((o, j) => (cost[0][j] = own(o)));
  for (let i = 1; i < layers.length; i++) {
    layers[i].forEach((o, j) => {
      let best = 1e9, bk = 0;
      layers[i - 1].forEach((p, k) => {
        const c = cost[i - 1][k] + move(p.notes, o.notes) + guideTonePenalty(p.notes, o.notes, II.has(events[i - 1].chord.q) && V.has(events[i].chord.q));
        if (c < best) { best = c; bk = k; }
      });
      cost[i][j] = best + own(o); back[i][j] = bk;
    });
  }
  let j = cost[cost.length - 1].indexOf(Math.min(...cost[cost.length - 1]));
  const pick = new Array(layers.length);
  for (let i = layers.length - 1; i >= 0; i--) { pick[i] = layers[i][j]; j = back[i][j]; }
  return events.map((ev, i) => {
    const info = infos[i];
    const notes = pick[i].notes.map((n) => note(info, n.role, n.midi));
    if (bassLo !== undefined) notes.unshift({ ...note(info, 'R', bassFor[i]), bass: true });
    const shape = { from: 0, to: ev.beats, notes };
    if (pick[i].shell) { shape.shell = true; shape.omitted = pick[i].omitted ?? []; }
    if (pick[i].type) shape.type = pick[i].type;
    if (cfg.window) shape.voicing = ev.chord.q === 'o7' ? 'dim7' : pick[i].shell ? 'shell' : pick[i].type;
    return { ev, info, shapes: [shape] };
  });
}
