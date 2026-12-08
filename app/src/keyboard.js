// SVG piano keyboard that shows a WINDOW (2-3 octaves) around the current + next chord (+ melody),
// drawn in real pixels so labels keep a fixed readable size. Colour is never the only cue:
// every active key carries its interval label and note name; root has a square, melody a ring,
// next a dashed double outline, pressed a dot and a wrong note a cross badge.
import { noteName, midiName } from './theory.js';

const BLACK = new Set([1, 3, 6, 8, 10]);
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  parent?.appendChild(e);
  return e;
};
const oct = (m) => Math.floor(m / 12);

/** Fallback labels when a plan note has no `label` (older engine). */
export const ROLE_LABEL = { R: '1', 3: '3', 5: '5', 7: '7', 9: '9', 13: '13', M: '♪' };
export const noteLabel = (n) => n.label ?? ROLE_LABEL[n.role] ?? '';

export class Keyboard {
  /** low/high: the full playable range (inclusive MIDI); the window is always inside it. */
  constructor(container, { low = 24, high = 95 } = {}) {
    this.container = container;
    this.low = Math.floor(low / 12) * 12; this.high = Math.floor(high / 12) * 12 + 11;
    this.win = null; this.keys = new Map(); this.state = { now: [], next: [], pressed: new Set(), melody: [] };
    this.dims = '';
    this.ro = new ResizeObserver(() => { if (this.win && this.build()) this.apply(); });
    this.ro.observe(container);
  }

  /** Forget the window (key or level changed): it will be re-chosen for the new notes. */
  reset() { this.win = null; this.dims = ''; }

  /** Decide the window for the notes that must be visible. Returns true if it changed. Hysteresis: only widen when needed. */
  pickWindow(mids) {
    if (!mids.length) { if (this.win) return false; mids = [60]; }
    const min = Math.min(...mids), max = Math.max(...mids);
    let loO = oct(min), hiO = oct(max);
    if (this.win) {
      if (min >= this.win.lo && max <= this.win.hi) return false;
      const uLo = Math.min(oct(this.win.lo), loO), uHi = Math.max(oct(this.win.hi), hiO);
      if (uHi - uLo + 1 <= 4) { loO = uLo; hiO = uHi; } // widen only; never shrink between chords
    }
    const fl = oct(this.low), fh = oct(this.high);
    while (hiO - loO + 1 < 2) {
      const centre = ((min % 12) + (max % 12)) / 2;
      if (centre < 6 && hiO < fh) hiO++; else if (loO > fl) loO--; else hiO++;
    }
    loO = Math.max(loO, fl); hiO = Math.min(hiO, fh);
    const w = { lo: loO * 12, hi: hiO * 12 + 11 };
    if (this.win && this.win.lo === w.lo && this.win.hi === w.hi) return false;
    this.win = w;
    return true;
  }

