/* Melody page: see, hear, correct and check the tune. Music rules live in logic.js; time, chart and chord names are the same
   modules the Practice page uses. This file draws the score and listens. */
import './logic.js';
import { loadSong, zoneName, chordNameIn } from '../src/song.js';
import { Transport } from '../src/transport.js';
import { Chart, setChordText } from '../src/chart.js';
import { notesInBeat } from '../src/melody-source.js';

const L = globalThis.MJHLogic, $ = (i) => document.getElementById(i);
const el = (t, a, ...kids) => { const e = document.createElement(t); for (const k in a || {}) k === 'onclick' ? (e.onclick = a[k]) : a[k] === false || a[k] == null ? 0 : e.setAttribute(k, a[k] === true ? '' : a[k]); e.append(...kids); return e; };
const NS = 'http://www.w3.org/2000/svg', sv = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; };
const store = { get(k, d, ok) { try { const v = JSON.parse(localStorage.getItem('mjh.' + k)); return v !== null && ok(v) ? v : d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('mjh.' + k, JSON.stringify(v)); } catch { /* not kept */ } } };
const bool = (v) => typeof v === 'boolean';
const KEEP = 'mjh-melody-review:photo-read-2026-12-22', APPKEY = 'mjh.scoreMelody', SONG = 'songs/all-the-things-you-are.json';

const song = loadSong(await (await fetch('../' + SONG)).json()), key = song.songKey;
const LOCAL = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
let SEED = globalThis.MJH_SEED ?? null;                       // the original reading: only on the owner's computer, never published
if (LOCAL && !SEED) { try { const r = await fetch('local/review-seed.json'); if (r.ok) SEED = await r.json(); } catch { /* none here */ } }

let R = null, cur = 1, sel = null, undo = [], filed = true, stored = true, photoOK = false;
let loop = store.get('melodyLoop', 'line', (v) => ['bar', 'line', 'section', 'all'].includes(v)), closer = false, notes = [];
const img = new Image();
const lineOf = (b) => b - (b - 1) % 4;

