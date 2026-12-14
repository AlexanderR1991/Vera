import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { correctionReach, reachBounds } from '../src/lib/correction-reach.mjs';

test('more hits from each search can still leave more passages unseen', () => {
  const first = correctionReach(10, 5, 3, 0);
  const second = correctionReach(10, 6, 4, 4);
  assert.equal(first.missed, 2);
  assert.equal(second.missed, 4);
  assert.deepEqual(second.slots, ['both', 'both', 'both', 'both', 'title', 'title',
    'missed', 'missed', 'missed', 'missed']);
  assert.equal(correctionReach(10, 6, 4, 0).missed, 0);
});

test('bounds are exact at empty, forced-overlap and large inventories', () => {
  assert.deepEqual(correctionReach(0, 0, 0, 0).slots, []);
  assert.deepEqual(reachBounds(10, 7, 9),
    { minBoth: 6, maxBoth: 7, minMissed: 0, maxMissed: 1 });
  const n = Number.MAX_SAFE_INTEGER;
  assert.deepEqual(reachBounds(n, n, 2),
    { minBoth: 2, maxBoth: 2, minMissed: 0, maxMissed: 0 });
});

test('known overlap alone cannot reveal an omitted inventory', () => {
  for (const n of [6, 10, 1000]) {
    const report = correctionReach(n, 6, 4, 4);
    assert.equal(report.missed, n - 6);
    assert.deepEqual(report.slots.slice(0, 6), ['both', 'both', 'both', 'both', 'title', 'title']);
  }
});

test('reject impossible counts, unsafe integers and oversized diagrams', () => {
  for (const args of [[10, 7, 9, 5], [10, 7, 9, 8], [0, 0, 0, -1], [1, 2, 0, 0],
    [5, 1, 1, 0.5], [5, '1', 1, 0], [1, NaN, 0, 0], [7, 1, -1, 1], [2 ** 53, 1, 2, 0],
    [10001, 1, 1, 1]]) assert.throws(() => correctionReach(...args), RangeError);
});

test('all pairs of ten-passage result sets agree with the viewer and correction wave', () => {
  const result = execFileSync(process.execPath, ['scripts/probe-correction-reach.mjs'],
    { cwd: new URL('../', import.meta.url), encoding: 'utf8' });
  assert.deepEqual(JSON.parse(result), {
    synthetic: true, passages: 10, assignments: 1048576,
    tables: 286, correctionWave: 'matched', lean: 'skipped',
  });
});
