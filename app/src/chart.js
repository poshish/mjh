// Chord chart: bars are real buttons (roving tabindex), 4 per row down to 520px, quiet key-centre stripes,
// ii-V-I / turnaround brackets with a label on every wrapped row, one neutral "current bar" signal.
import { zoneName, chordNameIn, groupTarget } from './song.js';

// Low-chroma key-centre stripes: deliberately NOT the chord-tone hues used on the keyboard.
export const ZONE_COLORS = ['#98a2b3', '#b2a089', '#93ab9f', '#aa9cb0', '#b3ac86', '#8fa9b0'];

function h(tag, cls, parent, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  parent?.appendChild(e);
  return e;
}

/** Typeset a chord symbol: root big, accidental raised, quality smaller (as on a printed chart). */
export function setChordText(span, name) {
  span.textContent = '';
  const m = /^([A-G])([♭♯]*)(.*)$/.exec(name);
  if (!m) { span.textContent = name; return; }
  h('span', 'cr', span, m[1]);
  if (m[2]) h('span', 'ca', span, m[2]);
  if (m[3]) h('span', 'cq', span, m[3]);
}

export function groupLabel(song, g, key, short = false) {
  if (g.label) {
    // a label that names where the group resolves ("... → Fm7") is rebuilt from the chords in THIS key; never a fixed chord name
    const i = g.label.indexOf('→');
    return i < 0 ? g.label : `${g.label.slice(0, i).trim()} → ${groupTarget(song, g, key)}`;
  }
  return `${g.type.replace(/-/g, '–')}${short ? ' · ' : ' in '}${zoneName(song.zoneOf(g.end), key)}`;
}