/* ---------- saving ---------- */
function start() {
  let t = null;
  try { t = localStorage.getItem(KEEP); } catch { stored = false; }
  if (t) { try { const d = JSON.parse(t); R = L.load(d.review, SEED); filed = d.filed; } catch { say('The copy kept in this browser could not be read. Open your melody file to continue.'); } }
  if (!R && SEED) { R = L.clone(SEED); filed = true; }
  ready();
}
function ready() {
  $('empty').hidden = !!R; $('page').hidden = $('work').hidden = !R; if (!R) return;
  const h = /^#bar-(\d+)$/.exec(location.hash), open = R.bars.find((b) => L.openQuestions(b).length);
  cur = h && +h[1] >= 1 && +h[1] <= 36 ? +h[1] : open ? open.bar : 1;
  transport.pos = (cur - 1) * 4; setLoop(loop); chart.markGroupRows(); draw();
  if (!photoOK) img.src = /^data:/.test(song.image) ? song.image : '../' + R.source.path.replace(/^app\//, '');
}
function keep() {
  try { localStorage.setItem(KEEP, JSON.stringify({ review: R, filed })); stored = true; } catch { stored = false; }
  try { const m = L.forApp(R); if (m) localStorage.setItem(APPKEY, JSON.stringify(m)); } catch { /* the practice page keeps what it had */ }
  $('saved').textContent = !stored ? 'Not kept by this browser' : filed ? (undo.length || !SEED || R.history.length > SEED.history.length ? 'Saved' : '') : 'Kept here, not in a file yet';
}
function change(fn) {                                         // every edit goes through here
  undo.push(JSON.stringify(R)); if (undo.length > 100) undo.shift();
  pause(); say(''); fn(); filed = false; draw();
}
function say(t, ok) { $('msg').textContent = t; $('msg').hidden = !t; $('msg').className = 'msg' + (ok ? '' : ' bad'); }
function download(data, name, type) { const a = el('a', { download: name, href: URL.createObjectURL(new Blob([data], { type })) }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
async function saveFile() {
  const name = 'my-melody.json', text = JSON.stringify(R, null, 1);
  if (window.showSaveFilePicker) {
    try {
      const h = await window.showSaveFilePicker({ suggestedName: name, types: [{ description: 'Melody file', accept: { 'application/json': ['.json'] } }] });
      const w = await h.createWritable(); await w.write(text); await w.close(); filed = true; keep(); say('Saved as ' + h.name + '.', true); return;
    } catch (e) { if (e.name === 'AbortError') { say('Not saved: the save window was closed.'); return; } }
  }
  download(text, name, 'application/json'); filed = true; keep(); say('Downloaded as ' + name + '. Keep it safe: it is the only copy outside this browser.', true);
}
async function openFile(f) {
  try {
    const d = JSON.parse(await f.text().catch(() => '')), n = d.bars?.filter((b) => b.checked).length, r = L.load(d, SEED);
    if (!R) { R = r; filed = true; ready(); } else { change(() => { R = r; sel = null; }); filed = true; keep(); }
    const done = R.bars.filter((b) => b.checked).length, lost = n - done;
    say(`Opened ${f.name}: ${done} of 36 bars checked.` + (lost ? ` ${lost} check${lost > 1 ? 's were' : ' was'} removed because the bar is not valid.` : ''), !lost);
  } catch (e) { say('Could not open that file. ' + (e instanceof SyntaxError ? 'It is not a melody file.' : e.message) + ' Nothing was changed.'); }
}
function sure(text, yes, fn) { $('ask2T').textContent = text; $('ask2Y').textContent = yes; $('ask2').returnValue = ''; $('ask2').onclose = () => { if ($('ask2').returnValue === 'yes') fn(); }; $('ask2').showModal(); }

/* ---------- time: the same clock as the Practice page ---------- */
const transport = new Transport({
  bpm: store.get('bpm', 80, (v) => Number.isFinite(v) && v >= 30 && v <= 260), countIn: store.get('countIn', true, bool), clickOn: store.get('click', true, bool), clickVol: store.get('clickVol', 50, Number.isInteger) / 100,
  beatsPerBar: 4, loop: { start: 0, end: 16, enabled: true },
  onSchedule(beat, when) {
    if (beat < 0) return;
    for (const n of notesInBeat(notes, beat, transport.loop.end, beat !== lastBeat + 1)) transport.playNotes([n.midi], when + n.offset * transport.spb, n.dur * transport.spb, 0.24);
    lastBeat = beat;
  },
  onBeat(e) {
    if (e.beat < 0) { count(5 - e.count); return; } count(0);
    const b = song.barOfBeat(e.beat); if (b !== cur) { cur = b; sel = null; draw(); } else paintTime();
  },
  onWrap() { lastBeat = -2; }, onEnd() { pause(); },
});
let lastBeat = -2;
const beatEls = [1, 2, 3, 4].map((n) => { const i = el('i', {}, String(n)); $('beats').append(i); return i; });
function count(n) { document.body.classList.toggle('countin', n > 0); $('bigcount').textContent = n || ''; if (n) beatEls.forEach((e, i) => { e.className = i < n ? 'cnt' : ''; }); }
function paintTime() {
  const on = Math.floor(transport.pos % 4);
  if (!document.body.classList.contains('countin')) beatEls.forEach((e, i) => { e.className = i !== on ? '' : transport.playing ? 'on' : 'idle'; });
  const ev = song.eventAtBeat(transport.pos); setChordText($('chordname'), chordNameIn(ev, key)); $('zoneline').replaceChildren(el('b', {}, ev.rn ?? ''), ` in ${zoneName(ev.zone, key)}`);
  const nb = ev.beat0 + ev.beats, nx = song.eventAtBeat(nb >= transport.loop.end ? transport.loop.start : nb); setChordText($('nextname'), chordNameIn(nx, key)); $('nextrn').textContent = nx.rn ?? '';
  chart.setBeat(transport.pos, ev, nx, transport.playing);
}
/** One line runs through the photo and the notes, and the sounding note turns the melody's colour. */
function follow() {
  if (!transport.playing) return;
  const now = document.body.classList.contains('countin') ? transport.loop.start : Math.min(transport.beatNow(), transport.loop.end - 1e-3), at = Math.max(0, now) * L.TPB, x = xAt(at);
  $('head').hidden = x === null || document.body.classList.contains('countin'); if (x !== null) $('head').style.transform = `translateX(${x}px)`;
  const hit = L.flat(R).find((e) => !e.n.rest && at >= e.at - 5 && at < e.at + e.n.dur - 5);
  document.querySelectorAll('.n').forEach((g) => g.classList.toggle('playing', !!hit && g.dataset.id === hit.n.id));
  requestAnimationFrame(follow);
}
function ui(on) { document.body.classList.toggle('playing', on); $('play').setAttribute('aria-label', on ? 'Pause' : 'Play'); $('play').querySelector('use').setAttribute('href', on ? '#i-pause' : '#i-play'); $('play').querySelector('.lbl').textContent = on ? 'Pause' : 'Play'; if (!on) { count(0); $('head').hidden = true; document.querySelectorAll('.playing.n').forEach((g) => g.classList.remove('playing')); } }
function pause() { if (transport.playing) { transport.pause(); ui(false); paintTime(); } }
function toggle() { if (transport.playing) { pause(); return; } lastBeat = -2; notes = L.sounding(L.toMelody(R)).map((n) => ({ at: n.on / L.TPB, dur: n.dur / L.TPB, midi: n.midi })); transport.start(); ui(true); requestAnimationFrame(follow); }
function setLoop(m) {
  loop = m; store.set('melodyLoop', m); const s = song.sectionOf(cur), [a, b] = { bar: [cur, cur], line: [lineOf(cur), lineOf(cur) + 3], section: [s.start, s.end], all: [1, 36] }[m];
  transport.loop = { start: (a - 1) * 4, end: b * 4, enabled: true };
  document.querySelectorAll('[data-loop]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.loop === m)));
}
function setBpm(v) { v = Math.max(30, Math.min(260, Math.round(v) || 80)); transport.bpm = v; $('bpmnum').value = v; store.set('bpm', v); }
function go(b) { const was = transport.playing; if (was) transport.pause(); cur = Math.max(1, Math.min(36, b)); sel = null; lastBeat = -2; transport.pos = (cur - 1) * 4; setLoop(loop); say(''); history.replaceState(null, '', '#bar-' + cur); if (was) { transport.start(true); } draw(); const st = document.querySelector('.stage'); if (!pinned() && st.getBoundingClientRect().top < 0) st.scrollIntoView({ block: 'start' }); }

const chart = new Chart($('chart'), $('zmap'), song, { onBar: go }); chart.setKey(key);
const pinned = () => [$('sticky'), document.querySelector('.stage')].find((e) => getComputedStyle(e).position === 'sticky' && getComputedStyle(e).display !== 'contents');
chart.topOffset = () => (pinned()?.offsetHeight ?? 0) + 8;   // the chart moves up under the banner, as on Practice
new ResizeObserver(() => document.documentElement.style.setProperty('--sticky-h', (pinned()?.offsetHeight ?? 0) + 'px')).observe($('sticky'));

/* ---------- the score. Photo and notes share one horizontal scale, so a note sits under its printed note ---------- */
const G = 14, H = G / 2, TOP = 52, HT = 158, MID = -4, Y = (s) => TOP - s * H;
let geo = null;
function layout() {
  const W = Math.max(260, $('score').clientWidth || 800), big = closer || $('contrast').getAttribute('aria-pressed') === 'true', k = big ? 1 : 0.62, gut = !big || W < 480 ? 74 : 104, room = W - gut; $('score').style.setProperty('--gut', gut + 'px'); $('score').style.setProperty('--k', k); $('score').classList.toggle('zoomed', big);   // one gutter for photo and staff, so notes stay under their printed notes
  let span = room >= 700 ? 4 : room >= 380 ? 2 : 1; if (closer) span = Math.max(1, span / 2);
  const first = cur - (cur - 1) % span, bars = [];
  const c0 = L.barOf(R, first).crop, left = (b) => { const c = L.barOf(R, b).crop; return c.x + ((b - 1) % 4 ? 8 : 10); }, right = (b) => { const c = L.barOf(R, b).crop; return c.x + c.w - 8; };
  for (let b = first; b < first + span; b++) {
    if (!photoOK) { const v = (b - first) * 175; bars.push({ b, a: v, z: v + 175, pts: [[0, v + 16], [1920, v + 175]] }); continue; }
    const pts = L.sorted(L.barOf(R, b)).filter((n) => n.photo && !n.moved && !n.rest).map((n) => [n.start, n.photo.x]);
    if (!pts.length || pts[0][0] > 0) pts.unshift([0, left(b) + ((b - 1) % 4 ? 12 : 78)]); pts.push([1920, right(b)]);
    bars.push({ b, a: left(b), z: right(b), pts });
  }
  const v0 = bars[0].a - 6, v1 = bars[span - 1].z + 6, fit = room / (v1 - v0), z = photoOK ? Math.min(fit, big ? 3 : 71 / c0.h) : Math.min(fit, 1.7);   // the photo is at most 71 px tall, so photo and staff fit the banner
  geo = { W, k, gut, first, span, bars, v0, v1, z, y0: c0.y, h: c0.h, X: (v) => gut + (v - v0) * z };
}
function inBar(B, t) { const p = B.pts; let i = 0; while (i < p.length - 2 && t >= p[i + 1][0]) i++; const [a, x] = p[i], [b, y] = p[i + 1]; return b === a ? x : x + (y - x) * (t - a) / (b - a); }
/** Pixel position of a moment (in ticks from the start of the tune), or null when it is not on screen. */
function xAt(tick) { const b = Math.floor(tick / 1920) + 1, B = geo?.bars.find((q) => q.b === b); return B ? geo.X(inBar(B, tick % 1920)) : null; }
const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const trace = (row, x) => { const t = R.staffTrace[row], i = Math.max(0, Math.min(t.top.length - 1.001, (x - t.x0) / t.dx)), k = Math.floor(i), f = i - k, m = (a) => a[k] * (1 - f) + a[k + 1] * f; return { top: m(t.top), sp: m(t.space) }; };
function crop(cv, contrast) {
  const { v0, v1, z, y0, h, first } = geo, d = window.devicePixelRatio || 1, w = (v1 - v0) * z, g = cv.getContext('2d');
  cv.width = Math.round(w * d); cv.height = Math.round(h * z * d); cv.style.width = w + 'px'; cv.style.height = h * z + 'px'; if (!photoOK) return;
  g.imageSmoothingQuality = 'high'; if (contrast) { if (g.filter === undefined) cv.style.filter = 'grayscale(1) contrast(1.9)'; else g.filter = 'grayscale(1) contrast(190%) brightness(111%)'; }
  g.drawImage(img, v0, y0, v1 - v0, h, 0, 0, cv.width, cv.height); g.filter = 'none';
  if (contrast || $('grid').getAttribute('aria-pressed') !== 'true') return;
  const row = Math.floor((first - 1) / 4), s = z * d; g.lineWidth = d; g.font = `500 ${13 * d}px "IBM Plex Sans", "Jazz Hands Signs", sans-serif`; g.textBaseline = 'middle'; g.strokeStyle = g.fillStyle = css('--melody');
  ['A♭', 'F', 'D♭', 'B♭', 'G'].forEach((nm, i) => { g.beginPath(); for (let x = v0; x <= v1; x += 4) { const t = trace(row, x); g.lineTo((x - v0) * s, (t.top + i * t.sp - y0) * s); } g.stroke(); });
}
function drawPhoto() {
  $('photorow').hidden = !photoOK; $('noPhoto').hidden = photoOK || !tried; const hc = photoOK && $('contrast').getAttribute('aria-pressed') === 'true'; $('hcrow').hidden = !hc; if (!photoOK) return;
  const t = `bars ${geo.first} to ${geo.first + geo.span - 1}`; $('photo').setAttribute('aria-label', 'Original photo of ' + t); $('hc').setAttribute('aria-label', 'High-contrast copy of ' + t);
  crop($('photo')); if (hc) crop($('hc'), true);
}
let tried = false;
img.onload = () => { tried = true; if (R.source && (img.naturalWidth !== R.source.width || img.naturalHeight !== R.source.height)) { photoOK = false; say('That picture is not the chart this melody was read from.'); draw(); return; } photoOK = true; draw(); };
img.onerror = () => { tried = true; photoOK = false; draw(); };
async function pickPhoto(f) {
  if (globalThis.crypto?.subtle) { const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', await f.arrayBuffer()))].map((b) => b.toString(16).padStart(2, '0')).join(''); if (h !== R.source.sha256) { say('That is not the same photo this melody was read from.'); return; } }
  say(''); img.src = URL.createObjectURL(f);
}

function sign(p, s, x, y) {
  const g = sv('g', { transform: `translate(${x} ${y}) scale(.88)`, 'data-sign': s, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8 }, p);
  if (s === '♭') { sv('path', { d: 'M-3.5 -20V7.5' }, g); sv('path', { d: 'M-3.5 7.5C4 2.5 6 -1 4.4 -4.4C3 -7 -1 -6 -3.5 -2', 'stroke-width': 2.2 }, g); }
  if (s === '♮') { sv('path', { d: 'M-3.6 -16V8M3.6 -8V16' }, g); sv('path', { d: 'M-3.6 -5.6L3.6 -8M-3.6 8L3.6 5.6', 'stroke-width': 3.4 }, g); }
  if (s === '♯') { sv('path', { d: 'M-2.6 -14V15M2.6 -15V14' }, g); sv('path', { d: 'M-6.4 -3.2L6.4 -6.4M-6.4 6.4L6.4 3.2', 'stroke-width': 3.4 }, g); }
}
function drawStaff() {
  const { k, bars } = geo, W = geo.W / k, gut = geo.gut / k, X = (v) => geo.X(v) / k, xl = X(geo.v0), xr = X(geo.v1), s = sv('svg', { viewBox: `0 ${k < 1 ? 12 : 0} ${W} ${HT - (k < 1 ? 12 : 0)}`, height: (HT - (k < 1 ? 12 : 0)) * k,   // the small staff drops the empty band above it
    role: 'group', 'aria-label': `Bars ${geo.first} to ${geo.first + geo.span - 1} as notes` });
  const B0 = bars.find((q) => q.b === cur); sv('rect', { class: 'barhere', x: X(B0.a), y: 0, width: X(B0.z) - X(B0.a), height: HT }, s);
  for (let i = 0; i < 5; i++) sv('line', { x1: 0, x2: xr, y1: TOP + i * G, y2: TOP + i * G, class: 'staffline' }, s);
  bars.forEach((q, i) => { if (i || !photoOK) sv('line', { class: 'barline', x1: X(q.a), x2: X(q.a), y1: TOP, y2: TOP + 4 * G }, s); }); sv('line', { class: 'barline', x1: X(bars[bars.length - 1].z), x2: X(bars[bars.length - 1].z), y1: TOP, y2: TOP + 4 * G }, s);
  const cl = sv('g', { class: 'clef', transform: `translate(${gut < 100 ? -6 : 0} ${Y(-2)}) scale(.875)` }, s); sv('circle', { cx: 13, cy: 0, r: 5 }, cl); sv('path', { d: 'M9 0C7 -16 20 -20 28 -14C40 -3 36 24 8 38C26 24 32 6 27 -8C24 -15 13 -14 11 -4Z' }, cl); sv('circle', { cx: 43, cy: -8, r: 2.7 }, cl); sv('circle', { cx: 43, cy: 8, r: 2.7 }, cl);
  L.KEYSIG_POS.forEach((p, i) => { const g = sv('g', { class: 'keysig', 'data-pos': p }, s); sign(g, '♭', (gut < 100 ? 38 : 52) + i * (gut < 100 ? 9 : 12), Y(L.stepOf({ letter: p[0], octave: +p[1] }))); });
  const all = L.flat(R), pos = {};
  bars.forEach((q) => L.sorted(L.barOf(R, q.b)).forEach((n) => { pos[n.id] = { x: n.rest && n.dur === 1920 ? (n.photo && !n.moved && photoOK ? X(n.photo.x) : X((q.a + q.z) / 2)) : X(inBar(q, n.start)), st: n.rest ? -3 : L.stepOf(n) }; }));
  for (const q of bars) {
    const ns = L.sorted(L.barOf(R, q.b)), acc = L.accidentals(R, q.b), beam = {};
    ns.forEach((n, i) => { const m = ns[i + 1]; if (m && !n.rest && !m.rest && n.dur === 240 && m.dur === 240 && n.start % 480 === 0 && m.start === n.start + 240) { const up = pos[n.id].st + pos[m.id].st < 2 * MID; beam[n.id] = beam[m.id] = { up, a: n.id, b: m.id }; } });
    ns.forEach((n) => {
      const { x, st } = pos[n.id], y = Y(st), asks = n.question && !n.question.answer;
      const g = sv('g', { class: 'n' + (asks ? ' asks' : ''), tabindex: 0, role: 'button', 'aria-pressed': n.id === sel, 'aria-label': `Bar ${q.b}: ${L.describe(n)}`, 'data-id': n.id, 'data-bar': q.b }, s);
      sv('rect', { x: x - 13, y: 0, width: 26, height: HT, fill: 'transparent' }, g); sv('rect', { class: 'hit', x: x - 14, y: y - 13, width: 28, height: 26 }, g);
      const base = n.tuplet ? n.dur * 1.5 : n.dur;
      if (n.rest) {
        if (n.dur >= 960) sv('rect', { class: 'solid', x: x - 9, y: n.dur >= 1920 ? Y(-2) : Y(-4) - 6, width: 18, height: 6 }, g);
        else if (n.dur >= 480) sv('path', { class: 'stroke', d: `M${x - 3} ${Y(-4) - 18}L${x + 5} ${Y(-4) - 8}Q${x - 3} ${Y(-4) - 3} ${x + 6} ${Y(-4) + 7}Q${x - 7} ${Y(-4) + 4} ${x} ${Y(-4) + 15}`, 'stroke-width': 3 }, g);
        else { sv('circle', { class: 'solid', cx: x - 4, cy: Y(-4) - 6, r: 3 }, g); sv('path', { class: 'stroke', d: `M${x - 4} ${Y(-4) - 4}Q${x + 3} ${Y(-4) - 3} ${x + 6} ${Y(-4) - 9}L${x} ${Y(-4) + 13}` }, g); }
      } else {
        for (let k = 2; k <= st; k += 2) sv('line', { class: 'ledger', x1: x - 13, x2: x + 13, y1: Y(k), y2: Y(k) }, g);
        for (let k = -10; k >= st; k -= 2) sv('line', { class: 'ledger', x1: x - 13, x2: x + 13, y1: Y(k), y2: Y(k) }, g);
        const dot = [1440, 720, 360].includes(base), whole = base >= 1920, hollow = base >= 960;
        sv('ellipse', { class: 'notehead ' + (hollow ? 'hollow' : 'solid'), cx: x, cy: y, rx: whole ? 8 : hollow ? 6.6 : 7.8, ry: hollow ? 4.6 : 5.6, transform: `rotate(${whole ? 0 : -22} ${x} ${y})` }, g);
        if (!whole) {
          const b = beam[n.id], up = b ? b.up : st < MID, sx = x + (up ? 7 : -7), end = b ? (up ? Math.min(Y(pos[b.a].st), Y(pos[b.b].st)) - 36 : Math.max(Y(pos[b.a].st), Y(pos[b.b].st)) + 36) : y + (up ? -44 : 44);
          sv('line', { class: 'stem stroke', x1: sx, x2: sx, y1: y, y2: end }, g);
          if (b) { if (b.b === n.id) sv('rect', { class: 'beam solid', x: pos[b.a].x + (up ? 6 : -8), y: end - (up ? 0 : 5), width: x - pos[b.a].x + 2, height: 5 }, g); }
          else for (let k = 0, m = base < 180 ? 2 : base < 480 ? 1 : 0; k < m; k++) { const e = end + (up ? 9 : -9) * k, d = up ? 1 : -1; sv('path', { class: 'flag stroke', d: `M${sx} ${e}q2 ${9 * d} 9 ${14 * d}q3 ${7 * d} -1 ${14 * d}` }, g); }
        }
        if (dot) sv('circle', { class: 'solid', cx: x + 14, cy: st % 2 ? y : y - H, r: 2.4 }, g);
        const a = acc[n.id]; if (a) { sign(g, a.sign, x - (a.paren ? 22 : 17), y); if (a.paren) sv('path', { class: 'paren stroke', d: `M${x - 28} ${y - 13}q-6 13 0 26M${x - 16} ${y - 13}q6 13 0 26` }, g); }
      }
      const j = all.findIndex((e) => e.n === n), up = st >= MID, ty = y + (up ? -10 : 10), curve = (a, b, bad) => sv('path', { class: 'tie' + (bad ? ' broken' : ''), d: `M${a} ${ty}Q${(a + b) / 2} ${ty + (up ? -14 : 14)} ${b} ${ty}` }, s);
      if (n.tie) { const nx = all[j + 1]; curve(x + 5, nx && pos[nx.n.id] ? pos[nx.n.id].x - 5 : xr, !L.tieIsValid(all, j)); }
      if (j > 0 && all[j - 1].n.tie && !pos[all[j - 1].n.id]) curve(Math.max(xl, x - 40), x - 5, !L.tieIsValid(all, j - 1));
      const t = sv('text', { x, y: HT - 6, 'text-anchor': 'middle' }, g); t.textContent = (k < 1 ? L.nameOf(n).replace(/\d$/, '') : L.nameOf(n)) + (asks ? '?' : ''); wire(g, n, q);
    });
    for (let i = 0; i < ns.length;) {                          // a bracket over each whole triplet
      if (!ns[i].tuplet) { i++; continue; } let j = i, sum = 0; while (j < ns.length && ns[j].tuplet) { sum += ns[j].dur; if (sum % 480 === 0 && j - i >= 2) break; j++; } j = Math.min(j, ns.length - 1); if (!ns[j].tuplet) j--;
      const a = pos[ns[i].id].x - 8, b = pos[ns[j].id].x + 8, y = TOP - 24, m = (a + b) / 2; sv('path', { class: 'triplet', d: `M${a} ${y + 8}V${y}H${m - 9}M${m + 9} ${y}H${b}V${y + 8}` }, s); sv('text', { class: 't3', x: m, y: y + 4, 'text-anchor': 'middle' }, s).textContent = '3'; i = j + 1;
    }
  }
  $('staff').replaceChildren(s);
}
const pitchTo = (st) => { const p = L.fromStep(st); p.alter = L.keyAlter(p.letter); return L.inRange(p) ? p : null; };
const pick = (n, b) => { sel = n.id; if (cur !== b) { cur = b; transport.pos = (b - 1) * 4; setLoop(loop); history.replaceState(null, '', '#bar-' + b); } };
function wire(g, n, q) {
  g.addEventListener('keydown', (e) => {
    const d = { ArrowUp: 1, ArrowDown: -1 }[e.key], h = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); pick(n, q.b); draw(); focusNote(); }
    if (d && !n.rest) { e.preventDefault(); const p = pitchTo(L.stepOf(n) + d); if (p) { pick(n, q.b); edit(n, p); focusNote(); } }
    if (h) { e.preventDefault(); const u = n.tuplet ? 160 : 240, v = n.start + h * u; if (v >= 0 && v < L.BAR) { pick(n, q.b); edit(n, { start: v }); focusNote(); } }
  });
  g.addEventListener('pointerdown', (e) => {
    if (e.button) return; e.preventDefault(); pause(); pick(n, q.b);
    const sx = e.clientX, sy = e.clientY, s0 = n.rest ? 0 : L.stepOf(n), t0 = n.start, wide = geo.X(q.z) - geo.X(q.pts[0][1]), before = JSON.stringify(R); let axis = null, patch = null;
    const move = (m) => {
      const dx = m.clientX - sx, dy = m.clientY - sy;
      if (!axis && Math.hypot(dx, dy) > 5) axis = Math.abs(dy) >= Math.abs(dx) && !n.rest ? 'y' : 'x';      // one direction per drag
      if (!axis) return;
      if (axis === 'y') patch = Math.round(-dy / (H * geo.k)) ? pitchTo(s0 + Math.round(-dy / (H * geo.k))) || patch : null;
      else { const u = n.tuplet ? 160 : 240, v = Math.round((t0 + dx / wide * L.BAR) / u) * u; patch = v === t0 ? null : { start: Math.max(0, Math.min(L.BAR - 120, v)) }; }
      R = JSON.parse(before); if (patch) L.edit(R, cur, n.id, patch); layout(); drawStaff();                  // live preview, then one real edit
    };
    const end = (m) => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end);
      R = JSON.parse(before); const live = L.barOf(R, cur).notes.find((x) => x.id === n.id); if (patch && m.type === 'pointerup') edit(live, patch); else draw(); focusNote();
    };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  });
}
const focusNote = () => document.querySelector(`.n[data-id="${sel}"]`)?.focus({ preventScroll: true });
function edit(n, patch) { let t = []; change(() => { t = L.edit(R, cur, n.id, patch); }); if (t.length) say(`Also changed the note tied to it in bar ${t.join(', ')}.`, true); }

/* ---------- detail column ---------- */
function drawAsk() {
  $('ask').replaceChildren(...L.sorted(L.barOf(R, cur)).flatMap((n) => !n.question || n.question.answer ? [] : [el('div', { class: 'q' },
    el('strong', { class: 'lead' }, `Beat ${L.beats(n.start + 480)}: ${n.question.options.map((o) => o.label).join(' or ')}?`), el('p', {}, n.question.why),
    el('div', { class: 'qa' }, ...n.question.options.map((o) => el('button', { 'data-answer': n.id + o.alter, onclick: () => { sel = n.id; change(() => L.answer(R, cur, n.id, o.alter)); } }, o.label, el('small', {}, o.note))),
      el('button', { class: 'bare', onclick: () => { pause(); const t = transport.ensureCtx().currentTime + 0.05; n.question.options.forEach((o, i) => transport.playNotes([L.midiOf(Object.assign({}, n, { alter: o.alter }))], t + i * 0.9, 0.7, 0.2)); } }, 'Hear both')))]));
}
function drawTools() {
  const bar = L.barOf(R, cur), ns = L.sorted(bar), n = bar.notes.find((x) => x.id === sel), t = $('tools');
  $('names').replaceChildren(...ns.map((x) => el('button', { 'aria-pressed': String(x.id === sel), onclick: () => { sel = x.id === sel ? null : x.id; draw(); } }, L.nameOf(x))));
  const addB = el('button', { id: 'add', onclick: () => { let id; change(() => { id = L.add(R, cur); }); if (id) { sel = id; draw(); } else { undo.pop(); say('There is no room in this bar. Shorten or delete a note first.'); } } }, 'Add a note');
  if (!n) { t.replaceChildren(el('div', { class: 'grp' }, el('span', { class: 'muted' }, 'Press a note to change it, or drag it on the staff.'), addB)); return; }
  const btn = (txt, on, fn, id, lab) => el('button', { 'aria-pressed': String(!!on), id, 'aria-label': lab, onclick: fn }, txt), choice = (...k) => el('div', { class: 'choice' }, ...k), sw = (...a) => { const b = btn(...a); b.className = 'switch'; return b; }, row = (...k) => el('div', { class: 'grp' }, ...k);
  const base = n.tuplet ? n.dur * 1.5 : n.dur, dot = [1440, 720, 360].includes(base), plain = dot ? base / 1.5 : base, set = (b, d, tr) => edit(n, { dur: Math.round(b * (d ? 1.5 : 1) * (tr ? 2 / 3 : 1)), tuplet: tr });
  const field = (label, id, v, type, fn) => { const f = el('input', { id, type, value: v, step: type === 'number' ? 'any' : null }); f.onchange = () => fn(f.value.trim()); return el('label', {}, el('span', { class: 'muted' }, label), f); }, bad = (m) => { draw(); say(m); };
  t.replaceChildren(
    row(choice(...[[1920, 'Whole'], [960, 'Half'], [480, 'Quarter'], [240, 'Eighth']].map(([d, w]) => btn(w, plain === d, () => set(d, false, n.tuplet && d < 1920), 'len' + d))), ...(n.rest ? [] : [choice(...[[-1, '♭', 'Flat'], [0, '♮', 'Natural'], [1, '♯', 'Sharp']].map(([a, g, w]) => btn(g, n.alter === a, () => edit(n, { alter: a }), 'acc' + a, w)))])),
    row(sw('Dotted', dot, () => set(plain, !dot, false), 'dotted'), sw('Triplet', n.tuplet, () => set(plain, false, !n.tuplet), 'triplet'), sw('Rest', n.rest, () => edit(n, n.rest ? Object.assign({ rest: false }, n.letter ? {} : { letter: 'F', octave: 3, alter: 0 }) : { rest: true }), 'rest'), ...(n.rest ? [] : [sw('Tie to next', n.tie, () => edit(n, { tie: !n.tie }), 'tie')]), el('button', { id: 'del', onclick: () => { change(() => L.remove(R, cur, n.id)); sel = null; draw(); } }, 'Delete'), addB),
    row(...(n.rest ? [] : [field('Pitch', 'fP', L.nameOf(n), 'text', (v) => { const p = L.parseName(v); p ? edit(n, p) : bad('Type a pitch such as Ab3, F#3 or C4.'); }), field('MIDI', 'fM', L.midiOf(n), 'number', (v) => { const p = L.spell(+v, n); p && v ? edit(n, p) : bad('Type a whole MIDI number from 36 to 74.'); })]),
      field('Beat', 'fB', +(1 + n.start / 480).toFixed(3), 'number', (v) => { const k = Math.round((+v - 1) * 480); v && k >= 0 && k < L.BAR ? edit(n, { start: k }) : bad('Type a beat from 1 up to 5.'); })));
}
const shown = () => geo.bars.map((q) => q.b);
function draw() {
  layout(); if (!L.barOf(R, cur).notes.some((n) => n.id === sel)) sel = null;
  drawPhoto(); drawStaff(); paintTime(); drawAsk(); drawTools();
  const bars = shown(), p = L.problems(R, cur), bad = bars.filter((b) => L.problems(R, b).length), ask = bars.filter((b) => L.openQuestions(L.barOf(R, b)).length), done = bars.every((b) => L.barOf(R, b).checked), name = bars.length > 1 ? `Bars ${bars[0]}–${bars[bars.length - 1]}` : `Bar ${bars[0]}`, total = R.bars.filter((b) => b.checked).length;
  $('barinfo').textContent = `Bar ${cur}`; $('probs').replaceChildren(...p.map((t) => el('li', {}, t)));
  const c = $('check'); c.disabled = !done && (bad.length || ask.length) > 0; c.className = 'main' + (done ? ' done' : ''); c.textContent = done ? `✓ ${name} checked` : `${name} match${bars.length > 1 ? '' : 'es'} the photo`; c.title = done ? 'Press to undo' : '';
  $('why').textContent = done ? 'Press again to undo.' : bad.length ? `Fix bar ${bad.join(', ')} first.` : ask.length ? `Answer bar ${ask.join(', ')} first.` : `${total} of 36 checked`;
  $('todo').textContent = p.length || ask.includes(cur) ? '' : done ? (total === 36 ? 'All 36 bars are checked. Save your file.' : 'This line is checked. Go on to the next one.') : photoOK ? 'Each note should sit under its printed note. If the line is right, press the white button. If not, drag the note.' : 'Press Play to hear this line. Choose your chart photo to check it.';
  $('todo').className = done || !photoOK ? 'lead' : '';
  chart.setMelody(L.flat(R).filter((e) => !e.n.rest).map(({ bar, n }) => ({ bar, beat: 1 + n.start / 480, dur: n.dur / 480, midi: L.midiOf(n) })), true);
  chart.setMarks(R.bars.map((b) => L.problems(R, b.bar).length ? { text: '!', cls: 'bad', label: 'does not add up' } : L.openQuestions(b).length ? { text: '?', cls: 'ask', label: 'needs your decision' } : b.checked ? { text: '✓', cls: 'ok', label: 'checked' } : null));
  const invalid = R.bars.filter((b) => L.problems(R, b.bar).length).map((b) => b.bar);
  $('count').textContent = total === 36 ? 'All 36 bars checked by you.' : `${total} of 36 bars checked by you.`; $('expJ').disabled = $('expM').disabled = invalid.length > 0;
  $('expN').textContent = invalid.length ? `Fix bar ${invalid.join(', ')} first. The Practice page keeps the last good version.` : 'The Practice page uses this melody too.';
  $('hist').replaceChildren(...R.history.slice().reverse().map((h) => el('li', {}, `${h.bar ? 'Bar ' + h.bar + ': ' : ''}${h.what}` + (h.who === 'claude' ? ' (Claude)' : ''))));
  $('reset').hidden = !SEED; $('undo').disabled = !undo.length; $('navpractice').href = $('onKeys').href = PRACTICE + '#bar-' + cur; $('onKeys').textContent = `Practise bar ${cur} on the keyboard →`; $('closer').disabled = geo.span === 1 && !closer;
  keep();
}

/* ---------- controls ---------- */
const PRACTICE = $('navpractice').getAttribute('href');
$('play').onclick = toggle; $('stop').onclick = () => { pause(); go(transport.loop.start / 4 + 1); };
$('bpmdown').onclick = () => setBpm(transport.bpm - 5); $('bpmup').onclick = () => setBpm(transport.bpm + 5); $('bpmnum').onchange = (e) => setBpm(+e.target.value); setBpm(transport.bpm);
document.querySelectorAll('[data-loop]').forEach((x) => { x.onclick = () => { setLoop(x.dataset.loop); if (transport.pos < transport.loop.start || transport.pos >= transport.loop.end) go(transport.loop.start / 4 + 1); else draw(); }; });
const flip = (id, on, fn) => { $(id).setAttribute('aria-pressed', String(on)); $(id).onclick = () => { const v = $(id).getAttribute('aria-pressed') !== 'true'; $(id).setAttribute('aria-pressed', String(v)); fn(v); }; };
flip('click', transport.clickOn, (v) => { transport.clickOn = v; store.set('click', v); }); flip('countin', transport.countIn, (v) => { transport.countIn = v; store.set('countIn', v); });
flip('closer', false, (v) => { closer = v; draw(); }); flip('contrast', false, draw); flip('grid', false, draw);
$('check').onclick = () => { const bars = shown(), on = !bars.every((b) => L.barOf(R, b).checked); change(() => bars.forEach((b) => { if (L.barOf(R, b).checked !== on) L.check(R, b, on); })); };
$('undo').onclick = () => { if (!undo.length) return; pause(); R = JSON.parse(undo.pop()); filed = false; say(''); draw(); };
$('save').onclick = saveFile; document.querySelectorAll('[data-open]').forEach((x) => { x.onclick = () => $('file').click(); }); $('file').onchange = (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) openFile(f); };
$('pick').onclick = () => $('pickF').click(); $('pickF').onchange = (e) => e.target.files[0] && pickPhoto(e.target.files[0]);
$('page1').onclick = () => { if (!photoOK) return; const c = $('full'), g = c.getContext('2d'); c.width = img.naturalWidth; c.height = img.naturalHeight; g.drawImage(img, 0, 0); g.strokeStyle = css('--melody'); g.lineWidth = 3; g.strokeRect(geo.v0, geo.y0, geo.v1 - geo.v0, geo.h); $('dlg').showModal(); };
$('expJ').onclick = () => download(JSON.stringify(L.toMelody(R), null, 1), 'all-the-things-you-are.melody.json', 'application/json');
$('expM').onclick = () => download(L.toMidi(L.toMelody(R), transport.bpm), 'all-the-things-you-are.mid', 'audio/midi');
$('reset').onclick = () => sure('Go back to the original reading? Your changes and checks will be removed from this page. Undo can bring them back until you reload.', 'Start again', () => change(() => { R = L.clone(SEED); sel = null; }));
window.addEventListener('hashchange', () => { const h = /^#bar-(\d+)$/.exec(location.hash); if (R && h && +h[1] !== cur) go(+h[1]); });
window.addEventListener('keydown', (e) => {
  if (!R || e.metaKey || e.ctrlKey || e.altKey || e.target.closest('input, dialog')) return;
  if (e.key === ' ' && !e.target.closest('button, a, summary, [role=button]')) { e.preventDefault(); toggle(); } else if (e.key === '[') setBpm(transport.bpm - 5); else if (e.key === ']') setBpm(transport.bpm + 5); else if (e.key === 'Escape') $('stop').click();
});
document.addEventListener('click', (e) => { const b = e.target.closest?.('button'); if (b && e.detail > 0) b.blur(); });     // Space keeps meaning Play after a mouse click
let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => R && draw(), 80); });
start(); document.fonts?.ready.then(() => R && draw());
document.body.dataset.ready = '1'; window.mjhMelody = { transport, chart, get geo() { return geo; }, get review() { return R; } };
