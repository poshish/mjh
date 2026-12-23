/** A declared review is necessary but never by itself proof of musical correctness.
 * This schema requires every beat of every bar to be accounted for by a note or
 * an explicit rest. Ties crossing barlines must be split at the barline.
 */
export function reviewedMelodyComplete(song) {
  const bpb = song.bpb ?? song.beatsPerBar;
  const bars = song.barCount ?? song.bars?.length;
  const review = song.melodyReview;
  if (song.melodyStatus !== 'transcribed' || !Number.isInteger(bpb) || bpb < 1 ||
      !Number.isInteger(bars) || bars < 1 ||
      !review || typeof review.source !== 'string' || !review.source.trim() ||
      typeof review.reviewer !== 'string' || !review.reviewer.trim() ||
      !Array.isArray(song.melody) || !song.melody.length) return false;

  const byBar = Array.from({ length: bars }, () => []);
  for (const n of song.melody) {
    if (!n || n.conf !== 'verified' || !Number.isInteger(n.bar) || n.bar < 1 || n.bar > bars ||
        !Number.isFinite(n.beat) || !Number.isFinite(n.dur) || n.beat < 1 || n.dur <= 0 ||
        n.beat + n.dur > bpb + 1 + 1e-6 ||
        (n.rest === true ? n.midi !== undefined : !Number.isInteger(n.midi) || n.midi < 0 || n.midi > 127)) return false;
    byBar[n.bar - 1].push(n);
  }
  return byBar.every((events) => {
    events.sort((a, b) => a.beat - b.beat);
    let next = 1;
    for (const n of events) {
      if (Math.abs(n.beat - next) > 1e-6) return false; // gap or overlap
      next = n.beat + n.dur;
    }
    return Math.abs(next - (bpb + 1)) <= 1e-6;
  });
}

/** Sources that belong to the learner, not to the app: a recorded take, or the tune read from their own chart on the Melody page.
 *  They are shown as the learner's own and never count as the app's reviewed transcription. */
const OWN = new Set(['recorded', 'chart']);
export const isOwn = (notes) => notes.length > 0 && notes.every((n) => OWN.has(n.conf));

/** Read what the Melody page left for us (see forApp in melody/logic.js). Anything malformed is ignored. */
export function chartMelody(data, songId, totalBeats) {
  if (!data || data.v !== 1 || data.song !== songId || !Array.isArray(data.notes) || !data.notes.length) return [];
  const ok = data.notes.every((n) => n && Number.isFinite(n.at) && n.at >= 0 && Number.isFinite(n.dur) && n.dur > 0 && n.at + n.dur <= totalBeats + 1e-6 && Number.isInteger(n.midi) && n.midi >= 21 && n.midi <= 108);
  const pc = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, spelled = (n) => n.letter in pc && Number.isInteger(n.alter) && Math.abs(n.alter) <= 2 && (pc[n.letter] + n.alter - n.midi) % 12 === 0;
  return ok ? data.notes.map((n) => ({ at: n.at, dur: n.dur, midi: n.midi, conf: 'chart', ...(spelled(n) ? { letter: n.letter, alter: n.alter } : {}) })) : [];
}

/** Melody notes that start in the beat [beat, beat+1), with their true off-beat position. `fresh` (playback starts or jumps here)
 *  also gives the rest of a note already sounding. Lengths stop at the end of the loop. */
export function notesInBeat(notes, beat, loopEnd, fresh = false) {
  const out = [];
  for (const n of notes) {
    const end = Math.min(n.at + n.dur, loopEnd);
    if (n.at >= beat - 1e-6 && n.at < beat + 1 - 1e-6) out.push({ midi: n.midi, offset: Math.max(0, n.at - beat), dur: end - n.at });
    else if (fresh && n.at < beat && end > beat + 1e-6) out.push({ midi: n.midi, offset: 0, dur: end - beat });
  }
  return out;
}

/** Choose playable melody events without silently promoting a research sketch.
 * The learner's own melody (chart reading or recorded take) takes precedence when present.
 */
export function selectMelodySource(song, saved = null) {
  const recorded = Array.isArray(saved)
    ? saved.filter((n) => n && OWN.has(n.conf) && Number.isFinite(n.at) && Number.isFinite(n.midi) && Number.isFinite(n.dur) && n.dur > 0)
    : [];
  if (recorded.length) return recorded.map((n) => ({ ...n }));

  if (!reviewedMelodyComplete(song)) return [];

  const bpb = song.bpb ?? song.beatsPerBar;
  return song.melody.filter((n) => n.rest !== true).map((n) => ({ at: (n.bar - 1) * bpb + (n.beat - 1), midi: n.midi, dur: n.dur, conf: n.conf }));
}
