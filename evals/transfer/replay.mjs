// Run separately from the acceptance suite. Public, invented development cases.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const before = "d02d63791dbcd35a242b83d6594883e0ffa02930";
// Only this file changed among the routing dependencies in the first candidate.
const firstFile = "8ca0125b481947f0d40e263f0ede9911467dbb62";
const frozen = "110c5b35ec572149e01173e08753380f0f87f1bff27614bdb2980535ed391fe3";
const flags = process.argv.slice(2);
if (flags.some(flag => !["--base", "--json"].includes(flag))) {
  throw new Error("Usage: node evals/transfer/replay.mjs [--base] [--json]");
}

// Match the LF manifest even if checkout translated newlines on Windows.
const hash = text => createHash("sha256").update(text).digest("hex");
const digest = name => hash(readFileSync(new URL(name, import.meta.url), "utf8").replaceAll("\r\n", "\n"));
const manifest = ["cases.json", "probe.mjs"].map(name => digest(name) + "  " + name + "\n").join("");
if (hash(manifest) !== frozen) throw new Error("Case or scoring definition changed. Start a separate experiment.");

const { measure, destinations, simple } = await import("./probe.mjs");
// Include the original reply kinds to audit no-link results. They never affect the score.
function run(firstAnswer) {
  const kinds = [];
  const rows = measure((text, lang) => {
    const reply = firstAnswer(text, lang);
    kinds.push(reply.kind);
    return destinations(reply);
  });
  return rows.map((row, i) => ({ ...row, kind: kinds[i] }));
}

async function historical(firstAnswerBlob) {
  // Extract only the fixed historical dependencies. No changes to the checkout.
  const cwd = fileURLToPath(new URL("../../", import.meta.url));
  const folder = mkdtempSync(join(tmpdir(), "vera-compare-"));
  try {
    const entry = "src/lib/first-answer.mjs";
    for (const file of [
      entry, "public/knowledge/everyday-questions.json", "public/project.json",
      "src/lib/care-responses.json", "src/lib/hard-case-answers.mjs",
      "src/lib/vera-entity-catalog.mjs", "src/lib/vera-entity.mjs", "src/lib/search-terms.mjs"
    ]) {
      const object = file === entry && firstAnswerBlob ? firstAnswerBlob : before + ":" + file;
      const bytes = execFileSync("git", ["--no-replace-objects", "cat-file", "blob", object], { cwd });
      const path = join(folder, file);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, bytes);
    }
    const module = await import(pathToFileURL(join(folder, "src/lib/first-answer.mjs")));
    return run(module.firstAnswer);
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
}

const routes = { simple: measure(simple) };
if (flags.includes("--base")) {
  routes[before] = await historical();
  routes[firstFile] = await historical(firstFile);
}
const { firstAnswer } = await import("../../src/lib/first-answer.mjs");
routes.current = run(firstAnswer);

if (flags.includes("--json")) {
  const currentFile = digest("../../src/lib/first-answer.mjs");
  console.log(JSON.stringify({ frozen, currentFile, routes }, null, 2));
} else {
  console.log("Public development examples. Route only. No human assessment.");
  for (const [label, rows] of Object.entries(routes)) {
    console.log("\n" + label);
    for (const [lang, part] of Object.entries(Object.groupBy(rows, row => row.lang))) {
      for (const [group, panel] of Object.entries(Object.groupBy(part, row => row.group))) {
        const failed = panel.filter(row => !row.pass);
        const misses = failed.map(row => row.id).join(", ") || "—";
        console.log(lang, group, (panel.length - failed.length) + "/" + panel.length, "missed", misses);
      }
    }
  }
}
