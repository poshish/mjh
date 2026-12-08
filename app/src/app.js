import { KEYS, keyById, keyLabel, pcOf, noteName } from './theory.js';
const dn = (n) => noteName(n.display ?? n.name);   // key labels use the single-accidental `display` spelling when the engine gives one
import { loadSong, zoneName, shiftFor, chordNameIn } from './song.js';
import { buildPlan, LEVELS } from './voicing.js';
import { Transport } from './transport.js';
import { Keyboard, noteLabel } from './keyboard.js';
import { Chart, setChordText, groupLabel } from './chart.js';
import { MidiIn } from './midi.js';

const $ = (id) => document.getElementById(id);
const store = {
  /** Read a stored value; anything missing, unparsable or failing `ok` gives the default. Never throws. */
  get(k, d, ok) { try { const v = localStorage.getItem('mjh.' + k); if (v === null) return d; const x = JSON.parse(v); return !ok || ok(x) ? x : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('mjh.' + k, JSON.stringify(v)); } catch { /* ignore */ } },
};

const song = loadSong(await (await fetch('songs/all-the-things-you-are.json')).json());
const ID_BY_PC = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const isBool = (v) => typeof v === 'boolean';
const KEYMODES = ['fixed', 'fourths', 'semitone', 'random'];
const LOOP_ORDER = ['chorus', 'section', 'zone', 'group', 'off'];
const LOOP_NAME = { chorus: 'Whole tune', section: 'This section', zone: 'This key center', group: 'This ii–V–I', off: 'Play once' };

// ---------------- state ----------------
const S = {
  keyId: store.get('key', song.key, (v) => KEYS.some((k) => k.id === v)),     // key the scheduler is using
  startKey: null,                         // key you chose; Stop returns to it after a per-chorus key run
  appliedBar: null,
  uiKeyId: null,                          // key currently shown (follows what you hear)
  pendingKey: null,                       // key change queued for the next bar line
  pendingBar: null,
  randNext: null,
  level: store.get('levelId', 0, Number.isInteger),         // LEVELS[].id (ids can shift, never an index)
  bpm: store.get('bpm', 80, (v) => Number.isFinite(v) && v >= 30 && v <= 260),
  loopMode: store.get('loop', 'chorus', (v) => LOOP_ORDER.includes(v)),
  keyMode: store.get('keyMode', 'fixed', (v) => KEYMODES.includes(v)),
  countIn: store.get('countIn', true, isBool),
  click: store.get('click', true, isBool),
  hear: store.get('hear', false, isBool),
  rn: store.get('rn', true, isBool),
  preview: store.get('preview', true, isBool),
  melodyOn: store.get('melodyOn', true, isBool),
  announce: store.get('announce', false, isBool),
  qwerty: store.get('qwerty', false, isBool),
  rec: false,
  pressed: new Set(),
};
S.uiKeyId = S.startKey = S.keyId;
if (!KEYS.some((k) => k.id === S.keyId)) S.keyId = S.uiKeyId = song.key;
if (!LOOP_ORDER.includes(S.loopMode)) S.loopMode = 'chorus';

// melody = [{at (absolute beat), midi (in the song's own key), dur}]
let melody = (Array.isArray(song.melody) ? song.melody : []).map((n) => ({ at: (n.bar - 1) * song.bpb + (n.beat - 1), midi: n.midi, dur: n.dur }));
const okMel = (v) => Array.isArray(v) && v.every((n) => n && Number.isFinite(n.at) && Number.isFinite(n.midi) && Number.isFinite(n.dur));
const savedMel = store.get('melody.' + song.id, null, okMel);
if (savedMel && savedMel.length) melody = savedMel;
const hasMelody = () => melody.length > 0;

// ---------------- levels (adapter: never hardcode ids, names or count) ----------------
const TRAD = /(Bill Evans|Evans|Levine|Rosenwinkel|Barry Harris|Harris)/i;
const sentences = (t) => String(t ?? '').split(/(?<=[.!?])\s+/).filter(Boolean);
/** Show a tradition name only if the level's own `note` carries it; hide melody wording while there is no melody. */
function safeText(t, l, isNote = false) {
  let s = String(t ?? '');
  if (!isNote && TRAD.test(s) && !TRAD.test(l.note ?? '')) s = sentences(s.replace(/\s*\([^)]*\)/g, '')).filter((x) => !TRAD.test(x)).join(' ');
  if (!hasMelody()) s = sentences(s.replace(/\s*\+\s*melody/i, '')).filter((x) => !/melod/i.test(x)).join(' ');
  return s.trim();
}
const LV = LEVELS.map((l) => ({ ...l, status: l.status ?? 'generic', why: l.why ?? l.hint ?? '', note: l.note ?? '' }));
if (!LV.some((l) => l.id === S.level)) S.level = LV[0].id;   // stale or corrupt stored level: header and shapes always agree
const levelIndex = () => Math.max(0, LV.findIndex((l) => l.id === S.level));
const curLevel = () => LV[levelIndex()];
/** A level's note as text (a string, or an object of per-quality notes). */
const noteText = (l) => {
  const n = l.note;
  const t = n && typeof n === 'object' ? Object.entries(n).map(([k, v]) => `${k}: ${v}`).join('; ') : String(n ?? '');
  return safeText(t, l, true);
};
const levelName = (l) => safeText(l.name, l).replace(/^\d+\s*[·.:)-]\s*/, '');
const STATUS_TIP = {
  verified: 'Verified: confirmed by two or more independent sources.',
  convention: 'Convention: widely taught; sources agree on the shape.',
  experimental: 'Experimental: not confirmed by a source. Read the note.',
  generic: 'Generic: a plain exercise, not tied to a named method.',
};
function chip(el, status) {
  el.className = 'stchip st-' + status; el.textContent = status; el.title = STATUS_TIP[status] ?? '';
}

