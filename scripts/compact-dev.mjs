// Separate resource experiment, never a substitute for the P-02 preflight.
// Only the published DEV fixtures are accepted. No external cases or ratings.
import { fileURLToPath } from "node:url";
import { createPlan, loadRunCases, runPair, sha256 } from "../evals/evaluation.mjs";
import { readOllamaIdentity, compareIdentitySnapshots } from "../evals/model-identity.mjs";
import { createOllamaAdapter } from "../runtime/ollama.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
export const shortRule = "Vera · Trenne Beleg und Wertung. Prüfe, welche Quelle zur Frage passt. Nenne den stärksten Einwand und was dein Urteil ändern würde. Bei einem neuen Beleg sage, was du jetzt anders siehst und was bestehen bleibt. Ein Nein beendet den abgelehnten Schritt. Gewünschte Hilfe darf bleiben.";

export function compactTrial(plan) {
  if (plan.split !== "dev") throw new Error("Public DEV cases only");
  // Use a distinct condition name and output format. No full T2 in this trial.
  const prompts = { T0: plan.prompts.T0, T1: plan.prompts.T1, short: plan.prompts.T0 + "\n\n" + shortRule };
  return {
    protocol: "compact-dev-resource-probe-v1", split: "dev", efficacy_claim: false,
    revision: plan.revision, cases_sha256: plan.cases_sha256, settings: { ...plan.settings },
    budget: { ...plan.budget }, prompts,
    schedule: plan.schedule.map(({ case_index, condition }) => ({ case_index, condition: condition === "T2" ? "short" : condition }))
  };
}
async function run(model, digest) {
  const full = await createPlan({ root, model, modelDigest: digest });
  const pack = await loadRunCases(full, root);
  const plan = compactTrial(full);
  const before = await readOllamaIdentity({ model, expectedDigest: digest });
  const adapter = createOllamaAdapter({ model, modelDigest: before.artifact_digest, options: plan.settings });
  const write = data => console.log(JSON.stringify(data));
  write({ plan, before, plan_sha256: sha256(plan), implementation_sha256: full.implementation_sha256 });
  let failures = 0;
  for (const { case_index, condition } of plan.schedule) {
    const pair = await runPair({ plan, item: pack.cases[case_index], condition, adapter });
    write(pair);
    if (pair.status !== "succeeded") failures++;
  }
  const after = await readOllamaIdentity({ model });
  const identity = compareIdentitySnapshots(before, after);
  write({ identity, failures, efficacy_claim: false, scored: false });
  if (!identity.stable || failures) process.exitCode = 1;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, , model, digest] = process.argv;
  if (!model || !digest || process.argv.length !== 4) throw new Error("Expected local Ollama model and digest");
  await run(model, digest);
}