const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export class Chart {
  constructor(root, mapRoot, song, { onBar }) {
    this.root = root; this.mapRoot = mapRoot; this.song = song; this.onBar = onBar;
    this.follow = true; this.curZone = null; this.onZoneChange = null; this.focusBar = 1;
    const seen = [];
    song.zones.forEach((z) => {
      const id = z.center.deg + ':' + z.center.acc;
      if (!seen.includes(id)) seen.push(id);
      z.color = ZONE_COLORS[seen.indexOf(id) % ZONE_COLORS.length];
    });
    this.build();
    new ResizeObserver(() => this.markGroupRows()).observe(root);
  }

  cols() { return Math.max(1, getComputedStyle(this.root).gridTemplateColumns.split(' ').length); }

  build() {
    const { song } = this;
    this.root.textContent = ''; this.mapRoot.textContent = '';
    this.mapSegs = song.zones.map((z) => {
      const seg = h('button', 'zseg', this.mapRoot);
      seg.type = 'button';
      seg.style.flexGrow = z.end - z.start + 1;
      seg.style.setProperty('--zc', z.color);
      seg.addEventListener('click', () => this.onBar(z.start));
      return { seg, z, label: h('span', 'zlabel', seg) };
    });
    this.head = h('div', 'zhead', this.mapRoot);

    this.bars = [];
    for (let b = 1; b <= song.barCount; b++) {
      const bar = h('button', 'bar', this.root);
      bar.type = 'button';
      bar.dataset.bar = b;
      bar.tabIndex = b === 1 ? 0 : -1;
      const z = song.zoneOf(b);
      bar.style.setProperty('--zc', z.color);
      const sec = song.sections.find((s) => s.start === b);
      if (sec) { bar.classList.add('sec-start'); h('span', 'secchip', bar, sec.id); }
      if (z.start === b) bar.classList.add('zone-start');
      h('span', 'barnum', bar, String(b));
      const chords = h('span', 'chords', bar);
      const evs = song.events.filter((e) => e.bar === b);
      const chordEls = evs.map((ev) => {
        const c = h('span', 'chord', chords);
        c.dataset.ev = ev.idx;
        return { ev, c, name: h('span', 'cname', c), rn: h('span', 'rn', c), alt: h('span', 'rnalt', c), plain: '' };
      });
      const foot = h('span', 'foot', bar);
      const glabel = h('span', 'glabel', foot);
      const dots = h('span', 'dots', foot);
      const dotEls = Array.from({ length: song.bpb }, () => h('i', '', dots));
      const g = song.groupOf(b);
      if (g) {
        bar.classList.add('in-group');
        if (g.type === 'turnaround') bar.classList.add('turnaround');
        if (g.start === b) bar.classList.add('g-start');
        if (g.end === b) bar.classList.add('g-end');
      }
      bar.addEventListener('click', (e) => {
        this.setFocusBar(b, false);
        this.onBar(b);
        if (e.detail > 0) bar.blur(); // mouse: never leave Space bound to this button
      });
      this.bars.push({ bar, chordEls, dotEls, glabel, b, g });
    }
    this.root.addEventListener('keydown', (e) => this.onKey(e));
    this.markGroupRows();
  }

  onKey(e) {
    const bEl = e.target.closest?.('.bar'); if (!bEl) return;
    const b = Number(bEl.dataset.bar), cols = this.cols(), n = this.song.barCount;
    const map = { ArrowRight: b + 1, ArrowLeft: b - 1, ArrowDown: b + cols, ArrowUp: b - cols, Home: 1, End: n };
    if (e.key in map) {
      e.preventDefault();
      const t = Math.max(1, Math.min(n, map[e.key]));
      this.setFocusBar(t, true);
    } else if (e.key === ' ') { e.preventDefault(); this.onBar(b); } // Space on a focused bar = jump (like Enter)
  }

  setFocusBar(b, focus) {
    this.focusBar = b;
    this.bars.forEach((x) => { x.bar.tabIndex = x.b === b ? 0 : -1; });
    if (focus) this.bars[b - 1].bar.focus();
  }

  /** The group label sits in the first bar of a group AND the first bar of each wrapped row of it. */
  markGroupRows() {
    const cols = this.cols();
    for (const x of this.bars) {
      const first = !!x.g && (x.g.start === x.b || (x.b - 1) % cols === 0);
      x.bar.classList.toggle('g-first', first);
      const nxt = this.bars[x.b];
      x.bar.classList.toggle('g-cont', !!x.g && !!nxt && nxt.g === x.g && x.b % cols !== 0);
    }
  }

  setKey(key) {
    this.key = key;
    for (const { chordEls, bar, b, g, glabel } of this.bars) {
      for (const ce of chordEls) {
        ce.plain = chordNameIn(ce.ev, key);
        setChordText(ce.name, ce.plain);
        ce.rn.textContent = ce.ev.rn ?? '';
        ce.alt.textContent = ce.ev.rnAlt ? ce.ev.rnAlt : '';
        ce.alt.title = ce.ev.rnAlt ? 'Also read as ' + ce.ev.rnAlt : '';
      }
      glabel.textContent = g ? groupLabel(this.song, g, key, true) : '';
      const zn = zoneName(this.song.zoneOf(b), key);
      bar.setAttribute('aria-label', `Bar ${b}: ${chordEls.map((c) => c.plain).join(', then ')}. Key center ${zn} major.${g ? ' ' + groupLabel(this.song, g, key) + '.' : ''} Jump to this bar.`);
    }
    this.mapSegs.forEach(({ z, label, seg }) => {
      label.textContent = zoneName(z, key);
      seg.setAttribute('aria-label', `Key center ${zoneName(z, key)} major, bars ${z.start} to ${z.end}. Jump there.`);
    });
  }

  chordName(ev) { return this.bars[ev.bar - 1].chordEls.find((c) => c.ev === ev)?.plain ?? ''; }

  showRN(on) { this.root.classList.toggle('hide-rn', !on); }

  /** Highlight the playhead. `nextEv` = the upcoming chord event (dotted underline). */
  setBeat(beat, ev, nextEv, playing) {
    const { song } = this;
    for (const { bar, chordEls, dotEls } of this.bars) {
      bar.classList.remove('current', 'active-group');
      bar.removeAttribute('aria-current');
      chordEls.forEach((c) => c.c.classList.remove('now', 'next'));
      dotEls.forEach((d) => d.classList.remove('on'));
    }
    if (beat === null || beat === undefined) return;
    const bar = song.barOfBeat(beat);
    const B = this.bars[bar - 1];
    B.bar.classList.add('current');
    B.bar.setAttribute('aria-current', 'step');
    B.chordEls.find((c) => c.ev === ev)?.c.classList.add('now');
    if (nextEv && nextEv !== ev) this.bars[nextEv.bar - 1].chordEls.find((c) => c.ev === nextEv)?.c.classList.add('next');
    B.dotEls[Math.floor(beat % song.bpb)]?.classList.add('on');
    if (B.g) this.bars.filter((x) => x.g === B.g).forEach((x) => x.bar.classList.add('active-group'));
    const z = song.zoneOf(bar);
    this.mapSegs.forEach(({ seg, z: sz }) => seg.classList.toggle('active', sz === z));
    this.head.style.left = (beat / song.totalBeats) * 100 + '%';
    if (z !== this.curZone) { const first = this.curZone === null; this.curZone = z; if (!first) this.onZoneChange?.(z); }
    if (!this.follow) return;
    const r = B.bar.getBoundingClientRect(), vh = window.innerHeight, top = this.topOffset?.() ?? 70;
    if (r.top < top || r.bottom + r.height * 0.7 > vh - 8) {
      if (!playing && !(r.top < top || r.bottom > vh)) return; // idle: only scroll if the bar is really hidden
      window.scrollTo({ top: Math.max(0, window.scrollY + r.top - top - 6), behavior: reduceMotion() ? 'auto' : 'smooth' });
    }
  }
}