const plans = new Map();
const getPlan = (keyId, level) => {
  const k = keyId + ':' + level;
  if (!plans.has(k)) plans.set(k, buildPlan(song.events, keyById(keyId), level));
  return plans.get(k);
};

// ---------------- components ----------------
const keyboard = new Keyboard($('kbd'), { low: 24, high: 95 });
const chart = new Chart($('chart'), $('zmap'), song, { onBar: (b) => jumpToBar(b) });
chart.topOffset = () => $('sticky').offsetHeight + 8;
new ResizeObserver(() => document.documentElement.style.setProperty('--sticky-h', $('sticky').offsetHeight + 'px')).observe($('sticky'));

const beatEls = Array.from({ length: song.bpb }, (_, i) => { const e = document.createElement('i'); e.textContent = String(i + 1); $('beats').append(e); return e; });

const transport = new Transport({
  bpm: S.bpm, countIn: S.countIn, beatsPerBar: song.bpb,
  loop: { start: 0, end: song.totalBeats, enabled: true },
  onSchedule(beat, when) {
    // a queued key change starts exactly on a bar line
    if (beat >= 0 && beat % song.bpb === 0 && S.pendingKey) { S.keyId = S.pendingKey; S.pendingKey = null; S.appliedBar = S.pendingBar; S.pendingBar = null; }
    const tag = { keyId: S.keyId };
    if (beat >= 0 && S.hear) {
      const ev = song.eventAtBeat(beat), rel = beat - ev.beat0;
      for (const sh of getPlan(S.keyId, S.level)[ev.idx].shapes)
        if (Math.abs(sh.from - rel) < 1e-6) transport.playNotes(sh.notes.map((n) => n.midi), when, (sh.to - sh.from) * transport.spb);
    }
    return tag;
  },
  onBeat(e) {
    if (e.beat < 0) { showCountIn(song.bpb + 1 - e.count); return; }
    if (document.body.classList.contains('countin')) showCountIn(0);
    if (e.tag && e.tag.keyId !== S.uiKeyId) { S.uiKeyId = e.tag.keyId; applyKeyUi(); }
    render();
  },
  onWrap() {
    if (S.keyMode !== 'fixed' && S.loopMode === 'chorus' && !S.pendingKey) {
      const next = chorusNextKey(true);
      if (next !== S.keyId) { S.keyId = next; S.appliedBar = transport.loop.start / song.bpb + 1; }
    }
  },
  onEnd() { setPlayUi(false); render(); },
});

