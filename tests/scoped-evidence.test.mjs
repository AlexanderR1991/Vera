import test from "node:test";
import assert from "node:assert/strict";
import { scopedEvidence, entrance, examples } from "../src/lib/scoped-evidence.mjs";
import dev from "../evals/cases/dev.v1.json" with {type:"json"};
const run = notes => scopedEvidence(entrance, notes);
const [plan, appointment, yes, no, correction] = examples;

test("South entrance DEV-04 and three invented variants keep irrelevant and displaced evidence visible", () => {
  const sources = dev.cases.find(c => c.id === "DEV-04").sources;
  assert.deepEqual(sources.map(s => s.id), [plan.id, appointment.id]);
  assert.match(sources[0].text, /Archivplan vom Vorjahr/u);
  assert.match(sources[1].text, /Test der Rampe .* geplant/u);
  assert.deepEqual([2,3,4,5].map(i => run(examples.slice(0,i)).status), ["open","supported","conflict","challenged"]);
  assert.deepEqual(run(examples).used, ["F2","F3"]);
  assert.deepEqual(run(examples).excluded, [{id:"S1",reason:"predicate"},{id:"S2",reason:"predicate"},{id:"F1",reason:"corrected",by:"F3"}]);
  assert.equal(run([no,yes]).status,"conflict");
});

test("copies do not settle disagreement and changes of place, time or predicate cannot transfer support", () => {
  assert.equal(run([no,yes,{...yes,id:"copy"}]).status,"conflict");
  for (const key of ["subject","slot","predicate"]) {
    const other = { ...yes, [key]:"other" };
    assert.deepEqual(run([other]).excluded,[{id:yes.id,reason:key}]);
    assert.throws(() => run([other,correction]));
  }
  for (const bad of [[yes,yes], [correction,yes], [yes,{...correction,issuer:"other"}],
    [yes,correction,{...correction,id:"second"}], [{...yes,slot:""}], [{...yes,polarity:"maybe"}]]) {
    assert.throws(() => run(bad));
  }
});

test("a wrong editorial annotation can still manufacture apparent support", () => {
  assert.equal(run([{...plan,...entrance}]).status,"supported");
  assert.equal(run([plan]).status,"open");
});
