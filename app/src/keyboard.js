// SVG piano keyboard, FIXED at MIDI 48-84 (C3-C6, the 37 keys of the owner's Reface CS). It never moves or re-windows.
// Three octave bands (C3 | C4 | C5) are separated and labelled; the band that holds the current chord's lowest note is the
// "target octave" (tinted, bracketed, with text). Notes outside 48-84 are never dropped: they become edge chips at the
// left/right edge (arrow, count, note name). Colour is never the only cue: every active key carries its interval label
// and note name; root has a square, melody a ring, next a dashed double outline, pressed a dot, a wrong note a cross badge,
// a chord tone in another octave an amber key with an up/down arrow badge.
import { noteName, midiName } from './theory.js';
import { matchState } from './match.js';

export const KB_LOW = 48, KB_HIGH = 84;
const BLACK = new Set([1, 3, 6, 8, 10]);
const NS = 'http://www.w3.org/2000/svg';
const STRIP = 20;               // octave-band label strip above the keys
const el = (tag, attrs = {}, parent) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  parent?.appendChild(e);
  return e;
};
const octOf = (m) => Math.floor(m / 12) - 1;   // scientific: 60 -> 4

/** Fallback labels when a plan note has no `label` (older engine). */
export const ROLE_LABEL = { R: '1', 3: '3', 5: '5', 7: '7', 9: '9', 13: '13', M: '♪' };
export const noteLabel = (n) => n.label ?? ROLE_LABEL[n.role] ?? '';

/** Split notes into those below / above the keyboard (midi lists, ascending). Pure. */
export function edgeOf(midis, low = KB_LOW, high = KB_HIGH) {
  const u = [...new Set(midis)].sort((a, b) => a - b);
  return { below: u.filter((m) => m < low), above: u.filter((m) => m > high) };
}

/** Octave number (scientific, C4 = 60) whose band holds the lowest in-range note, or null. C6 belongs to the C5 band. */
export function targetOctave(midis, low = KB_LOW, high = KB_HIGH) {
  const inr = midis.filter((m) => m >= low && m <= high);
  if (!inr.length) return null;
  return Math.min(octOf(Math.min(...inr)), octOf(high - 1));
}

/** Bring a MIDI note into the keyboard's range by whole octaves (for "play in octave N" hints). */
export const foldIntoRange = (m, low = KB_LOW, high = KB_HIGH) => { while (m < low) m += 12; while (m > high) m -= 12; return m; };

/** Target bands: octaves (3,4,5) that hold at least one in-range target note. */
export function targetBands(midis, low = KB_LOW, high = KB_HIGH) {
  const set = new Set();
  for (const m of midis) if (m >= low && m <= high) set.add(Math.min(octOf(m), octOf(high - 1)));
  return [...set].sort((a, b) => a - b);
}

export class Keyboard {
  /** edgeL / edgeR: elements that receive the out-of-range chips (default: created inside the container). */
  constructor(container, { edgeL = null, edgeR = null } = {}) {
    this.container = container;
    this.edgeL = edgeL; this.edgeR = edgeR;
    this.low = KB_LOW; this.high = KB_HIGH;
    this.keys = new Map(); this.state = { now: [], next: [], pressed: new Set(), melody: [], exactOctave: false };
    this.edge = { below: [], above: [] };   // target OR pressed notes outside the keyboard
    this.target = null;                     // target octave number (3, 4, 5) or null
    this.dims = '';
    this.ro = new ResizeObserver(() => { if (this.build()) this.apply(); });
    this.ro.observe(container);
  }

