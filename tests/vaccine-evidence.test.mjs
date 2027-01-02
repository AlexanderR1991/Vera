import test from "node:test";
import assert from "node:assert/strict";
import {arms, proportion, differencePoints, efficacyPercent} from "../src/lib/vaccine-evidence.mjs";
import {buildSiteSearchIndex} from "../src/lib/site-search-index.mjs";
import {prepareSearchEntries, searchEntries} from "../src/lib/site-search-match.mjs";

test("FDA Table 6, 2020: participant shares and time-based rates use different denominators", () => {
  assert.deepEqual(arms.map(a => a.name), ["BNT162b2","Placebo"]);
  assert.deepEqual(arms.map(a => (100 * proportion(a)).toFixed(3)), ["0.044","0.884"]);
  assert.deepEqual(arms.map(a => (10000 * proportion(a)).toFixed(1)), ["4.4","88.4"]);
  assert.ok(arms.every(a => proportion(a) >= 0 && proportion(a) <= 0.01));
  assert.equal(differencePoints.toFixed(2), "0.84");
  assert.equal(efficacyPercent.toFixed(3), "95.044");
  assert.equal(efficacyPercent.toFixed(1), "95.0");
});

test("vaccine searches link to the localized review, separate from the symptom diary", () => {
  for (const [lang, words] of [
    ["de", ["Impfstofftransparenz", "Impfung", "Myokarditis"]],
    ["en", ["vaccine transparency", "vaccination", "myocarditis"]]
  ]) {
    const index = prepareSearchEntries(buildSiteSearchIndex(lang).entries);
    const target = "/Vera/"+lang+"/medizin/#impfstoffe";
    assert.equal(index.filter(row => row.href === target).length, 1);
    for (const query of [...words,"Comirnaty","BNT162b2","mRNA"]) {
      assert.ok(searchEntries(index, query, 8, lang).some(row => row.href === target), query);
    }
    assert.ok(index.some(row => row.href === "/Vera/"+lang+"/medizin/#tagebuch"));
  }
});
