// A row means "this report needs EVERY origin in the row". Rows are alternatives.
// A missing report never counts as vacuous resilience. See VeraMath.OriginLoss.
import { scopedEvidence } from "./scoped-evidence.mjs";
import { assessEvidence } from "./vera-entity.mjs";
import { provenanceAudit } from "./philosophical-motor.mjs";

const validId = x => typeof x === "string" && x.length > 0 && x.trim() === x && x.length <= 100;
export function oneLoss(rows) {
  if (!Array.isArray(rows)) throw new TypeError("Expected rows");
  let common;
  for (const row of rows) {
    if (!Array.isArray(row) || !row.length || !Array.from(row).every(validId)) {
      throw new TypeError("Each report needs at least one named origin");
    }
    const ids = new Set(row);
    if (!common) common = ids;
    else for (const id of common) if (!ids.has(id)) common.delete(id);
  }
  return {robust: common?.size === 0, critical: [...(common ?? [])].sort()};
}

const fail = message => { throw new TypeError(message); };
const keys = (value, required, optional = []) => {
  if (!value || typeof value !== "object" || Array.isArray(value) ||
      !required.every(key => Object.hasOwn(value, key)) ||
      Object.keys(value).some(key => !required.includes(key) && !optional.includes(key))) {
    fail("Unexpected or missing fields in source file");
  }
};
const scopeKeys = ["subject", "predicate", "slot"];
const checkScope = obj => {
  if (!scopeKeys.every(key => validId(obj[key]))) fail("Each scope field needs a short label");
};

// [] = explicitly declared origin. null = provenance not supplied. No inference
// from having a distinct author, a different URL or a different publication date.
function buildGraph(nodes) {
  const edges = new Map(), memo = new Map(), stack = new Set();
  for (const n of nodes) {
    keys(n, ["id", "needs"]);
    if (!validId(n.id) || edges.has(n.id)) fail("Missing or repeated source ID");
    if (n.needs !== null && (!Array.isArray(n.needs) || n.needs.length > nodes.length ||
        !Array.from(n.needs).every(validId) || new Set(n.needs).size !== n.needs.length)) {
      fail("Expected unique dependencies or null");
    }
    edges.set(n.id, n.needs);
  }
  function visit(id) {
    if (!edges.has(id)) fail("Unknown source reference");
    if (stack.has(id)) fail("Circular provenance");
    if (memo.has(id)) return memo.get(id);
    stack.add(id);
    const needs = edges.get(id);
    const lineage = new Set([id]);
    for (const parent of needs ?? []) for (const ancestor of visit(parent)) lineage.add(ancestor);
    stack.delete(id);
    memo.set(id, lineage);
    return lineage;
  }
  for (const id of edges.keys()) visit(id);
  return {edges, visit};
}

// Losing a source is a counterfactual, never an editorial retraction. Resolve
// explicit corrections once, before the simulation, so old reports stay retired.
export function traceSources(input, removed = null) {
  keys(input, ["version", "target", "nodes", "notes"]);
  const {target, nodes, notes} = input;
  if (input.version !== 1 || !Array.isArray(nodes) || !Array.isArray(notes) ||
      nodes.length > 128 || notes.length > 128) fail("Expected format 1 with at most 128 nodes and notes");
  keys(target, scopeKeys);
  checkScope(target);
  const {edges, visit} = buildGraph(nodes);
  const origins = [...edges].filter(([,parents]) => parents?.length === 0).map(([id]) => id).sort();
  if (removed !== null && !origins.includes(removed)) fail("Only declared origins can be removed");
  for (const note of notes) {
    keys(note, ["id", "issuer", "polarity", ...scopeKeys], ["corrects"]);
    checkScope(note);
    if (!validId(note.issuer) || !edges.has(note.id)) fail("Every note needs a source node and issuer");
  }
  const scope = scopedEvidence(target, notes);
  const withdrawn = new Set(scope.excluded.filter(x => x.reason === "corrected").map(x => x.id));
  const rows = notes.filter(n => scope.used.includes(n.id)).map(note => {
    const path = [...visit(note.id)].sort();
    const requires = path.filter(id => edges.get(id)?.length === 0);
    const missing = path.filter(id => edges.get(id) === null);
    const stale = path.filter(id => withdrawn.has(id));
    const reason = stale.length ? "withdrawn" : requires.includes(removed) ? "lost" :
      missing.length ? "unknown" : null;
    return {id:note.id, polarity:note.polarity, path, requires, missing, stale, reason};
  });
  const retained = rows.filter(row => row.reason === null);
  const unresolved = rows.filter(row => row.reason === "unknown").map(row => row.id);
  const result = assessEvidence(retained);
  const side = polarity => oneLoss(retained.filter(r => r.polarity === polarity).map(r => r.requires));
  return {
    removed, origins, scope, rows, unresolved,
    audit: provenanceAudit(rows.map(row => ({source_id: row.id}))),
    tracedStatus: result.status,
    status: unresolved.length ? "unresolved" : result.status,
    supports: side("supports"), challenges: side("challenges")
  };
}
