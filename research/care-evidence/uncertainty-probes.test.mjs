import assert from "node:assert/strict";
import test from "node:test";
import {
  conditionalCounterexample,
  runUncertaintyProbes,
  selectionComparison,
  unionBound,
  zeroEventUpperBound,
} from "./uncertainty-probes.mjs";

const close = (actual, expected, tolerance = 1e-12) => {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} != ${expected}`);
};

test("twenty independent nominal 5% errors exceed a 5% family error", () => {
  const result = selectionComparison({ tests: 20, alpha: 0.05 });
  // Integer arithmetic provides a separate exact reference for 1-(19/20)^20.
  const denominator = 20n ** 20n;
  const numerator = denominator - 19n ** 20n;
  close(result.independent_any_false, Number(numerator) / Number(denominator));
  assert.ok(result.independent_any_false > 0.64);
  assert.equal(result.perfectly_dependent_any_false, 0.05);
});

test("one test has no selection multiplicity", () => {
  const result = selectionComparison({ tests: 1, alpha: 0.05 });
  close(result.independent_any_false, 0.05);
  close(result.bonferroni_independent_any_false, 0.05);
});

test("the union bound covers disjoint errors without an independence assumption", () => {
  // Twenty equally likely atoms; error i occurs on atom i. The union is certain.
  const atoms = Array.from({ length: 20 }, (_, i) => i);
  const unionProbability = atoms.filter(atom => atoms.some(i => atom === i)).length / atoms.length;
  close(unionBound(atoms.map(() => 1 / atoms.length)), unionProbability);
  assert.equal(unionBound([]), 0);
  assert.equal(unionBound([0.6, 0.6]), 1);
});

test("Bonferroni's independent example lies below the family error budget", () => {
  for (const tests of [1, 2, 20, 1000]) {
    const result = selectionComparison({ tests, alpha: 0.05 });
    assert.ok(result.bonferroni_independent_any_false <= 0.05 + 1e-15);
    close(result.bonferroni_per_test_error * tests, 0.05);
    assert.equal(result.bonferroni_arbitrary_dependence_upper_bound, 0.05);
  }
});

test("a global error budget does not bound violation conditional on selection", () => {
  const result = conditionalCounterexample(0.05);
  close(result.selection_and_threshold_violation_probability / result.selection_probability, 1);
  assert.equal(result.threshold_violation_given_selection_probability, 1);
  assert.notEqual(result.threshold_violation_given_selection_probability, 0.05);
});

test("zero observations leave the zero-event bound undefined", () => {
  assert.equal(zeroEventUpperBound({ trials: 0, alpha: 0.05 }), null);
  close(zeroEventUpperBound({ trials: 1, alpha: 0.05 }), 0.95);
  close(zeroEventUpperBound({ trials: 100, alpha: 0.05 }), 0.029513049607039932);
});

test("the binomial bound inverts the stipulated zero-event probability", () => {
  for (const trials of [1, 30, 100, 1000, 1_000_000]) {
    const upper = zeroEventUpperBound({ trials, alpha: 0.05 });
    close(Math.exp(trials * Math.log1p(-upper)), 0.05);
    assert.ok(upper > 0 && upper < 1);
  }
});

test("more fixed observations tighten the bound; a stricter error budget widens it", () => {
  const at100 = zeroEventUpperBound({ trials: 100, alpha: 0.05 });
  assert.ok(zeroEventUpperBound({ trials: 1000, alpha: 0.05 }) < at100);
  assert.ok(zeroEventUpperBound({ trials: 100, alpha: 0.01 }) > at100);
});

test("finite supportive data can occur under a stipulated adverse parameter", () => {
  // For a toy success probability p=1/4 (<1/2), ten successes remain possible.
  assert.equal((1 / 4) ** 10, 1 / 1_048_576);
  assert.ok((1 / 4) ** 10 > 0);
});

test("tiny probabilities retain numerical precision", () => {
  const result = selectionComparison({ tests: 20, alpha: 1e-20 });
  assert.ok(result.independent_any_false > 0);
  assert.ok(result.bonferroni_independent_any_false > 0);
  close(result.independent_any_false / 1e-20, 20);
  assert.throws(() => selectionComparison({ tests: 20, alpha: Number.MIN_VALUE }), /underflows/);
});

test("invalid probabilities and counts cannot become apparently valid evidence", () => {
  for (const alpha of [0, 1, -0.1, 1.1, NaN, Infinity, "0.05", null]) {
    assert.throws(() => selectionComparison({ tests: 20, alpha }), RangeError);
    assert.throws(() => zeroEventUpperBound({ trials: 100, alpha }), RangeError);
    assert.throws(() => conditionalCounterexample(alpha), RangeError);
  }
  for (const trials of [-1, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1, "100"]) {
    assert.throws(() => zeroEventUpperBound({ trials, alpha: 0.05 }), RangeError);
  }
  for (const tests of [0, -1, 1.5, NaN, Infinity, "20"]) {
    assert.throws(() => selectionComparison({ tests, alpha: 0.05 }), RangeError);
  }
  assert.throws(() => unionBound([0.05, undefined]), RangeError);
  assert.throws(() => unionBound([0.05, NaN]), RangeError);
  assert.throws(() => unionBound(new Array(2)), RangeError);
  assert.throws(() => unionBound(null), TypeError);
});

test("the report remains a deterministic synthetic unreviewed draft", () => {
  const report = runUncertaintyProbes();
  assert.deepEqual(report, runUncertaintyProbes());
  assert.equal(report.status, "unreviewed_ai_draft");
  assert.equal(report.maturity, "R0");
  assert.equal(report.synthetic_only, true);
  assert.equal(report.empirical_validation, false);
  assert.equal(report.public_score_allowed, false);
  assert.equal(JSON.parse(JSON.stringify(report)).zero_event_examples[0].one_sided_upper_bound, null);
});