// ---------------- helpers ----------------
function chorusNextKey(consume) {
  const pc = pcOf(keyById(S.keyId));
  if (S.keyMode === 'fourths') return ID_BY_PC[(pc + 5) % 12];
  if (S.keyMode === 'semitone') return ID_BY_PC[(pc + 1) % 12];
  if (S.keyMode === 'random') {
    if (S.randNext == null || S.randNext === S.keyId) S.randNext = ID_BY_PC[(pc + 1 + Math.floor(Math.random() * 11)) % 12];
    const r = S.randNext; if (consume) S.randNext = null; return r;
  }
  return S.keyId;
}
function shapeAt(plan, beat) {
  const ev = song.eventAtBeat(beat);
  const rel = beat - ev.beat0;
  const p = plan[ev.idx];
  let idx = p.shapes.findIndex((s) => rel >= s.from - 1e-6 && rel < s.to - 1e-6);
  if (idx < 0) idx = p.shapes.length - 1;
  return { ev, p, idx, s: p.shapes[idx] };
}
/** What comes next: the next shape of this chord, or the first shape of the next chord (in the key it will be played in). */
function nextInfo(plan, beat) {
  const cur = shapeAt(plan, beat);
  if (cur.idx < cur.p.shapes.length - 1) return { ev: cur.ev, shape: cur.p.shapes[cur.idx + 1], same: true, keyId: S.uiKeyId };
  const L = transport.loop;
  let nx = song.events[cur.ev.idx + 1];
  if (!nx || nx.beat0 >= L.end) { if (!L.enabled) return null; nx = song.eventAtBeat(L.start); }
  let keyId = S.uiKeyId;
  if (nx.bar !== cur.ev.bar) {
    if (S.pendingKey) keyId = S.pendingKey;
    else if (S.keyId !== S.uiKeyId) keyId = S.keyId;
    else if (nx.beat0 <= cur.ev.beat0 && S.keyMode !== 'fixed' && S.loopMode === 'chorus') keyId = chorusNextKey(false);
  }
  return { ev: nx, shape: getPlan(keyId, S.level)[nx.idx].shapes[0], same: false, keyId };
}
function melodyNotes(beat) {
  const sh = shiftFor(song, keyById(S.uiKeyId));
  return melody.filter((n) => beat >= n.at - 1e-6 && beat < n.at + n.dur - 1e-6).map((n) => ({ midi: n.midi + sh, role: 'M' }));
}
/** Bar number (1-based) where a key change requested now will start. */
function nextBarLine() {
  const L = transport.loop, bpb = song.bpb;
  let nb = transport.nextBeat ?? transport.pos;
  if (nb >= L.end) nb = L.enabled ? L.start : 0;
  let bar = nb % bpb === 0 ? nb / bpb + 1 : Math.floor(nb / bpb) + 2;
  if (L.enabled && (bar - 1) * bpb >= L.end) bar = L.start / bpb + 1;
  return bar > song.barCount ? 1 : bar;
}

function computeLoop(bar) {
  const bpb = song.bpb;
  let r = { start: 0, end: song.totalBeats }, enabled = true;
  if (S.loopMode === 'section') { const s = song.sectionOf(bar); r = { start: (s.start - 1) * bpb, end: s.end * bpb }; }
  else if (S.loopMode === 'zone') { const z = song.zoneOf(bar); r = { start: (z.start - 1) * bpb, end: z.end * bpb }; }
  else if (S.loopMode === 'group') {
    const g = song.groupOf(bar) ?? song.groups.find((x) => x.start > bar) ?? song.zoneOf(bar);
    r = { start: (g.start - 1) * bpb, end: g.end * bpb };
  } else if (S.loopMode === 'off') enabled = false;
  transport.loop = { ...r, enabled };
}

function jumpToBar(bar) {
  computeLoop(bar);
  transport.seek((bar - 1) * song.bpb);
  render();
}

// ---------------- rendering ----------------
let lastAnnounce = '', lastZoneId = null;
const rolesInOrder = ['R', '3', '5', '7', '9', '13'];
function pills(el, shape) {
  el.textContent = '';
  for (const n of shape.notes) {
    const p = document.createElement('span'); p.className = 'pill role-' + n.role;
    const sw = document.createElement('i'); const b = document.createElement('b'); b.textContent = noteLabel(n);
    p.append(sw, b, document.createTextNode(dn(n)));
    el.append(p);
  }
}

function paintBeats(idx, state) { // state: 'play' | 'idle' | 'count'
  beatEls.forEach((e, i) => {
    e.classList.toggle('on', i === idx && state !== 'count');
    e.classList.toggle('cnt', state === 'count' && i <= idx);
    e.classList.toggle('idle', state === 'idle' && i === idx);
  });
}
function showCountIn(n) {
  document.body.classList.toggle('countin', n > 0);
  $('bigcount').textContent = n > 0 ? String(n) : '';
  if (n > 0) { paintBeats(n - 1, 'count'); $('barinfo').textContent = 'Count-in'; }
}

