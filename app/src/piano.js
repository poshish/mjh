// The one instrument both hands play. Chord and melody share it, so they sound like one piano and not two beeps.
//   - polyphonic: every key has its own voice
//   - a held note fades slowly, like a struck string, and stays audible for its whole length
//   - one key is one string: striking a key that is still held replaces its sound (two copies of one pitch cancel or swell)
//   - everything goes through one room and one gentle limiter
export const RELEASE = 0.07;

/** What to do with a key that is already sounding when it is struck again. Pure, so it can be tested. */
export function strike(voices, midi, time, end, eps = 0.004) {
  let until = end; const cut = [];
  for (const v of voices) {
    if (v.midi !== midi || v.end <= time + eps) continue;
    if (Math.abs(v.start - time) <= eps) return { same: v, end: Math.max(end, v.end), cut };   // both hands, same key, same moment
    if (v.start > time) continue;
    until = Math.max(until, v.end); cut.push(v);                                              // still held: new attack, same hold
  }
  return { same: null, end: until, cut };
}

export class Piano {
  constructor(ctx) {
    this.ctx = ctx; this.voices = [];
    this.wave = ctx.createPeriodicWave(new Float32Array(8), new Float32Array([0, 1, 0.5, 0.22, 0.14, 0.07, 0.04, 0.02]));   // overtones keep low notes audible on small speakers
    const out = this.out = ctx.createGain(), lim = ctx.createDynamicsCompressor(), room = ctx.createConvolver(), wet = ctx.createGain();
    lim.threshold.value = -14; lim.knee.value = 12; lim.ratio.value = 4; lim.attack.value = 0.004; lim.release.value = 0.2;
    const n = Math.round(ctx.sampleRate * 0.9), ir = ctx.createBuffer(2, n, ctx.sampleRate); let seed = 7;
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) { seed = (seed * 16807) % 2147483647; d[i] = (seed / 1073741824 - 1) * Math.exp(-6 * i / n); } }
    room.buffer = ir; wet.gain.value = 0.18;
    out.connect(lim); out.connect(room); room.connect(wet).connect(lim); lim.connect(ctx.destination);
  }

  play(midis, time, dur, vol) {
    const { ctx } = this;
    for (const midi of midis) {
      const s = strike(this.voices, midi, time, time + Math.max(0.15, dur * 0.97));
      if (s.same) { if (vol > s.same.vol) s.same.level.gain.value = s.same.vol = vol; this._hold(s.same, s.end); continue; }
      for (const v of s.cut) { v.end = time; v.g.gain.setTargetAtTime(0, time, 0.012); v.o.stop(time + 0.1); }
      const f = 440 * 2 ** ((midi - 69) / 12), o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain(), level = ctx.createGain();
      o.setPeriodicWave(this.wave); o.frequency.value = f;
      lp.type = 'lowpass'; lp.Q.value = 0.3; lp.frequency.setValueAtTime(Math.min(7000, f * 9 + 600), time); lp.frequency.setTargetAtTime(f * 3.5 + 500, time, 0.35);
      level.gain.value = vol;
      g.gain.setValueAtTime(0, time); g.gain.linearRampToValueAtTime(1, time + 0.006); g.gain.setTargetAtTime(0.5, time + 0.006, 0.3);
      o.connect(lp).connect(g).connect(level).connect(this.out);
      const v = { midi, start: time, end: 0, vol, o, g, level }; this.voices.push(v);
      o.onended = () => { this.voices = this.voices.filter((x) => x !== v); };
      o.start(time); this._hold(v, s.end);
    }
  }

  /** Let a note ring until `end`: a slow fade while held, then a short release. */
  _hold(v, end) {
    if (end <= v.end) return;
    const slow = Math.max(v.start + 0.9, v.end || 0);
    if (v.end) v.g.gain.cancelScheduledValues(v.end - 1e-4);
    if (slow < end) v.g.gain.setTargetAtTime(0, slow, 3.5 * 2 ** ((48 - v.midi) / 24));
    v.g.gain.setTargetAtTime(0, end, RELEASE); v.end = end; v.o.stop(end + RELEASE * 7);
  }

  /** Silence everything, including notes already queued. */
  hush() {
    const t = this.ctx.currentTime;
    for (const v of this.voices) { try { if (v.start > t) v.level.gain.value = 0; v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, 0.02); v.o.stop(t + 0.12); } catch { /* already ended */ } }
    this.voices = [];
  }
}
