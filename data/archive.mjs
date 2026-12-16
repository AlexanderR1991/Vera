import { execFileSync } from "node:child_process";
import { appendFileSync, lstatSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { sha256 } from "./learning-data.mjs";
import { traceSources } from "../src/lib/source-trace.mjs";

export const archiveDir = fileURLToPath(new URL("./archive/", import.meta.url));
const root = fileURLToPath(new URL("../", import.meta.url));
const assert = (ok, message) => { if (!ok) throw Error(message); };
const id = value => typeof value === "string" && /^[a-z][a-z0-9-]{0,62}$/.test(value);
const text = value => typeof value === "string" && value.trim() && value.isWellFormed() &&
  !/[\x00-\x09\x0b-\x1f\x7f-\x9f]/.test(value);
const fields = (item, names) => {
  assert(item && typeof item === "object" && !Array.isArray(item) &&
    Object.keys(item).length === names.length && names.every(k => Object.hasOwn(item, k)),
    "Missing or unexpected archive fields");
};

export function day(value) {
  assert(typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().startsWith(value),
    "Expected a calendar date YYYY-MM-DD");
  return value;
}

function validate(record, previous, lastDay) {
  const prose = ["reason", "question", "claim", "objection", "limit", "revise_if"];
  fields(record, ["schema_version", "id", "version", "previous_sha256", "recorded_at", "status",
    "provenance", "sources", "requires", ...prose]);
  assert(record.schema_version === 1 && id(record.id) && prose.every(k => text(record[k])),
    "Invalid archive record or missing explanation");
  assert(["draft", "withdrawn"].includes(record.status) &&
    ["ai_draft", "contributor_draft"].includes(record.provenance), "No automatic endorsement");
  assert(record.version === (previous?.record.version ?? 0) + 1 &&
    record.previous_sha256 === (previous?.hash ?? null), "Expected next version and predecessor hash");
  assert(day(record.recorded_at) >= (lastDay ?? ""), "Backdated revision");

  const ids = new Set();
  assert(Array.isArray(record.sources) && record.sources.length > 0 && record.sources.length < 128,
    "Expected 1–127 source extracts");
  for (const s of record.sources) {
    const strings = ["id", "publisher", "url", "revision", "retrieved_at", "locator", "kind", "excerpt", "rights"];
    fields(s, [...strings, "original_sha256"]);
    assert(strings.every(k => text(s[k])) && id(s.id) && !ids.has(s.id), "Invalid or duplicate source");
    assert(s.original_sha256 === null || (typeof s.original_sha256 === "string" &&
      /^[0-9a-f]{64}$/.test(s.original_sha256)), "Invalid original digest");
    assert(["quote", "extract", "summary"].includes(s.kind), "Unknown source format");
    const url = new URL(s.url);
    assert(url.protocol === "https:" && !url.username && !url.password, "Expected public HTTPS source");
    assert(day(s.retrieved_at) <= record.recorded_at, "Retrieval after archive date");
    ids.add(s.id);
  }
  const needs = record.requires;
  assert(Array.isArray(needs) && needs.length && new Set(needs).size === needs.length &&
    needs.every(key => ids.has(key)), "Missing, duplicate or unknown source dependency");
}

// A leaf represents a stored passage, not an assertion of independent research.
export function probe(record, removed = null) {
  assert(record.status === "draft", "This comparison has been withdrawn");
  const target = {subject: record.id, predicate: "archived-comparison", slot: "v" + record.version};
  const result = traceSources({
    version: 1, target,
    nodes: [...record.sources.map(s => ({id: s.id, needs: []})), {id: "Vera", needs: record.requires}],
    notes: [{...target, id: "Vera", issuer: "Vera", polarity: "supports"}]
  }, removed);
  return {claim_under_test: record.claim, removed, dependencies_intact: result.rows[0].reason === null,
    required: result.rows[0].requires, remaining: record.sources.filter(s => s.id !== removed).map(s => s.id),
    limit: record.limit};
}

// Check the committed prefix as well as today's files. Rehashing an edited
// record and its successors cannot satisfy a known earlier manifest.
export function manifestAt(commit) {
  assert(/^[a-f0-9]{40}$/.test(commit), "Expected full Git commit SHA");
  const git = (...args) => execFileSync("git", args, {cwd: root, encoding: "utf8"});
  const path = "data/archive/SHA256SUMS";
  if (!git("ls-tree", commit, "--", path)) {
    assert(!git("ls-tree", commit, "--", "data/archive/records"), "Missing base manifest");
    return ""; // The base can predate the first archive.
  }
  return git("show", commit + ":" + path);
}

export function readArchive(dir = archiveDir, prefix = "") {
  const manifestPath = join(dir, "SHA256SUMS");
  const records = join(dir, "records");
  assert(lstatSync(manifestPath).isFile() && lstatSync(records).isDirectory(), "Expected plain archive files");
  const manifest = readFileSync(manifestPath, "utf8");
  assert(manifest.startsWith(prefix), "Archived history changed relative to the reference");
  assert(!manifest || manifest.endsWith("\n"), "Incomplete manifest");
  const files = new Set(readdirSync(records));
  const history = [], latest = new Map();
  for (const line of manifest.split("\n").slice(0, -1)) {
    const match = /^([a-f0-9]{64})  records\/([a-z][a-z0-9-]*\.v[1-9]\d*\.json)$/.exec(line);
    assert(match && files.delete(match[2]), "Invalid, missing or duplicate archive file");
    const [, hash, name] = match;
    const path = join(records, name);
    assert(lstatSync(path).isFile(), "Expected a regular record file");
    const bytes = readFileSync(path);
    assert(hash === sha256(bytes), "Checksum mismatch: " + name);
    const record = JSON.parse(new TextDecoder("utf-8", {fatal: true}).decode(bytes));
    validate(record, latest.get(record.id), history.at(-1)?.record.recorded_at);
    assert(name === record.id + ".v" + record.version + ".json", "Record filename mismatch");
    const entry = {record, hash};
    history.push(entry);
    latest.set(record.id, entry);
  }
  assert(!files.size, "Unlisted archive files");
  return {history, latest, fingerprint: sha256(manifest)};
}

export function appendRecord(record, dir = archiveDir) {
  const {latest, history} = readArchive(dir);
  validate(record, latest.get(record.id), history.at(-1)?.record.recorded_at);
  const name = "records/" + record.id + ".v" + record.version + ".json";
  const bytes = JSON.stringify(record, null, 2) + "\n";
  const hash = sha256(bytes);
  // One local writer. An interruption leaves a detectable unlisted file.
  writeFileSync(join(dir, name), bytes, {flag: "wx"});
  appendFileSync(join(dir, "SHA256SUMS"), hash + "  " + name + "\n");
  return hash;
}

export function asOf(history, date) {
  day(date);
  const selected = new Map();
  for (const {record, hash} of history) {
    if (record.recorded_at <= date) selected.set(record.id, {record, hash});
  }
  return selected;
}