function render() {
  const key = keyById(S.uiKeyId);
  const beat = transport.pos;
  const plan = getPlan(S.uiKeyId, S.level);
  const { ev, s, idx } = shapeAt(plan, beat);
  const nx = S.preview ? nextInfo(plan, beat) : null;
  const nowMidis = new Set(s.notes.map((n) => n.midi));
  const mel = S.melodyOn && hasMelody() ? melodyNotes(beat) : [];
  keyboard.update({ now: s.notes, next: nx ? nx.shape.notes.filter((n) => !nowMidis.has(n.midi)) : [], pressed: S.pressed, melody: mel });
  const nextEv = nextInfo(plan, beat)?.ev ?? null;
  chart.setBeat(beat, ev, nextEv, transport.playing);

  // chord + Roman numeral (owner's reading first, alternative smaller)
  const name = chart.chordName(ev);
  setChordText($('chordname'), name);
  $('chordrn').textContent = ev.rn ?? '';
  $('chordrnalt').textContent = ev.rnAlt ? 'also ' + ev.rnAlt : '';
  // small tags: shell / voicing type / notes below the keyboard
  const tags = $('tags'); tags.textContent = '';
  const addTag = (t, cls = '') => { const e = document.createElement('span'); e.className = 'tag ' + cls; e.textContent = t; tags.append(e); };
  if (s.shell) {
    const lab = { 5: '5th', 3: '3rd', 7: '7th', 9: '9th', R: 'root' };
    const om = (s.omitted ?? []).map((o) => lab[o] ?? o);
    addTag(om.length ? 'shell, omits ' + om.join(' + ') : 'shell shape');
  }
  if (s.voicing === 'A' || s.voicing === 'B') addTag('Type ' + s.voicing);
  else if (s.voicing === 'dim7') addTag('°7: all four tones');
  const off = s.notes.filter((n) => n.offKeyboard).sort((a, b) => a.midi - b.midi)[0];
  if (off) addTag(`${off.midi < 60 ? '↓' : '↑'} ${dn(off)}${Math.floor(off.midi / 12) - 1} off keyboard: use octave ${off.midi < 60 ? '↓' : '↑'}`, 'off');
  tags.hidden = !tags.children.length;

  // queued key change (shown in the key-center line, never over the keyboard)
  let chipKey = null, chipBar = null;
  if (S.pendingKey) { chipKey = S.pendingKey; chipBar = S.pendingBar; }
  else if (S.keyId !== S.uiKeyId) { chipKey = S.keyId; chipBar = S.appliedBar; }
  else if (transport.playing && S.keyMode !== 'fixed' && S.loopMode === 'chorus' && ev.bar > song.barCount - 4) { chipKey = chorusNextKey(false); chipBar = transport.loop.start / song.bpb + 1; }
  if (chipKey === S.uiKeyId) chipKey = null;

  // key-center line, with a one-bar warning before it changes
  const z = ev.zone, zn = zoneName(z, key);
  const zl = $('zoneline'); zl.textContent = '';
  const sw = document.createElement('i'); sw.style.background = z.color;
  let cue = null;
  if (transport.playing) {
    let nb = ev.bar + 1;
    if (transport.loop.enabled && (nb - 1) * song.bpb >= transport.loop.end) nb = transport.loop.start / song.bpb + 1;
    if (ev.bar === z.end && nb <= song.barCount && song.zoneOf(nb) !== z) cue = song.zoneOf(nb);
    else if (ev.bar === z.end && nb > song.barCount && transport.loop.enabled && transport.loop.start === 0 && song.zoneOf(1) !== z) cue = song.zoneOf(1);
  }
  if (chipKey) {
    zl.classList.add('cue');
    zl.append(document.createTextNode(`Next key: ${keyLabel(keyById(chipKey))} at bar ${chipBar ?? 1}`));
  } else if (cue) {
    zl.classList.add('cue');
    const c = document.createElement('i'); c.style.background = cue.color;
    zl.append(c, document.createTextNode(`Next: ${zoneName(cue, key)} major`));
  } else {
    zl.classList.remove('cue');
    zl.append(sw, document.createTextNode(`${zn} major`));
    if (ev.group) zl.append(document.createTextNode(' · ' + groupLabel(song, ev.group, key)));
  }

  // NEXT box
  const nb = $('nextbox');
  if (nx) {
    const nk = keyById(nx.keyId);
    setChordText($('nextname'), chordNameIn(nx.ev, nk));
    $('nextrn').textContent = nx.same ? 'same chord' : (nx.ev.rn ?? '');
    pills($('nextshape'), nx.shape);
    nb.classList.remove('none');
  } else {
    $('nextname').textContent = S.preview ? 'end' : '—'; $('nextrn').textContent = ''; $('nextshape').textContent = '';
    nb.classList.toggle('none', true);
  }

  // beats
  if (!document.body.classList.contains('countin')) {
    paintBeats(Math.floor(beat % song.bpb), transport.playing ? 'play' : 'idle');
    $('barinfo').textContent = `Bar ${ev.bar}`;
  }

  // zone-boundary flash handled via chart.onZoneChange
  lastZoneId = z.id;

  // did the player match the shape?
  const need = new Set(s.notes.map((n) => n.midi % 12));
  const have = new Set([...S.pressed].map((m) => m % 12));
  const ok = S.pressed.size > 0 && [...need].every((p) => have.has(p));
  $('nowcard').classList.toggle('match', ok);

  // optional screen-reader announcement, only when the chord/shape changes
  if (S.announce) {
    const msg = `Bar ${ev.bar}: ${name}. Play ${s.notes.map((n) => noteLabel(n) + ' ' + dn(n)).join(', ')}`;
    if (msg !== lastAnnounce) { lastAnnounce = msg; $('announcer').textContent = msg; }
  }
}

function applyKeyUi() {
  const key = keyById(S.uiKeyId);
  keyboard.reset();
  chart.setKey(key);
  $('key').value = S.pendingKey ?? S.keyId;
  document.title = `My Jazz Hands: ${song.title} in ${keyLabel(key)}`;
}

