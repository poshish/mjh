import { KEYS, keyById, keyLabel, pcOf, noteName, midiName, melodyName, zoneKeyOf } from './theory.js';
const dn = (n) => noteName(n.display ?? n.name);   // key labels use the single-accidental `display` spelling when the engine gives one
import { loadSong, zoneName, zoneTonicPc, shiftFor, chordNameIn, groupChords, groupMode, groupRoles, groupTarget, groupEvents, guideTones, centerMove } from './song.js';
import { buildPlan, LEVELS, LEVEL, displayNote, RANGE } from './voicing.js';
import { matchState } from './match.js';
import { Transport } from './transport.js';
import { Keyboard, noteLabel } from './keyboard.js';
import { Chart, setChordText, groupLabel } from './chart.js';
import { MidiIn } from './midi.js';
import { selectMelodySource, chartMelody, notesInBeat, isOwn } from './melody-source.js';
import { twoHandAt, leftHandShell, leftHandReachability, sliderRange } from './two-hand.js';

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
  clickVol: store.get('clickVol', 50, Number.isInteger),
  swing: store.get('swing', 0, Number.isInteger),
  triplet: store.get('triplet', false, isBool),
  hear: store.get('hear', false, isBool),
  rn: store.get('rn', true, isBool),
  exactOctave: store.get('exactOctave', false, isBool),   // expert: a chord tone in another octave counts as wrong
  preview: store.get('preview', true, isBool),
  melodyOn: store.get('melodyExplicit', false, isBool) ? store.get('melodyOn', true, isBool) : true,   // on unless the learner turned it off
  hearMelody: store.get('hearMelody', true, isBool),
  melodyOctave: store.get('melodyOctave', 0, (v) => [0, 1].includes(v)),
  melodyFrom: store.get('melodyFrom', 'chart', (v) => ['chart', 'take'].includes(v)),
  announce: store.get('announce', false, isBool),
  qwerty: store.get('qwerty', false, isBool),
  twoHand: store.get('twoHand', false, isBool),
  lhInterval: store.get('lhInterval', '3', (v) => ['R', '3', '5', '7'].includes(v)),
  refaceSlider: store.get('refaceSlider', 0, (v) => Number.isInteger(v) && v >= -2 && v <= 2),
  rec: false,
  pressed: new Set(),
};
S.uiKeyId = S.startKey = S.keyId;
if (!KEYS.some((k) => k.id === S.keyId)) S.keyId = S.uiKeyId = song.key;
if (!LOOP_ORDER.includes(S.loopMode)) S.loopMode = 'chorus';

const okMel = (v) => Array.isArray(v) && v.every((n) => n && Number.isFinite(n.at) && Number.isFinite(n.midi) && Number.isFinite(n.dur));
let take = store.get('melody.' + song.id, [], okMel);
/* The tune read from the learner's own chart. The Melody page leaves it in this browser; on the owner's computer a private file
   (melody/local/, never published) provides it before that page has been opened. The public build contains no melody. */
const onThisComputer = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const MELODY_PAGE = document.getElementById('navmelody').getAttribute('href');
let chartFile = globalThis.MJH_MELODY ?? null;
if (onThisComputer && !chartFile) { try { const r = await fetch('melody/local/melody.json'); if (r.ok) chartFile = await r.json(); } catch { /* none here */ } }
let chartInfo = null;
function chartNotes() {
  for (const d of [store.get('scoreMelody', null), chartFile]) { const n = chartMelody(d, song.id, song.totalBeats); if (n.length) { chartInfo = d; return n; } }
  chartInfo = null; return [];
}
/** Chart reading first, unless the learner chose their take. The app's own transcription only if it passed its full review. */
function pickMelody() {
  const chart = chartNotes(), own = S.melodyFrom === 'take' && take.length ? take : chart.length ? chart : take;
  return selectMelodySource(song, own);
}
let melody = pickMelody();
const melName = (n) => { const key = keyById(S.uiKeyId), z = song.eventAtBeat(n.at).zone.center; return melodyName(n, zoneKeyOf(song.songKey, z), zoneKeyOf(key, z), n.midi + shiftFor(song, key)); };   // spelled as printed, and moved with the key center it sits in
const hasMelody = () => melody.length > 0;
const melodyKind = () => (isOwn(melody) ? melody[0].conf : hasMelody() ? 'reviewed' : 'none');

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
const keyboard = new Keyboard($('kbd'), { edgeL: $('kedgeL'), edgeR: $('kedgeR') });
const chart = new Chart($('chart'), $('zmap'), song, { onBar: (b) => jumpToBar(b) });
/* What stays in view while the chart scrolls: the whole header, or only the stage on a narrow screen (system/3-frame.css). */
const pinned = () => [$('sticky'), document.querySelector('.stage')].find((e) => getComputedStyle(e).position === 'sticky' && getComputedStyle(e).display !== 'contents');
chart.topOffset = () => (pinned()?.offsetHeight ?? 0) + 8;
new ResizeObserver(() => document.documentElement.style.setProperty('--sticky-h', (pinned()?.offsetHeight ?? 0) + 'px')).observe($('sticky'));

const beatEls = Array.from({ length: song.bpb }, (_, i) => { const e = document.createElement('i'); e.textContent = String(i + 1); $('beats').append(e); return e; });

