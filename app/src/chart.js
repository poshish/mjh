// Chord chart: bars are real buttons (roving tabindex). A "system" reads like a ruled lead sheet
// (docs/v3/DESIGN-SYSTEM.md §4): contiguous cells, a barline-weight ladder (normal / key-centre change /
// section double-barline), a continuous ii-V-I/turnaround bracket (lane B, replaces the old underline +
// patch connector), and a melody lane (piano-roll dashes) shown only when melody is on. Key centres carry
// no colour anywhere in the chart - the "KEY X" text label is the only signal (spec §2.2).
import { zoneName, chordNameIn, groupTarget, groupChords, groupRoles, groupEvents } from './song.js';

const stepName = { ii: '2', V: '5', I: '1' };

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
  h('span', 'cr', span, m[1]).dataset.l = m[1];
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
    this.melody = []; this.melodyOn = false;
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
      const sec = song.sections.find((s) => s.start === b);
      if (sec) bar.classList.add('sec-start');
      if (z.start === b) bar.classList.add('zone-start');

      // lane A: form (section tag, KEY label at a key-centre change, bar number)
      const laneA = h('div', 'lane-a', bar);
      if (sec) h('span', 'secchip', laneA, sec.id);
      const keylab = z.start === b ? h('span', 'keylab', laneA) : null;
      const num = h('span', 'barnum', laneA, String(b)), mark = h('span', 'sign', laneA); mark.hidden = true;

      // lane B: the ii-V-I / turnaround bracket (continuous across contiguous cells)
      const laneB = h('div', 'lane-b', bar);
      const glabel = h('span', 'glabel', laneB);

      // lane C: chord name(s) + Roman numeral
      const chords = h('div', 'chords', bar);
      const evs = song.events.filter((e) => e.bar === b);
      const group = song.groupOf(b);
      const grouped = group?.type === 'ii-V-I' ? groupChords(song, group, song.songKey) : [];
      const roles = grouped.length ? groupRoles(grouped, group) : [];
      const source = group ? groupEvents(song, group) : [];
      const chordEls = evs.map((ev) => {
        const c = h('span', 'chord', chords);
        c.dataset.ev = ev.idx;
        const member = source.findIndex((x) => x === ev);
        const unique = grouped.findIndex((x, i) => x.ev.idx <= ev.idx && (i + 1 === grouped.length || grouped[i + 1].ev.idx > ev.idx));
        const step = member >= 0 ? (stepName[roles[unique]] ?? '') : '';
        return { ev, c, step, name: h('span', 'cname', c), rn: h('span', 'rn', c), alt: h('span', 'rnalt', c), plain: '' };
      });

      // lane D: melody piano-roll (built/shown by setMelody; zero height when melody is off)
      const laneD = h('div', 'lane-d', bar);

      // lane E: the 4-beat ruler
      const laneE = h('div', 'lane-e', bar);
      const ticks = Array.from({ length: song.bpb }, (_, i) => { const t = h('span', 'bt' + (i === 0 ? ' b1' : ''), laneE); return t; });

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
      this.bars.push({ bar, mark, num, chordEls, ticks, glabel, keylab, laneD, b, g, z });
    }
    this.root.addEventListener('keydown', (e) => this.onKey(e));
    this.markGroupRows();
    this.paintMelody();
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
    for (const { chordEls, bar, b, g, glabel, keylab, z } of this.bars) {
      for (const ce of chordEls) {
        ce.plain = chordNameIn(ce.ev, key);
        setChordText(ce.name, ce.plain);
        ce.rn.textContent = ce.ev.rn ?? '';
        ce.alt.textContent = ce.ev.rnAlt ? ce.ev.rnAlt : '';
        ce.alt.title = ce.ev.rnAlt ? 'Also read as ' + ce.ev.rnAlt : '';
      }
      glabel.textContent = g ? groupLabel(this.song, g, key, true) : '';
      const zn = zoneName(this.song.zoneOf(b), key);
      if (keylab) keylab.textContent = 'Key ' + zn;
      bar.dataset.baseLabel = `Bar ${b}: ${chordEls.map((c) => `${c.step ? `chord ${c.step}, ` : ''}${c.plain}`).join(', then ')}. Key center ${zn} major.${g ? ' ' + groupLabel(this.song, g, key) + '.' : ''} Jump to this bar.`;
      bar.setAttribute('aria-label', bar.dataset.baseLabel);
    }
    this.mapSegs.forEach(({ z, label, seg }) => {
      label.textContent = zoneName(z, key);
      seg.setAttribute('aria-label', `Key center ${zoneName(z, key)} major, bars ${z.start} to ${z.end}. Jump there.`);
    });
  }

  chordName(ev) { return this.bars[ev.bar - 1].chordEls.find((c) => c.ev === ev)?.plain ?? ''; }

  /** A sign beside a bar number: [{ text, cls, label }] or null, one per bar. */
  setMarks(marks) { this.bars.forEach((x, i) => { const m = marks[i]; x.mark.hidden = !m; if (m) { x.mark.textContent = m.text; x.mark.className = 'sign ' + m.cls; } x.bar.dataset.mark = m?.label ?? ''; }); }

  showRN(on) { this.root.classList.toggle('hide-rn', !on); }

  /**
   * Melody lane data: `notes` = [{bar, beat (1-based within the bar), dur, midi, conf}], already shifted into
   * the key currently shown. `on` toggles the lane's visibility (height collapses to 0 when off, per
   * docs/v3/DESIGN-SYSTEM.md §4.7 - this spec only reserves the lane; this is the first build of it).
   */
  setMelody(notes, on) {
    this.melody = notes ?? []; this.melodyOn = on;
    this.root.classList.toggle('mel-on', !!on);
    this.paintMelody();
  }

  paintMelody() {
    if (!this.bars.length) return;
    const midis = this.melody.map((n) => n.midi);
    const lo = midis.length ? Math.min(...midis) - 2 : 60, hi = midis.length ? Math.max(...midis) + 2 : 72;
    const span = Math.max(1, hi - lo);
    const byBar = new Map();
    for (const n of this.melody) { if (!byBar.has(n.bar)) byBar.set(n.bar, []); byBar.get(n.bar).push(n); }
    const { bpb } = this.song;
    for (const x of this.bars) {
      x.laneD.textContent = '';
      if (!this.melodyOn) continue;
      for (const n of byBar.get(x.b) ?? []) {
        const guess = n.conf === 'guess', g = guess ? ' guess' : '';
        const left = ((n.beat - 1) / bpb) * 100, width = Math.max(4, (n.dur / bpb) * 100);
        const y = 100 - ((n.midi - lo) / span) * 100;
        const d = h('span', 'meln' + g, x.laneD);
        // V4 problem 3: inset both ends so adjacent notes never share a pixel edge — each note is its
        // own boxed element with a real gap on both sides, independent of any dash-phase alignment.
        d.style.left = `calc(${left}% + 1.5px)`; d.style.width = `calc(${width}% - 3px)`; d.style.top = y + '%';
        // an onset dot at the note's own height, always present (not just a dash pattern): makes the contour's
        // up/down direction readable even when the lane's pitch range compresses the bars to a near-flat line.
        const dot = h('span', 'meldot' + g, x.laneD);
        dot.style.left = left + '%'; dot.style.top = y + '%';
      }
    }
  }

  /** Highlight the playhead. `nextEv` = the upcoming chord event (dotted underline). */
  setBeat(beat, ev, nextEv, playing) {
    const { song } = this;
    for (const { bar, chordEls, ticks } of this.bars) {
      bar.classList.remove('current', 'active-group');
      bar.removeAttribute('aria-current');
      if (bar.getAttribute('aria-label') !== bar.dataset.baseLabel) bar.setAttribute('aria-label', bar.dataset.baseLabel);
      chordEls.forEach((c) => c.c.classList.remove('now', 'next'));
      ticks.forEach((t) => t.classList.remove('on'));
    }
    if (beat === null || beat === undefined) return;
    const bar = song.barOfBeat(beat);
    const B = this.bars[bar - 1];
    B.bar.classList.add('current');
    B.bar.setAttribute('aria-current', 'step');
    const active = B.chordEls.find((c) => c.ev === ev);
    active?.c.classList.add('now');
    if (active?.step) B.bar.setAttribute('aria-label', `Current chord ${active.step}. ${B.bar.dataset.baseLabel}`);
    if (nextEv && nextEv !== ev) this.bars[nextEv.bar - 1].chordEls.find((c) => c.ev === nextEv)?.c.classList.add('next');
    B.ticks[Math.floor(beat % song.bpb)]?.classList.add('on');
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