  /** (Re)draw the SVG for the current size. Returns false if nothing needed doing. */
  build() {
    const cw = Math.max(240, Math.round(this.container.clientWidth || 600));
    const kh = parseInt(getComputedStyle(this.container).getPropertyValue('--kh'), 10) || 100;
    const sig = `${cw}-${kh}`;
    if (sig === this.dims) return false;
    this.dims = sig;
    this.container.textContent = '';
    const { low, high } = this;
    const whites = [];
    for (let m = low; m <= high; m++) if (!BLACK.has(m % 12)) whites.push(m);
    const ww = cw / whites.length, bw = Math.min(ww * 0.62, 26), H = kh, BH = Math.round(H * 0.62);
    this.metrics = { ww, bw, H, BH, whites: whites.length };
    this.svg = el('svg', { viewBox: `0 0 ${cw} ${STRIP + H}`, width: cw, height: STRIP + H, class: 'kbd-svg', role: 'img', 'aria-label': 'Piano keyboard, C3 to C6' }, this.container);
    // hatched fills for "right note, other octave" (a pattern, so it can never be mistaken for a solid role colour)
    const defs = el('defs', {}, this.svg);
    for (const [id, a, b] of [['octpat', '#d9f3f1', '#0e8f88'], ['octpatb', '#16413f', '#2fb3aa']]) {
      const pt = el('pattern', { id, width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
      el('rect', { width: 8, height: 8, fill: a }, pt); el('rect', { width: 4, height: 8, fill: b }, pt);
    }
    // octave bands: C3, C4, C5 (C6 is the single top key)
    this.bands = [];
    const strip = el('g', { class: 'bandstrip' }, this.svg);
    const bandW = 7 * ww;
    [48, 60, 72].forEach((m, i) => {
      const x = i * bandW;
      const bg = el('rect', { class: 'bandbg', x, y: 0, width: bandW, height: STRIP }, strip);
      const t = el('text', { class: 'bandlab', x: x + 7, y: 14, 'font-size': 12 }, strip); t.textContent = 'C' + octOf(m) + (m === 60 ? ' (middle C)' : '');
      const hint = el('text', { class: 'bandhint', x: x + (m === 60 ? 88 : 30), y: 14, 'font-size': 12 }, strip);
      const bar = el('rect', { class: 'bandbar', x, y: STRIP - 3, width: bandW, height: 3 }, strip);
      this.bands.push({ oct: octOf(m), bg, hint, bar, bandW });
    });
    el('rect', { class: 'bandbg', x: 3 * bandW, y: 0, width: ww, height: STRIP }, strip);
    const keysG = el('g', { transform: `translate(0 ${STRIP})` }, this.svg);
    const wgi = el('g', {}, keysG), bgi = el('g', {}, keysG);
    this.keys = new Map();
    const fsDeg = Math.min(17, Math.max(12, ww * 0.55));
    const mk = (m, black, x) => {
      const w = black ? bw : ww - 1, h = black ? BH : H, cx = x + w / 2;
      const g = el('g', { class: 'key ' + (black ? 'black' : 'white'), 'data-midi': m }, black ? bgi : wgi);
      el('rect', { class: 'body', x: x + 1.25, y: 1.25, width: w - 2.5, height: h - 2.5, rx: 4 }, g);
      el('rect', { class: 'nxA', x: x + 2.5, y: 2.5, width: w - 5, height: h - 5, rx: 3 }, g);
      el('rect', { class: 'nxB', x: x + 2.5, y: 2.5, width: w - 5, height: h - 5, rx: 3 }, g);
      el('rect', { class: 'in13', x: x + 5, y: 5, width: w - 10, height: h - 10, rx: 2 }, g);
      const degY = black ? 27 : Math.max(h - 50, 32), nameY = black ? 40 : degY + 14, dotY = black ? h - 7 : Math.max(degY + 24, h - 15);
      el('rect', { class: 'rootmk', x: cx - 5, y: black ? 4 : 5, width: 10, height: 10 }, g);
      el('circle', { class: 'melring', cx, cy: degY - 6, r: Math.min(13, w / 2 - 1.5) }, g);
      const t1 = el('text', { class: 'deg', x: cx, y: degY, 'text-anchor': 'middle', 'font-size': black ? Math.min(fsDeg, w * 0.9) : fsDeg }, g);
      const t2 = el('text', { class: 'nm', x: cx, y: nameY, 'text-anchor': 'middle', 'font-size': black ? Math.min(12, w * 0.8) : 12 }, g);
      el('circle', { class: 'dot', cx, cy: dotY, r: black ? 4 : 6 }, g);
      const br = Math.min(10, w / 2 - 1), by = black ? 15 : 17;
      for (const [cn, glyph] of [['xbadge', '✕'], ['obadge', '⇅']]) {
        const b = el('g', { class: cn }, g);
        el('circle', { cx, cy: by, r: br }, b);
        const bt = el('text', { x: cx, y: by + 5, 'text-anchor': 'middle', 'font-size': Math.min(16, br * 1.6) }, b); bt.textContent = glyph;
      }
      if (m % 12 === 0) {
        const o = el('text', { class: 'oct' + (m === 60 ? ' mid' : ''), x: cx, y: h - 4, 'text-anchor': 'middle', 'font-size': 12 }, g);
        o.textContent = 'C' + octOf(m);
        if (m === 60) el('rect', { class: 'octbar', x: cx - 10, y: h - 3, width: 20, height: 2 }, g);
      }
      this.keys.set(m, { g, t1, t2, black });
    };
    whites.forEach((m, i) => mk(m, false, i * ww));
    for (let m = low; m <= high; m++) if (BLACK.has(m % 12)) {
      const li = whites.indexOf(m - 1);
      if (li >= 0) mk(m, true, (li + 1) * ww - bw / 2 - 0.5);
    }
    // target-octave tint (moved by apply) and the visible octave dividers
    this.tintEls = [0, 1, 2].map((i) => el('rect', { class: 'octtint', x: i * bandW, y: STRIP, width: bandW, height: H, display: 'none' }, this.svg));
    for (let i = 1; i <= 3; i++) el('line', { class: 'octdiv', x1: i * bandW, x2: i * bandW, y1: 0, y2: STRIP + H }, this.svg);
    if (!this.edgeL) { this.edgeL = document.createElement('div'); this.edgeL.className = 'kedge-l'; this.container.after(this.edgeL); }
    if (!this.edgeR) { this.edgeR = document.createElement('div'); this.edgeR.className = 'kedge-r'; this.container.after(this.edgeR); }
    return true;
  }

  /**
   * @param {object} s
   * @param {Array} s.now     [{midi, role, name, label}] current shape
   * @param {Array} s.next    upcoming shape (outlined) - notes not already in `now`
   * @param {Set}   s.pressed MIDI notes you are holding
   * @param {Array} s.melody  [{midi}] melody notes
   * @param {boolean} s.exactOctave  expert setting: another octave counts as wrong
   */
  update({ now = [], next = [], pressed = new Set(), melody = [], exactOctave = false }) {
    this.state = { now, next, pressed, melody, exactOctave };
    this.build();
    this.apply();
  }

  apply() {
    if (!this.svg) return;
    const { now, next, pressed, melody, exactOctave } = this.state;
    for (const [, k] of this.keys) {
      k.g.setAttribute('class', 'key ' + (k.black ? 'black' : 'white'));
      k.t1.textContent = ''; k.t2.textContent = '';
    }
    const cls = (m, c) => { const k = this.keys.get(m); if (k) k.g.classList.add(c); return k; };
    for (const n of next) {
      const k = cls(n.midi, 'next'); if (!k) continue;
      k.t1.textContent = noteLabel(n);
    }
    for (const n of now) {
      const k = cls(n.midi, 'on'); if (!k) continue;
      k.g.classList.remove('next');
      k.g.classList.add('role-' + n.role);
      k.t1.textContent = noteLabel(n);
      k.t2.textContent = noteName(n.display ?? n.name);
    }
    for (const n of melody) {
      const k = cls(n.midi, 'mel'); if (!k) continue;
      if (!k.g.classList.contains('on')) { k.t1.textContent = '♪'; k.t2.textContent = n.name ? noteName(n.name) : midiName(n.midi).replace(/\d+$/, ''); }
    }
    // pressed keys: the SAME function as the card tick (match.js)
    const targets = [...now, ...melody].map((n) => n.midi);
    const { perKey } = matchState(targets, pressed, { exactOctave });
    for (const [m, st] of perKey) {
      const k = this.keys.get(m); if (!k) continue;
      k.g.classList.add(st === 'right' ? 'pressed' : st === 'octave' ? 'octave' : 'wrong');
    }

    // target octave: band of the lowest in-range note of the chord
    this.target = targetOctave(now.map((n) => n.midi), this.low, this.high);
    // every band that holds a target note is tinted; the lowest one carries the text ("play in octaves C3-C5" for a wide voicing)
    this.bandsUsed = targetBands(now.map((n) => n.midi), this.low, this.high);
    const lo = this.bandsUsed[0], hi = this.bandsUsed[this.bandsUsed.length - 1], roomy = this.metrics.ww * 7 >= 205;
    for (const b of this.bands) {
      b.bg.classList.toggle('tgt', this.bandsUsed.includes(b.oct)); b.bar.classList.toggle('tgt', this.bandsUsed.includes(b.oct));
      b.hint.textContent = '';
      if (b.oct === lo) {
        b.hint.textContent = lo === hi ? (roomy ? `play in octave C${lo}` : 'play here') : (roomy ? `play in octaves C${lo}–C${hi}` : `play C${lo}–C${hi}`);
      }
    }
    this.tintEls.forEach((t, i) => { const o = 3 + i, on = this.bandsUsed.includes(o); t.setAttribute('display', on ? 'block' : 'none'); t.classList.toggle('low', o === lo); });

    // edge chips: target or pressed notes outside the keyboard are never dropped
    const tgtOut = edgeOf(targets, this.low, this.high);
    const prsOut = edgeOf([...pressed], this.low, this.high);
    this.edge = edgeOf([...targets, ...pressed], this.low, this.high);
    this.paintEdge(now, melody, tgtOut, prsOut, perKey);
    const parts = now.map((n) => `${noteLabel(n)} ${noteName(n.display ?? n.name)}`);
    const out = [];
    const { below, above } = this.edge;
    if (below.length) out.push(`${below.length} note${below.length > 1 ? 's' : ''} below the keyboard, lowest ${midiName(below[0])}`);
    if (above.length) out.push(`${above.length} note${above.length > 1 ? 's' : ''} above the keyboard, highest ${midiName(above[above.length - 1])}`);
    this.svg.setAttribute('aria-label', 'Piano keyboard, C3 to C6.' + (parts.length ? ' Play: ' + parts.join(', ') + '.' : '') + (this.target !== null ? ` Target octave C${this.target}.` : '') + (out.length ? ' Out of range: ' + out.join('; ') + '.' : ''));
  }

  paintEdge(now, melody, tgtOut, prsOut, perKey) {
    const spelled = new Map([...now, ...melody].filter((n) => n.name || n.display).map((n) => [n.midi, noteName(n.display ?? n.name) + octOf(n.midi)]));
    const nm = (m) => spelled.get(m) ?? midiName(m);
    this.edgeL.textContent = ''; this.edgeR.textContent = '';
    const mkchip = (host, cls, text) => { const c = document.createElement('span'); c.className = 'echip ' + cls; c.textContent = text; host.append(c); return c; };
    const chip = (host, below, list, who) => {
      if (!list.length) return;
      const far = below ? list[0] : list[list.length - 1];   // lowest below, highest above
      const n = list.length, word = below ? 'below' : 'above', o = octOf(foldIntoRange(far));
      const bad = who === 'pressed' && list.some((m) => perKey.get(m) === 'wrong');
      let txt, cls;
      if (who === 'target') { txt = `${n} ${word}: ${nm(far)} · play in octave ${o}`; cls = 'target'; }
      else if (bad) { txt = `✕ ${nm(far)} not in this shape (off keyboard)`; cls = 'pressed bad'; }
      else { txt = `played ${nm(far)}: off keyboard, counts`; cls = 'pressed neutral'; }
      mkchip(host, cls, below ? `◀ ${txt}` : `${txt} ▶`);
    };
    chip(this.edgeL, true, tgtOut.below, 'target'); chip(this.edgeL, true, prsOut.below, 'pressed');
    chip(this.edgeR, false, tgtOut.above, 'target'); chip(this.edgeR, false, prsOut.above, 'pressed');
    // in-range chord tone in another octave: say what the amber hatching means
    const amber = [...perKey].some(([m, st]) => st === 'octave' && m >= this.low && m <= this.high);
    if (amber) mkchip(this.edgeL, 'pressed oct', '⇅ right note, other octave');
  }
}
