import test from 'node:test';
import assert from 'node:assert/strict';
import { guarantees, bound } from '../src/lib/peace.mjs';

function exhaustiveMinima(n, r, rounds) {
  const size = n * rounds;
  let prevent = Infinity;
  let breach = Infinity;

  // By monotonicity, all free choices can be set against the desired outcome.
  for (let mask = 0; mask < 2 ** size; mask++) {
    let total = 0;
    let breached = false;
    for (let round = 0; round < rounds; round++) {
      let attacks = 0;
      for (let i = 0; i < n; i++) attacks += (mask >> (round * n + i)) & 1;
      total += attacks;
      if (attacks >= r) breached = true;
    }
    if (breached) breach = Math.min(breach, total);
    else prevent = Math.min(prevent, size - total);
  }
  return { prevent, breach };
}

test('guarantees match the minimum commitments across all small configurations', () => {
  for (let n = 1; n <= 4; n++) {
    for (let r = 1; r <= n; r++) {
      for (let rounds = 1; rounds <= 2; rounds++) {
        assert.deepEqual(guarantees(n, r, rounds), exhaustiveMinima(n, r, rounds),
          `n=${n}, r=${r}, rounds=${rounds}`);
      }
    }
  }
});

test('the crossover shifts when prevention must hold for two rounds', () => {
  assert.deepEqual(guarantees(5, 3, 1), { prevent: 3, breach: 3 });
  assert.deepEqual(guarantees(5, 3, 2), { prevent: 6, breach: 3 });
  assert.deepEqual(guarantees(5, 4, 2), { prevent: 4, breach: 4 });
  assert.deepEqual(guarantees(5, 5, 2), { prevent: 2, breach: 5 });
});

test('the expectation bound halves each step for q = 0.5', () => {
  assert.deepEqual([0, 1, 2, 3, 4].map(t => bound(8, 0.5, t)), [8, 4, 2, 1, 0.5]);
});
