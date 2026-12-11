import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {publicReasonCards} from "../src/lib/public-reason-cards.mjs";
import {checkLanguagePairs} from "../scripts/validate-i18n.mjs";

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
