import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {publicReasonCards} from "../src/lib/public-reason-cards.mjs";
import {checkLanguagePairs} from "../scripts/validate-i18n.mjs";
import {groupCases, payCases, climatePlans, climateScores, ballotExample, selectAvailableCandidate} from "../src/lib/public-reason-diagrams.mjs";

const read = file => readFileSync(new URL("../" + file, import.meta.url), "utf8");

test("each public reasoning card has an accessible bilingual claim, example, limit and objection", () => {
  assert.equal(publicReasonCards.length, 6);
  assert.equal(new Set(publicReasonCards.map(card => card.id)).size, 6);
  assert.deepEqual(checkLanguagePairs(publicReasonCards), []);
  for (const card of publicReasonCards) {
    assert.match(card.id, /^[a-z]+(?:-[a-z]+)*$/);
    for (const field of ["topic", "title", "lead", "example", "formal", "boundary", "objection", "answer", "revision"]) {
      for (const lang of ["de", "en"]) assert.ok(card[field]?.[lang]?.trim(), `${card.id}.${field}.${lang}`);
    }
    for (const source of card.sources) assert.equal(new URL(source.url).protocol, "https:");
  }
});

test("every advertised proof exists in the built Lean library and the explicit axiom audit", () => {
  const library = read("research/lean/VeraMath.lean");
  const audit = read("research/lean/Audit.lean");
  for (const card of publicReasonCards) {
    const module = card.theorem.module;
    assert.match(module, /^[A-Za-z]+$/);
    assert.ok(library.includes(`import VeraMath.${module}`), `${module} must be built`);
    const source = read(`research/lean/VeraMath/${module}.lean`);
    assert.ok(card.theorem.names.length > 0);
    for (const name of card.theorem.names) {
      assert.match(name, /^[a-z_]+$/);
      assert.match(source, new RegExp(`^theorem\\s+${name}\\b`, "m"), `${module}.${name}`);
      assert.ok(audit.includes(`#print axioms VeraMath.${module}.${name}\n`), `${module}.${name} must be audited`);
    }
  }
});

test("the pictured countermodels keep the observation fixed while the hidden fact differs", () => {
  assert.deepEqual(groupCases.map(item => item.people.filter(Boolean).length), [1, 1]);
  assert.notEqual(groupCases[0].people[0], groupCases[1].people[0]);
  for (const item of payCases) {
    assert.deepEqual(item.baseline.map((amount, index) => amount - item.deduction[index]), [20, 16]);
    assert.deepEqual(item.payout, [20, 16]);
  }
  assert.deepEqual(payCases.map(item => item.deduction[1]), [4, 0]);
  assert.equal(ballotExample.yes, 90);
  assert.equal(ballotExample.yes + ballotExample.no, 100);
  assert.deepEqual(ballotExample.possibleService, [true, false]);
});

test("changing the displayed climate weight changes only the derived rank", () => {
  const plans = structuredClone(climatePlans);
  for (const [weight, A, B, leader] of [[25, 5.25, 7.75, "B"], [50, 6.5, 6.5, "tie"], [75, 7.75, 5.25, "A"]]) {
    assert.deepEqual(climateScores(weight), {weight, affordabilityWeight: 100 - weight, A, B, leader});
  }
  assert.deepEqual(climatePlans, plans);
  assert.deepEqual(plans, {A: {climate: 9, affordability: 4}, B: {climate: 4, affordability: 9}});
  for (const invalid of [-1, 101, NaN, "50", null]) assert.throws(() => climateScores(invalid), RangeError);
});

test("adding the omitted eligible candidate changes the minimum from 10 to 1", () => {
  const before = selectAvailableCandidate(false);
  const after = selectAvailableCandidate(true);
  assert.deepEqual(before.candidates.map(item => item.cost), [10, 20]);
  assert.deepEqual(after.candidates.map(item => item.cost), [10, 20, 1]);
  assert.deepEqual(before.selected, {id: "A", cost: 10});
  assert.deepEqual(after.selected, {id: "C", cost: 1});
  assert.deepEqual(selectAvailableCandidate(false), before);
  assert.throws(() => selectAvailableCandidate("false"), TypeError);
});
