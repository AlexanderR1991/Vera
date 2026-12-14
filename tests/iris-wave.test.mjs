import test from "node:test";
import assert from "node:assert/strict";
import { WaveRing, contour, count, turn } from "../src/lib/iris-wave.mjs";

test("the contour closes and modes 2 and 5 travel against mode 3", () => {
  function component(k, t) {
    let x = 0, y = 0;
    for (let i = 0; i < count; i++) {
      const a = i * turn / count, r = contour(a, t);
      assert.ok(Math.abs(r - contour(a + turn, t)) < 1e-9);
      x += r * Math.cos(k * a);
      y += r * Math.sin(k * a);
    }
    return { x, y, amplitude: 2 * Math.hypot(x, y) / count };
  }
  for (const [k, amplitude] of [[2,19], [3,23], [5,10]]) {
    const start = component(k, 0), end = component(k, 1);
    assert.ok(Math.abs(start.amplitude - amplitude) < 1e-9);
    assert.ok(Math.abs(end.amplitude - amplitude) < 1e-9);
    assert.equal(Math.sign(start.x * end.y - start.y * end.x), k === 3 ? 1 : -1);
  }
});

test("a local impulse crosses the seam symmetrically and reaches the far side later", () => {
  const ring = new WaveRing();
  ring.excite(0, 630);
  assert.equal(ring.velocity[24], 0);
  ring.advance(.5);
  assert.ok(ring.offset[24] > 10);
  assert.ok(Math.abs(ring.offset[count/2]) < .01);
  for (let i = 1; i < count/2; i++) {
    assert.ok(Math.abs(ring.offset[i] - ring.offset[count - i]) < 1e-9);
  }
  ring.advance(.9);
  assert.ok(ring.offset[count/2] > 5);
});

test("30 and 60 Hz agree, including for a negative angle and opposite impulses", () => {
  const a = new WaveRing(), b = new WaveRing();
  a.excite(-turn/4, 420);
  b.excite(3*turn/4, -420);
  for (let i = 0; i < 30; i++) a.advance(1/30);
  for (let i = 0; i < 60; i++) b.advance(1/60);
  assert.ok(a.offset.some(value => Math.abs(value) > 1));
  assert.ok(a.offset.every((value, i) => Math.abs(value + b.offset[i]) < 1e-9));
});

test("repeated kicks stay bounded and settle after release", () => {
  const ring = new WaveRing();
  for (let i = 0; i < 90; i++) {
    ring.excite(i * turn / 12, 810);
    ring.advance(1/30);
  }
  assert.ok(ring.offset.every(value => Math.abs(value) < 1000));
  ring.advance(16);
  assert.ok(ring.offset.every(value => Math.abs(value) < .01));
  assert.ok(ring.velocity.every(value => Math.abs(value) < .01));
});