let lastMelBeat = -2, offBeat = 0, offTimers = [];   // offBeat: how far into the beat the shown melody note starts
/** Redraw between beats too, so eighth notes and triplets show when they sound. */
function followOffBeats(beat) {
  offTimers.forEach(clearTimeout); offBeat = 0;
  offTimers = !S.melodyOn ? [] : melody.filter((n) => n.at > beat + 1e-6 && n.at < beat + 1 - 1e-6).map((n) => setTimeout(() => { if (transport.playing && transport.pos === beat) { offBeat = n.at - beat; render(); } }, (n.at - beat) * transport.spb * 1000));
}
const chordVol = (n) => 0.2 / Math.sqrt(Math.max(1, n));   // the whole chord stays just under the melody, however many notes it has
const transport = new Transport({
  bpm: S.bpm, countIn: S.countIn, beatsPerBar: song.bpb, clickVol: S.clickVol / 100, swing: S.swing / 100, subdiv: S.swing > 0, triplet: S.triplet,
  loop: { start: 0, end: song.totalBeats, enabled: true },
  onSchedule(beat, when) {
    // a queued key change starts exactly on a bar line
    if (beat >= 0 && beat % song.bpb === 0 && S.pendingKey) { S.keyId = S.pendingKey; S.pendingKey = null; S.appliedBar = S.pendingBar; S.pendingBar = null; }
    const tag = { keyId: S.keyId };
    if (beat >= 0 && S.hear) {
      const ev = song.eventAtBeat(beat), rel = beat - ev.beat0;
      if (S.twoHand) {
        if (rel === 0) transport.playNotes(leftHandShell(ev, keyById(S.keyId), S.lhInterval).map((n) => n.midi), when, ev.beats * transport.spb, chordVol(1 + (S.lhInterval !== 'R')));
      } else for (const sh of getPlan(S.keyId, S.level)[ev.idx].shapes)
        if (Math.abs(sh.from - rel) < 1e-6) transport.playNotes(sh.notes.map((n) => n.midi), when, (sh.to - sh.from) * transport.spb, chordVol(sh.notes.length));
    }
    if (beat >= 0 && S.melodyOn && S.hearMelody && hasMelody() && !S.rec) {
      const sh = shiftFor(song, keyById(S.keyId)) + 12 * S.melodyOctave;
      for (const n of notesInBeat(melody, beat, transport.loop.end, beat !== lastMelBeat + 1)) transport.playNotes([n.midi + sh], when + n.offset * transport.spb, n.dur * transport.spb, 0.24);
    }
    if (beat >= 0) lastMelBeat = beat;
    return tag;
  },
  onBeat(e) {
    if (e.beat < 0) { showCountIn(song.bpb + 1 - e.count); return; }
    if (document.body.classList.contains('countin')) showCountIn(0);
    if (e.tag && e.tag.keyId !== S.uiKeyId) { S.uiKeyId = e.tag.keyId; applyKeyUi(); }
    followOffBeats(e.beat);
    render();
  },
  onWrap() {
    lastMelBeat = -2;
    if (S.keyMode !== 'fixed' && S.loopMode === 'chorus' && !S.pendingKey) {
      const next = chorusNextKey(true);
      if (next !== S.keyId) { S.keyId = next; S.appliedBar = transport.loop.start / song.bpb + 1; }
    }
    paintKeyCycle();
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
  const sh = shiftFor(song, keyById(S.uiKeyId)) + 12 * S.melodyOctave;
  if (transport.playing) beat += offBeat;
  return melody.filter((n) => beat >= n.at - 1e-6 && beat < n.at + n.dur - 1e-6).map((n) => ({ midi: n.midi + sh, role: 'M', conf: n.conf, name: melName(n) }));
}
/** The whole melody, bar/beat-shaped and shifted into the key currently shown (for the chart's melody lane). */
function melodyForChart() {
  const sh = shiftFor(song, keyById(S.uiKeyId));
  return melody.map((n) => ({ bar: Math.floor(n.at / song.bpb) + 1, beat: (n.at % song.bpb) + 1, dur: n.dur, midi: n.midi + sh, conf: n.conf }));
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
  lastMelBeat = -2; offBeat = 0;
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
    e.classList.toggle('on', i === idx && state === 'play');
    e.classList.toggle('cnt', state === 'count' && i <= idx);
    e.classList.toggle('idle', state === 'idle' && i === idx);
  });
}
function showCountIn(n) {
  document.body.classList.toggle('countin', n > 0);
  $('bigcount').textContent = n > 0 ? String(n) : '';
  if (n > 0) { paintBeats(n - 1, 'count'); $('barinfo').textContent = 'Count-in'; }
}

/** Pitch class the LOWEST pressed note must have, per level (null = octave- and inversion-agnostic). */
function lowestRule(s) {
  const low = [...s.notes].sort((a, b) => a.midi - b.midi)[0];
  if (!low) return null;
  if (S.level === LEVEL.CLOSED) return low.midi % 12;                 // the chosen inversion
  if (S.level === LEVEL.ROOTLESS && low.role === 'R') return low.midi % 12; // the bass root
  return null;
}
const LOWNAME = (s) => { const low = [...s.notes].sort((a, b) => a.midi - b.midi)[0]; return dn(low) + (S.level === LEVEL.ROOTLESS ? ' (the bass)' : ' (the lowest note of the shape)'); };

