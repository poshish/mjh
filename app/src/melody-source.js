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

/** Choose playable melody events without silently promoting a research sketch.
 * A learner's own recorded take takes precedence when present.
 */
export function selectMelodySource(song, saved = null) {
  const recorded = Array.isArray(saved)
    ? saved.filter((n) => n && n.conf === 'recorded' && Number.isFinite(n.at) && Number.isFinite(n.midi) && Number.isFinite(n.dur) && n.dur > 0)
    : [];
  if (recorded.length) return recorded.map((n) => ({ ...n }));

  if (!reviewedMelodyComplete(song)) return [];

  const bpb = song.bpb ?? song.beatsPerBar;
  return song.melody.filter((n) => n.rest !== true).map((n) => ({ at: (n.bar - 1) * bpb + (n.beat - 1), midi: n.midi, dur: n.dur, conf: n.conf }));
}