function setPlayUi(on) {
  $('play').setAttribute('aria-label', on ? 'Pause' : 'Play');
  $('play').querySelector('use').setAttribute('href', on ? '#i-pause' : '#i-play');
  $('play').querySelector('.lbl').textContent = on ? 'Pause' : 'Play';
  document.body.classList.toggle('playing', on);
  if (!on) showCountIn(0);
}

// ---------------- controls ----------------
function selectKey(id) {
  if (!transport.playing) {
    S.keyId = S.uiKeyId = id; S.pendingKey = null; applyKeyUi(); render();
  } else if (id === S.keyId && !S.pendingKey) {
    // nothing to do
  } else if (id === S.keyId) { S.pendingKey = null; }
  else { S.pendingKey = id; S.pendingBar = nextBarLine(); }
  S.startKey = id; store.set('key', id);
  $('key').value = id;
  if (transport.playing) render();
}
const targetKeyPc = () => pcOf(keyById(S.pendingKey ?? S.keyId));
const shiftKey = (d) => selectKey(ID_BY_PC[(targetKeyPc() + d + 12) % 12]);

KEYS.forEach((k) => { const o = document.createElement('option'); o.value = k.id; o.textContent = keyLabel(k); $('key').append(o); });
$('key').addEventListener('change', (e) => selectKey(e.target.value));
$('keyup').addEventListener('click', () => shiftKey(1));
$('keydown').addEventListener('click', () => shiftKey(-1));
$('key4').addEventListener('click', () => shiftKey(5));

// level stepper + menu
function setLevel(i) {
  i = (i + LV.length) % LV.length;
  S.level = LV[i].id; store.set('levelId', S.level);
  keyboard.reset();
  paintLevel(); render();
}
function paintLevel() {
  const l = curLevel(), i = levelIndex();
  $('levelnum').textContent = `${i + 1}/${LV.length}`;
  $('levelname').textContent = levelName(l);
  chip($('levelchip'), l.status);
  const why = safeText(l.why, l), note = noteText(l);
  $('levelface').setAttribute('aria-label', `Level ${i + 1} of ${LV.length}: ${levelName(l)}, ${l.status}. Choose a level.`);
  $('levelwhy').textContent = why;
  $('levelface').title = why;
  // caption: the level's note is on screen for ANY level that has one (always in full for experimental levels)
  const cap = $('levelcap'), exp = l.status === 'experimental';
  cap.hidden = !note; cap.dataset.full = exp ? '1' : '';
  chip($('capchip'), l.status);
  $('capnote').textContent = note;
  $('capmore').hidden = exp; $('capmore').setAttribute('aria-expanded', 'false');
  $('capfull').hidden = true;
  $('capfulltext').textContent = [why, note].filter(Boolean).join(' ');
  document.body.classList.toggle('cap', !cap.hidden);
  document.body.classList.toggle('exp', exp && !cap.hidden);
  // menu
  const m = $('levelmenu'); m.textContent = '';
  LV.forEach((lv, k) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'lm' + (k === i ? ' sel' : '');
    const top = document.createElement('span'); top.className = 'lmtop';
    const nm = document.createElement('span'); nm.className = 'lmname'; nm.textContent = `${k + 1}  ${levelName(lv)}`;
    const c = document.createElement('span'); chip(c, lv.status);
    top.append(nm, c);
    const w = document.createElement('span'); w.className = 'lmwhy'; w.textContent = safeText(lv.why, lv);
    b.append(top, w);
    const nt = noteText(lv);
    if (nt) { const n = document.createElement('span'); n.className = 'lmnote'; n.textContent = nt; b.append(n); }
    b.addEventListener('click', () => { closePops(); setLevel(k); if (lastInput === 'kbd') $('levelface').focus(); });
    m.append(b);
  });
}
$('capmore').addEventListener('click', () => { const o = $('capfull').hidden; $('capfull').hidden = !o; $('capmore').setAttribute('aria-expanded', String(o)); closePops('capfull'); });
$('levelprev').addEventListener('click', () => setLevel(levelIndex() - 1));
$('levelnext').addEventListener('click', () => setLevel(levelIndex() + 1));

// tempo
function setBpm(v) {
  v = Math.max(30, Math.min(260, Math.round(v) || 80));
  S.bpm = transport.bpm = v;
  for (const id of ['bpm', 'bpm2', 'bpmnum']) $(id).value = v;
  store.set('bpm', v);
}
$('bpm').addEventListener('input', (e) => setBpm(Number(e.target.value)));
$('bpm2').addEventListener('input', (e) => setBpm(Number(e.target.value)));
$('bpmnum').addEventListener('change', (e) => setBpm(Number(e.target.value)));
$('bpmdown').addEventListener('click', () => setBpm(S.bpm - 5));
$('bpmup').addEventListener('click', () => setBpm(S.bpm + 5));