function render() {
  // Shared Reface register: both the generic-level engine (RANGE, used for root placement and
  // off-keyboard flagging in voicing.js) and the SVG keyboard's drawn window (keyboard.setRange(),
  // below) follow the same S.refaceSlider state, in both ordinary and two-hand mode - see
  // docs/HANDOVER.md's 2026-12-21 addendum on why these must not be two competing ranges.
  Object.assign(RANGE, sliderRange(S.refaceSlider));
  paintKeyCycle();
  const key = keyById(S.uiKeyId);
  const beat = transport.pos;
  const plan = getPlan(S.uiKeyId, S.level);
  const { ev, s, idx } = shapeAt(plan, beat);
  const nx = S.preview ? nextInfo(plan, beat) : null;
  const nowMidis = new Set(s.notes.map((n) => n.midi));
  const mel = S.melodyOn && hasMelody() ? melodyNotes(beat) : [];
  const lowestPc = lowestRule(s);
  const hands = S.twoHand ? twoHandAt(song, key, transport.playing ? beat + offBeat : beat, isOwn(melody) ? melody.map((n) => ({ ...n, midi: n.midi + 12 * S.melodyOctave, name: melName(n) })) : null, S.lhInterval) : null;
  if (hands && !S.melodyOn) hands.rh = [];
  const loop = transport.loop;
  let handNext = hands && song.events[hands.ev.idx + 1];
  if (hands && (!handNext || handNext.beat0 >= loop.end)) handNext = loop.enabled ? song.eventAtBeat(loop.start) : null;
  const nextHandKey = handNext && handNext.bar !== hands?.ev.bar && S.pendingKey ? S.pendingKey
    : ((handNext && handNext.beat0 <= hands?.ev.beat0 && S.keyMode !== 'fixed' && S.loopMode === 'chorus') ? chorusNextKey(false) : S.uiKeyId);
  const handShape = hands?.lh ?? s.notes;
  const fullNextHand = handNext ? leftHandShell(handNext, keyById(nextHandKey), S.lhInterval) : [];
  const nextShape = hands ? fullNextHand.filter((n) => !handShape.some((cur) => cur.midi === n.midi))
    : nx ? nx.shape.notes.filter((n) => !nowMidis.has(n.midi)) : [];
  keyboard.setRange(sliderRange(S.refaceSlider).low); // same shared slider in both modes
  keyboard.update({ now: handShape, next: nextShape, pressed: S.pressed, melody: hands ? hands.rh : mel, exactOctave: S.twoHand || S.exactOctave, twoHand: S.twoHand });
  // One short line: where the melody comes from, and anything unusual about this chord's notes.
  const hs = $('twohandstatus'); hs.hidden = !hands;
  if (hands) {
    const reach = leftHandReachability(hands.lh, S.refaceSlider);
    const offRh = hands.rh.filter((n) => n.midi < reach.low || n.midi > reach.high);
    const flags = [];
    if (hands.rootConflicts.length && S.melodyOn) flags.push('melody and left hand clash');
    else if (hands.unisons.length && S.melodyOn) flags.push('shared key');
    if (hands.crossings.length && S.melodyOn) flags.push('hands cross');
    if (offRh.length) flags.push(`${offRh.length} melody outside range`);
    if (!S.melodyOn) flags.push('melody off');
    const sliderText = `${S.refaceSlider > 0 ? '+' : ''}${S.refaceSlider}`;
    const handText = (reach.playable ? '' : `Not on your keyboard at octave slider ${sliderText}: ${reach.outside.map((n) => midiName(n.midi)).join(', ')}. Set the slider to 0. `)
      + [S.melodyOn ? hands.source : null, ...flags].filter(Boolean).join(' · ');
    if (hs.textContent !== handText) hs.textContent = handText;
    hs.classList.toggle('unreachable', !reach.playable);
  }
  // 2026-12-21: hide the whole Chord-tones mode group (not just disable its buttons) when LH
  // position mode is on, so the two modes read as a switch between named modes rather than one
  // control set that sometimes goes grey - see docs/HANDOVER.md's 2026-12-21 addendum.
  $('chordtonesgroup').hidden = S.twoHand; $('lhinterval').hidden = !S.twoHand; $('levelcap').hidden = S.twoHand || !noteText(curLevel());
  $('modetones').setAttribute('aria-pressed', String(!S.twoHand)); $('modelow').setAttribute('aria-pressed', String(S.twoHand));
  for (const id of ['levelface', 'levelprev', 'levelnext']) $(id).disabled = S.twoHand;
  const nextEv = nextInfo(plan, beat)?.ev ?? null;
  chart.setBeat(beat, ev, nextEv, transport.playing);

  // chord + Roman numeral (owner's reading first, alternative smaller)
  const name = chart.chordName(ev);
  setChordText($('chordname'), name);
  // small tags: shell / voicing type / notes below the keyboard
  const tags = $('tags'); tags.textContent = '';
  const addTag = (t, cls = '') => { const e = document.createElement('span'); e.className = 'tag ' + cls; e.textContent = t; tags.append(e); };
  if (s.shell && !hands) {
    const lab = { 5: '5th', 3: '3rd', 7: '7th', 9: '9th', R: 'root' };
    const om = (s.omitted ?? []).map((o) => lab[o] ?? o);
    addTag(om.length ? 'shell, omits ' + om.join(' + ') : 'shell shape');
  }
  if (!hands && (s.voicing === 'A' || s.voicing === 'B')) addTag('Type ' + s.voicing);
  else if (!hands && s.voicing === 'dim7') addTag('°7: all four tones');

  tags.hidden = !tags.children.length;

  // queued key change (shown in the key-center line, never over the keyboard)
  let chipKey = null, chipBar = null;
  if (S.pendingKey) { chipKey = S.pendingKey; chipBar = S.pendingBar; }
  else if (S.keyId !== S.uiKeyId) { chipKey = S.keyId; chipBar = S.appliedBar; }
  else if (transport.playing && S.keyMode !== 'fixed' && S.loopMode === 'chorus' && ev.bar > song.barCount - 4) { chipKey = chorusNextKey(false); chipBar = transport.loop.start / song.bpb + 1; }
  if (chipKey === S.uiKeyId) chipKey = null;

  // key-center line, with a one-bar warning before it changes. A key centre is a NAME, never a colour (docs/v3/DESIGN-SYSTEM.md §2.2).
  const z = ev.zone, zn = zoneName(z, key);
  const zl = $('zoneline'); zl.textContent = '';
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
    zl.append(document.createTextNode(`Next: ${zoneName(cue, key)} major`));
  } else {
    zl.classList.remove('cue');
    hh('b', '', zl, ev.rn ?? ''); zl.append(` in ${zn}`); zl.title = ev.rnAlt ? 'Also ' + ev.rnAlt : '';
  }

  // NEXT box
  const nb = $('nextbox');
  if (S.preview && (hands ? handNext : nx)) {
    const nk = keyById(hands ? nextHandKey : nx.keyId);
    setChordText($('nextname'), chordNameIn(hands ? handNext : nx.ev, nk));
    $('nextrn').textContent = hands ? (handNext === hands.ev ? 'same chord' : handNext.rn ?? '') : nx.same ? 'same chord' : (nx.ev.rn ?? '');
    pills($('nextshape'), hands ? { notes: fullNextHand } : nx.shape);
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
  const mres = matchState(handShape.map((n) => n.midi), S.pressed, { exactOctave: S.twoHand || S.exactOctave, lowest: hands ? handShape[0].midi % 12 : lowestPc });
  $('nowcard').classList.toggle('match', mres.ok);
  $('nowcard').title = hands ? (mres.ok ? 'Left hand matched; the melody is not checked' : 'Match checks the LH shell only') : '';
  if (hands && mres.ok) addTag('Left hand matched');
  if (!mres.lowestOk && S.pressed.size) addTag(hands ? 'lowest note should be LH root' : `lowest note should be ${LOWNAME(s)}`, 'off');
  tags.hidden = !tags.children.length;
  // the notes as text (R13)
  const octN = (n) => Math.floor(n.midi / 12) - 1;
  $('nownotes').textContent = (hands ? 'Left hand ' : 'Play ') + [...handShape].sort((a, b) => a.midi - b.midi).map((n) => dn(n) + octN(n)).join(' · ');
  updateInfo(ev, key, beat);
  paintBarMelody(ev.bar);

  // optional screen-reader announcement, only when the chord/shape changes
  if (S.announce) {
    const spokenShape = hands ? (S.melodyOn ? hands.description : hands.description.split(';')[0])
      : 'Play ' + s.notes.map((n) => noteLabel(n) + ' ' + dn(n)).join(', ');
    const msg = `Bar ${ev.bar}: ${name}. ${spokenShape}`;
    if (msg !== lastAnnounce) { lastAnnounce = msg; $('announcer').textContent = msg; }
  }
}


