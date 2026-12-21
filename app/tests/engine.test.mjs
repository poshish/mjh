import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { KEYS, keyById, chordInfo, noteName, scaleNote, midiName, LETTERS } from '../src/theory.js';
import { loadSong, chordNameIn, zoneName, shiftFor } from '../src/song.js';
import { buildPlan, LEVELS, LEVEL, RANGE } from '../src/voicing.js';

const rawSong = JSON.parse(readFileSync(new URL('../songs/all-the-things-you-are.json', import.meta.url)));
const song = loadSong(rawSong);
const names = (key) => song.events.map((e) => chordNameIn(e, keyById(key)));
const midis = (shape) => shape.notes.map((n) => n.midi);

test('36 bars, 39 chord events, 144 beats', () => {
  assert.equal(song.barCount, 36);
  assert.equal(song.events.length, 39);
  assert.equal(song.totalBeats, 144);
});

test('original key A♭ reproduces the printed chart exactly', () => {
  const printed = ['Fm7','B♭m7','E♭7','A♭Maj7','D♭Maj7','Dm7','G7','CMaj7','CMaj7',
    'Cm7','Fm7','B♭7','E♭Maj7','A♭Maj7','Am7♭5','D7♭9','GMaj7','GMaj7',
    'Am7','D7','GMaj7','GMaj7','F♯m7♭5','B7♭9','EMaj7','C+7',
    'Fm7','B♭m7','E♭7','A♭Maj7','D♭Maj7','D♭m7','Cm7','B°7','B♭m7','E♭7','A♭Maj7','Gm7♭5','C7♭9'];
  assert.deepEqual(names('Ab'), printed);
});

test('transposed to C: ii-V-I zones and lead-sheet spelling (bars 21-24 and 32 no longer sharp-spelled)', () => {
  const n = names('C');
  assert.deepEqual(n.slice(0, 8), ['Am7', 'Dm7', 'G7', 'CMaj7', 'FMaj7', 'F♯m7', 'B7', 'EMaj7']);
  assert.deepEqual(n.slice(22, 26), ['B♭m7♭5', 'E♭7♭9', 'A♭Maj7', 'E+7']); // bars 21-24 (bar 14-16 area has two chords, so events 22..25)
  assert.equal(chordNameIn(song.events.find((e) => e.bar === 32), keyById('C')), 'D♯°7'); // bar 32, leading tone of Em7
  assert.equal(n[n.length - 2], 'Bm7♭5'); // iiø7/vi in C (Bø → E7♭9 → Am)
  assert.equal(n[n.length - 1], 'E7♭9');
});

