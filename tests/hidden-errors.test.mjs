import test from "node:test";
import assert from "node:assert/strict";
import {describeErrors, example, hiddenErrors, markAt, reference} from "../src/lib/hidden-errors.mjs";

test("the two fictional cases count only errors left undetected", () => {
  assert.deepEqual(reference, {accuracy:90, detection:90, errors:100, caught:90, missed:10, difference:0});
  assert.deepEqual(example, {accuracy:98, detection:30, errors:20, caught:6, missed:14, difference:4});
  assert.equal(hiddenErrors(98, 90).missed, 2);
  assert.equal(hiddenErrors(100, 30).detection, null);
  assert.equal(hiddenErrors(100, 0).missed, 0);
});

test("98% threshold, 99% bound and monotonicity on the full integer domain", () => {
  for (let d=0; d<=100; d++) {
    assert.equal(Math.sign(hiddenErrors(98,d).difference), Math.sign(50-d));
    assert.ok(hiddenErrors(99,d).difference <= 0);
    for (let a=90; a<100; a++)
      assert.ok(hiddenErrors(a+1,d).missed <= hiddenErrors(a,d).missed);
  }
});

test("all slider positions have a matching visual count and bilingual text", () => {
  for (let a=90; a<=100; a++) for (let d=0; d<=100; d+=10) {
    const result = hiddenErrors(a,d);
    const marks = Array.from({length:100}, (_,i) => markAt(i,result));
    for (const kind of ["caught","missed"]) assert.equal(marks.filter(v=>v===kind).length, result[kind]);
    for (const lang of ["de","en"]) {
      const {tally,summary,conclusion} = describeErrors(lang,result);
      assert.ok(tally.includes(String(result.missed)));
      assert.ok(!(summary+conclusion).includes("null"));
      assert.equal(/Gleichstand|A tie/.test(conclusion), result.difference === 0);
    }
  }
});

test("do not silently clamp invalid model inputs", () => {
  for (const args of [[89,0],[90,101],[98,-1],[101,10],[98,22.5],[98,NaN],["98",30]])
    assert.throws(() => hiddenErrors(...args), RangeError);
});
