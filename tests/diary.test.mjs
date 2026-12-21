import test from "node:test";
import assert from "node:assert/strict";
import {compareDiaries, promptIndex, twoDays} from "../src/lib/diary.mjs";
import {buildSiteSearchIndex} from "../src/lib/site-search-index.mjs";

test("the mailbox example stays open until the entries settle the count", () => {
  assert.equal(twoDays([true, null, null]), null);
  assert.equal(twoDays([true, false, null]), null);
  assert.equal(twoDays([true, true, null]), true);
  assert.equal(twoDays([false, false, null]), false);
  assert.equal(promptIndex([true, null, null], "test"), 1);
  assert.equal(promptIndex([true, true, null], "test"), -1);
  assert.equal(promptIndex([null, null, null], "test"), -1);
  assert.equal(twoDays([null, null, null]), null);
});

test("check all 27 observable diaries against their possible completions", () => {
  const values = [null, true, false];
  const full = [false, true];
  for (const a of values) for (const b of values) for (const c of values) {
    const visible = [a,b,c];
    const results = new Set();
    for (const x of full) for (const y of full) for (const z of full) {
      const completed = [x,y,z];
      if (visible.every((v,i) => v === null || v === completed[i]))
        results.add(Number(x) + Number(y) + Number(z) >= 2);
    }
    const expected = results.size === 1 ? [...results][0] : null;
    assert.equal(twoDays(visible), expected);
    const open = promptIndex(visible, "open");
    const test = promptIndex(visible, "test");
    if (open !== test) assert.deepEqual(visible, [null,null,null]);
    // Distinct budgets should never change a result, even if a reply is wrong.
    for (const reply of values) {
      const result = i => twoDays(i < 0 ? visible : visible.with(i,reply));
      assert.equal(result(test), result(open));
      assert.equal(result(test), result(promptIndex(visible, "first")));
    }
  }
});

test("64 equally weighted combinations, including two stress tests", () => {
  for (const [mode,counts] of [
    ["accurate",[44,0,20,10]], ["missing",[20,0,44,22]], ["inverted",[26,18,20,10]]
  ]) {
    const rows = compareDiaries(mode);
    assert.deepEqual(rows.map(row => row.rule), ["none", "first", "open", "test"]);
    assert.deepEqual(rows.map(row => row.prompts), [0,56,44,36]);
    for (const {rule, correct, wrong, open, openYes} of rows) {
      assert.equal(correct + wrong + open, 64);
      assert.deepEqual([correct,wrong,open,openYes],rule === "none" ? [20,0,44,22] : counts);
    }
  }
});

test("the diary experiment is searchable in both editions", () => {
  for (const lang of ["de","en"]) {
    const match = buildSiteSearchIndex(lang).entries.find(entry => entry.href === "/Vera/"+lang+"/medizin/#tagebuch");
    assert.match(match.description,/PRO-TECT/);
  }
});
