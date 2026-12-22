import {test} from "node:test";
import assert from "node:assert/strict";
import {shifts} from "../src/lib/research-shifts.mjs";

function allocations(jobs, baseline = 0) {
  if (!jobs) return [[baseline,baseline,baseline]];
  return allocations(jobs-1,baseline).flatMap(times =>
    times.map((_,person) => times.map((t,i) => t + (person === i ? 6 : 0))));
}
const equal = times => times.every(t => t === times[0]);
test("Four indivisible shifts vs sharing just the fourth equally", () => {
  const full = allocations(4);
  assert.equal(full.length,81);
  assert.equal(full.filter(equal).length,0);
  assert.equal(Math.min(...full.map(v=>Math.max(...v))),12);
  for (let h=0;h<=18;h+=3) {
    const split=allocations(3,(6+h)/3);
    const fair=split.filter(equal);
    assert.equal(split.length,27);
    assert.equal(fair.length,6);
    const {each,total,saved}=shifts(h);
    assert.ok(fair.every(times=>times.every(t=>t===each)));
    assert.equal(total,24+h);
    assert.equal(Math.sign(saved), Math.sign(12-h));
  }
  assert.deepEqual(shifts(3), {each:9,total:27,saved:3});
  for(const x of [-3,1,1.5,21,NaN]) assert.throws(()=>shifts(x),RangeError);
});

test('A handover estimate can reverse the promise of a lighter peak between two revisions', () => {
  const hours = [0,3,6,9,12,15,18];
  let missed = 0;
  for (const a of hours) for (const b of hours) for (const c of hours) {
    const history = [a,b,c];
    const peak = history.map(extra => shifts(extra).each);
    assert.equal(peak.every(value => value < 12), Math.max(...history)<12);
    if (peak[0]<12 && peak[2]<12 && peak[1]>=12) missed++;
  }
  assert.equal(missed, 4*3*4);
  assert.deepEqual([3,15,6].map(extra => shifts(extra).each), [9,13,10]);
});
