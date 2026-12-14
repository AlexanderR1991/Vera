import { test } from "node:test";
import assert from "node:assert/strict";
import { execFile, execFileSync } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { createGitProjectSource } from "../runtime/project-source.mjs";
import { runInquiry } from "../runtime/inquiry.mjs";
import { createInquiryDraftRecord } from "../runtime/recorded-inquiry.mjs";
import { createInquiryReview, replayInquiryReview } from "../runtime/inquiry-review.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const reviewScript = join(root, "scripts/vera-pruefen.mjs");
const ask = join(root, "scripts/vera-ask.mjs");
const language = "de";
const at = "2026-12-14T09:00:00Z";
const term = "Ablehnung und Ausstieg";
const git = createGitProjectSource({ root, language });
const cli = (args, input = "") => execFileSync(process.execPath, [reviewScript, ...args],
  {input, encoding:"utf8", stdio:["pipe","pipe","pipe"], cwd:tmpdir()});
const open = (review, note) => replayInquiryReview({ root, review, note });
const make = (draft, searchEnabled = true) => createInquiryReview({root, language, draft, searchEnabled, at});

async function example(query = term) {
  return runInquiry({ revision:git.revision, messages:[
    {role:"system",content:"System text outside of the review."}, {role:"user", content:" May I leave? "}
  ], searchProject:git.search, adapter:{generate:({tools})=>({
    finishReason:"stop", model:{provider:"simulation", model:"fixture"},
    message:tools && query ? {tool_calls:[{function:{name:"search_project",arguments:{gap:"Check policy.",term:query}}}]}
      : {content:"  Yes. https://example.invalid/invented  \n", thinking:"Private provider metadata"}
  })}});
}

test("a second copy of a wrong passage can match the recorded trace but fails independent Git replay", async () => {
  const draft = structuredClone(await example());
  assert.equal(draft.sources.length, 1);
  draft.sources[0].excerpt = "Invented policy.";
  draft.trace[1].passages[0].excerpt = "Invented policy.";
  assert.doesNotThrow(() => createInquiryDraftRecord({ id:"SELF-CHECK", at, draft }));
  assert.throws(() => make(draft), /passages differ/);
});

test("replay reconstructs hints, preserves the raw answer, omits private metadata and keeps all objections open", async () => {
  const updated = make(await example());
  const raw = JSON.stringify(updated);
  assert.doesNotMatch(raw, /System text outside|Private provider/);
  assert.equal(updated.source.question," May I leave? ");
  assert.equal(updated.source.answer,"  Yes. https://example.invalid/invented  \n");
  assert.deepEqual(updated.record.events.filter(e => e.kind === "evidence_hint").map(e => e.source_url),
    git.search(term).map(p => p.url));
  assert.deepEqual(open(JSON.parse(raw)), updated);
  assert.throws(() => open(updated, {kind:"revision_proposal", text:"Change."}), /before proposing/);
  const first = open(updated, {kind:"objection", text:"One reason.", at});
  const second = open(first, {kind:"objection", text:"Another.", at});
  const proposed = open(second, {kind:"revision_proposal", text:"A different answer.", at});
  assert.equal(JSON.stringify(updated), raw);
  assert.deepEqual(proposed.summary.open_objection_ids, ["NOTE-1","NOTE-2"]);
  assert.equal(proposed.summary.review_state,"unreviewed_draft");
  assert.equal(proposed.summary.last_decision,null);
  assert.equal(proposed.summary.current_statement, updated.source.answer.trim());
  assert.equal(proposed.record.id, updated.record.id);
  assert.deepEqual(proposed.authority,{publish:false, humanDecision:false, updateWeights:false});
  assert.deepEqual(open(proposed), proposed);
});

test("no attestation or source is accepted from a modified file", async () => {
  const clean = open(make(await example()), {kind:"objection", text:"Why?", at});
  for (const change of [
    r => {r.record.events[1].source_url += "1";},
    r => {r.record.events[1].text = "Changed";},
    r => {r.record.events.pop();},
    r => {r.source.search.state = "disabled";},
    r => {r.source.search.gap = "Different";},
    r => {r.source.answer = r.source.answer.trim();},
    r => {r.source.revision = "HEAD";},
    r => {r.authority.publish = true;},
    r => {r.record.events.at(-1).kind = "human_decision";},
    r => {r.summary.open_objection_ids = [];},
    r => {r.record.events.at(-1).origin = "human_submission";},
    r => {r.source.consent = true;}
  ]) {
    const changed = structuredClone(clean);
    change(changed);
    assert.throws(() => open(changed));
  }
  assert.throws(() => open(clean,{kind:"human_decision", text:"approve", at}));
  assert.throws(() => open(clean,{kind:"objection", text:"x".repeat(2001), at}));
});

