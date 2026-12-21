import {firstAnswer} from "../src/lib/first-answer.mjs";
import {buildSiteSearchIndex} from "../src/lib/site-search-index.mjs";
import {searchEntries} from "../src/lib/site-search-match.mjs";
import {cells, pilot, comparison} from "../src/lib/mining-pilot.mjs";
import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import test from "node:test";
import {fileURLToPath} from "node:url";
import {mineLinks} from "../src/lib/knowledge-mining.mjs";
import catalogue from "../public/knowledge/universal-questions.v1.json" with {type:"json"};
import atlas from "../public/knowledge/questions.json" with {type:"json"};
import register from "../public/knowledge/claims.json" with {type:"json"};

test("the public pilot yields two unreviewed reading paths, leaving all registers unchanged", () => {
  const inputs = [catalogue, atlas, register];
  const before = structuredClone(inputs);
  const {status, counts, candidates} = mineLinks(...inputs);
  assert.deepEqual(inputs, before);
  assert.equal(status, "ai_draft");
  assert.deepEqual(counts, {pairs:112, direct:20, overlap:3, bridged:3, novel:2});
  assert.deepEqual(candidates.map(c => [c.universal, c.question, c.topics, c.claims]), [
    ["U-008", "Q-005", ["ethik", "technik"], ["G-005"]],
    ["U-011", "Q-007", ["politik", "wirtschaft"], ["P-001"]]
  ]);
});

function fixture() {
  const topics = ["a", "b"];
  const u = {id:"U", topics, related_atlas_ids:["A", "B"]};
  const q = {id:"Q", topics, claim_ids:["X", "Y"]};
  const edge = {from:"A", to:"Q", type:"depends_on", reason:{de:"Test", en:"Test"}};
  const questions = [{id:"A", topics, claim_ids:["Z"]}, {id:"B", topics, claim_ids:["X"]}, q];
  const relations = [edge];
  const claims = ["X", "Y", "Z"].map(id => ({id}));
  const run = () => mineLinks({questions:[u]}, {questions, relations}, {claims});
  return {run, u, q, edge, relations, questions};
}

test("preserve edge direction, count each pair once, subtract claims of all direct neighbours", () => {
  const {run, q, edge, relations} = fixture();
  assert.deepEqual(run().candidates[0].bridges, [edge]);
  relations.push({...edge, from:"Q", to:"B"});
  const {counts, candidates} = run();
  assert.deepEqual(counts, {pairs:3, direct:2, overlap:1, bridged:1, novel:1});
  assert.deepEqual(candidates[0].bridges, relations);
  assert.deepEqual(candidates[0].claims, ["Y"]);
  q.claim_ids = ["X"];
  assert.deepEqual(run().candidates, []);
});

test("neither repeated topics, mere overlap nor a direct link qualify", () => {
  const {run, u, q, relations} = fixture();
  q.topics = ["a", "a"];
  assert.equal(run().counts.overlap, 0);
  q.topics = ["a", "b"];
  relations.pop();
  assert.deepEqual(run().counts, {pairs:3, direct:2, overlap:1, bridged:0, novel:0});
  u.related_atlas_ids.push("Q");
  assert.equal(run().counts.overlap, 0);
});

test("unknown references, ambiguous IDs and undocumented edges stop the scan", () => {
  for (const change of [
    f => f.u.related_atlas_ids.push("missing"),
    f => f.q.claim_ids.push("missing"),
    f => { f.edge.to = "missing"; },
    f => f.questions.push(f.q),
    f => { f.edge.reason.de = ""; }
  ]) {
    const f = fixture();
    change(f);
    assert.throws(f.run, /Unknown reference|duplicate ID|undocumented relation/);
  }
});

const script = fileURLToPath(new URL("../scripts/knowledge-mining.mjs", import.meta.url));
const cli = (...args) => spawnSync(process.execPath, [script, ...args], {encoding:"utf8"});
test("CLI traces a claim and removes only the named bridge, without changing source files", () => {
  const full = JSON.parse(cli().stdout);
  const claim = register.claims.find(c => c.id === "P-001");
  const ref = full.references.find(c => c.id === claim.id);
  for (const field of ["statement", "revision_condition", "sources", "counterarguments"]) {
    assert.deepEqual(ref[field], claim[field]);
  }
  const cut = JSON.parse(cli("--without", "Q-007", "Q-005").stdout);
  assert.deepEqual(cut, JSON.parse(cli("--without", "Q-005", "Q-007").stdout));
  assert.deepEqual(cut.input_sha256, full.input_sha256);
  assert.deepEqual(cut.counts, {...full.counts, bridged:2, novel:1});
  assert.deepEqual(cut.candidates, [full.candidates[0]]);
  assert.deepEqual(cut.references.map(c => c.id), ["G-005"]);
  assert.deepEqual(cut.omitted, full.candidates[1].bridges[0]);
  assert.deepEqual(JSON.parse(cli().stdout), full);
  for (const args of [["--without"], ["--without", "Q-005", "Q-999"], ["--write"]]) {
    const failed = cli(...args);
    assert.equal(failed.status, 1);
    assert.equal(failed.stdout, "");
  }
});

test("both the search box and prepared answers lead to the experiment in each language", () => {
  for (const lang of ["de", "en"]) {
    const {entries} = buildSiteSearchIndex(lang);
    const target = "/Vera/" + lang + "/knowledge-mining/";
    for (const query of ["Knowledge Mining", "OpenSource Knowledge Mining", "Open Source Knowledge Mining"]) {
      assert.equal(firstAnswer(query, lang).href, target);
      assert.equal(searchEntries(entries, query, 1, lang)[0].href, target);
    }
    assert.equal(firstAnswer("Knowledge mining? Unrelated topic?", lang).kind, "unknown");
  }
});

test("the matrix shows each pair once and both counterchecks remove the same suggestion", () => {
  assert.equal(new Set(cells.map(c => [c.x, c.y].join(","))).size, 112);
  assert.equal(cells.filter(c => c.direct).length, 20);
  assert.deepEqual(cells.filter(c => c.proposed).map(c => [c.x, c.y, c.lost]), [[7,4,false],[10,6,true]]);
  assert.equal(pilot.counts.novel, 2);
  const cliResult = JSON.parse(cli("--without", "Q-007", "Q-005").stdout);
  assert.deepEqual(comparison.counts, cliResult.counts);
  assert.deepEqual(comparison.candidates, cliResult.candidates);
});
