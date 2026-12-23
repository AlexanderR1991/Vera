import test from "node:test";
import assert from "node:assert/strict";
import {failure,trials,windows} from "../src/lib/research-reserve.mjs";
import {research} from "../src/lib/open-research.mjs";

// Independent search. Rotate any cycle containing a free day to start there.
// Cut only prefixes already violating a complete window. Check seams separately.
function search(p) {
  const validEnd=s=>(s.length<2||s.slice(-2).includes("A")) &&
    (s.length<4||s.slice(-4).includes("B")) &&
    (s.length<Math.ceil(p)||s.slice(-Math.ceil(p)).includes("C")) &&
    (p!==7.5||s.length<15||s.slice(-15).split("C").length>=3);
  let best=0,accepted=0;
  function extend(s,n) {
    if(!validEnd(s)) return;
    if(s.length===24) {
      for(let j=1;j<15;j++) if(!validEnd(s+s.slice(0,j))) return;
      accepted++;
      best=Math.max(best,n);
      return;
    }
    for(const c of "ABC-") extend(s+c,n+Number(c==="-"));
  }
  extend("-",1);
  return {best,accepted};
}
for(const [i,t] of trials.entries()) test("24 days, p="+t.p,()=>{
  const result=search(t.p);
  console.log(t.p,result);
  assert.equal(result.accepted,[0,7,22][i]);
  assert.equal(t.word.length,24);
  assert.equal(failure(t.word,t.p),null);
  assert.equal(result.best,[0,2,3][i]);
  assert.equal(t.free,result.best);
  assert.ok(Math.abs(t.nominal-[18/7,2.8,3][i])<1e-10);
});
test("Rounding misses a 15-day window, including across day 24",()=>{
  const w=trials[2].word;
  assert.equal(failure(w,8),null);
  const f=failure(w,7.5);
  assert.deepEqual([f.task,f.day,f.width,f.count],["C",5,15,1]);
  assert.equal(failure("BACAB",8).day,5);
  assert.equal(w.slice(20).concat(w.slice(0,11)).split("C").length-1,1);
  assert.throws(()=>windows(7.1));
});
test("A single unplanned deletion can break the two-day promise",()=>{
  assert.equal(failure("-BACABA-",8).task,"A");
});

// Independent lower bound. Keep the actual 14 days before arrival, including
// unused slots. A window that ends tomorrow cannot need any earlier history.
// Search all continuations until the proposed deadline plus one full 15-day
// window. Stopping at the second tip could accept a dead end with too few Cs.
function earliestCompletion(past, deadline) {
  let states = [new Map([[past.slice(-14), 0]]), new Map(), new Map()];
  for (let day = 1; day <= deadline + 15; day++) {
    const next = [new Map(), new Map(), new Map()];
    for (const [done, histories] of states.entries()) {
      for (const [history, finish] of histories) {
        for (const task of "ABC-") {
          const block = history + task;
          if (!block.slice(-2).includes("A") || !block.slice(-4).includes("B")
            || !block.slice(-8).includes("C") || block.indexOf("C") === block.lastIndexOf("C")) continue;
          // A free day after arrival can always be used for a pending tip.
          const count = Math.min(2, done + Number(task === "-"));
          const completed = done === 1 && count === 2 ? day : finish;
          const suffix = block.slice(1);
          // For identical state and work done, the earlier finish dominates.
          next[count].set(suffix, Math.min(next[count].get(suffix) ?? Infinity, completed));
        }
      }
    }
    states = next;
  }
  return Math.min(...states[2].values());
}

for (const [unit, expected] of [
  ["ABACABA-ABAC", [20, 19, 18, 17, 16, 15, 14, 13, 24, 23, 22, 21]],
  ["ABAC", [16, 15, 14, 13]],
]) test("Two simultaneous tips, p=7.5, all arrival phases after " + unit, () => {
  const baseline = unit.repeat(96 / unit.length);
  assert.equal(failure(baseline, 7.5), null);
  const times = [];
  for (let phase = 0; phase < unit.length; phase++) {
    const arrival = 24 + phase;
    const first = baseline.indexOf(unit.includes("-") ? "-" : "C", arrival);
    const second = first + 12;
    const plan = [...baseline];
    plan[first] = plan[second] = "-";
    const past = baseline.slice(0, arrival);
    assert.equal(plan.slice(0, arrival).join(""), past);
    // Both changes are >15 days from the seam. The unchanged tails also
    // allow indefinite repetition of the baseline after this one intervention.
    assert.equal(failure(plan.join(""), 7.5), null);
    const inclusive = second - arrival + 1;
    assert.equal(earliestCompletion(past, inclusive), inclusive);
    times.push(inclusive);
  }
  assert.deepEqual(times, expected);
});

test("Stable reference",()=>{
  assert.ok(research.some(x=>x.experiment==="reserve"&&x.id==="pruefpause"&&x.date==="2026-12-23"));
});
