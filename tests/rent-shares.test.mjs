import test from "node:test";
import assert from "node:assert/strict";
import { euroCents, rentShares, rentView } from "../src/lib/rent-shares.mjs";

test("the three-person example distinguishes equal amounts and equal income fractions", () => {
  const earnings = [100_000, 200_000, 300_000];
  const { equal, share } = rentShares(120_000, earnings);
  assert.deepEqual(equal, [40_000, 40_000, 40_000]);
  assert.deepEqual(share, [20_000, 40_000, 60_000]);
  assert.deepEqual(share.map((n, i) => n * 5), earnings);
  for (const lang of ["de", "en"]) {
    const view = rentView(["1200", "1000", "2000", "3000"], lang);
    assert.deepEqual(view.rows.map(row => Math.round(row.share.width)), [17, 33, 50]);
    for (const row of view.rows) assert.match(row.share.text, /20\s*%/u);
  }
});

test("remainder cents go to largest fractions first and ties use A, B, C", () => {
  assert.deepEqual(rentShares(1000, [1, 1, 1]).equal, [334, 333, 333]);
  assert.deepEqual(rentShares(2, [1, 1, 1]).share, [1, 1, 0]);
  assert.deepEqual(rentShares(1, [1, 2, 4]).share, [0, 0, 1]);
  assert.deepEqual(rentShares(2, [1, 1, 3]).share, [1, 0, 1]);
});

test("a zero income never fabricates a percentage or an all-zero weighting", () => {
  assert.deepEqual(rentShares(1200, [0, 0, 0]), { equal: [400, 400, 400], share: null });
  assert.deepEqual(rentShares(1234, [0, 0, 1]).share, [0, 0, 1234]);
  assert.deepEqual(rentShares(0, [1, 2, 3]).share, [0, 0, 0]);
  assert.equal(rentView(["0", "1", "2", "3"], "de").rows[0].equal.width, 0);
  assert.match(rentView(["12", "0", "1", "1"], "en").rows[0].equal.text, /—$/u);
});

test("only plain nonnegative decimal input with at most two fractional digits is accepted", () => {
  for (const [value, expected] of [["0", 0], ["2.3", 230], ["99999,99", 9999999], [" 0,01 ", 1]]) {
    assert.equal(euroCents(value), expected);
  }
  for (const value of ["", " ", "0,", "0.001", "-1", "1e2", "1,200.00", "100000", null]) {
    assert.equal(euroCents(value), null);
    assert.equal(rentView(["100", value, "1", "2"], "en"), null);
  }
  for (const incomes of [[1, 2], [1, 2, NaN], [1, 2, 1.5], [1, 2, 10_000_000], [1, 2, -1], new Array(3)]) {
    assert.throws(() => rentShares(100, incomes), RangeError);
  }
});

test("across scales every bill balances and each proportional share differs by less than one cent from its exact quota", () => {
  const values = [0, 1, 2, 3, 7, 100, 1234567, 9999998, 9999999];
  for (const a of values) for (const b of values) for (const c of values) for (const total of values) {
    const incomes = [a, b, c];
    const { equal, share } = rentShares(total, incomes);
    assert.equal(equal.reduce((x, y) => x + y), total);
    if (a + b + c === 0) continue;
    assert.equal(share.reduce((x, y) => x + y), total);
    share.forEach((value, i) => {
      const sum = BigInt(a + b + c);
      const difference = BigInt(value) * sum - BigInt(total) * BigInt(incomes[i]);
      assert.ok(-sum < difference && difference < sum);
    });
  }
});