// loop
function setLoopMode(m) {
  S.loopMode = m; store.set('loop', m);
  const bar = song.barOfBeat(transport.pos);
  computeLoop(bar);
  const L = transport.loop;
  if (L.enabled && (transport.pos < L.start || transport.pos >= L.end)) { transport.seek(L.start); }
  paintLoop(); render();
}
function paintLoop() {
  document.querySelectorAll('#loopchips .chip').forEach((c) => {
    const on = c.dataset.loop === S.loopMode; c.classList.toggle('on', on); c.setAttribute('aria-pressed', String(on));
  });
  $('loop').value = S.loopMode;
}
document.querySelectorAll('#loopchips .chip').forEach((c) => { c.removeAttribute('role'); c.removeAttribute('aria-checked'); c.addEventListener('click', () => setLoopMode(c.dataset.loop)); });
$('loop').addEventListener('change', (e) => setLoopMode(e.target.value));
for (const id of ['keymode', 'keymode2']) $(id).addEventListener('change', (e) => { S.keyMode = e.target.value; S.randNext = null; store.set('keyMode', S.keyMode); $('keymode').value = $('keymode2').value = S.keyMode; render(); });

// toggles
const bind = (id, k, after) => { $(id).checked = S[k]; $(id).addEventListener('change', (e) => { S[k] = e.target.checked; store.set(k, S[k]); after?.(); }); };
bind('countin', 'countIn', () => { transport.countIn = S.countIn; });
bind('click', 'click', () => { transport.clickOn = S.click; });
bind('hear', 'hear');
bind('rn', 'rn', () => chart.showRN(S.rn));
bind('preview', 'preview', render);
bind('melodyon', 'melodyOn', render);
bind('announce', 'announce', () => { lastAnnounce = ''; if (!S.announce) $('announcer').textContent = ''; else render(); });
bind('qwerty', 'qwerty', () => { midi.qwertyOn = S.qwerty; });
const toggle = (k, id, after) => { S[k] = !S[k]; store.set(k, S[k]); $(id).checked = S[k]; after?.(); };

$('play').addEventListener('click', togglePlay);
$('stop').addEventListener('click', stopAll);

// photo: docked beside the chart on wide windows, new tab otherwise (it can never hide the playhead)
const wideMq = window.matchMedia('(min-width: 1100px)');
$('photoimg').src = song.image || '';
if (!song.image) { $('photobtn').style.display = 'none'; $('photo').style.display = 'none'; } // public build ships without the chart photo
function paintPhotoBtn() {
  $('photobtntxt').textContent = !wideMq.matches ? 'Open the chart photo in a new tab' : document.body.classList.contains('photo-open') ? 'Hide the chart photo' : 'Show the chart photo beside the chart';
}
$('photobtn').addEventListener('click', () => {
  if (!wideMq.matches) { window.open(song.image, '_blank', 'noopener'); return; }
  document.body.classList.toggle('photo-open'); paintPhotoBtn();
});
$('photoclose').addEventListener('click', () => { document.body.classList.remove('photo-open'); paintPhotoBtn(); });
wideMq.addEventListener('change', paintPhotoBtn);

function togglePlay() {
  if (transport.playing) { transport.pause(); setPlayUi(false); render(); }
  else { computeLoop(song.barOfBeat(transport.pos)); transport.start(); setPlayUi(true); }
}
function stopAll() {
  transport.stop(); transport.pos = 0; setPlayUi(false);
  S.pendingKey = null; S.randNext = null; S.keyId = S.startKey;
  computeLoop(1);
  S.uiKeyId = S.keyId; applyKeyUi(); render();
}

// ---------------- popovers ----------------
const POPS = [['morebtn', 'settings'], ['helpbtn', 'help'], ['levelface', 'levelmenu']];
let opener = null;
function closePops(except, returnFocus) {
  for (const [b, p] of POPS) { if (p === except) continue; $(p).hidden = true; $(b).setAttribute('aria-expanded', 'false'); }
  if (except !== 'capfull') { $('capfull').hidden = true; $('capmore').setAttribute('aria-expanded', 'false'); }
  if (returnFocus && opener && !except) { opener.focus(); opener = null; }
}
const anyPop = () => POPS.some(([, p]) => !$(p).hidden) || !$('capfull').hidden;
function togglePop(id) {
  const [b] = POPS.find(([, p]) => p === id);
  const open = $(id).hidden;
  if (!open) { closePops(undefined, true); return; }
  closePops(id);
  opener = $(b);
  $(id).hidden = false; $(b).setAttribute('aria-expanded', 'true'); $(id).scrollTop = 0;
  if (!$(id).hasAttribute('tabindex')) $(id).tabIndex = -1;
  const f = $(id).querySelector('.sel, input, select, button') ?? $(id);
  f.focus({ preventScroll: true });
  if (id === 'levelmenu') f.scrollIntoView?.({ block: 'nearest' });
}
for (const [b, p] of POPS) $(b).addEventListener('click', () => togglePop(p));
document.addEventListener('pointerdown', (e) => {
  if (!anyPop()) return;
  if (e.target.closest('.pop') || e.target.closest('#capmore') || POPS.some(([b]) => e.target.closest('#' + b))) return;
  closePops();
});

