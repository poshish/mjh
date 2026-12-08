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