/** The current bar's melody as note names, and the links that open this same bar on the Melody page. */
let barMelSig = '';
function paintBarMelody(bar) {
  const sig = [bar, S.uiKeyId, S.melodyOctave, melodyKind(), melody.length, S.melodyOn].join('|'); if (sig === barMelSig) return; barMelSig = sig;
  const href = MELODY_PAGE + '#bar-' + bar; $('navmelody').href = href; $('learnbar').href = href; $('learnbar').textContent = hasMelody() ? `Learn bar ${bar} →` : 'Add the melody →';
  const sh = shiftFor(song, keyById(S.uiKeyId)) + 12 * S.melodyOctave, a = (bar - 1) * song.bpb, here = melody.filter((n) => n.at < a + song.bpb - 1e-6 && n.at + n.dur > a + 1e-6);
  const box = $('barmelody'); box.textContent = '';
  for (const n of here) { const e = hh('span', '', box); hh('b', '', e, noteName(melName(n))); if (n.at < a) hh('small', '', e, 'held'); }
  if (!here.length) box.textContent = hasMelody() ? 'Rest' : 'Not added yet';
}

// ---------------- info panel (key centers, ii-V-I list, now, what changed) ----------------
const hh = (tag, cls, parent, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; parent?.append(e); return e; };
const dnote = (n, key) => noteName(displayNote(n, key));
const bars = (a, b) => (a === b ? `bar ${a}` : `bars ${a}–${b}`);
const centerId = (z) => z.center.deg + ':' + z.center.acc;
let ribbonEls = [], groupEls = [], infoSig = '';
const ii = () => (S.rn ? 'ii–V–I' : '2–5–1');
const groupTitle = (g, key) => {
  if (g.type === 'turnaround') return `turnaround → ${groupTarget(song, g, key)}`;
  const mode = groupMode(song, g), z = zoneName(song.zoneOf(g.end), key), I = S.rn ? 'I' : '1', ii2 = S.rn ? 'ii–V' : '2–5';
  if (mode === 'minor-to-major') return `${ii()} in ${z}, minor ${ii2} into a major ${I}`;
  return `${mode} ${ii()} in ${z}`;
};

