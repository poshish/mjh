// Sample-accurate metronome + playhead using the Web Audio clock (lookahead scheduler).
// The scheduler runs slightly ahead of time; a requestAnimationFrame loop pops each beat when it is
// actually audible, so what you SEE lines up with what you HEAR.

export class Transport {
  /**
   * @param {object} o
   * @param {(beat:number, when:number, count:number)=>any} o.onSchedule  called when a beat is scheduled; returns a tag carried to onBeat
   * @param {(e:{beat:number,time:number,tag:any,count:number})=>void} o.onBeat  called when the beat is heard
   * @param {()=>void} o.onWrap  called (at schedule time) when the loop wraps
   * @param {()=>void} o.onEnd   called when a non-looping run finishes
   */
  constructor(o) {
    Object.assign(this, { bpm: 90, loop: { start: 0, end: 144, enabled: true }, countIn: true, beatsPerBar: 4, clickOn: true, clickVol: 0.5, subdiv: false, swing: 0, triplet: false }, o);
    this.ctx = null;
    this.pos = 0; // last audible beat (absolute, 0-based)
    this.playing = false;
    this.queue = [];
    this.last = null; // last popped queue item
  }

  ensureCtx() {
    if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }

  get spb() { return 60 / this.bpm; }

  start(noCount = false) {
    if (this.playing) return;
    const ctx = this.ensureCtx();
    this.playing = true;
    this.queue = [];
    this.nextBeat = this.pos;
    const fresh = this.pos === this.loop.start || this.pos === 0;
    this.countLeft = this.countIn && fresh && !noCount ? this.beatsPerBar : 0;
    this.nextTime = ctx.currentTime + 0.1;
    this.ending = false;
    this.timer = setInterval(() => this._tick(), 25);
    const raf = () => { if (!this.playing) return; this._pop(); this._raf = requestAnimationFrame(raf); };
    this._raf = requestAnimationFrame(raf);
  }

  pause() {
    if (!this.playing) return;
    this.playing = false;
    clearInterval(this.timer);
    cancelAnimationFrame(this._raf);
    this.queue = [];
  }

  stop() {
    this.pause();
    this.pos = this.loop.start;
    this.last = null;
  }

  /** Jump to an absolute beat (keeps playing if it was playing). */
  seek(beat) {
    const was = this.playing;
    this.pause();
    this.pos = beat;
    this.last = null;
    if (was) this.start(true);
  }

  /** Fractional absolute beat "now" (for recording). */
  beatNow() {
    if (!this.last || !this.ctx) return this.pos;
    return this.last.beat + (this.ctx.currentTime - this.last.time) / this.spb;
  }

  _tick() {
    const ctx = this.ctx;
    while (this.nextTime < ctx.currentTime + 0.12) {
      if (this.ending) return;
      let beat, count = 0;
      if (this.countLeft > 0) {
        count = this.countLeft; beat = this.loop.start - 1; this.countLeft--;
        this._click(this.nextTime, count === this.beatsPerBar ? 'hi' : 'lo', true);
        const tag = this.onSchedule?.(-count, this.nextTime, count);
        this.queue.push({ beat: -count, time: this.nextTime, tag, count });
      } else {
        beat = this.nextBeat;
        const tag = this.onSchedule?.(beat, this.nextTime, 0);
        this._click(this.nextTime, (beat % this.beatsPerBar) === 0 ? 'hi' : 'lo', false);
        if (this.triplet) {
          // Even triplet feel: two extra equally-spaced clicks per beat (ta-ka-ta), independent of the swing ratio.
          this._click(this.nextTime + this.spb * (1 / 3), 'sub', false);
          this._click(this.nextTime + this.spb * (2 / 3), 'sub', false);
        } else if (this.subdiv) {
          this._click(this.nextTime + this.spb * this._andFrac(), 'sub', false);
        }
        this.queue.push({ beat, time: this.nextTime, tag, count: 0 });
        this.nextBeat++;
        if (this.nextBeat >= this.loop.end) {
          if (this.loop.enabled) { this.onWrap?.(); this.nextBeat = this.loop.start; }
          else { this.ending = true; this.queue.push({ end: true, time: this.nextTime + this.spb }); }
        }
      }
      this.nextTime += this.spb;
    }
  }

  _pop() {
    const now = this.ctx.currentTime;
    while (this.queue.length && this.queue[0].time <= now) {
      const e = this.queue.shift();
      if (e.end) { this.playing = false; clearInterval(this.timer); cancelAnimationFrame(this._raf); this.pos = this.loop.start; this.onEnd?.(); return; }
      this.last = e;
      if (e.beat >= 0) this.pos = e.beat;
      this.onBeat?.(e);
    }
  }

  /** Fraction of a beat where the "and" subdivision click falls: 0.5 (straight 8ths) up to 2/3 (full triplet swing). */
  _andFrac() { return 0.5 + Math.max(0, Math.min(1, this.swing)) * (1 / 6); }

  _click(time, kind, count) {
    if (!this.clickOn) return;
    const ctx = this.ctx;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'square';
    o.frequency.value = kind === 'hi' ? (count ? 1600 : 1250) : kind === 'sub' ? 700 : (count ? 1100 : 850);
    const v = (kind === 'sub' ? 0.18 : 0.35) * this.clickVol;
    g.gain.setValueAtTime(0.0001, time);
    g.gain.exponentialRampToValueAtTime(v, time + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.05);
    o.connect(g).connect(ctx.destination);
    o.start(time); o.stop(time + 0.06);
  }

  /** Soft electric-piano-ish tone for hearing the chords/shape. */
  playNotes(midis, time, dur, vol = 0.12) {
    const ctx = this.ensureCtx();
    for (const m of midis) {
      const f = 440 * Math.pow(2, (m - 69) / 12);
      const o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
      o.type = 'triangle'; o.frequency.value = f;
      lp.type = 'lowpass'; lp.frequency.value = 2200;
      const end = time + Math.max(0.15, dur * 0.96);
      g.gain.setValueAtTime(0.0001, time);
      g.gain.exponentialRampToValueAtTime(vol, time + 0.01);
      g.gain.exponentialRampToValueAtTime(vol * 0.35, time + Math.min(0.5, dur * 0.5));
      g.gain.exponentialRampToValueAtTime(0.0001, end);
      o.connect(lp).connect(g).connect(ctx.destination);
      o.start(time); o.stop(end + 0.02);
    }
  }
}
