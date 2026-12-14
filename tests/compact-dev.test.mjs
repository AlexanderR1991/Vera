import test from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { compactTrial, shortRule } from "../scripts/compact-dev.mjs";
import { initialMessages, loadRunCases, createPlan } from "../evals/evaluation.mjs";

test("the small probe is DEV-only with three distinct inputs and no full-context T2 label", async () => {
  const root = fileURLToPath(new URL("../", import.meta.url));
  const source = await createPlan({ root });
  const trial = compactTrial(source);
  const { cases } = await loadRunCases(source, root);
  assert.throws(() => compactTrial({ split: "holdout" }));
  assert.throws(() => initialMessages(source, cases[0], "short"));
  assert.throws(() => initialMessages(trial, cases[0], "T2"));
  assert.equal(trial.efficacy_claim, false);
  assert.notEqual(trial.protocol, source.protocol);
  assert.deepEqual(trial.settings, source.settings);
  assert.equal(new Set(Object.values(trial.prompts)).size, 3);
  assert.equal(trial.schedule.length, 12);
  for (const [i, item] of cases.entries()) {
    const arms = trial.schedule.filter(e => e.case_index === i).map(e => e.condition).sort();
    assert.deepEqual(arms, ["T0", "T1", "short"]);
    for (const arm of arms) {
      const [system, user] = initialMessages(trial, item, arm);
      assert.equal(system.content, arm === "short" ? source.prompts.T0 + "\n\n" + shortRule : source.prompts[arm]);
      assert.deepEqual(user, initialMessages(source, item, "T0")[1]);
    }
  }
});
