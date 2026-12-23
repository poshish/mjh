// Music theory core for My Jazz Hands.
// Chords are stored KEY-RELATIVE ({deg, acc} = scale degree 1-7 + accidental) so that
// changing the key is just a re-spelling: every chord name, tone and Roman numeral follows.

export const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
export const LETTER_PC = [0, 2, 4, 5, 7, 9, 11];
export const MAJOR = [0, 2, 4, 5, 7, 9, 11];

export const mod = (n, m = 12) => ((n % m) + m) % m;
const norm = (n) => { n = mod(n); return n > 6 ? n - 12 : n; }; // -5..6

export function accStr(a) {
  if (a === 0) return '';
  if (a === 1) return '♯';
  if (a === -1) return '♭';
  if (a === 2) return '𝄪';
  if (a === -2) return '𝄫';
  return a > 0 ? '♯'.repeat(a) : '♭'.repeat(-a);
}

// Selectable key centers (major). Both F♯ and G♭ are offered so spelling matches what you read.
export const KEYS = [
  { id: 'C', letter: 0, acc: 0 },
  { id: 'Db', letter: 1, acc: -1 },
  { id: 'D', letter: 1, acc: 0 },
  { id: 'Eb', letter: 2, acc: -1 },
  { id: 'E', letter: 2, acc: 0 },
  { id: 'F', letter: 3, acc: 0 },
  { id: 'F#', letter: 3, acc: 1 },
  { id: 'Gb', letter: 4, acc: -1 },
  { id: 'G', letter: 4, acc: 0 },
  { id: 'Ab', letter: 5, acc: -1 },
  { id: 'A', letter: 5, acc: 0 },
  { id: 'Bb', letter: 6, acc: -1 },
  { id: 'B', letter: 6, acc: 0 },
];
export const keyById = (id) => KEYS.find((k) => k.id === id);

export const pcOf = (n) => mod(LETTER_PC[n.letter] + n.acc);
export const noteName = (n) => LETTERS[n.letter] + accStr(n.acc);
export const keyLabel = (k) => noteName(k);

/** Spelled note of scale degree `deg` (1-7) of the major scale on `key`. */
export function scaleNote(key, deg) {
  const letter = mod(key.letter + deg - 1, 7);
  const target = mod(pcOf(key) + MAJOR[deg - 1]);
  return { letter, acc: norm(target - LETTER_PC[letter]) };
}

const NATURAL_LETTER = { 0: 0, 2: 1, 4: 2, 5: 3, 7: 4, 9: 5, 11: 6 }; // pitch class -> letter index
const SHARP_KEY_LETTERS = [4, 1, 5, 2, 6]; // G D A E B (F♯ handled by its accidental)

/** G D A E B F♯ major are the "sharp keys"; C, F and every flat key are not. */
export const isSharpKey = (key) => key.acc > 0 || (key.acc === 0 && SHARP_KEY_LETTERS.includes(key.letter));

/**
 * Lead-sheet spelling of a chord root from its pitch class.
 * 1. White-key pitch classes are always the natural letter (fewest accidentals; never E♯/B♯/C♭/F♭).
 * 2. Black keys: sharps in sharp keys, flats everywhere else.
 * 3. Pitch class 6 in a non-sharp key follows the degree's own accidental (♯4 -> F♯, ♭5/♭2/natural -> G♭).
 * Double accidentals are therefore never used for a root.
 */
export function spellRootPc(pc, key, acc = 0) {
  pc = mod(pc);
  if (pc in NATURAL_LETTER) return { letter: NATURAL_LETTER[pc], acc: 0 };
  let sharp = isSharpKey(key);
  if (pc === 6 && !sharp) sharp = acc > 0;
  return sharp ? { letter: NATURAL_LETTER[pc - 1], acc: 1 } : { letter: NATURAL_LETTER[pc + 1], acc: -1 };
}

const ZONE_KEY = { 0: [0, 0], 1: [1, -1], 2: [1, 0], 3: [2, -1], 4: [2, 0], 5: [3, 0], 7: [4, 0], 8: [5, -1], 9: [5, 0], 10: [6, -1], 11: [6, 0] };

/**
 * The local key of a zone: its tonic spelled as the enharmonic MAJOR key with the fewest sharps/flats
 * (A♭ not G♯, B not C♭, D♭ not C♯). F♯/G♭ tie -> follow the sign of the selected song key.
 */
export function zoneKeyOf(key, center) {
  const pc = mod(pcOf(key) + MAJOR[center.deg - 1] + center.acc);
  if (pc === 6) return isSharpKey(key) ? { letter: 3, acc: 1 } : { letter: 4, acc: -1 };
  const [letter, acc] = ZONE_KEY[pc];
  return { letter, acc };
}

/**
 * Spelled root of a key-relative chord root {deg, acc}.
 * With a zone centre: a root that is a diatonic degree of the zone's major key is spelled as that degree of the zone key
 * (ii-V-I of a zone share one accidental family); other roots fall back to the pitch-class rule of spellRootPc.
 */
export function chordRoot(key, { deg, acc }, center) {
  const pc = mod(pcOf(key) + MAJOR[deg - 1] + acc);
  if (center) {
    const zk = zoneKeyOf(key, center);
    const i = MAJOR.indexOf(mod(pc - pcOf(zk)));
    if (i >= 0) return scaleNote(zk, i + 1);
  }
  return spellRootPc(pc, key, acc);
}

