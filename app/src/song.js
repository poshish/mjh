import { zoneKeyOf, parseRoot, degSemis, romanNumeral, keyById, chordInfo, noteName, chordRoot, pcOf, mod } from './theory.js';

/** Turn the song JSON into beat-timed chord events with zone / group / roman-numeral info. */
export function loadSong(json) {
  const bpb = json.beatsPerBar ?? 4;
  const songKey = keyById(json.key);
  const zones = json.zones.map((z, i) => ({ ...z, id: i, center: parseRoot(z.center) }));
  const groups = (json.groups ?? []).map((g, i) => ({ ...g, id: i }));
  const sections = json.sections;
  const events = [];
  json.bars.forEach((chords, bi) => {
    const bar = bi + 1;
    const each = bpb / chords.length;
    const zone = zones.find((z) => bar >= z.start && bar <= z.end);
    chords.forEach((c, ci) => {
      const root = parseRoot(c.r);
      const rn = c.rn ?? romanNumeral(degSemis(root), degSemis(zone.center), c.q);
      events.push({
        idx: events.length,
        bar,
        beat0: bi * bpb + ci * each,
        beats: each,
        chord: { root, q: c.q, zone: zone.center, ltOf: c.ltOf, prev: c.ltOf && events.length ? { root: events[events.length - 1].chord.root, zone: events[events.length - 1].chord.zone } : undefined },
        rn,
        rnAlt: c.rnAlt ?? null,
        zone,
        group: groups.find((g) => bar >= g.start && bar <= g.end) ?? null,
      });
    });
  });
  const barCount = json.bars.length;
  return {
    ...json,
    songKey,
    bpb,
    zones,
    groups,
    sections,
    events,
    barCount,
    totalBeats: barCount * bpb,
    sectionOf: (bar) => sections.find((s) => bar >= s.start && bar <= s.end),
    zoneOf: (bar) => zones.find((z) => bar >= z.start && bar <= z.end),
    groupOf: (bar) => groups.find((g) => bar >= g.start && bar <= g.end) ?? null,
    eventAtBeat(beat) {
      let lo = 0, hi = events.length - 1;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (events[mid].beat0 <= beat) lo = mid; else hi = mid - 1;
      }
      return events[lo];
    },
    barOfBeat: (beat) => Math.floor(beat / bpb) + 1,
  };
}

/** Name of a zone's key center spelled in `key`, e.g. "C" for the 2nd zone when the key is A♭. */
export function zoneName(zone, key) {
  return noteName(zoneKeyOf(key, zone.center));
}

export function zoneTonicPc(zone, key) {
  return pcOf(chordRoot(key, zone.center));
}

export function chordNameIn(ev, key) {
  return chordInfo(ev.chord, key).name;
}

/** Semitone shift (-6..5) to move music written in the song key into `key`. */
export function shiftFor(song, key) {
  const s = mod(pcOf(key) - pcOf(song.songKey), 12);
  return s > 5 ? s - 12 : s;
}

// ---------------- ii-V-I groups (info panel and chart labels) ----------------
const DOMINANT = new Set(['7', '7b9', '7+']);

/** The chord events of a group, in order. */
export const groupEvents = (song, g) => song.events.filter((e) => e.bar >= g.start && e.bar <= g.end);

/** Chords of a group as spelled in `key`, consecutive repeats merged: [{ev, name, q}] */
export function groupChords(song, g, key) {
  const out = [];
  for (const ev of groupEvents(song, g)) {
    const name = chordNameIn(ev, key);
    if (!out.length || out[out.length - 1].name !== name) out.push({ ev, name, q: ev.chord.q });
  }
  return out;
}

/**
 * 'minor-to-major': contains a half-diminished chord and ends on a maj7 (a minor ii-V into a MAJOR I);
 * 'minor': contains one but does not end on a major chord (a true minor ii-V, e.g. the bar-36 turnaround);
 * 'major': everything else. Derived from the chord qualities only.
 */
export function groupMode(song, g) {
  const evs = groupEvents(song, g);
  if (!evs.some((e) => e.chord.q === 'm7b5')) return 'major';
  return evs[evs.length - 1].chord.q === 'maj7' ? 'minor-to-major' : 'minor';
}

/** Role of each merged chord of a group: 'ii' | 'V' | 'I' | null, from qualities and position (never hard-coded per bar). */
export function groupRoles(chords, g) {
  return chords.map((c, i) => {
    if (DOMINANT.has(c.q)) return 'V';
    if (/^m7/.test(c.q) && i + 1 < chords.length && DOMINANT.has(chords[i + 1].q)) return 'ii';
    if (g.type === 'ii-V-I' && i === chords.length - 1 && i > 0) return 'I';
    return null;
  });
}

/** The chord that follows a group (bar after its end, wrapping to bar 1), as spelled in `key`. */
export function groupTarget(song, g, key) {
  const ev = song.events.find((e) => e.bar === g.end + 1) ?? song.events[0];
  return chordNameIn(ev, key);
}

/**
 * Guide tones of a chord event and the half-step fall of its 7th onto the next chord's 3rd.
 * `next` is the following event (or null). Returns {third, seventh, fall:{from,to,name}|null} with pitch classes and spelled notes.
 */
export function guideTones(ev, next, key) {
  const info = chordInfo(ev.chord, key);
  const t3 = info.tones[3], t7 = info.tones[7];
  const res = { third: t3.note, seventh: t7.note, fall: null };
  if (next) {
    const ni = chordInfo(next.chord, key), n3 = ni.tones[3];
    if (mod(pcOf(t7.note) - pcOf(n3.note), 12) === 1) res.fall = { from: t7.note, to: n3.note, chord: ni.name };
  }
  return res;
}

const MOVE = ['', 'up a half step', 'up a whole step', 'up a minor third', 'up a major third', 'up a fourth', 'a tritone away', 'down a fourth', 'down a major third', 'down a minor third', 'down a whole step', 'down a half step'];
/** Direction of a key-center change, from tonic pitch classes. */
export const centerMove = (fromPc, toPc) => MOVE[mod(toPc - fromPc, 12)];