/** Rebuild the parts of the info panel that depend on the key or on the Roman-numeral setting. */
function buildInfo() {
  const key = keyById(S.uiKeyId);
  infoSig = '';
  $('ihead-list').textContent = S.rn ? 'ii–V–I in this key' : '2–5–1 in this key';
  // key-center ribbon: the distinct centers in order of first appearance
  const rib = $('ribbon'); rib.textContent = ''; ribbonEls = [];
  const seen = new Map();
  for (const z of song.zones) { const id = centerId(z); if (!seen.has(id)) seen.set(id, { id, zones: [] }); seen.get(id).zones.push(z); }
  [...seen.values()].forEach((c, i) => {
    const li = hh('li', '', rib);
    const b = hh('button', 'rcenter', li); b.type = 'button';
    hh('span', 'rname', b, zoneName(c.zones[0], key));
    hh('span', 'rbars', b, c.zones.map((z) => `${z.start}–${z.end}`).join(', '));
    b.setAttribute('aria-label', `Key center ${zoneName(c.zones[0], key)} major, bars ${c.zones.map((z) => `${z.start} to ${z.end}`).join(' and ')}. Jump there.`);
    b.addEventListener('click', () => jumpToBar(c.zones[0].start));
    ribbonEls.push({ id: c.id, li, b });
    if (i < seen.size - 1) hh('li', 'rarrow', rib, '→').setAttribute('aria-hidden', 'true');
  });
  // ii-V-I list
  const gl = $('glist'); gl.textContent = ''; groupEls = [];
  for (const g of song.groups) {
    const li = hh('li', '', gl);
    const b = hh('button', 'gitem', li); b.type = 'button';
    hh('span', 'gchords', b, groupChords(song, g, key).map((c) => c.name).join(' – '));
    const top = hh('span', 'gtop', b);
    hh('span', 'gbars', top, bars(g.start, g.end));
    hh('span', 'gmode', top, groupTitle(g, key));
    b.setAttribute('aria-label', `${groupTitle(g, key)}, ${bars(g.start, g.end)}: ${groupChords(song, g, key).map((c) => c.name).join(', ')}. Jump here and loop it.`);
    b.addEventListener('click', () => {
      S.loopMode = 'group'; store.set('loop', 'group');
      computeLoop(g.start); transport.seek((g.start - 1) * song.bpb); paintLoop(); render();
    });
    groupEls.push({ g, b });
  }
}