  /** (Re)draw the SVG for the current window and size. Returns false if nothing needed doing. */
  build() {
    const cw = Math.max(240, Math.round(this.container.clientWidth || 600));
    const kh = parseInt(getComputedStyle(this.container).getPropertyValue('--kh'), 10) || 120;
    const sig = `${this.win.lo}-${this.win.hi}-${cw}-${kh}`;
    if (sig === this.dims) return false;
    this.dims = sig;
    this.container.textContent = '';
    const { lo, hi } = this.win;
    const whites = [];
    for (let m = lo; m <= hi; m++) if (!BLACK.has(m % 12)) whites.push(m);
    const ww = cw / whites.length, bw = Math.min(ww * 0.7, 30), H = kh, BH = Math.round(H * 0.66);
    this.metrics = { ww, bw, H, BH, octaves: whites.length / 7 };
    this.svg = el('svg', { viewBox: `0 0 ${cw} ${H}`, width: cw, height: H, class: 'kbd-svg', role: 'img', 'aria-label': 'Piano keyboard showing the current chord' }, this.container);
    this.keys = new Map();
    const wg = el('g', {}, this.svg), bg = el('g', {}, this.svg);
    const fsDeg = Math.min(17, Math.max(13, ww * 0.6));
    const mk = (m, black, x) => {
      const w = black ? bw : ww - 1, h = black ? BH : H, cx = x + w / 2;
      const g = el('g', { class: 'key ' + (black ? 'black' : 'white'), 'data-midi': m }, black ? bg : wg);
      const body = el('rect', { class: 'body', x: x + 1.25, y: 1.25, width: w - 2.5, height: h - 2.5, rx: 4 }, g);
      const nxA = el('rect', { class: 'nxA', x: x + 2.5, y: 2.5, width: w - 5, height: h - 5, rx: 3 }, g);
      const nxB = el('rect', { class: 'nxB', x: x + 2.5, y: 2.5, width: w - 5, height: h - 5, rx: 3 }, g);
      const in13 = el('rect', { class: 'in13', x: x + 6, y: 6, width: w - 12, height: h - 12, rx: 2 }, g);
      const degY = black ? 29 : Math.max(h - 50, 32), nameY = black ? 43 : degY + 14, dotY = black ? h - 7 : Math.max(degY + 24, h - 15);
      const rootmk = el('rect', { class: 'rootmk', x: cx - 5, y: black ? 4 : 5, width: 10, height: 10 }, g);
      const ring = el('circle', { class: 'melring', cx, cy: degY - 6, r: Math.min(13, w / 2 - 1.5) }, g);
      const t1 = el('text', { class: 'deg', x: cx, y: degY, 'text-anchor': 'middle', 'font-size': black ? Math.min(fsDeg, w * 0.9) : fsDeg }, g);
      const t2 = el('text', { class: 'nm', x: cx, y: nameY, 'text-anchor': 'middle', 'font-size': 12 }, g);
      const dot = el('circle', { class: 'dot', cx, cy: dotY, r: black ? 4.5 : 6 }, g);
      const xb = el('g', { class: 'xbadge' }, g);
      el('circle', { cx, cy: black ? 16 : 17, r: 10 }, xb);
      const xt = el('text', { x: cx, y: black ? 21 : 22, 'text-anchor': 'middle', 'font-size': 15 }, xb); xt.textContent = '✕';
      if (m % 12 === 0) {
        const o = el('text', { class: 'oct' + (m === 60 ? ' mid' : ''), x: cx, y: h - 4, 'text-anchor': 'middle', 'font-size': 12 }, g);
        o.textContent = 'C' + (m / 12 - 1);
        if (m === 60) el('rect', { class: 'octbar', x: cx - 10, y: h - 3, width: 20, height: 2 }, g);
      }
      this.keys.set(m, { g, t1, t2, black });
    };
    whites.forEach((m, i) => mk(m, false, i * ww));
    for (let m = lo; m <= hi; m++) if (BLACK.has(m % 12)) {
      const li = whites.indexOf(m - 1);
      if (li >= 0) mk(m, true, (li + 1) * ww - bw / 2 - 0.5);
    }
    return true;
  }

  /**
   * @param {object} s
   * @param {Array} s.now     [{midi, role, name, label}] current shape
   * @param {Array} s.next    upcoming shape (outlined) - notes not already in `now`
   * @param {Set}   s.pressed MIDI notes you are holding
   * @param {Array} s.melody  [{midi}] melody notes
   */
  update({ now = [], next = [], pressed = new Set(), melody = [] }) {
    this.state = { now, next, pressed, melody };
    const need = [...now, ...next, ...melody].map((n) => n.midi);
    const changed = this.pickWindow(need);
    const built = this.win ? this.build() : false;
    if (changed || built || !this.keys.size) { /* rebuilt */ }
    this.apply();
  }

  apply() {
    const { now, next, pressed, melody } = this.state;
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
    const target = new Set([...now, ...melody].map((n) => n.midi));
    for (const m of pressed) {
      const k = this.keys.get(m); if (!k) continue;
      if (target.has(m)) k.g.classList.add('pressed'); else k.g.classList.add('wrong');
    }
    const parts = now.map((n) => `${noteLabel(n)} ${noteName(n.display ?? n.name)}`);
    this.svg?.setAttribute('aria-label', parts.length ? 'Piano keyboard. Play: ' + parts.join(', ') : 'Piano keyboard');
  }
}
