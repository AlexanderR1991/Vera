import test from "node:test";
import assert from "node:assert/strict";
import {signalTrace} from "../src/lib/synthetic-neurology.mjs";

test("one synthetic pulse: feedback preserves activity, inhibition restores decay", () => {
  assert.deepEqual(signalTrace(), [3,2,1,0,0,0,0]);
  assert.deepEqual(signalTrace({feedback:true}), [3,3,3,3,3,3,3]);
  assert.deepEqual(signalTrace({inhibition:true}), [3,1,0,0,0,0,0]);
  assert.deepEqual(signalTrace({feedback:true,inhibition:true}), [3,2,1,0,0,0,0]);
});

test("in this toy model decay never goes negative or restarts without a new pulse", () => {
  for (const feedback of [false,true]) for (const inhibition of [false,true]) {
    const trace = signalTrace({feedback,inhibition});
    for (let i=1;i<trace.length;i++) {
      assert.ok(trace[i] >= 0 && trace[i] <= trace[i-1]);
      if (trace[i-1] === 0) assert.equal(trace[i],0);
    }
  }
});