// ---------------- keyboard shortcuts ----------------
const SHORTCUTS = [
  ['Space', 'Play / pause (when no control is focused)'], ['Esc', 'Close a panel, else stop and return to bar 1'], ['[  ]', 'Tempo −5 / +5'],
  ['↑  ↓', 'Key up / down a semitone'], ['→  ←', 'Key up / down a fourth'], ['N  ⇧N', 'Next / previous key by a fourth'],
  ['L', 'Cycle loop: tune, section, key center, ii–V–I, once'], ['1–9', 'Pick a level by its position in the list'],
  ['C', 'Count-in on / off'], ['M', 'Metronome click on / off'], ['H', 'Hear the chord shapes on / off'], ['R', 'Roman numerals on / off'], ['?', 'This help'],
];
for (const [k, t] of SHORTCUTS) {
  const dt = document.createElement('dt'); dt.textContent = k; const dd = document.createElement('dd'); dd.textContent = t;
  $('shortcuts').append(dt, dd);
}
const LEGEND = [['R', '1'], ['3', '♭3 · 3'], ['5', '5'], ['7', '♭7 · 7'], ['9', '9'], ['13', '13']];
function paintLegend() {
  for (const host of [$('legend'), $('helplegend')]) {
    host.textContent = '';
    const items = LEGEND.concat(hasMelody() ? [['M', 'melody']] : []);
    for (const [role, text] of items) {
      const it = document.createElement('span'); it.className = 'lg lg-' + role;
      const sw = document.createElement('i'); sw.className = 'sw'; it.append(sw, document.createTextNode(text)); host.append(it);
    }
  }
  $('helpnote').textContent = 'Every coloured key also carries its interval and note name. Root = small square on top.' + (hasMelody() ? ' Melody = ring.' : '')
    + ' Dashed double outline = next chord. Dot = you are pressing it. ✕ = a note that is not in the shape. Bold C4 is middle C.';
}

let lastInput = 'kbd';
document.addEventListener('pointerdown', () => { lastInput = 'ptr'; }, true);
window.addEventListener('keydown', () => { lastInput = 'kbd'; }, true);
// mouse users: don't leave focus on a control, so Space means play/pause. Keyboard activation keeps focus.
document.addEventListener('click', (e) => {
  const b = e.target.closest?.('button'); if (b && e.detail > 0 && !b.closest('.pop') && b.id !== 'capmore') b.blur();
});
document.addEventListener('change', (e) => {
  const t = e.target; if (lastInput === 'ptr' && (t.tagName === 'SELECT' || t.type === 'range') && !t.closest('.pop')) t.blur();
});
document.addEventListener('pointerup', (e) => { if (e.target.type === 'range' && !e.target.closest('.pop')) e.target.blur(); });
$('bpmnum').addEventListener('keydown', (e) => { if (e.key === 'Enter') e.target.blur(); });

const INTERACTIVE = 'button, input, select, textarea, summary, a[href], [role=button], [role=menuitem], [role=checkbox], [contenteditable=""], [contenteditable=true]';
window.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const t = e.target, tag = t.tagName, k = e.key;
  const typing = tag === 'TEXTAREA' || (tag === 'INPUT' && /^(text|number|search|email|url|tel|password)$/.test(t.type));
  if (k === 'Escape') {
    if (anyPop()) { closePops(undefined, true); return; }
    if (typing) { t.blur(); return; }
    stopAll(); return;
  }
  if (typing) return;
  // Space, arrows and letters belong to a focused control (button, checkbox, select, slider, chart bar ...)
  const interactive = !!t.closest?.(INTERACTIVE);
  if (k === ' ') { if (interactive) return; e.preventDefault(); if (!e.repeat) togglePlay(); return; }
  if (k === '[') { setBpm(S.bpm - 5); return; }
  if (k === ']') { setBpm(S.bpm + 5); return; }
  if (/^[1-9]$/.test(k)) { if (tag !== 'SELECT' && Number(k) <= LV.length) setLevel(Number(k) - 1); return; }
  if (k === '?') { togglePop('help'); return; }
  if (interactive) return;
  if (k === 'ArrowRight') { e.preventDefault(); shiftKey(5); return; }
  if (k === 'ArrowLeft') { e.preventDefault(); shiftKey(7); return; }
  if (k === 'ArrowUp') { e.preventDefault(); shiftKey(1); return; }
  if (k === 'ArrowDown') { e.preventDefault(); shiftKey(-1); return; }
  if (S.qwerty) return;                       // computer-key piano owns the letters
  const lk = k.toLowerCase();
  if (lk === 'n') shiftKey(k === 'N' ? 7 : 5);
  else if (lk === 'l') setLoopMode(LOOP_ORDER[(LOOP_ORDER.indexOf(S.loopMode) + 1) % LOOP_ORDER.length]);
  else if (lk === 'c') toggle('countIn', 'countin', () => { transport.countIn = S.countIn; });
  else if (lk === 'm') toggle('click', 'click', () => { transport.clickOn = S.click; });
  else if (lk === 'h') toggle('hear', 'hear');
  else if (lk === 'r') toggle('rn', 'rn', () => chart.showRN(S.rn));
});

