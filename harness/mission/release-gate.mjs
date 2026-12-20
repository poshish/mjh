#!/usr/bin/env node
// Supervised, self-declared receipts. This gate checks evidence shape and revision binding;
// it cannot authenticate agents, verify musical perception, or launch other providers.
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { reviewedMelodyComplete } from '../../app/src/melody-source.js';

export const root = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const requiredChecks = ['tests', 'audit', 'cleanBuild', 'browser1440', 'browser1000', 'browser620', 'playback', 'overflow', 'keyCentre', 'melodyCue', 'fourth', 'keyboardFocus', 'accessibleLabels', 'publicMedia'];
const roles = ['builder', 'musician', 'design', 'qa'];
const hex = /^[a-f0-9]{64}$/;
function safePath(path) {
  if (typeof path !== 'string' || !path || path.includes('\\')) return null;
  const full = resolve(root, path), rel = relative(root, full);
  return rel && rel !== '..' && !rel.startsWith('..' + sep) ? full : null;
}
export function candidateDigest(paths) {
  if (!Array.isArray(paths) || !paths.length || new Set(paths).size !== paths.length) throw Error('unique candidate paths required');
  const hash = createHash('sha256');
  for (const path of [...paths].sort()) {
    const full = safePath(path);
    if (!full || !existsSync(full)) throw Error(`missing or unsafe candidate path: ${path}`);
    hash.update(path + '\0'); hash.update(readFileSync(full)); hash.update('\0');
  }
  return hash.digest('hex');
}
function eventKey(n) { return [n.bar, n.beat, n.dur, n.rest === true ? 'rest' : n.midi, n.conf].join('|'); }
export function evaluate(packet, receipts, song, actualDigest, branch, head) {
  const errors = [];
  const fail = (s) => errors.push(s);
  if (!packet || packet.id !== 'jazz-two-hand-2026-12-20' || !hex.test(packet.candidateDigest ?? '') || packet.candidateDigest !== actualDigest) fail('candidate digest absent or differs from current files');
  if (packet?.branch !== branch || packet?.baseCommit !== head) fail('branch/base commit differs from packet');
  if (!Array.isArray(packet?.assignments) || new Set(packet.assignments.map(a => a.role)).size !== roles.length || roles.some(role => !packet.assignments.some(a => a.role === role && a.tier && a.seat && a.files?.length))) fail('four distinct staffed assignments required');
  const seats = packet?.assignments?.map(a => a.seat) ?? [];
  if (new Set(seats).size !== roles.length) fail('builder, musician, design and QA seats must differ');
  for (const role of roles) {
    const r = receipts?.[role];
    if (!r || r.missionId !== packet?.id || r.role !== role || r.seat !== packet?.assignments?.find(a => a.role === role)?.seat || r.candidateDigest !== actualDigest || r.verdict !== 'pass' || !r.evidence?.length) fail(`${role} pass receipt missing, failing, or stale`);
  }
  const music = receipts?.musician;
  if (!reviewedMelodyComplete(song)) fail('production full-transcription gate remains closed');
  if (music?.sourceIdentity?.match !== 'exact' || !hex.test(music?.sourceIdentity?.sha256 ?? '') || music.sourceIdentity.sha256 !== packet?.sourceSha256 || !music?.sourceIdentity?.evidence) fail('exact photographed source identity unverified');
  if (music?.independent !== true || music?.completeNoteByNote !== true) fail('independent complete note-by-note review absent');
  const bpb = song?.bpb ?? song?.beatsPerBar, count = song?.barCount ?? song?.bars?.length;
  if (count !== 36 || !Array.isArray(song?.melody) || !Array.isArray(music?.bars) || music.bars.length !== 36) fail('36-bar music coverage absent');
  else {
    const expected = song.melody.map(eventKey).sort();
    const actual = music.bars.flatMap((b, i) => {
      if (b.bar !== i + 1 || b.verified !== true || !Array.isArray(b.events) || !b.events.length || !b.evidence ||
          ['accidentals', 'rests', 'ties', 'onsets', 'durations'].some(part => b.checked?.[part] !== true)) fail(`bar ${i + 1} has no complete verified review`);
      return (b.events ?? []).map(eventKey);
    }).sort();
    if (JSON.stringify(actual) !== JSON.stringify(expected)) fail('note-by-note receipt does not match candidate melody');
    for (let bar = 1; bar <= count; bar++) {
      let t = 1;
      for (const n of song.melody.filter(n => n.bar === bar).sort((a, b) => a.beat - b.beat)) {
        if (n.conf !== 'verified' || !Number.isFinite(n.beat) || !Number.isFinite(n.dur) || n.dur <= 0 || Math.abs(n.beat - t) > 1e-6 || (n.rest !== true && !Number.isInteger(n.midi))) fail(`bar ${bar} incomplete or unverified at beat ${t}`);
        t = n.beat + n.dur;
      }
      if (Math.abs(t - (bpb + 1)) > 1e-6) fail(`bar ${bar} has uncovered duration`);
    }
  }
  const qa = receipts?.qa;
  if (qa?.independent !== true || qa?.reviewedBuilderSeat !== packet?.assignments?.find(a => a.role === 'builder')?.seat) fail('separate QA review of builder absent');
  for (const check of requiredChecks) if (qa?.checks?.[check]?.result !== 'pass' || !qa.checks[check].evidence) fail(`QA ${check} not evidenced as pass`);
  for (const role of ['design', 'musician']) if (receipts?.[role]?.findings?.some(f => f.severity === 'blocking' && !f.resolved)) fail(`${role} has open blocking finding`);
  return { verdict: errors.length ? 'hold' : 'publish-candidate', errors };
}
function json(path) { return JSON.parse(readFileSync(resolve(root, path), 'utf8')); }
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const packet = json('harness/mission/packet.json');
  try {
    const digest = candidateDigest(packet.candidatePaths);
    if (process.argv[2] === 'snapshot') { console.log(digest); process.exit(0); }
    const receipts = Object.fromEntries(roles.map(role => {
      const path = `harness/mission/receipts/${role}.json`;
      return [role, existsSync(resolve(root, path)) ? json(path) : null];
    }));
    const song = json('app/songs/all-the-things-you-are.json');
    const photo = resolve(root, 'app/songs/all-the-things-you-are.jpg');
    if (!existsSync(photo) || createHash('sha256').update(readFileSync(photo)).digest('hex') !== packet.sourceSha256) throw Error('exact local photograph absent or differs from packet hash');
    const branch = execFileSync('git', ['branch', '--show-current'], { cwd: root, encoding: 'utf8' }).trim();
    const head = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
    const result = evaluate(packet, receipts, song, digest, branch, head);
    console.log(JSON.stringify(result, null, 2)); process.exit(result.verdict === 'hold' ? 1 : 0);
  } catch (error) { console.error(`release gate held: ${error.message}`); process.exit(1); }
}
