// MIDI input (Web MIDI, e.g. Yamaha Reface over USB) + QWERTY fallback (opt-in) so the app works without hardware.
// Web MIDI works in Chrome/Edge (not Safari). The page must be served from localhost or https.

const QWERTY = { a: 60, w: 61, s: 62, e: 63, d: 64, f: 65, t: 66, g: 67, y: 68, h: 69, u: 70, j: 71, k: 72, o: 73, l: 74, p: 75 };

export class MidiIn {
  constructor({ onNote, onStatus }) {
    this.onNote = onNote; this.onStatus = onStatus;
    this.access = null; this.inputs = new Map(); this.sel = null;
    this.octave = 0;
    this.qwertyOn = false; // computer-key piano is opt-in so it cannot collide with the letter shortcuts (L, N, C, M, H, R)
    window.addEventListener('keydown', (e) => this._qwerty(e, true));
    window.addEventListener('keyup', (e) => this._qwerty(e, false));
  }

  async init() {
    if (!navigator.requestMIDIAccess) { this.onStatus?.('Web MIDI is not supported here. Use Chrome or Edge, or turn on the computer-key piano below.', []); return; }
    try {
      this.access = await navigator.requestMIDIAccess();
      this.access.onstatechange = () => this.refresh();
      this.refresh();
    } catch (err) {
      this.onStatus?.('MIDI permission denied or unavailable (' + err.name + '). The computer-key piano below still works.', []);
    }
  }

  refresh() {
    const list = [...this.access.inputs.values()];
    list.forEach((i) => { i.onmidimessage = null; });
    this.inputs = new Map(list.map((i) => [i.id, i]));
    if (!this.sel || !this.inputs.has(this.sel)) {
      const reface = list.find((i) => /reface/i.test(i.name)) ?? list[0];
      this.sel = reface?.id ?? null;
    }
    this.attach();
    this.onStatus?.(list.length ? '' : 'No MIDI inputs found. Plug in the Reface (USB), or turn on the computer-key piano below.', list.map((i) => ({ id: i.id, name: i.name })), this.sel);
  }

  select(id) { this.sel = id; this.attach(); }

  attach() {
    for (const [id, i] of this.inputs) i.onmidimessage = id === this.sel ? (m) => this._msg(m) : null;
  }

  _msg(m) {
    const [st, n, v] = m.data;
    const cmd = st & 0xf0;
    if (cmd === 0x90 && v > 0) this.onNote(n, true, v);
    else if (cmd === 0x80 || (cmd === 0x90 && v === 0)) this.onNote(n, false, 0);
  }

  _qwerty(e, down) {
    if ((down && !this.qwertyOn) || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    const n = QWERTY[e.key.toLowerCase()];
    if (n !== undefined) this.onNote(n + this.octave * 12, down, 90);
  }
}
