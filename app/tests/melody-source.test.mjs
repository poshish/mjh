import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { selectMelodySource, reviewedMelodyComplete } from '../src/melody-source.js';

const draft = JSON.parse(readFileSync(new URL('../songs/all-the-things-you-are.json', import.meta.url)));
const reviewed = { bpb: 4, barCount: 2, melodyStatus: 'transcribed',
  melodyReview: { source: 'Owner chart, full score scan', reviewer: 'Independent score reader' }, melody: [
  { bar: 1, beat: 1, midi: 56, dur: 2, conf: 'verified' },
  { bar: 1, beat: 3, midi: 60, dur: 2, conf: 'verified' },
  { bar: 2, beat: 1, rest: true, dur: 1, conf: 'verified' },
  { bar: 2, beat: 2, midi: 63, dur: 3, conf: 'verified' },
] };

test('the real song, despite a genuine completed review, is still not a playable full-song transcription (7 of 90 events remain "guess" and two bars are structurally incomplete)', () => {
  // 2026-12-21: melodyStatus is now 'transcribed' and melodyReview is populated - a real two-reader +
  // adjudicator review did happen - but reviewedMelodyComplete is correctly still false, because the
  // all-or-nothing gate design means one unresolved beat anywhere withholds the whole song. This is the
  // intended behavior, not a bug: see docs/receipts/ for the full adjudication record.
  assert.equal(draft.melodyStatus, 'transcribed');
  assert.ok(draft.melodyReview && draft.melodyReview.source && draft.melodyReview.reviewer);
  assert.equal(reviewedMelodyComplete(draft), false);
  assert.equal(selectMelodySource(draft).length, 0);
});

test('explicit reviewed bundle is converted to timed events', () => {
  assert.equal(reviewedMelodyComplete(reviewed), true);
  assert.deepEqual(selectMelodySource(reviewed), [
    { at: 0, midi: 56, dur: 2, conf: 'verified' },
    { at: 2, midi: 60, dur: 2, conf: 'verified' },
    { at: 5, midi: 63, dur: 3, conf: 'verified' },
  ]);
});

test('status alone cannot promote guesses or malformed events', () => {
  assert.deepEqual(selectMelodySource({ ...reviewed, melody: [...reviewed.melody, { bar: 2, beat: 1, midi: 64, dur: 4, conf: 'guess' }] }), []);
  assert.deepEqual(selectMelodySource({ ...reviewed, melody: [{ ...reviewed.melody[0], dur: 0 }] }), []);
});

test('two-event fragment cannot become a full-song transcription by status alone', () => {
  const partial = { ...reviewed, barCount: 36, melody: reviewed.melody.slice(0, 2) };
  assert.equal(reviewedMelodyComplete(partial), false);
  assert.deepEqual(selectMelodySource(partial), []);
  assert.deepEqual(selectMelodySource({ ...reviewed, melodyReview: null }), []);
});

test('every bar needs explicit note or rest coverage without gaps or overlaps', () => {
  const missingRest = { ...reviewed, melody: reviewed.melody.filter((n) => !n.rest) };
  const missingBar = { ...reviewed, melody: reviewed.melody.filter((n) => n.bar === 1) };
  const gap = { ...reviewed, melody: reviewed.melody.map((n) => n.bar === 2 && n.beat === 2 ? { ...n, beat: 2.5, dur: 2.5 } : n) };
  const overlap = { ...reviewed, melody: [...reviewed.melody, { bar: 1, beat: 2, midi: 65, dur: 1, conf: 'verified' }] };
  for (const song of [missingRest, missingBar, gap, overlap]) assert.equal(reviewedMelodyComplete(song), false);
});

test('out of bounds note or rest cannot pass review gate', () => {
  const overrun = { ...reviewed, melody: reviewed.melody.map((n) => n.bar === 2 && n.beat === 2 ? { ...n, dur: 4 } : n) };
  const outside = { ...reviewed, melody: [...reviewed.melody, { bar: 3, beat: 1, midi: 60, dur: 4, conf: 'verified' }] };
  const restWithPitch = { ...reviewed, melody: reviewed.melody.map((n) => n.rest ? { ...n, midi: 60 } : n) };
  for (const song of [overrun, outside, restWithPitch]) assert.equal(reviewedMelodyComplete(song), false);
});

test('legacy saved guesses are excluded and do not erase a reviewed bundle', () => {
  const cache = [{ at: 0, midi: 68, dur: 4, conf: 'guess' }];
  assert.deepEqual(selectMelodySource(draft, cache), []);
  assert.deepEqual(selectMelodySource(reviewed, cache), selectMelodySource(reviewed));
});

test('valid recorded notes remain playable and take precedence over the bundle', () => {
  const take = [{ at: 1.5, midi: 65, dur: 0.5, conf: 'recorded' }];
  const cache = [{ at: 0, midi: 68, dur: 4, conf: 'guess' }, ...take];
  assert.deepEqual(selectMelodySource(draft, cache), take);
  assert.deepEqual(selectMelodySource(reviewed, cache), take);
});
