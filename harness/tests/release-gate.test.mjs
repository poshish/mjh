import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, candidateDigest } from '../mission/release-gate.mjs';
import { readFileSync } from 'node:fs';
const packet = JSON.parse(readFileSync(new URL('../mission/packet.json', import.meta.url)));
const shipped = JSON.parse(readFileSync(new URL('../../app/songs/all-the-things-you-are.json', import.meta.url)));
// The song file ships without a melody, so these tests use an invented one: one held note per bar, a triplet in bar 31, one uncertain note in bar 7. Not the tune.
const song = { ...shipped, melody: Array.from({ length: 36 }, (_, i) => i + 1).flatMap(bar => bar === 31
  ? [{ bar, beat: 1, dur: 2, midi: 60, conf: 'verified' }, ...[0, 1, 2].map(k => ({ bar, beat: 3 + k * 2 / 3, dur: 2 / 3, midi: 60, conf: 'verified' }))]
  : [{ bar, beat: 1, dur: 4, midi: 60, conf: bar === 7 ? 'guess' : 'verified' }]) };
const digest = candidateDigest(packet.candidatePaths);
const base = () => ({ ...packet, candidateDigest: digest });
const receipts = () => Object.fromEntries(packet.assignments.map(a => [a.role, { missionId: packet.id, role: a.role, seat: a.seat, candidateDigest: digest, verdict: 'pass', evidence: ['evidence.md'] }]));
function result(p = base(), r = receipts(), s = song) { return evaluate(p, r, s, digest, packet.branch, packet.baseCommit); }
test('actual draft and absent receipts are held', () => {
  assert.equal(result().verdict, 'hold');
  assert.equal(result(base(), receipts(), shipped).verdict, 'hold');
  assert.match(result().errors.join(' '), /exact photographed source identity|36-bar music coverage/);
  assert.equal(result(base(), {}).verdict, 'hold');
});
test('stale revision and seat collision are held', () => {
  const r = receipts(); r.qa.candidateDigest = '0'.repeat(64);
  assert.match(result(base(), r).errors.join(' '), /qa pass receipt/);
  const p = base(); p.assignments = p.assignments.map(a => ({ ...a, seat: 'same' }));
  assert.match(result(p).errors.join(' '), /seats must differ/);
});
test('complete-looking self-report cannot bypass missing QA or uncertain notes', () => {
  const r = receipts();
  r.musician = { ...r.musician, independent: true, completeNoteByNote: true, sourceIdentity: { match: 'exact', sha256: packet.sourceSha256, evidence: 'source comparison' }, bars: Array.from({length:36}, (_, i) => ({ bar:i+1, verified:true, evidence:'photo', events:song.melody.filter(n => n.bar === i+1) })) };
  r.qa = { ...r.qa, independent:true, reviewedBuilderSeat:'jazz-builder', checks: {} };
  const errors = result(base(), r).errors.join(' ');
  assert.match(errors, /bar 7 incomplete or unverified/);
  assert.match(errors, /QA cleanBuild not evidenced/);
});
test('repeated triplet onset is detected despite a claimed complete review', () => {
  const r = receipts();
  const badSong = structuredClone(song);
  const triplet = badSong.melody.filter(n => n.bar === 31 && n.beat >= 3);
  triplet.forEach(n => n.beat = 3);
  const bars = Array.from({length:36}, (_, i) => ({ bar:i+1, verified:true, evidence:'photo', events:badSong.melody.filter(n => n.bar === i+1) }));
  r.musician = { ...r.musician, independent:true, completeNoteByNote:true, sourceIdentity:{match:'exact',sha256:packet.sourceSha256,evidence:'photo'}, bars };
  assert.match(result(base(), r, badSong).errors.join(' '), /bar 31 incomplete/);
});

test('missing bar and absent role are rejected independently', () => {
  const r = receipts(); delete r.design;
  assert.match(result(base(), r).errors.join(' '), /design pass receipt/);
  const complete = receipts(); complete.musician = { ...complete.musician, independent:true, completeNoteByNote:true, sourceIdentity:{match:'exact',sha256:packet.sourceSha256,evidence:'photo'}, bars:Array.from({length:35}, (_, i) => ({bar:i+1,verified:true,evidence:'photo',events:song.melody.filter(n=>n.bar===i+1)})) };
  assert.match(result(base(), complete).errors.join(' '), /36-bar music coverage absent/);
});