// ---------------- zone-change flash ----------------
chart.onZoneChange = (z) => {
  if (!transport.playing) return;
  const f = $('zflash'); f.style.background = z.color;
  f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
  const st = $('sticky'); st.style.setProperty('--zf', z.color); st.classList.add('zchange');
  clearTimeout(chart._zt); chart._zt = setTimeout(() => st.classList.remove('zchange'), 1300);
};

// ---------------- MIDI + melody recording ----------------
const recStarts = new Map();
const q05 = (x) => Math.round(x * 2) / 2;
function onNote(m, down, vel, src) {
  if (!down && !S.pressed.has(m)) return;
  if (down) S.pressed.add(m); else S.pressed.delete(m);
  if (down && src === 'qwerty') transport.playNotes([m], transport.ensureCtx().currentTime, 0.7, 0.16);
  if (S.rec && transport.playing && transport.last && transport.last.beat >= 0) {
    const sh = shiftFor(song, keyById(S.uiKeyId));
    const x = transport.beatNow();
    if (down) recStarts.set(m, q05(Math.min(x, song.totalBeats - 0.5)));
    else if (recStarts.has(m)) {
      const at = recStarts.get(m); recStarts.delete(m);
      let dur = q05(x - at); if (!(dur >= 0.5)) dur = 0.5;
      melody = melody.filter((n) => Math.abs(n.at - at) > 1e-6);
      melody.push({ at, midi: m - sh, dur });
      melody.sort((a, b) => a.at - b.at);
      store.set('melody.' + song.id, melody);
      updateMelStatus();
    }
  }
  render();
}
const midi = new MidiIn({
  onNote: (m, d, v) => onNote(m, d, v, midi.lastSrc),
  onStatus(msg, inputs, sel) {
    $('midistatus').textContent = msg || (inputs.length ? `Listening to ${inputs.find((i) => i.id === sel)?.name}` : '');
    const s = $('midisel'); s.textContent = '';
    inputs.forEach((i) => { const o = document.createElement('option'); o.value = i.id; o.textContent = i.name; if (i.id === sel) o.selected = true; s.append(o); });
  },
});
const origQ = midi._qwerty.bind(midi);
midi._qwerty = (e, down) => { midi.lastSrc = 'qwerty'; origQ(e, down); midi.lastSrc = 'midi'; };
midi.lastSrc = 'midi';
midi.qwertyOn = S.qwerty;
$('midisel').addEventListener('change', (e) => midi.select(e.target.value));
midi.init();

function updateMelStatus() {
  $('melstatus').textContent = melody.length ? `${melody.length} melody notes stored` : 'No melody yet.';
  $('melrow').hidden = !hasMelody();
  paintLegend(); paintLevel();
}
$('rec').addEventListener('click', () => {
  S.rec = !S.rec; $('rec').textContent = S.rec ? 'Stop recording' : 'Record melody'; $('rec').classList.toggle('recording', S.rec);
  if (S.rec) { S.melodyOn = true; $('melodyon').checked = true; }
});
$('melcopy').addEventListener('click', async () => {
  const out = melody.map((n) => ({ bar: Math.floor(n.at / song.bpb) + 1, beat: (n.at % song.bpb) + 1, midi: n.midi, dur: n.dur }));
  const txt = JSON.stringify(out);
  try { await navigator.clipboard.writeText(txt); $('melstatus').textContent = 'Melody JSON copied (in the song key, A♭).'; }
  catch { window.prompt('Copy melody JSON:', txt); }
});
$('melclear').addEventListener('click', () => { if (confirm('Clear the stored melody?')) { melody = []; store.set('melody.' + song.id, melody); updateMelStatus(); render(); } });

// ---------------- init ----------------
$('songtitle').textContent = `${song.title} · ${song.composer}`;
$('keymode').value = $('keymode2').value = S.keyMode;
chart.showRN(S.rn);
setBpm(S.bpm);
applyKeyUi();
paintLoop();
computeLoop(1);
updateMelStatus();
paintPhotoBtn();
render();
window.mjh = { S, song, transport, getPlan, render, keyboard, chart, LV };
