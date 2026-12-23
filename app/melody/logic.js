/* Melody review: pure logic, no page code. Loaded by index.html, by the build of the practice page's local data, and by the Node tests.
 * A note stores letter, octave and alter (-1 flat, 0 natural, +1 sharp) - what it SOUNDS as.
 * MIDI, printed accidental, notehead height and both exports are always derived from those three,
 * so they cannot disagree. Times are whole ticks (480 per beat): triplets stay exact. */
(function (root) {
  'use strict';
  const TPB = 480, BAR = 1920, BARS = 36;
  const LET = 'CDEFGAB', SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const KEY = { B: -1, E: -1, A: -1, D: -1 };                 // four flats
  const KEYSIG_POS = ['B2', 'E3', 'A2', 'D3'];                // bass-clef positions, printed order
  const SIGN = { '-1': '♭', 0: '♮', 1: '♯' };
  const PLAIN = [1920, 1440, 960, 720, 480, 360, 240, 120], TRIP = [640, 320, 160, 80];
  const LO = 36, HI = 74;
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const keyAlter = (l) => KEY[l] || 0;

  const midiOf = (n) => (n.rest ? null : (n.octave + 1) * 12 + SEMI[n.letter] + n.alter);
  /* Staff height: 0 = top line (A3), one per line or space, up is positive; bottom line (G2) = -8. */
  const stepOf = (n) => LET.indexOf(n.letter) + 7 * n.octave - 26;
  const fromStep = (s) => ({ letter: LET[(((s + 26) % 7) + 7) % 7], octave: Math.floor((s + 26) / 7) });
  function nameOf(n) {
    if (n.rest) return 'Rest';
    return n.letter + (n.alter ? SIGN[n.alter] : keyAlter(n.letter) ? '♮' : '') + n.octave;
  }
  function parseName(t) {
    const m = /^\s*([A-Ga-g])\s*(#|♯|b|♭|n|♮)?\s*(-?\d)\s*$/.exec(t || '');
    if (!m) return null;
    const p = { letter: m[1].toUpperCase(), alter: /[#♯]/.test(m[2] || '') ? 1 : /[b♭]/.test(m[2] || '') ? -1 : 0, octave: +m[3] };
    return inRange(p) ? p : null;
  }
  const inRange = (p) => { const m = midiOf(p); return m >= LO && m <= HI; };
  function spell(midi, now) {                                 // keep the current spelling if it already sounds right
    if (!Number.isInteger(midi) || midi < LO || midi > HI) return null;
    if (now && !now.rest && midiOf(now) === midi) return { letter: now.letter, octave: now.octave, alter: now.alter };
    const [letter, alter] = { 0: ['C', 0], 1: ['D', -1], 2: ['D', 0], 3: ['E', -1], 4: ['E', 0], 5: ['F', 0], 6: ['G', -1], 7: ['G', 0], 8: ['A', -1], 9: ['A', 0], 10: ['B', -1], 11: ['B', 0] }[midi % 12];
    return { letter, alter, octave: Math.floor(midi / 12) - 1 };
  }

  const barOf = (r, b) => r.bars[b - 1];
  const sorted = (bar) => bar.notes.slice().sort((a, b) => a.start - b.start);
  const flat = (r) => r.bars.flatMap((b) => sorted(b).map((n) => ({ bar: b.bar, n, at: (b.bar - 1) * BAR + n.start })));
  const samePitch = (a, b) => !a.rest && !b.rest && a.letter === b.letter && a.octave === b.octave && a.alter === b.alter;
  function tieIsValid(all, i) {
    const a = all[i], b = all[i + 1];
    return !!b && b.at === a.at + a.n.dur && samePitch(a.n, b.n);
  }
  /* The accidental that has to be printed beside each note, by the usual rules: key signature,
   * earlier accidentals in the same bar, and none on a note tied over from before. */
  function accidentals(r, b) {
    const all = flat(r), seen = {}, out = {};
    all.forEach((e, i) => {
      if (e.bar !== b || e.n.rest) return;
      const n = e.n, k = n.letter + n.octave, cur = k in seen ? seen[k] : keyAlter(n.letter);
      const tiedIn = i > 0 && all[i - 1].n.tie && tieIsValid(all, i - 1);
      let g = null;
      if (!tiedIn) { if (n.alter !== cur) g = SIGN[n.alter]; seen[k] = n.alter; }
      out[n.id] = n.courtesy ? { sign: SIGN[n.alter], paren: true } : g ? { sign: g, paren: false } : null;
    });
    return out;
  }

  const beats = (t) => { const w = Math.floor(t / TPB), f = t % TPB; const s = { 0: '', 120: '¼', 160: '⅓', 240: '½', 320: '⅔', 360: '¾' }[f]; return s === undefined ? String(+(t / TPB).toFixed(3)) : (w || !s ? w : '') + s; };
  function problems(r, b) {
    const bar = barOf(r, b), ns = sorted(bar), out = []; let end = 0;
    if (!ns.length) return ['This bar is empty. Add a note or a rest.'];
    ns.forEach((n, i) => {
      const L = 'Note ' + (i + 1);
      if (!Number.isInteger(n.start) || !Number.isInteger(n.dur) || n.dur <= 0 || n.start < 0) { out.push(L + ' has an invalid beat or length.'); return; }
      if (n.start > end) out.push(`Gap of ${beats(n.start - end)} beat before note ${i + 1}.`);
      if (n.start < end) out.push(`${L} overlaps note ${i} by ${beats(end - n.start)} beat.`);
      if (!(n.tuplet ? TRIP : PLAIN).includes(n.dur)) out.push(`${L} has a length that cannot be written as one ${n.tuplet ? 'triplet ' : ''}note.`);
      if (!n.rest && !inRange(n)) out.push(L + ' has a pitch outside the range of this chart.');
      end = Math.max(end, n.start + n.dur);
    });
    if (end < BAR) out.push(`The bar is ${beats(BAR - end)} beat short of 4.`);
    if (end > BAR) out.push(`The bar runs ${beats(end - BAR)} beat past beat 4.`);
    for (let i = 0; i < ns.length;) {
      if (!ns[i].tuplet) { i++; continue; }
      let j = i, sum = 0; while (j < ns.length && ns[j].tuplet) sum += ns[j++].dur;
      if (sum % TPB) out.push(`The triplet at note ${i + 1} is incomplete.`);
      i = j;
    }
    const all = flat(r);
    all.forEach((e, i) => {
      if (!e.n.tie || tieIsValid(all, i)) return;
      if (e.bar === b) out.push(`The tie from note ${ns.indexOf(e.n) + 1} does not reach a note of the same pitch.`);
      else if (all[i + 1] && all[i + 1].bar === b) out.push(`A tie from bar ${e.bar} arrives at a different pitch.`);
    });
    return out;
  }
  const openQuestions = (bar) => bar.notes.filter((n) => n.question && !n.question.answer);
  const canCheck = (r, b) => !problems(r, b).length && !openQuestions(barOf(r, b)).length;

  const now = () => new Date().toISOString();
  const log = (r, bar, what, who) => r.history.push({ at: now(), who: who || 'owner', bar, what });
  const describe = (n) => `${nameOf(n)}, beat ${beats(n.start + TPB)}, ${beats(n.dur)} beat${n.dur === TPB ? '' : 's'}${n.tie ? ', tied' : ''}${n.tuplet ? ', triplet' : ''}`;
  function uncheck(r, b, why) { const bar = r.bars[b - 1]; if (bar && bar.checked) { bar.checked = false; bar.checkedAt = null; log(r, b, 'Check removed: ' + why, 'tool'); } }
  function sweep(r) { r.bars.forEach((b) => { if (b.checked && !canCheck(r, b.bar)) uncheck(r, b.bar, 'the bar is no longer valid'); }); }
  function tieChain(r, id) {
    const all = flat(r), i = all.findIndex((e) => e.n.id === id); let a = i, z = i;
    while (a > 0 && all[a - 1].n.tie && tieIsValid(all, a - 1)) a--;
    while (z < all.length - 1 && all[z].n.tie && tieIsValid(all, z)) z++;
    return all.slice(a, z + 1);
  }
  /* The one way to change a note. Returns the other bars it touched. */
  function edit(r, b, id, patch) {
    const n = barOf(r, b).notes.find((x) => x.id === id), before = describe(n), was = clone(n);
    const pitch = 'letter' in patch || 'octave' in patch || 'alter' in patch;
    const chain = pitch ? tieChain(r, id) : [{ bar: b, n }];
    const all = flat(r), at = all.findIndex((e) => e.n === n), near = new Set([b, ...chain.map((c) => c.bar)]);
    if (n.tie && all[at + 1]) near.add(all[at + 1].bar);
    if (at > 0 && all[at - 1].n.tie) near.add(all[at - 1].bar);
    if (patch.tie && all[at + 1]) near.add(all[at + 1].bar);
    Object.assign(n, patch);
    if ('start' in patch) n.moved = true;                      // no longer where the photo shows it: draw it by time instead
    if (n.rest) { n.tie = false; n.courtesy = false; }
    if (pitch) chain.forEach((c) => { Object.assign(c.n, { letter: n.letter, octave: n.octave, alter: n.alter }); });
    const after = describe(n);
    if (after === before) { Object.assign(n, was); return []; }
    if (pitch) chain.forEach((c) => { c.n.courtesy = false; c.n.source = 'owner'; if (c.n.question) c.n.question.answer = nameOf(c.n); });
    n.source = 'owner';
    if (n.rest && n.question) n.question.answer = 'Rest';
    log(r, b, `${before} → ${after}`);
    near.forEach((x) => uncheck(r, x, x === b ? 'a note was changed' : `a note tied to bar ${b} was changed`));
    sweep(r);
    return [...near].filter((x) => x !== b && chain.some((c) => c.bar === x));
  }
  function answer(r, b, id, alter) {
    const n = barOf(r, b).notes.find((x) => x.id === id);
    if (n.alter !== alter) { edit(r, b, id, { alter }); return; }
    n.question.answer = nameOf(n); log(r, b, `Confirmed ${nameOf(n)} at beat ${beats(n.start + TPB)}`);
  }
  function add(r, b) {
    const bar = barOf(r, b); let end = 0, slot = null;
    for (const n of sorted(bar)) { if (n.start > end) { slot = [end, n.start - end]; break; } end = Math.max(end, n.start + n.dur); }
    if (!slot && end < BAR) slot = [end, BAR - end];
    if (!slot) return null;
    const dur = PLAIN.find((d) => d <= Math.min(slot[1], TPB)) || slot[1];
    const n = { id: `b${b}-o${Date.now().toString(36)}${bar.notes.length}`, start: slot[0], dur, rest: false, letter: 'F', octave: 3, alter: 0, tie: false, tuplet: false, courtesy: false, source: 'owner', photo: null, question: null };
    const all = flat(r); const prev = all.filter((e) => e.at < (b - 1) * BAR + n.start).pop();
    bar.notes.push(n); log(r, b, 'Added ' + describe(n)); uncheck(r, b, 'a note was added');
    if (prev && prev.n.tie) uncheck(r, prev.bar, `bar ${b} was changed`);
    sweep(r); return n.id;
  }
  function remove(r, b, id) {
    const bar = barOf(r, b), n = bar.notes.find((x) => x.id === id), all = flat(r), i = all.findIndex((e) => e.n === n);
    bar.notes = bar.notes.filter((x) => x !== n); log(r, b, 'Deleted ' + describe(n)); uncheck(r, b, 'a note was deleted');
    if (i > 0 && all[i - 1].n.tie) uncheck(r, all[i - 1].bar, `bar ${b} was changed`);
    sweep(r);
  }
  function check(r, b, on) {
    const bar = barOf(r, b);
    if (!on) { uncheck(r, b, 'by the owner'); return true; }
    if (!canCheck(r, b)) return false;
    bar.checked = true; bar.checkedAt = now(); log(r, b, 'Checked against the photo'); return true;
  }

  /* Exports. An owner check is recorded as "owner-checked", never as "verified": the app only opens
   * right-hand teaching for "verified", which needs the separate independent review. */
  function toMelody(r) {
    return flat(r).map(({ bar, n }) => Object.assign({ bar, beat: 1 + n.start / TPB, dur: n.dur / TPB, conf: barOf(r, bar).checked ? 'owner-checked' : 'guess' },
      n.rest ? { rest: true } : { midi: midiOf(n), letter: n.letter, alter: n.alter || 0 }, n.tie ? { tie: 'start' } : {}));
  }
  /* Notes as they sound: tied notes joined, rests dropped. Works from the exported JSON alone. */
  function sounding(melody) {
    const out = []; let join = false;
    for (const e of melody) {
      const on = Math.round(((e.bar - 1) * 4 + e.beat - 1) * TPB), dur = Math.round(e.dur * TPB), p = out[out.length - 1];
      if (!e.rest) { if (join && p && p.midi === e.midi && p.on + p.dur === on) p.dur += dur; else out.push(Object.assign({ on, dur, midi: e.midi }, e.letter ? { letter: e.letter, alter: e.alter } : {})); }
      join = e.tie === 'start';
    }
    return out;
  }
  function toMidi(melody, bpm) {
    const vl = (v) => { const o = [v & 127]; while ((v >>= 7)) o.unshift((v & 127) | 128); return o; };
    const us = Math.round(6e7 / (bpm || 96)), ev = [];
    sounding(melody).forEach((n) => ev.push([n.on, 1, n.midi], [n.on + n.dur, 0, n.midi]));
    ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const t = [0, 255, 81, 3, us >> 16 & 255, us >> 8 & 255, us & 255, 0, 255, 88, 4, 4, 2, 24, 8, 0, 255, 89, 2, 252, 0]; let at = 0;
    for (const [k, on, m] of ev) { t.push(...vl(k - at), on ? 144 : 128, m, on ? 90 : 0); at = k; }
    t.push(...vl(BARS * BAR - at), 255, 47, 0);
    const u4 = (n) => [n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255];
    return new Uint8Array([77, 84, 104, 100, ...u4(6), 0, 0, 0, 1, TPB >> 8, TPB & 255, 77, 84, 114, 107, ...u4(t.length), ...t]);
  }

  /* seed = the original reading on this computer, if there is one. The public site has none, and a review file is complete by itself. */
  function load(data, seed) {                                 // throws with a plain message if unusable
    if (!data || data.format !== 'mjh-melody-review') throw new Error('This is not a melody file from this page.');
    if (data.version !== 2) throw new Error('This melody file was made with an older version.');
    if (!data.source || (seed && data.source.sha256 !== seed.source.sha256)) throw new Error('This melody file belongs to a different photo.');
    const ok = Array.isArray(data.history) && Array.isArray(data.bars) && data.bars.length === BARS && data.bars.every((b, i) => b.bar === i + 1 && Array.isArray(b.notes) &&
      b.notes.every((n) => typeof n.id === 'string' && Number.isInteger(n.start) && Number.isInteger(n.dur) && (n.rest || (LET.includes(n.letter) && n.letter.length === 1 && Number.isInteger(n.octave) && [-1, 0, 1].includes(n.alter)))));
    if (!ok) throw new Error('This review file is damaged or incomplete.');
    const r = clone(data);
    if (seed) {
      r.bars.forEach((b, i) => { b.crop = clone(seed.bars[i].crop); b.chord = seed.bars[i].chord; });
      /* decisions the owner has since given elsewhere fill questions still open here; an answer already in the file wins */
      seed.bars.forEach((sb, i) => sb.notes.forEach((sn) => {
        const n = r.bars[i].notes.find((x) => x.id === sn.id);
        if (sn.question && sn.question.answer && n && n.question && !n.question.answer) { Object.assign(n, { alter: sn.alter, source: sn.source }); n.question.answer = sn.question.answer; log(r, i + 1, sn.question.answer + ' (owner decision, 22 December)', 'owner'); }
      }));
    }
    sweep(r); return r;
  }
  /* What the practice page needs: sounding notes in beats from the start of the tune, or null while a bar is broken. */
  function forApp(r) {
    if (r.bars.some((b) => problems(r, b.bar).length)) return null;
    return { v: 1, song: r.song, checked: r.bars.filter((b) => b.checked).length, open: r.bars.reduce((n, b) => n + openQuestions(b).length, 0), notes: sounding(toMelody(r)).map((n) => ({ at: n.on / TPB, dur: n.dur / TPB, midi: n.midi, letter: n.letter, alter: n.alter })) };
  }
  root.MJHLogic = { forApp, TPB, BAR, BARS, KEYSIG_POS, SIGN, PLAIN, TRIP, clone, midiOf, stepOf, fromStep, nameOf, parseName, inRange, spell, keyAlter, barOf, sorted, flat, tieIsValid, accidentals, beats, problems, openQuestions, canCheck, edit, answer, add, remove, check, describe, toMelody, sounding, toMidi, load };
})(globalThis);
