import test from 'node:test';
import assert from 'node:assert/strict';
import {residueClasses, residueTrace} from '../src/lib/research-residues.mjs';

test('strict first drops classify all 32 residues including starts 32 and 33', () => {
  const at = step => residueClasses.filter(c => c.drop === step).map(c => c.r);
  assert.deepEqual(at(1), [0,2,4,6,8,10,12,14,16,18,20,22,24,26,28,30]);
  assert.deepEqual(at(3), [1,5,9,13,17,21,25,29]);
  assert.deepEqual(at(6), [3,19]);
  assert.deepEqual(at(8), [11,23]);
  assert.deepEqual(at(null), [7,15,27,31]);
  assert.equal(residueTrace(0).terms[0].b, 32);
  assert.equal(residueTrace(1).terms[0].b, 33);
  for (const r of [-1,32,1.5,'7',NaN]) assert.throws(() => residueTrace(r), RangeError);
});

test('each symbolic step uses the parity shared by the whole class', () => {
  for (const {r, terms, drop} of residueClasses) {
    const start = terms[0].b;
    assert.equal(start % 32, r);
    assert.ok(start >= 2 && start <= 33);
    assert.equal(terms.length, 1 + (drop ?? 8));
    for (let t = 1; t < terms.length; t++) {
      const prev = terms[t-1], next = terms[t];
      assert.equal(prev.a % 2, 0);
      if (prev.b % 2 === 0) {
        assert.equal(2 * next.a, prev.a);
        assert.equal(2 * next.b, prev.b);
      } else {
        assert.equal(next.a, 3 * prev.a);
        assert.equal(next.b, 3 * prev.b + 1);
      }
      if (t === drop) assert.ok(next.a <= 32 && next.b < start);
      else assert.ok(next.a >= 32 && next.b >= start);
    }
  }
});

test('an independent direct walk agrees for every start from 2 through 1,000,001', () => {
  const counts = {};
  for (let n = 2; n <= 1_000_001; n++) {
    let x = n, t = 0;
    while (x >= n && t < 8) {
      x = x % 2 === 0 ? x / 2 : 3 * x + 1;
      t++;
    }
    const drop = x < n ? t : null;
    assert.equal(drop, residueClasses[n % 32].drop);
    counts[drop] = (counts[drop] ?? 0) + 1;
  }
  assert.deepEqual(counts, {1:500000, 3:250000, 6:62500, 8:62500, null:125000});
});
