import test from "node:test";
import assert from "node:assert/strict";
import registry from "../public/knowledge/claims.json" with { type: "json" };
import { revisionDraft, replayDraft } from "../src/lib/revision-draft.mjs";
import { objectionTrace } from "../src/lib/objection-trace.mjs";
import { firstAnswer } from "../src/lib/first-answer.mjs";

const claims = registry.claims;
const claim = claims.find(c => c.id === "G-005");
const objection = "Was, wenn Hilfe dauerhaft gewünscht ist?";
const input = { objection, proposed: "Auch langfristige Hilfe kann erwünscht sein.", why: "Eine Person braucht jeden Tag Hilfe beim Lesen.", changes: "Hilfe wird fortgesetzt.", stays: "Ein Nein gilt.", remaining: "Wie geht es ohne Kontakt?" };

test("trace uses the actual entry point, including two controls per language", () => {
  for (const lang of ["de","en"]) {
    const rows = objectionTrace(lang);
    assert.deepEqual(rows.filter(r => r.route !== r.before).map(r => r.id), ["refusal", "reader", "transfer"]);
    assert.deepEqual(rows.filter(r => r.route === r.before).map(r => r.id), ["unchanged", "known"]);
    for (const row of rows) {
      assert.equal(row.route, row.expected);
      const result = firstAnswer(row.input, lang);
      if (row.route.startsWith("answer:")) assert.equal(result.href, "/Vera/" + lang + "/schnittmengen/#" + row.route.split(":")[1]);
      else assert.deepEqual(result, { kind: row.expected });
    }
  }
});

test("objections alone and full proposals stay unreviewed for each current source and language", () => {
  for (const item of claims) for (const lang of ["de","en"]) for (const fields of [{ objection }, input]) {
    const draft = revisionDraft(item, lang, fields);
    const replay = replayDraft(JSON.parse(JSON.stringify(draft)), claims);
    assert.equal(replay.review, "unreviewed_draft");
    assert.deepEqual(replay.open, [item.id + ".objection"]);
    assert.equal(replay.proposed, !!fields.proposed);
    assert.equal(replay.contrastingExamples, !!fields.stays);
    assert.equal(draft.record.current_version, 1);
    assert.equal(draft.record.versions[0].statement, item.statement[lang]);
  }
});

test("no silent source changes, invented endorsements or extra fields on replay", () => {
  for (const change of [
    d => d.source.version++, d => d.source.language = "en", d => d.record.scope += "!",
    d => d.record.versions[0].statement = "other", d => d.verified = true,
    d => d.record.events.push({kind:"human_decision"}), d => d.record.events[1].based_on_version++,
    d => d.record.events[0].origin = "human_submission", d => d.record.events[0].text = ""
  ]) {
    const draft = revisionDraft(claim, "de", input);
    change(draft);
    assert.throws(() => replayDraft(draft, claims));
  }
  for (const change of [{objection: "  "}, {remaining: "x".repeat(1501)}, {proposed:claim.statement.de}, {why:""}, {changes:input.stays}]) {
    assert.throws(() => revisionDraft(claim, "de", {...input, ...change}));
  }
});