test("unused, disabled and empty searches stay distinct, incomplete generations cannot be exported", async () => {
  const direct = await example("");
  const searched = await example();
  const empty = make(await example("no_such_heading_281e48b8"));
  assert.equal(make(direct).source.search.state,"unused");
  assert.equal(make(direct,false).source.search.state,"disabled");
  assert.equal(empty.source.search.state,"searched");
  assert.equal(empty.summary.draft_counts.evidence_hint,0);
  assert.throws(() => make(searched,false), /enabled search/);
  direct.trace[0].finishReason = "length";
  assert.throws(() => make(direct), /completed inquiry/);
});

test("a later countercheck stays visibly separate even when model search was disabled", async () => {
  const initial = make(await example(""), false);
  const added = open(initial, {kind:"countercheck", text:term});
  const noHits = open(added, {kind:"countercheck", text:"no_such_heading_281e48b8"});
  assert.deepEqual(noHits.record,initial.record);
  assert.deepEqual(noHits.counterchecks[0].passages, git.search(term));
  assert.deepEqual(noHits.counterchecks[1].passages, []);
  assert.equal(noHits.summary.draft_counts.evidence_hint,0);
  assert.equal(noHits.source.search.state,"disabled");
  const file = JSON.stringify(noHits);
  const rendered = cli(["check"],file);
  assert.match(rendered,/Suche ausgeschaltet/);
  assert.match(rendered,/Spätere Gegenprobe ohne Modell/);
  assert.match(rendered,/Keine Treffer/);
  const note = open(noHits,{kind:"objection",text:"A later passage contradicts this answer."});
  assert.deepEqual(note.counterchecks,noHits.counterchecks);
  assert.throws(() => open(note,{kind:"countercheck",text:term}),/distinct/);
  const three = open(note, {kind:"countercheck",text:"another heading"});
  assert.throws(() => open(three,{kind:"countercheck",text:"fourth"}),/distinct/);
  note.counterchecks[0].passages[0].excerpt = "Changed evidence.";
  assert.throws(() => open(note),/Inconsistent/);
});

test("offline bilingual walkthrough displays both wordings, the checked source and the unresolved objection", () => {
  for (const [lang, original, proposal] of [["de","Ja, sonst","Nein. Du darfst"],["en","Yes, otherwise","No. You can"]]) {
    const input = cli(["demo",lang,"--json"]);
    const output = cli(["check"], input);
    assert.ok(output.includes(original));
    assert.ok(output.includes(proposal));
    assert.ok(output.includes(git.revision));
    assert.ok(output.includes("NOTE-1"));
    assert.equal(JSON.parse(input).source.model.provider,"simulation");
  }
  assert.throws(() => cli(["check"],'{"private":"not to print"'), e =>
    e.status === 1 && e.stdout === "" && !e.stderr.includes("not to print"));
});

test("a local model request can be checked, challenged and amended offline without another generation", async t => {
  const directory = mkdtempSync(join(tmpdir(),"vera-review-"));
  t.after(() => rmSync(directory,{recursive:true,force:true}));
  let calls = 0;
  const server = createServer((req,res) => {
    req.resume();
    calls++;
    const message = calls === 1
      ? {tool_calls:[{function:{name:"search_project", arguments:{term, gap:"Find a rule."}}}]}
      : {content:"Try once more."};
    res.end(JSON.stringify({done:true, done_reason:"stop", message, model:"fixture"}));
  });
  t.after(() => {server.closeAllConnections();server.close();});
  server.listen(0,"127.0.0.1");
  await once(server,"listening");
  const opts = {cwd:directory, env:{...process.env,VERA_OLLAMA_PORT:String(server.address().port)}};
  const { stdout } = await promisify(execFile)(process.execPath, [ask,"de","fixture","Darf ich gehen?","--review"],opts);
  const sheet = JSON.parse(stdout);
  assert.equal(sheet.source.model.provider,"ollama");
  assert.equal(sheet.source.search.state,"searched");
  assert.equal(sheet.summary.draft_counts.evidence_hint,1);
  assert.equal(calls,2);
  const path = join(directory,"one.json");
  const next = join(directory,"two.json");
  writeFileSync(path,stdout);
  const comparison = join(directory,"with-search.json");
  writeFileSync(comparison, cli(["compare",path],term));
  writeFileSync(next,cli(["object",comparison],"No more.\n\u001b[0m\n"));
  const edited = cli(["propose",next],"This ends here.");
  const output = cli(["check"],edited);
  assert.match(output,/Spätere Gegenprobe ohne Modell/);
  assert.match(output,/Try once more/);
  assert.match(output,/This ends here/);
  assert.match(output,/No more/);
  assert.ok(!output.includes("\u001b"));
  assert.equal(calls,2);
});
