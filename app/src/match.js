// Pure matching of what you press against what is shown. One function feeds both the "match" tick on the
// chord card and the per-key marks on the keyboard, so the two can never disagree (docs/v2/DECISIONS.md item 3).
//
// Default: a chord tone played in ANY octave is right (V1 behaviour, the sourced position). A pressed chord tone that is
// not at the displayed octave is 'octave' (amber + arrow glyph on the key). A pressed note that is not a chord tone is 'wrong'.
// exactOctave (expert setting): another octave counts as wrong, and the card needs the exact MIDI notes.
// `lowest` (pitch class or null): the LOWEST pressed note must have this pitch class (level 7: the chosen inversion; level 8: the bass root).
// The caller decides per level; levels 0-6 pass null. exactOctave overrides it (exact MIDI notes already fix the inversion).
// Extra notes never block a match (as V1): they are marked 'wrong' on the keys but do not change `ok`.

/**
 * @param {number[]} targetMidis  the notes shown (chord, and melody if you pass it for the key marks)
 * @param {Iterable<number>} pressed MIDI notes you are holding
 * @param {{exactOctave?: boolean, lowest?: number|null}} [opts]
 * @returns {{ok: boolean, lowestOk: boolean, perKey: Map<number, 'right'|'octave'|'wrong'>}}
 */
export function matchState(targetMidis, pressed, { exactOctave = false, lowest = null } = {}) {
  const targets = new Set(targetMidis);
  const targetPcs = new Set([...targets].map((m) => ((m % 12) + 12) % 12));
  const down = new Set(pressed);
  const perKey = new Map();
  const havePcs = new Set();
  for (const m of down) {
    const pc = ((m % 12) + 12) % 12;
    if (targets.has(m)) { perKey.set(m, 'right'); havePcs.add(pc); }
    else if (targetPcs.has(pc)) { perKey.set(m, exactOctave ? 'wrong' : 'octave'); if (!exactOctave) havePcs.add(pc); }
    else perKey.set(m, 'wrong');
  }
  const chordOk = down.size > 0 && targets.size > 0 && (exactOctave ? [...targets].every((m) => down.has(m)) : [...targetPcs].every((p) => havePcs.has(p)));
  const lowestOk = exactOctave || lowest === null || lowest === undefined || down.size === 0 || (((Math.min(...down) % 12) + 12) % 12) === lowest;
  return { ok: chordOk && lowestOk, lowestOk, perKey };
}