function updateInfo(ev, key, beat) {
  const sig = `${ev.idx}|${S.uiKeyId}|${S.rn}|${transport.loop.start}-${transport.loop.end}-${transport.loop.enabled}|${S.keyMode}`;
  if (sig === infoSig) return;
  infoSig = sig;
  const z = ev.zone;
  ribbonEls.forEach(({ id, b }) => { const on = id === centerId(z); b.classList.toggle('cur', on); if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  groupEls.forEach(({ g, b }) => { const on = ev.group === g; b.classList.toggle('cur', on); if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  // Now
  // 2026-12-21: this section used to repeat the chord name a second time, at a similarly large size
  // (.inowchord, --fs-xl), right next to the sticky transport header's own chord display just above it
  // - the literal duplication an independent UI/UX critique and this project's own earlier read-only
  // design assessment both flagged. The info panel's job here is the context the header doesn't
  // already give (the chord's role in its ii-V-I, the guide tones), not a second copy of the headline,
  // so the chord name itself is no longer rendered here; .inowrole is now the lead line.
  const now = $('infonow'); now.textContent = '';
  const name = chordNameIn(ev, key);
  const top = hh('div', 'inowtop', now);
  let role = null, roleTxt;
  if (ev.group) {
    const g = ev.group, chords = groupChords(song, g, key), roles = groupRoles(chords, g);
    role = roles[chords.findIndex((c) => c.name === name)] ?? null;
    const R = { ii: S.rn ? 'ii' : '2', V: S.rn ? 'V' : '5', I: S.rn ? 'I' : '1' };
    roleTxt = role ? `${S.rn ? '' : 'Chord '}${R[role]}${S.rn ? ' chord' : ''} of the ${groupTitle(g, key)}` : `Part of the ${groupTitle(g, key)}`;
  } else roleTxt = 'Not in a ' + ii();
  hh('span', 'inowrole', top, roleTxt);
  if (S.rn && ev.rn) hh('span', 'inowrn', top, ev.rn);
  const next = song.events[ev.idx + 1] ?? (transport.loop.enabled ? song.eventAtBeat(transport.loop.start) : null);
  const wraps = !!next && next.beat0 <= ev.beat0;
  const gt = guideTones(ev, wraps && S.keyMode !== 'fixed' ? null : next, key);
  const tones = hh('div', 'itones', now);
  tones.append(document.createTextNode('3rd '), hh('b', '', null, dnote(gt.third, key)), document.createTextNode(' · 7th '), hh('b', '', null, dnote(gt.seventh, key)));
  if (gt.fall) hh('div', 'ifall', now, `The 7th, ${dnote(gt.fall.from, key)}, falls a half step to ${dnote(gt.fall.to, key)}, the 3rd of ${gt.fall.chord}.`);
  // What changed: the first bar of a new key center
  const ch = $('infochange');
  const prev = song.events[ev.idx - 1] ?? song.events[song.events.length - 1];
  const fromPc = zoneTonicPc(prev.zone, key), toPc = zoneTonicPc(z, key);
  if (ev.bar === z.start && fromPc !== toPc) {
    ch.textContent = `What changed: the key center moves from ${zoneName(prev.zone, key)} to ${zoneName(z, key)} (${centerMove(fromPc, toPc)}). The notes of the scale shift with it.`;
    ch.hidden = false;
  } else { ch.textContent = ''; ch.hidden = true; }
}

function paintKeyDelta() {
  // V4 problem 4(b): show a distinct "pending" state while S.pendingKey is queued, on-screen
  // (not hover-only) — reuses the system's existing dashed "next, not yet" language.
  const pending = S.pendingKey !== null;
  const shownId = S.pendingKey ?? S.keyId;
  const shift = shiftFor(song, keyById(shownId));
  const sign = shift > 0 ? '+' : shift < 0 ? '−' : '±';
  const base = shift === 0 ? '' : `${sign}${Math.abs(shift)} from ${keyLabel(keyById(song.key))}`;
  $('keydelta').textContent = pending ? `Queued ${keyLabel(keyById(shownId))} · bar ${S.pendingBar ?? song.barOfBeat(transport.pos) + 1}` : base;
  $('keydelta').classList.toggle('pending', pending);
  $('keyhome').disabled = shownId === song.key;
}

function paintKeyCycle() {
  const status = $('keycyclestatus');
  const write = (value) => { if (status.textContent !== value) status.textContent = value; };
  if (S.keyMode === 'fixed') { write(''); return; }
  if (S.loopMode !== 'chorus') { write('Automatic key change paused · select Whole tune'); return; }
  const mode = { fourths: '+4th', semitone: '+½', random: 'random' }[S.keyMode];
  const next = chorusNextKey(false);
  write(`Active: ${mode} each whole tune · next ${keyLabel(keyById(next))}`);
}

function applyKeyUi() {
  const key = keyById(S.uiKeyId);
  chart.setKey(key);
  buildInfo();
  $('key').value = S.pendingKey ?? S.keyId;
  paintKeyDelta();
  paintKeyCycle();
  chart.setMelody(melodyForChart(), S.melodyOn && hasMelody());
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
  paintKeyDelta();
  if (transport.playing) render();
}
const targetKeyPc = () => pcOf(keyById(S.pendingKey ?? S.keyId));
const shiftKey = (d) => selectKey(ID_BY_PC[(targetKeyPc() + d + 12) % 12]);
/** Back to the song's own written key, from any manual pick or chorus auto-key-change (docs/v3/DECISIONS.md item 3). */
function backToHomeKey() { selectKey(song.key); }

KEYS.forEach((k) => { const o = document.createElement('option'); o.value = k.id; o.textContent = keyLabel(k); $('key').append(o); });
$('key').addEventListener('change', (e) => selectKey(e.target.value));
$('keyup').addEventListener('click', () => shiftKey(1));
$('keydown').addEventListener('click', () => shiftKey(-1));
$('key4').addEventListener('click', () => shiftKey(5));
$('key4d').addEventListener('click', () => shiftKey(7));
$('keyhome').addEventListener('click', backToHomeKey);

// level stepper + menu
function setLevel(i) {
  if (S.twoHand) return;
  i = (i + LV.length) % LV.length;
  S.level = LV[i].id; store.set('levelId', S.level);
  paintLevel(); render();
}
const KIND_TEXT = { chart: 'from your chart', recorded: 'your recorded take', reviewed: 'reviewed transcription' };
function paintMelodyPill() {
  const p = $('melodypill'), has = hasMelody(), kind = melodyKind();
  p.classList.toggle('on', S.melodyOn && has);
  p.setAttribute('aria-pressed', String(S.melodyOn && has));
  p.textContent = has ? '♪ Melody' : '♪ Add melody';
  p.title = has ? `Show and hear the melody (${KIND_TEXT[kind]})` : 'Open the Melody page to add the tune';
  const part = kind === 'chart' && chartInfo.checked < song.barCount ? `, ${chartInfo.checked} of ${song.barCount} bars checked` : '';
  $('melodylanecap').textContent = has && S.melodyOn ? `Melody ${KIND_TEXT[kind]}${part}.` : '';
  // the source stays visible whenever the melody is on screen (docs/decisions/ui-changes-v3.md fix pass item 2)
  $('melodycap').textContent = KIND_TEXT[kind] ?? ''; $('melodycap').hidden = !(S.melodyOn && has);
}
$('melodypill').addEventListener('click', () => {
  if (!hasMelody()) { location.href = $('navmelody').href; return; }
  S.melodyOn = !S.melodyOn;
  store.set('melodyOn', S.melodyOn); store.set('melodyExplicit', true);
  $('melodyon').checked = S.melodyOn;
  paintMelodyPill(); chart.setMelody(melodyForChart(), S.melodyOn && hasMelody()); render();
});
function paintLevel() {
  const l = curLevel(), i = levelIndex();
  $('levelnum').textContent = `${i + 1}/${LV.length}`;
  $('levelname').textContent = levelName(l);
  const why = safeText(l.why, l), note = noteText(l);
  $('levelface').setAttribute('aria-label', `Level ${i + 1} of ${LV.length}: ${levelName(l)}, ${l.status}. Choose a level.`);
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
  for (const id of ['bpm2', 'bpmnum']) $(id).value = v;
  store.set('bpm', v);
}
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
  paintLoop(); paintKeyCycle(); render();
}
function paintLoop() {
  document.querySelectorAll('#loopchips [data-loop]').forEach((c) => {
    const on = c.dataset.loop === S.loopMode; c.setAttribute('aria-pressed', String(on));
  });
  $('loop').value = S.loopMode;
}
document.querySelectorAll('#loopchips [data-loop]').forEach((c) => { c.addEventListener('click', () => setLoopMode(c.dataset.loop)); });
$('loop').addEventListener('change', (e) => setLoopMode(e.target.value));
for (const id of ['keymode', 'keymode2']) $(id).addEventListener('change', (e) => { S.keyMode = e.target.value; S.randNext = null; store.set('keyMode', S.keyMode); $('keymode').value = $('keymode2').value = S.keyMode; paintKeyCycle(); render(); });

// toggles
const bind = (id, k, after) => { $(id).checked = S[k]; $(id).addEventListener('change', (e) => { S[k] = e.target.checked; store.set(k, S[k]); after?.(); }); };
bind('countin', 'countIn', () => { transport.countIn = S.countIn; });
bind('click', 'click', () => { transport.clickOn = S.click; });
$('clickvol').value = String(S.clickVol);
$('clickvol').addEventListener('input', (e) => { S.clickVol = Number(e.target.value); store.set('clickVol', S.clickVol); transport.clickVol = S.clickVol / 100; });
$('clickswing').value = String(S.swing);
$('clickswing').addEventListener('input', (e) => { S.swing = Number(e.target.value); store.set('swing', S.swing); transport.swing = S.swing / 100; transport.subdiv = S.swing > 0; });
$('triplet').checked = S.triplet;
$('triplet').addEventListener('change', (e) => { S.triplet = e.target.checked; store.set('triplet', S.triplet); transport.triplet = S.triplet; });
bind('hear', 'hear');
bind('rn', 'rn', () => { chart.showRN(S.rn); buildInfo(); render(); });
bind('exact', 'exactOctave', render);
bind('preview', 'preview', render);
bind('melodyon', 'melodyOn', () => { store.set('melodyExplicit', true); paintMelodyPill(); chart.setMelody(melodyForChart(), S.melodyOn && hasMelody()); render(); });
bind('hearmelody', 'hearMelody');
$('melodyoct').value = String(S.melodyOctave);
$('melodyoct').addEventListener('change', (e) => { S.melodyOctave = Number(e.target.value); store.set('melodyOctave', S.melodyOctave); render(); });
$('melodyfrom').addEventListener('change', (e) => { S.melodyFrom = e.target.value; store.set('melodyFrom', S.melodyFrom); melody = pickMelody(); updateMelStatus(); render(); });
// the Melody page was edited in another tab, or we came back to this one
const refreshMelody = () => { if (S.rec) return; melody = pickMelody(); updateMelStatus(); render(); };
window.addEventListener('storage', (e) => { if (e.key === 'mjh.scoreMelody') refreshMelody(); });
window.addEventListener('pageshow', (e) => { if (e.persisted) refreshMelody(); });
const setLow = (on) => { S.twoHand = on; store.set('twoHand', on); render(); };
$('modetones').addEventListener('click', () => setLow(false)); $('modelow').addEventListener('click', () => setLow(true));
$('refaceslider').value = String(S.refaceSlider);
$('refaceslider').addEventListener('change', (e) => { S.refaceSlider = Number(e.target.value); store.set('refaceSlider', S.refaceSlider); plans.clear(); render(); });
$('lhinterval').value = S.lhInterval;
$('lhinterval').addEventListener('change', (e) => { S.lhInterval = e.target.value; store.set('lhInterval', S.lhInterval); render(); });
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
  if (e.target.closest('.layer') || e.target.closest('#capmore') || POPS.some(([b]) => e.target.closest('#' + b))) return;
  closePops();
});

// ---------------- keyboard shortcuts ----------------
const SHORTCUTS = [
  ['Space', 'Play / pause (when no control is focused)'], ['Esc', 'Close a panel, else stop and return to bar 1'], ['[  ]', 'Tempo −5 / +5'],
  ['↑  ↓', 'Key up / down a semitone'], ['→  ←', 'Key up / down a fourth'], ['N  Shift N', 'Next / previous key by a fourth'],
  ['L', 'Cycle loop: tune, section, key center, ii–V–I, once'], ['1–9', 'Pick a level by its position in the list'],
  ['C', 'Count-in on / off'], ['M', 'Metronome click on / off'], ['H', 'Hear the chord shapes on / off'], ['R', 'Roman numerals on / off'], ['?', 'This help'],
];
for (const [k, t] of SHORTCUTS) {
  const dt = document.createElement('dt'); dt.textContent = k; const dd = document.createElement('dd'); dd.textContent = t;
  $('shortcuts').append(dt, dd);
}
const LEGEND = [['R', '1'], ['3', '♭3 · 3'], ['5', '5'], ['7', '♭7 · 7'], ['9', '9'], ['13', '13']];
function paintMatchRule() {
  const nm = (id) => levelName(LV.find((l) => l.id === id) ?? { name: '' });
  const t = `What the tick checks: levels 1-${LV.length > 2 ? LV.findIndex((l) => l.id === LEVEL.CLOSED) : 0} any octave, extra notes allowed. `
    + `"${nm(LEVEL.CLOSED)}": the lowest note you play must be the shape's lowest note (the inversion). `
    + `"${nm(LEVEL.ROOTLESS)}": the lowest note must be the bass root. Exact octave: every key must be the one shown.`;
  $('matchrule').textContent = t; if ($('helprule')) $('helprule').textContent = t;
}
function paintLegend() {
  paintMatchRule();
  for (const host of [$('helplegend')]) {
    host.textContent = '';
    const items = LEGEND.concat(hasMelody() ? [['M', '♪ melody']] : []).concat(host === $('helplegend') ? [['oct', 'right note, other octave ⇅']] : []);
    for (const [role, text] of items) {
      const it = document.createElement('span'); it.className = 'lg lg-' + role;
      const sw = document.createElement('i'); sw.className = 'sw'; it.append(sw, document.createTextNode(text)); host.append(it);
    }
  }
  $('helpnote').textContent = 'Every coloured key also carries its interval and note name. Root = small square on top.' + (hasMelody() ? ' Pink = the melody note; when it is also a chord note, the pink part is at the front of the key.' : '')
    + ' Dashed double outline = next chord. Dot = you are pressing it. ✕ = a note that is not in the shape. ⇅ amber = a note of the shape, but in another octave (counts as right unless Exact octave is on). Hatched teal key = the right note in another octave. A chip beside the keyboard = a note outside the selected 37-key range. Bold C4 is middle C.';
}

let lastInput = 'kbd';
document.addEventListener('pointerdown', () => { lastInput = 'ptr'; }, true);
window.addEventListener('keydown', () => { lastInput = 'kbd'; }, true);
// mouse users: don't leave focus on a control, so Space means play/pause. Keyboard activation keeps focus.
document.addEventListener('click', (e) => {
  const b = e.target.closest?.('button'); if (b && e.detail > 0 && !b.closest('.layer') && b.id !== 'capmore') b.blur();
});
document.addEventListener('change', (e) => {
  const t = e.target; if (lastInput === 'ptr' && (t.tagName === 'SELECT' || t.type === 'range') && !t.closest('.layer')) t.blur();
});
document.addEventListener('pointerup', (e) => { if (e.target.type === 'range' && !e.target.closest('.layer')) e.target.blur(); });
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
chart.onZoneChange = () => {
  if (!transport.playing) return;
  // the one reserved accent (lime) marks "now"/time only - a key-centre change is a flash of it, never a colour of its own
  const f = $('zflash');
  f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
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
      if (melodyKind() !== 'recorded') { S.melodyFrom = 'take'; store.set('melodyFrom', 'take'); melody = [...take]; } // a take never mixes with the chart melody
      melody = melody.filter((n) => Math.abs(n.at - at) > 1e-6);
      melody.push({ at, midi: m - sh, dur, conf: 'recorded' });
      melody.sort((a, b) => a.at - b.at);
      take = melody; store.set('melody.' + song.id, take);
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
  const kind = melodyKind();
  $('melstatus').textContent = { chart: `Using the melody from your chart. ${chartInfo?.checked} of ${song.barCount} bars checked.`, recorded: `Using your take: ${melody.length} notes.`, reviewed: 'Using the reviewed transcription.', none: 'No melody yet. Open the Melody page, or record one.' }[kind];
  $('melrow').hidden = $('hearmelrow').hidden = $('meloctrow').hidden = !hasMelody();
  $('melfromrow').hidden = !(take.length && chartNotes().length); $('melodyfrom').value = kind === 'recorded' ? 'take' : 'chart';
  $('melclear').hidden = !take.length;
  paintMelodyPill();
  chart.setMelody(melodyForChart(), S.melodyOn && hasMelody());
  paintLegend(); paintLevel();
}
$('rec').addEventListener('click', () => {
  S.rec = !S.rec; $('rec').textContent = S.rec ? 'Stop recording' : 'Record a take'; $('rec').classList.toggle('recording', S.rec);
  if (S.rec) { S.melodyOn = true; $('melodyon').checked = true; }
});
$('melcopy').addEventListener('click', async () => {
  const out = melody.map((n) => ({ bar: Math.floor(n.at / song.bpb) + 1, beat: (n.at % song.bpb) + 1, midi: n.midi, dur: n.dur }));
  const txt = JSON.stringify(out);
  try { await navigator.clipboard.writeText(txt); $('melstatus').textContent = 'Melody JSON copied (in the song key, A♭).'; }
  catch { window.prompt('Copy melody JSON:', txt); }
});
$('melclear').addEventListener('click', () => { if (confirm('Delete your recorded take?')) { take = []; store.set('melody.' + song.id, take); melody = pickMelody(); updateMelStatus(); render(); } });

// ---------------- init ----------------
$('keymode').value = $('keymode2').value = S.keyMode;
chart.showRN(S.rn);
setBpm(S.bpm);
applyKeyUi();
paintLoop();
paintKeyCycle();
computeLoop(1);
const atBar = /^#bar-(\d+)$/.exec(location.hash);
if (atBar && +atBar[1] >= 1 && +atBar[1] <= song.barCount) jumpToBar(+atBar[1]);
updateMelStatus();
paintPhotoBtn();
render();
document.body.dataset.ready = '1';
window.mjh = { S, song, transport, getPlan, render, keyboard, chart, LV };