/** Note `letterSteps` letters above `root` that sits `semis` semitones above it. */
export function spellAbove(root, letterSteps, semis) {
  const letter = mod(root.letter + letterSteps, 7);
  const target = mod(pcOf(root) + semis);
  return { letter, acc: norm(target - LETTER_PC[letter]) };
}

/** "#4" -> {deg:4, acc:1}; "b3" -> {deg:3, acc:-1}; "6" -> {deg:6, acc:0} */
export function parseRoot(s) {
  const m = /^([#b]?)([1-7])$/.exec(String(s));
  if (!m) throw new Error('bad root ' + s);
  return { deg: Number(m[2]), acc: m[1] === '#' ? 1 : m[1] === 'b' ? -1 : 0 };
}

// t=3rd, f=5th, s=7th, n=9th (semitones above root). f13 = the 13th used on dominants in rootless shapes.
export const QUALITIES = {
  maj7: { sym: 'Maj7', t: 4, f: 7, s: 11, n: 14, lower: false, rn: 'maj7' },
  m7: { sym: 'm7', t: 3, f: 7, s: 10, n: 14, lower: true, rn: '7' },
  7: { sym: '7', t: 4, f: 7, s: 10, n: 14, f13: 9, lower: false, rn: '7' },
  m7b5: { sym: 'm7♭5', t: 3, f: 6, s: 10, n: 14, lower: true, rn: 'ø7' },
  o7: { sym: '°7', t: 3, f: 6, s: 9, n: 14, lower: true, rn: '°7' },
  '7b9': { sym: '7♭9', t: 4, f: 7, s: 10, n: 13, lower: false, rn: '7♭9' }, // no 13th: 3-5-♭7-♭9 is the convention
  '7+': { sym: '+7', t: 4, f: 8, s: 10, n: 14, lower: false, rn: '+7' },
};

/**
 * Optional song-data field `ltOf:'prev'`: spell a diminished chord as the LEADING TONE of the previous chord's root
 * (Cm7 -> B°7). Used only when that spelling is clean (root with <=1 accidental and not E♯/B♯/C♭/F♭; such a root is respelled to its natural
 * enharmonic: E♯->F, B♯->C, F𝄪->G). Tones are letter-correct from the chosen root (may contain a double accidental); otherwise the normal zone spelling is used.
 */
function leadingToneRoot(key, chord) {
  if (chord.ltOf !== 'prev' || !chord.prev) return null;
  const pr = chordRoot(key, chord.prev.root, chord.prev.zone);
  const letter = mod(pr.letter - 1, 7);
  const cand = { letter, acc: norm(mod(pcOf(pr) - 1) - LETTER_PC[letter]) };
  const bad = Math.abs(cand.acc) > 1 || (cand.acc === 1 && (letter === 2 || letter === 6)) || (cand.acc === -1 && (letter === 0 || letter === 3));
  if (bad) { // readability: E♯->F, B♯->C, F𝄪->G ... (natural enharmonic root); tones are then spelled from that root
    const pc = pcOf(cand);
    return pc in NATURAL_LETTER ? { letter: NATURAL_LETTER[pc], acc: 0 } : null;
  }
  return cand;
}

/** Fully spelled chord in a key: name, root pc, and the spelled chord tones. */
export function chordInfo(chord, key) {
  const q = QUALITIES[chord.q];
  const root = leadingToneRoot(key, chord) ?? chordRoot(key, chord.root, chord.zone);
  const tones = {
    R: { semis: 0, note: root },
    3: { semis: q.t, note: spellAbove(root, 2, q.t) },
    5: { semis: q.f, note: spellAbove(root, 4, q.f) },
    7: { semis: q.s, note: spellAbove(root, 6, q.s) },
    9: { semis: q.n, note: spellAbove(root, 8, q.n) },
  };
  if (q.f13) tones[13] = { semis: q.f13, note: spellAbove(root, 5, q.f13) };
  return { key, root, pc: pcOf(root), q, tones, name: noteName(root) + q.sym };
}

const RN = ['I', '♭II', 'II', '♭III', 'III', 'IV', '♯IV', 'V', '♭VI', 'VI', '♭VII', 'VII'];

/** Roman numeral of a chord root relative to a zone center (both as semitones above the song tonic). */
export function romanNumeral(rootSemis, centerSemis, qName) {
  const q = QUALITIES[qName];
  let r = RN[mod(rootSemis - centerSemis)];
  if (q.lower) r = r.replace(/[IV]+/, (m) => m.toLowerCase());
  return r + q.rn;
}

export const degSemis = ({ deg, acc }) => MAJOR[deg - 1] + acc;

export function midiName(m) {
  const names = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
  return names[mod(m)] + (Math.floor(m / 12) - 1);
}

/** Name a melody note in the key center `key`. `n` carries the spelling printed in the same key center at home (`home`), so D♭ in A♭ stays the
 *  fourth degree in every key, and a G♯ printed over E major moves with E major.
 *  Without a printed spelling (a recorded take), flat keys get flats and sharp keys get sharps. */
export function melodyName(n, home, key, midi = n.midi) {
  if (n.letter) {
    const from = { letter: LETTERS.indexOf(n.letter), acc: n.alter }, to = spellAbove(key, mod(from.letter - home.letter, 7), mod(pcOf(from) - pcOf(home)));
    if (Math.abs(to.acc) <= 1) return to;
  }
  const sharp = isSharpKey(key), pc = mod(midi), i = LETTER_PC.indexOf(pc);
  return i >= 0 ? { letter: i, acc: 0 } : sharp ? { letter: LETTER_PC.indexOf(pc - 1), acc: 1 } : { letter: LETTER_PC.indexOf(pc + 1), acc: -1 };
}
