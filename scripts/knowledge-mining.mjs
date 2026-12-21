import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {mineLinks} from "../src/lib/knowledge-mining.mjs";

function report(args) {
  if (args.length && (args.length !== 3 || args[0] !== "--without")) {
    throw new Error("Usage: node scripts/knowledge-mining.mjs [--without Q-007 Q-005]");
  }
  const inputs = {};
  function load(file) {
    const path = "public/knowledge/" + file;
    const bytes = readFileSync(new URL("../" + path, import.meta.url));
    inputs[path] = createHash("sha256").update(bytes).digest("hex");
    return JSON.parse(bytes.toString("utf8"));
  }
  const catalogue = load("universal-questions.v1.json");
  const atlas = load("questions.json");
  const register = load("claims.json");
  let omitted = null;
  if (args.length) {
    const [, a, b] = args;
    const matches = atlas.relations.filter(({from, to}) =>
      (from === a && to === b) || (from === b && to === a));
    if (matches.length !== 1) throw new Error("Expected exactly one relation between " + a + " and " + b);
    omitted = matches[0];
    atlas.relations = atlas.relations.filter(edge => edge !== omitted);
  }
  const result = mineLinks(catalogue, atlas, register);
  const claimIds = new Set(result.candidates.flatMap(item => item.claims));
  const references = register.claims.filter(c => claimIds.has(c.id)).map(c => ({
    id: c.id, version: c.version, type: c.type, epistemic_status: c.epistemic_status,
    review_status: c.review_status, statement: c.statement, scope: c.scope,
    sources: c.sources, evidence_note: c.evidence_note, counterarguments: c.counterarguments,
    revision_condition: c.revision_condition
  }));
  return {...result, input_sha256: inputs, omitted, references};
}

try {
  console.log(JSON.stringify(report(process.argv.slice(2)), null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
