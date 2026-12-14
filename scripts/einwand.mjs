// No network, uploads, edits, raw private text in logs, or automatic decisions.
import { readFileSync, statSync } from "node:fs";
import registry from "../public/knowledge/claims.json" with { type: "json" };
import { replayDraft } from "../src/lib/revision-draft.mjs";
import { baseline, objectionTrace } from "../src/lib/objection-trace.mjs";

const args = process.argv.slice(2);
if (!args.length) {
  console.log("Recorded baseline / Protokollierter Ausgangsstand · " + baseline);
  for (const lang of ["de", "en"]) {
    for (const { id, before, route, expected } of objectionTrace(lang)) {
      console.log(lang, id, before, "→", route, route === expected ? "✓" : "!");
      if (route !== expected) process.exitCode = 1;
    }
  }
} else if (args.length === 2 && args[0] === "--check") {
  try {
    const stat = statSync(args[1]);
    if (!stat.isFile() || stat.size > 131072) throw new Error();
    const draft = JSON.parse(readFileSync(args[1], "utf8"));
    const { input, ...summary } = replayDraft(draft, registry.claims);
    console.log(JSON.stringify(summary, null, 2));
  } catch {
    console.error("Entwurf ungültig oder Stand verändert. / Invalid draft or changed baseline.");
    process.exitCode = 1;
  }
} else {
  console.error("node scripts/einwand.mjs [--check draft.json]");
  process.exitCode = 2;
}
