// Offline counterexamples only. These numbers are not measurements of Vera.
import { pathToFileURL } from "node:url";

function probability(value, name, strict = false) {
  if (typeof value !== "number" || !Number.isFinite(value)
      || (strict ? value <= 0 || value >= 1 : value < 0 || value > 1)) {
    throw new RangeError(`${name} must be ${strict ? "strictly between" : "between"} 0 and 1.`);
  }
  return value;
}

function count(value, name, minimum = 0) {
  if (!Number.isSafeInteger(value) || value < minimum) {
    throw new RangeError(`${name} must be a safe integer >= ${minimum}.`);
  }
  return value;
}

export function unionBound(errorBounds) {
  if (!Array.isArray(errorBounds)) throw new TypeError("Expected an array of error bounds.");
  let total = 0;
  for (const bound of errorBounds) total += probability(bound, "error bound");
  return Math.min(1, total);
}

export function selectionComparison({ tests, alpha }) {
  count(tests, "tests", 1);
  probability(alpha, "alpha", true);
  const adjusted = alpha / tests;
  if (adjusted === 0) throw new RangeError("The per-test error budget underflows floating-point precision.");
  return {
    tests,
    nominal_per_test_error: alpha,
    independent_any_false: -Math.expm1(tests * Math.log1p(-alpha)),
    perfectly_dependent_any_false: alpha,
    arbitrary_dependence_upper_bound: Math.min(1, tests * alpha),
    bonferroni_per_test_error: adjusted,
    bonferroni_independent_any_false: -Math.expm1(tests * Math.log1p(-adjusted)),
    bonferroni_arbitrary_dependence_upper_bound: alpha,
  };
}

export function conditionalCounterexample(alpha) {
  probability(alpha, "alpha", true);
  // Every candidate violates the target threshold. Selection occurs only when
  // the evidence is misleading; its probability is stipulated, not estimated.
  return {
    all_candidates_violate_threshold: true,
    selection_probability: alpha,
    selection_and_threshold_violation_probability: alpha,
    threshold_violation_given_selection_probability: 1,
  };
}

export function zeroEventUpperBound({ trials, alpha }) {
  count(trials, "trials");
  probability(alpha, "alpha", true);
  if (trials === 0) return null;
  // Invert P_p(X=0)=(1-p)^n=alpha for a prespecified iid Bernoulli sample.
  return -Math.expm1(Math.log(alpha) / trials);
}

export function runUncertaintyProbes() {
  const alpha = 0.05;
  return {
    schema: "vera-care-evidence-uncertainty.v0",
    status: "unreviewed_ai_draft",
    maturity: "R0",
    synthetic_only: true,
    empirical_validation: false,
    public_score_allowed: false,
    arithmetic: "closed_form_formulas_evaluated_in_floating_point",
    selection: selectionComparison({ tests: 20, alpha }),
    conditional_selection: conditionalCounterexample(alpha),
    zero_event_examples: [0, 1, 30, 100, 1000].map(trials => ({
      trials,
      observed_events: 0,
      alpha,
      one_sided_upper_bound: zeroEventUpperBound({ trials, alpha }),
    })),
    limits: [
      "No observations of people or Vera performance were collected.",
      "Independent error events and perfectly dependent events are different stipulated toy models.",
      "The union bound needs valid marginal error bounds; Bonferroni does not repair invalid tests.",
      "The candidate family and sample size are fixed before examining results.",
      "Zero-event inversion assumes iid Bernoulli observations, complete observation, and a fixed event definition.",
      "A joint error bound is not a conditional probability that a selected action is safe.",
      "No result establishes consent, causality, authority, moral value, or love.",
    ],
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.stdout.write(`${JSON.stringify(runUncertaintyProbes(), null, 2)}\n`);
}
