import test from "node:test";
import assert from "node:assert/strict";
import {ringEdges, ringMark, ringSize, ringTrace, signalTrace} from "../src/lib/synthetic-neurology.mjs";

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

test("every ring node splits once, and only the seven return connections can be cut", () => {
  assert.equal(ringSize, 24);
  for (let source = 0; source < ringSize; source++) {
    const outgoing = ringEdges.filter(edge => edge.source === source);
    assert.deepEqual(outgoing.map(edge => edge.jump), [1, 6]);
    for (const edge of outgoing) {
      assert.equal(edge.target, (source + edge.jump) % ringSize);
      assert.equal(edge.returns, edge.target < source);
    }
  }
  assert.equal(ringEdges.filter(edge => edge.returns).length, 7);
});

test("paths double without creating more activity, and opening the ring loses the first path on step four", () => {
  const closed = ringTrace();
  const open = ringTrace({feedback:false});
  assert.deepEqual(open.slice(0,4), closed.slice(0,4));
  assert.equal(closed[4].activity[0], 3 / 16);
  assert.equal(open[4].activity[0], 0);
  assert.equal(closed[8].count, 256);
  assert.equal(open[8].count, 93);
  assert.equal(open[8].total, 279 / 256);
  assert.equal(closed[23].pathCounts[6], 1_352_078);
  assert.equal(closed[23].pathCounts[23], 1);
  assert.equal(closed[24].count, 2 ** 24);
  assert.equal(closed[24].total, 3);
  assert.equal(open[23].count, 1);
  assert.equal(open[24].count, 0);
  assert.equal(open[24].total, 0);
});

test("all four experiments agree at every node with an independent binomial calculation", () => {
  // k long jumps in t steps land at t + 5k. There are C(t,k) such paths.
  for (const feedback of [false, true]) for (const inhibition of [false, true]) {
    const trace = ringTrace({feedback, inhibition});
    assert.equal(trace.length, 25);
    for (const {step, count, pathCounts, total, activity} of trace) {
      const expected = Array(24).fill(0);
      let choose = 1;
      for (let k = 0; k <= step; k++) {
        const position = step + 5 * k;
        if (feedback || position < 24) expected[position % 24] += choose;
        choose = choose * (step - k) / (k + 1);
      }
      assert.deepEqual(pathCounts, expected);
      assert.equal(count, expected.reduce((sum, n) => sum + n, 0));
      const share = 3 * (inhibition ? 0.75 : 1) ** step / 2 ** step;
      for (let i = 0; i < 24; i++) assert.ok(Math.abs(activity[i] - expected[i] * share) < 1e-14);
      assert.ok(Math.abs(total - count * share) < 1e-14);
    }
  }
});

test("the diagram uses one area scale, including zero and inhibited states", () => {
  const full = ringMark(3);
  assert.equal(ringMark(0).glow, 0);
  assert.equal(ringMark(0).radius, 0);
  for (const {activity} of ringTrace({inhibition:true})) for (const value of activity) {
    const mark = ringMark(value);
    assert.ok(Math.abs((mark.radius / full.radius) ** 2 - value / 3) < 1e-14);
    assert.ok(mark.opacity >= 0 && mark.opacity <= 1);
  }
});
