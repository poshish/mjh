// Separate two-hand exercise. The ordinary rootless plan is not changed.
import { chordInfo, midiName } from './theory.js';
import { midiFor, displayNote, intervalLabel } from './voicing.js';
import { shiftFor } from './song.js';
import { selectMelodySource, reviewedMelodyComplete, isOwn } from './melody-source.js';

export const sliderRange = (position) => ({ low: 36 + 12 * position, high: 72 + 12 * position });

/** Physical reachability; exact LH pitches never move to suit the slider. */
export function leftHandReachability(notes, position) {
  const range = sliderRange(position);
  const outside = notes.filter((n) => n.midi < range.low || n.midi > range.high);
  return { ...range, outside, playable: outside.length === 0 };
}

/** Low root plus one selected chord tone, preserving actual engine spellings and roles. */
export function leftHandShell(ev, key, interval = '3') {
  if (!['R', '3', '5', '7'].includes(interval)) throw new RangeError('Unsupported LH interval');
  const info = chordInfo(ev.chord, key);
  const root = midiFor(info.pc, 36);
  return (interval === 'R' ? ['R'] : ['R', interval]).map((role, i) => ({
    midi: root + (i ? info.tones[role].semis : 0), role, bass: i === 0,
    name: info.tones[role].note,
    display: displayNote(info.tones[role].note, key),
    label: intervalLabel(role, info.tones[role].semis),
  }));
}

/** Playable RH uses the same full-song gate as the rest of the app. No draft preview here. */
export function twoHandAt(song, key, beat, personalTake = null, interval = '3') {
  const ev = song.eventAtBeat(beat);
  const lh = leftHandShell(ev, key, interval);
  const shift = shiftFor(song, key);
  const source = selectMelodySource(song, personalTake);
  const ownTake = isOwn(source), fromChart = ownTake && source[0].conf === 'chart';
  const blockedDraft = !source.length && !reviewedMelodyComplete(song);
  const rh = source.filter((n) => beat >= n.at - 1e-6 && beat < n.at + n.dur - 1e-6)
    .map((n) => ({ midi: n.midi + shift, role: 'M', conf: n.conf, ...(n.name ? { name: n.name } : {}) }));
  const top = Math.max(...lh.map((n) => n.midi));
  const unisons = rh.filter((r) => lh.some((n) => n.midi === r.midi));
  const rootConflicts = unisons.filter((r) => r.midi === lh[0].midi && lh.length > 1 && lh[1].midi > r.midi);
  const crossings = rh.filter((r) => r.midi < top && !unisons.includes(r));
  return { ev, lh, rh, unisons, rootConflicts, crossings, blockedDraft,
    source: fromChart ? 'melody from your chart' : ownTake ? 'your recorded take; not score-verified' : blockedDraft ? 'bundled score melody withheld pending independent review; optional personal take available' : 'complete reviewed score transcription',
    description: `${lh.map((n) => `${n.label} ${midiName(n.midi)}`).join(' and ')} left hand; ${rh.length ? rh.map((n) => midiName(n.midi)).join(', ') + ' right hand' : ownTake ? 'no melody note at this beat' : blockedDraft ? 'no playable right-hand score cue' : 'no right-hand note at this beat'}` };
}
