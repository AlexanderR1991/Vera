import test from 'node:test';
import assert from 'node:assert/strict';
import { routeTrial } from '../src/lib/research-routes.mjs';

test('A can take a tied shortest path through Y while B uses X', () => {
  const trial = routeTrial(1);
  assert.deepEqual(trial.times, { AY: 1, YC: 1, AX: 1, XC: 1, BX: 1, XD: 1 });
  assert.equal(trial.viaX, 2);
  assert.equal(trial.viaY, 2);
  assert.equal(trial.deliveryB, 2);
  assert.equal(trial.extraSeconds, 0);
  assert.equal(trial.disjointShortest, true);
});

test('one slower link only removes the shortest disjoint pair, not the detour', () => {
  const trial = routeTrial(2);
  assert.deepEqual(trial.times, { ...routeTrial(1).times, AY: 2 });
  assert.equal(trial.viaX, 2);
  assert.equal(trial.viaY, 3);
  assert.equal(trial.deliveryB, 2);
  assert.equal(trial.extraSeconds, 1);
  assert.equal(trial.disjointShortest, false);
});

test('only the two illustrated travel times are supported', () => {
  for (const x of [undefined, '1', 0, 1.5, 3, Infinity, NaN]) assert.throws(() => routeTrial(x), RangeError);
});