// ---- independent oracle: implements the zone-key rule from pitch classes with its own tables ----
const KEY_PC = { C: 0, Db: 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
const SHARP_KEYS = new Set(['G', 'D', 'A', 'E', 'B', 'F#']);
const WHITE = { 0: 'C', 2: 'D', 4: 'E', 5: 'F', 7: 'G', 9: 'A', 11: 'B' };
const SHARP_NAME = { 1: 'C♯', 3: 'D♯', 6: 'F♯', 8: 'G♯', 10: 'A♯' };
const FLAT_NAME = { 1: 'D♭', 3: 'E♭', 6: 'G♭', 8: 'A♭', 10: 'B♭' };
const SYM = { maj7: 'Maj7', m7: 'm7', 7: '7', m7b5: 'm7♭5', o7: '°7', '7b9': '7♭9', '7+': '+7' };
const MAJ = [0, 2, 4, 5, 7, 9, 11];
// major scales of the fewest-accidental key for each tonic pitch class (6 handled separately)
const SCALE = {
  0: 'C D E F G A B', 1: 'D♭ E♭ F G♭ A♭ B♭ C', 2: 'D E F♯ G A B C♯', 3: 'E♭ F G A♭ B♭ C D', 4: 'E F♯ G♯ A B C♯ D♯',
  5: 'F G A B♭ C D E', 7: 'G A B C D E F♯', 8: 'A♭ B♭ C D♭ E♭ F G', 9: 'A B C♯ D E F♯ G♯',
  10: 'B♭ C D E♭ F G A', 11: 'B C♯ D♯ E F♯ G♯ A♯',
};
const SCALE_FS = 'F♯ G♯ A♯ B C♯ D♯ E♯', SCALE_GB = 'G♭ A♭ B♭ C♭ D♭ E♭ F';
const zoneScale = (zpc, keyId) => (zpc === 6 ? (SHARP_KEYS.has(keyId) ? SCALE_FS : SCALE_GB) : SCALE[zpc]).split(' ');
const pcFallback = (pc, keyId, acc) => {
  if (WHITE[pc]) return WHITE[pc];
  if (pc === 6 && !SHARP_KEYS.has(keyId)) return acc > 0 ? SHARP_NAME[6] : FLAT_NAME[6];
  return SHARP_KEYS.has(keyId) ? SHARP_NAME[pc] : FLAT_NAME[pc];
};
const parseR = (r) => { const m = /^([#b]?)(\d)$/.exec(r); return { acc: m[1] === '#' ? 1 : m[1] === 'b' ? -1 : 0, pc: 0, deg: Number(m[2]) }; };
const pcOfR = (r, keyId) => { const x = parseR(r); return (KEY_PC[keyId] + MAJ[x.deg - 1] + x.acc + 12) % 12; };
function oracleName(r, q, keyId, zoneCenter) {
  const pc = pcOfR(r, keyId), acc = parseR(r).acc;
  const zpc = pcOfR(zoneCenter, keyId);
  const idx = MAJ.indexOf((pc - zpc + 12) % 12);
  const root = idx >= 0 ? zoneScale(zpc, keyId)[idx] : pcFallback(pc, keyId, acc);
  return root + SYM[q];
}
const oracleZone = (zc, keyId) => zoneScale(pcOfR(zc, keyId), keyId)[0];
const zoneCenterOfBar = (bar) => rawSong.zones.find((z) => bar >= z.start && bar <= z.end).center;
// Bo7 (bar 32) = leading tone of bar 31's root; where that root would be E♯/B♯/C♭/F♭ or double-accidental
// (D: E♯, A: B♯, E: F𝄪) it is respelled to the natural enharmonic (F, C, G). Hand-derived expectations.
const BAR32 = { C: 'D♯°7', Db: 'E°7', D: 'F°7', Eb: 'F♯°7', E: 'G°7', F: 'G♯°7', 'F#': 'A°7', Gb: 'A°7', G: 'A♯°7', Ab: 'B°7', A: 'C°7', Bb: 'C♯°7', B: 'D°7' };
test('Bo7 spelled as leading tone of the previous root; root readable (never E♯/B♯/C♭/F♭), tones letter-correct', () => {
  const ev = song.events.find((e) => e.bar === 32);
  for (const k of KEYS) {
    const info = chordInfo(ev.chord, k);
    assert.equal(info.name, BAR32[k.id]);
    assert.ok(Math.abs(info.root.acc) <= 1 && !/^(E♯|B♯|C♭|F♭)/.test(info.name), `${k.id} root`);
  }
  const c = chordInfo(ev.chord, keyById('C'));
  assert.deepEqual(['R', '3', '5', '7'].map((r) => noteName(c.tones[r].note)), ['D♯', 'F♯', 'A', 'C']);
  console.log('bar 32 by key: ' + KEYS.map((k) => k.id + ' ' + BAR32[k.id]).join(', '));
});

test('oracle: all 39 chords x 13 keys follow the zone-key rule; roots never double-accidental', () => {
  const flat = rawSong.bars.flatMap((cs, bi) => cs.map((c) => ({ ...c, bar: bi + 1 })));
  assert.equal(flat.length, 39);
  for (const k of KEYS) {
    const got = names(k.id);
    flat.forEach((c, i) => {
      if (c.bar === 32) { assert.equal(got[i], BAR32[k.id], `${k.id} bar 32`); return; }
      assert.equal(got[i], oracleName(c.r, c.q, k.id, zoneCenterOfBar(c.bar)), `${k.id} chord ${i}`);
      assert.ok(!/[𝄪𝄫]/.test(got[i]), `${k.id} ${got[i]}`);
    });
  }
});

test('zone strip labels: A♭, C, E keys and oracle for all keys', () => {
  assert.deepEqual(song.zones.map((z) => zoneName(z, keyById('Ab'))), ['A♭', 'C', 'E♭', 'G', 'E', 'A♭']);
  assert.deepEqual(song.zones.map((z) => zoneName(z, keyById('C'))), ['C', 'E', 'G', 'B', 'A♭', 'C']);
  for (const k of KEYS) {
    assert.deepEqual(song.zones.map((z) => zoneName(z, k)), rawSong.zones.map((z) => oracleZone(z.center, k.id)), k.id);
  }
});

test('specific spellings: C and E ii-V-I families stay in one accidental family', () => {
  const at = (key, a, b) => song.events.filter((e) => e.bar >= a && e.bar <= b).map((e) => chordNameIn(e, keyById(key)));
  assert.deepEqual(at('C', 14, 16), ['C♯m7♭5', 'F♯7♭9', 'BMaj7', 'BMaj7']);
  assert.deepEqual(at('C', 17, 20), ['C♯m7', 'F♯7', 'BMaj7', 'BMaj7']);
  assert.deepEqual(at('C', 21, 24), ['B♭m7♭5', 'E♭7♭9', 'A♭Maj7', 'E+7']);
  // E: the G zone's counterpart is D♯ = E♭ major (3 flats beats 9 sharps), so bars 14-20 are in E♭
  assert.deepEqual(at('E', 14, 16), ['Fm7♭5', 'B♭7♭9', 'E♭Maj7', 'E♭Maj7']);
  assert.equal(at('E', 17, 17)[0], 'Fm7');
  assert.deepEqual(at('E', 21, 23), ['Dm7♭5', 'G7♭9', 'CMaj7']);
});

test('printed spelling table for keys C, D, E, F♯, B (eyeball me)', () => {
  for (const id of ['C', 'D', 'E', 'F#', 'B']) {
    console.log(`key ${id}:`);
    console.log('  ' + names(id).map((n, i) => `${song.events[i].bar}${i && song.events[i].bar === song.events[i - 1].bar ? 'b' : ''}:${n}`).join(' '));
    console.log('  zones: ' + song.zones.map((z) => zoneName(z, keyById(id))).join(' '));
  }
});

test('every key spells every chord tone with distinct letters, accidentals at most double', () => {
  for (const k of KEYS) {
    for (const e of song.events) {
      const info = chordInfo(e.chord, k);
      const letters = ['R', '3', '5', '7'].map((r) => info.tones[r].note.letter);
      assert.equal(new Set(letters).size, 4, `${k.id} ${info.name}`);
      for (const r of ['R', '3', '5', '7', '9']) assert.ok(Math.abs(info.tones[r].note.acc) <= 2, `${k.id} ${info.name} ${r}`);
      assert.ok(Math.abs(info.root.acc) <= 1);
    }
  }
});

test('key spelling of scales', () => {
  const spell = (id) => [1, 2, 3, 4, 5, 6, 7].map((d) => noteName(scaleNote(keyById(id), d))).join(' ');
  assert.equal(spell('Ab'), 'A♭ B♭ C D♭ E♭ F G');
  assert.equal(spell('F#'), 'F♯ G♯ A♯ B C♯ D♯ E♯');
  assert.equal(spell('Gb'), 'G♭ A♭ B♭ C♭ D♭ E♭ F');
});

test('zones: Roman numerals; Bo7 shows the owner reading, passing reading alongside', () => {
  const rn = song.events.map((e) => e.rn);
  assert.deepEqual(rn.slice(0, 8), ['vi7', 'ii7', 'V7', 'Imaj7', 'IVmaj7', 'ii7', 'V7', 'Imaj7']);
  assert.deepEqual(rn.slice(9, 14), ['vi7', 'ii7', 'V7', 'Imaj7', 'IVmaj7']);
  assert.deepEqual(rn.slice(14, 17), ['iiø7', 'V7♭9', 'Imaj7']);
  const b32 = song.events.find((e) => e.bar === 32);
  assert.equal(b32.rn, 'vii°7 (HM)');
  assert.equal(b32.rnAlt, '♯ii°7 passing');
});

test('groups: eight ii-V-I kept, plus labelled turnarounds at bars 24 and 36', () => {
  assert.equal(song.groups.filter((g) => g.type === 'ii-V-I').length, 8);
  const t = song.groups.filter((g) => g.type === 'turnaround');
  assert.deepEqual(t.map((g) => [g.start, g.end, g.label]), [[24, 24, 'V+7/vi → Fm7'], [36, 36, 'turnaround → Fm7']]);
  assert.equal(song.groupOf(24).label, 'V+7/vi → Fm7');
  assert.equal(song.groupOf(36).label, 'turnaround → Fm7');
  assert.equal(song.groupOf(35).type, 'ii-V-I');
});

test('shiftFor wraps to -6..5', () => {
  assert.equal(shiftFor(song, keyById('Ab')), 0);
  assert.equal(shiftFor(song, keyById('C')), 4);
  assert.equal(shiftFor(song, keyById('A')), 1);
  assert.equal(shiftFor(song, keyById('D')), -6);
});

// ---- LEVELS metadata ----
test('LEVELS: array, sequential ids, names/status per practice-spec, no unverified attribution', () => {
  assert.ok(Array.isArray(LEVELS));
  LEVELS.forEach((l, i) => {
    assert.equal(l.id, i);
    for (const f of ['name', 'hint', 'why', 'status']) assert.ok(typeof l[f] === 'string' && l[f].length, `${i} ${f}`);
    assert.ok('note' in l);
    assert.ok(['generic', 'experimental', 'convention', 'verified'].includes(l.status));
    assert.ok(!/Evans|Levine|Rosenwinkel/.test(`${l.name} ${l.hint} ${l.why} ${i === 5 ? '' : l.note}`), `attribution in level ${i}`);
  });
  assert.deepEqual(LEVELS.map((l) => l.name), ['Root', 'Root + 3rd', 'Root + 5th', 'Root + 7th', 'Guide tones: 3rd + 7th',
    'Split chord: 1-7 then 5-3', 'Open stack 1-5-7-3', 'Closed inversions, smooth hand', 'Rootless voicings A/B + bass root']);
  assert.deepEqual(LEVELS.map((l) => l.status), ['generic', 'generic', 'generic', 'generic', 'convention', 'experimental', 'generic', 'convention', 'convention']);
  assert.ok(!/melody/i.test(LEVELS[0].name));
  assert.equal(LEVELS[5].note, 'Sometimes attributed to guitarist Kurt Rosenwinkel — we could not verify the exact method, so this is a generic version.');
  assert.equal(LEVELS[7].note, 'Chosen by the app to keep your hand still — not a named school.');
  assert.equal(LEVELS[8].note, 'Verified for maj7, m7, dominant 7; convention for 7♭9, m7♭5, dim7; no standard rootless form for +7 (shown as a shell).');
  assert.ok(!/left.hand|hand independence|shell/i.test(`${LEVELS[4].name} ${LEVELS[5].why} ${LEVELS[8].why}`));
  assert.equal(LEVELS.length, 9);
});

// ---- plans: range, roles, labels ----
const SEMIS_LABEL = { R: { 0: '1' }, 3: { 3: '♭3', 4: '3' }, 5: { 6: '♭5', 7: '5', 8: '♯5' }, 7: { 9: '♭♭7', 10: '♭7', 11: '7' }, 9: { 1: '♭9', 2: '9' }, 13: { 9: '13' } };

test('every plan note: pitch class matches its role, spelled name, and an interval label derived from the semitones', () => {
  for (const k of KEYS) {
    for (const L of LEVELS) {
      const plan = buildPlan(song.events, k, L.id);
      assert.equal(plan.length, song.events.length);
      plan.forEach(({ info, shapes }) => {
        for (const s of shapes) {
          assert.ok(s.notes.length >= 1);
          for (const n of s.notes) {
            const t = info.tones[n.role];
            assert.ok(t, `role ${n.role} on ${info.name}`);
            const rel = ((n.midi - info.pc) % 12 + 12) % 12;
            assert.equal(rel, t.semis % 12, `${info.name} role ${n.role}`);
            assert.equal(n.label, SEMIS_LABEL[n.role][rel], `${k.id} L${L.id} ${info.name} ${n.role}`);
            assert.ok(n.name && typeof n.name.letter === 'number');
          }
        }
      });
    }
  }
});

test('labels show the quality: Gm7♭5 ♭3 ♭5 ♭7, C7♭9 ♭9, B°7 ♭♭7, C+7 ♯5', () => {
  const lab = (barIdx, role, level, key = 'Ab') => {
    const p = buildPlan(song.events, keyById(key), level)[barIdx];
    return p.shapes.flatMap((s) => s.notes).find((n) => n.role === role)?.label;
  };
  assert.equal(lab(37, '3', LEVEL.ROOT_3), '♭3');                 // Gm7♭5
  assert.equal(lab(37, '5', LEVEL.ROOT_5), '♭5');
  assert.equal(lab(37, '7', LEVEL.ROOT_7), '♭7');
  assert.equal(lab(38, '3', LEVEL.ROOT_3), '3');                  // C7♭9
  assert.equal(lab(33, '7', LEVEL.ROOT_7), '♭♭7');                // B°7
  assert.equal(lab(25, '5', LEVEL.ROOT_5), '♯5');                 // C+7
  assert.equal(lab(38, '9', LEVEL.ROOTLESS), '♭9');
  assert.equal(lab(2, '13', LEVEL.ROOTLESS), '13');               // Eb7
});

test('register: levels 0-6 roots sit at the bottom of RANGE and everything fits the 37-key range', () => {
  // 2026-12-21: RANGE's default moved from C3-C6 (48-84) to C2-C5 (36-72), the Reface CS factory
  // octave-slider position, to reconcile the ordinary keyboard view with the Reface slider model
  // two-hand mode already used - see docs/HANDOVER.md's 2026-12-21 addendum. Root placement and the
  // 37-key fit both move with it; this test locks in the new default and checks the relationship
  // (roots at RANGE.low..RANGE.low+11, everything inside RANGE), not a specific hardcoded octave.
  assert.deepEqual(RANGE, { low: 36, high: 72 });
  for (const k of KEYS) {
    for (const id of [0, 1, 2, 3, 5, 6]) {
      for (const { shapes } of buildPlan(song.events, k, id)) {
        const root = shapes[0].notes.find((n) => n.role === 'R');
        assert.ok(root.midi >= RANGE.low && root.midi <= RANGE.low + 11, `${k.id} L${id} ${midiName(root.midi)}`);
      }
    }
    for (const L of LEVELS.slice(0, 8)) {
      for (const { shapes } of buildPlan(song.events, k, L.id)) for (const s of shapes) for (const n of s.notes) {
        assert.ok(n.midi >= RANGE.low && n.midi <= RANGE.high, `${k.id} L${L.id} ${midiName(n.midi)}`);
      }
    }
  }
});

test('register table (printed): per-level lowest / highest MIDI over all 13 keys', () => {
  const rows = [];
  for (const L of LEVELS) {
    for (const bass of L.id === 8 ? ['keyboard', 'low'] : [undefined]) {
      let lo = 999, hi = 0, lov = 999;
      for (const k of KEYS) for (const { shapes } of buildPlan(song.events, k, L.id, { bass })) for (const s of shapes) for (const n of s.notes) {
        lo = Math.min(lo, n.midi); hi = Math.max(hi, n.midi); if (!n.bass) lov = Math.min(lov, n.midi);
      }
      rows.push(`L${L.id}${bass ? ' bass=' + bass : ''}: ${lo} (${midiName(lo)}) .. ${hi} (${midiName(hi)})${bass ? `  lowest voicing note ${lov}` : ''}`);
      assert.ok(hi <= 84);
    }
  }
  console.log(rows.join('\n'));
});

test('level 5 = 1-7 then 5-3 (3rd an octave up) and level 6 stacks 1-5-7-3', () => {
  const k = keyById('Ab');
  const p4 = buildPlan(song.events, k, LEVEL.SPLIT)[0]; // Fm7
  assert.deepEqual(p4.shapes.map((s) => s.notes.map((n) => n.role)), [['R', '7'], ['5', '3']]);
  const [a, b] = p4.shapes;
  assert.equal(a.notes[1].midi - a.notes[0].midi, 10);
  assert.equal(b.notes[1].midi - b.notes[0].midi, 8);
  assert.equal(b.notes[0].midi - a.notes[0].midi, 7);
  const p5 = buildPlan(song.events, k, LEVEL.OPEN)[3]; // AbMaj7: 1-5-7-3
  const m = p5.shapes[0].notes.map((n) => n.midi);
  assert.deepEqual(m.map((x) => x - m[0]), [0, 7, 11, 16]);
});

test('level 4 guide tones: only 3rd and 7th, in 3-7 or 7-3 order', () => {
  for (const k of KEYS) for (const { shapes, info } of buildPlan(song.events, k, LEVEL.GUIDE)) {
    const r = shapes[0].notes.map((n) => n.role);
    assert.ok(['3,7', '7,3'].includes(r.join(',')), `${info.name} ${r}`);
    assert.ok(shapes[0].notes[0].midi < shapes[0].notes[1].midi);
  }
});

// ---- voice-led levels ----
test('voice-led levels move the hand little', () => {
  const k = keyById('Ab');
  for (const lvl of [LEVEL.GUIDE, LEVEL.CLOSED, LEVEL.ROOTLESS]) {
    const plan = buildPlan(song.events, k, lvl);
    let worst = 0, total = 0;
    const body = (p) => p.shapes[0].notes.filter((n) => !n.bass);
    for (let i = 1; i < plan.length; i++) {
      const mean = (x) => x.reduce((s, n) => s + n.midi, 0) / x.length;
      const d = Math.abs(mean(body(plan[i - 1])) - mean(body(plan[i])));
      worst = Math.max(worst, d); total += d;
    }
    assert.ok(worst <= 10, `level ${lvl} worst hand shift ${worst}`);
    console.log(`level ${lvl}: avg centre shift ${(total / (plan.length - 1)).toFixed(2)} semitones, worst ${worst.toFixed(1)}`);
  }
});

// groups of ii-V-I as event triples
const iiVI = song.groups.filter((g) => g.type === 'ii-V-I').map((g) => {
  const evs = song.events.filter((e) => e.bar >= g.start && e.bar <= g.end);
  return [evs[0], evs[1], evs[2]];
});
const tone = (plan, ev, role) => plan[ev.idx].shapes[0].notes.find((n) => n.role === role && !n.bass)?.midi;

test('7th -> 3rd half-step resolution on every ii->V and V->I join, 13 keys, levels 4/7/8 (both bass modes)', () => {
  assert.equal(iiVI.length, 8);
  for (const k of KEYS) {
    for (const [lvl, opts] of [[LEVEL.GUIDE, {}], [LEVEL.CLOSED, {}], [LEVEL.ROOTLESS, {}], [LEVEL.ROOTLESS, { bass: 'low' }]]) {
      const plan = buildPlan(song.events, k, lvl, opts);
      for (const [ii, V, I] of iiVI) {
        const s2 = tone(plan, ii, '7'), t5 = tone(plan, V, '3'), s5 = tone(plan, V, '7'), t1 = tone(plan, I, '3');
        const lab = `${k.id} L${lvl}${opts.bass ?? ''} bar ${ii.bar}`;
        assert.equal(s2 - t5, 1, `ii7->V3 ${lab}`);
        assert.equal(s5 - t1, 1, `V7->I3 ${lab}`);
      }
    }
  }
});

test('ii->V keeps the ii 3rd as the V 7th (common tone, same pitch) in the voice-led levels', () => {
  for (const k of KEYS) for (const lvl of [LEVEL.GUIDE, LEVEL.CLOSED, LEVEL.ROOTLESS]) {
    const plan = buildPlan(song.events, k, lvl);
    for (const [ii, V] of iiVI) assert.equal(tone(plan, ii, '3'), tone(plan, V, '7'), `${k.id} L${lvl} bar ${ii.bar}`);
  }
});

test('level 7: maj7 root/7th never a half-step apart; 5th dropped only where optional, always flagged', () => {
  let dropped = 0, total = 0;
  for (const k of KEYS) for (const { shapes, info, ev } of buildPlan(song.events, k, LEVEL.CLOSED)) {
    total++;
    const s = shapes[0];
    const r = s.notes.find((n) => n.role === 'R'), sev = s.notes.find((n) => n.role === '7');
    if (ev.chord.q === 'maj7') assert.notEqual(Math.abs(r.midi - sev.midi), 1, `${k.id} ${info.name}`);
    const has5 = s.notes.some((n) => n.role === '5');
    if (!has5) {
      dropped++;
      assert.equal(s.shell, true); assert.deepEqual(s.omitted, ['5']);
      assert.ok(['maj7', 'm7', '7', '7b9'].includes(ev.chord.q), `5th dropped on ${info.name}`);
    } else assert.ok(!s.shell);
  }
  console.log(`level 7: 5th dropped (flagged shell) in ${dropped}/${total} chords`);
});

// ---- level 8: rootless A/B ----
const rel = (plan, i) => plan[i].shapes[0].notes.filter((n) => !n.bass).map((n) => n.label).join(' ');
test('level 8 tone tables per quality (spec): maj7/m7/dom7/7b9/m7b5/dim7/7+', () => {
  const expect = {
    maj7: [['3 5 7 9'], ['7 9 3 5']],
    m7: [['♭3 5 ♭7 9'], ['♭7 9 ♭3 5']],
    7: [['3 13 ♭7 9'], ['♭7 9 3 13']],
    '7b9': [['3 5 ♭7 ♭9'], ['♭7 ♭9 3 5']],
    m7b5: [['♭3 ♭5 ♭7 1'], ['♭7 1 ♭3 ♭5']],
    '7+': [['3 ♯5 ♭7'], ['♭7 3 ♯5']],
  };
  const seen = {};
  for (const k of KEYS) {
    const plan = buildPlan(song.events, k, LEVEL.ROOTLESS);
    plan.forEach((p, i) => {
      const q = p.ev.chord.q;
      const sh = p.shapes[0];
      assert.ok(sh.notes[0].bass && sh.notes[0].role === 'R', 'bass root first');
      assert.ok(sh.notes[0].midi < sh.notes[1].midi);
      const l = rel(plan, i);
      if (q === 'o7') { // all four chord tones in one hand, not rootless
        assert.deepEqual([...sh.notes.slice(1).map((n) => n.role)].sort(), ['3', '5', '7', 'R']);
        assert.ok(!sh.shell);
        seen.o7 = 1;
        return;
      }
      assert.ok(expect[q].flat().includes(l), `${k.id} ${p.info.name}: ${l}`);
      seen[q] = (seen[q] ?? new Set()).add(l);
      if (q === '7b9') assert.ok(!sh.notes.some((n) => n.role === '13'));
      if (q === 'm7b5') assert.ok(!sh.notes.some((n) => n.role === '9'));
      if (q === '7+') { assert.equal(sh.shell, true); assert.equal(sh.notes.length, 4); } else assert.ok(!sh.shell);
    });
  }
  for (const q of Object.keys(expect)) assert.ok(seen[q], `quality ${q} produced`);
});

test('level 8 dominant voicings use exact semitones: A = 3,13,b7,9 (4,9,10,14) ; B = b7,9,3,13 (10,14,16,21)', () => {
  for (const k of KEYS) for (const p of buildPlan(song.events, k, LEVEL.ROOTLESS)) {
    if (p.ev.chord.q !== '7') continue;
    const n = p.shapes[0].notes.filter((x) => !x.bass);
    const d = n.map((x) => x.midi - n[0].midi);
    const first = n[0].role;
    assert.deepEqual(d, first === '3' ? [0, 5, 6, 10] : [0, 4, 6, 11], `${k.id} ${p.info.name}`);
  }
});

test('HMC worked example in C (A-B-A): Dm = F A C E, G7 = F A B E, Cmaj = E G B D', () => {
  const evs = song.events.slice(1, 4); // Dm7 G7 CMaj7 in key C
  const plan = buildPlan(evs, keyById('C'), LEVEL.ROOTLESS, { bass: 'low', startType: 'A' });
  const letters = (i) => plan[i].shapes[0].notes.filter((n) => !n.bass).map((n) => LETTERS[n.name.letter] + (n.name.acc ? '!' : '')).join(' ');
  assert.deepEqual([0, 1, 2].map(letters), ['F A C E', 'F A B E', 'E G B D']);
  assert.deepEqual([0, 1, 2].map((i) => plan[i].shapes[0].type), ['A', 'B', 'A']);
  assert.deepEqual([0, 1, 2].map((i) => midis(plan[i].shapes[0]).slice(1)), [[53, 57, 60, 64], [53, 57, 59, 64], [52, 55, 59, 62]]);
  // bass roots sit below the voicing, an octave under the C3-B3 root register
  assert.deepEqual([0, 1, 2].map((i) => plan[i].shapes[0].notes[0].midi), [38, 43, 36]);
});

test('level 8 bass root sits below the voicing in both modes; keyboard mode keeps almost everything on the 37 keys', () => {
  let off = 0, total = 0;
  for (const bass of ['keyboard', 'low']) for (const k of KEYS) for (const { shapes } of buildPlan(song.events, k, LEVEL.ROOTLESS, { bass })) {
    const n = shapes[0].notes;
    assert.ok(n[0].bass && n[0].midi < n[1].midi);
    assert.ok(n[1].midi >= 50 && n[n.length - 1].midi <= 72);
    if (bass === 'keyboard') { total++; if (n[0].midi < RANGE.low) off++; }
    else assert.ok(n[0].midi >= 36 && n[0].midi <= 47);
  }
  console.log(`level 8 (default keyboard mode): bass root below C3 in ${off}/${total} chords`);
});

test('spec sync: docs/practice-spec.md level table equals exported LEVELS (names, order, first status word)', () => {
  const md = readFileSync(fileURLToPath(new URL('../../docs/practice-spec.md', import.meta.url)), 'utf8');
  const rows = md.split('\n').filter((l) => /^\|\s*\d+\s*\|/.test(l)).slice(0, LEVELS.length)
    .map((l) => l.split('|').map((c) => c.trim()));
  assert.equal(rows.length, LEVELS.length);
  const plain = (x) => x.replace(/\u2011/g, '-').replace(/\*/g, '').trim();
  rows.forEach((c, i) => {
    assert.equal(Number(c[1]), i);
    assert.equal(plain(c[2]), LEVELS[i].name, `name ${i}`);
    const st = /(unverified|experimental|convention|verified|generic)/.exec(plain(c[4]).toLowerCase());
    assert.equal(st[1], LEVELS[i].status, `status ${i}`);
  });
});

test('notes expose display (<=1 accidental, key family) and offKeyboard; level 8 shapes expose voicing', () => {
  for (const k of KEYS) for (const L of LEVELS) for (const bass of L.id === 8 ? ['keyboard', 'low'] : [undefined]) {
    for (const { shapes, ev } of buildPlan(song.events, k, L.id, { bass })) for (const s of shapes) {
      for (const n of s.notes) {
        assert.ok(Math.abs(n.display.acc) <= 1, `${k.id} ${noteName(n.name)}`);
        assert.equal(((n.display.letter >= 0 ? [0, 2, 4, 5, 7, 9, 11][n.display.letter] : 0) + n.display.acc + 120) % 12, ((n.midi % 12) + 12) % 12);
        assert.equal(n.offKeyboard, n.midi < RANGE.low || n.midi > RANGE.high);
        if (Math.abs(n.name.acc) <= 1) assert.deepEqual(n.display, { letter: n.name.letter, acc: n.name.acc });
      }
      if (L.id === 8) {
        const want = ev.chord.q === 'o7' ? 'dim7' : ev.chord.q === '7+' ? 'shell' : null;
        assert.ok(['A', 'B', 'dim7', 'shell'].includes(s.voicing));
        if (want) assert.equal(s.voicing, want);
      }
    }
  }
  // 2026-12-21: level 8's 'low' bass sits at a fixed MIDI 36 (C2, independent of RANGE - see voicing.js).
  // Before RANGE's default moved from C3-C6 to C2-C5, that bass note (36) sat below RANGE.low (48) and
  // was correctly flagged off-keyboard. Now RANGE.low is 36 too, so this exact note is the new window's
  // bottom key, not below it - offKeyboard is correctly false, which is a real, welcome side effect of
  // the range reconciliation (this note no longer needs an octave shift to reach), not a regression.
  const p = buildPlan(song.events, keyById('C'), 8, { bass: 'low' });
  const bassMidi = p[0].shapes[0].notes[0].midi;
  assert.ok(bassMidi >= 36 && bassMidi < 48, `expected a low-bass note in the newly-included 36-47 band, got ${bassMidi}`);
  assert.equal(p[0].shapes[0].notes[0].offKeyboard, false);
  const d = buildPlan(song.events, keyById('D'), 2)[0]; // sanity: display exists on every level
  assert.ok(d.shapes[0].notes[0].display);
});
