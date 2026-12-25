import test from "node:test";
import assert from "node:assert/strict";
import {parts, turns, point, threadPath} from "../src/lib/vera-thread.mjs";

const tau = 2*Math.PI;
test("six sixty-degree rotations join at the same position and tangent, including the last seam", () => {
  assert.equal(parts, 6);
  assert.equal(turns, 37);
  const a = tau/parts;
  const rotate = (x,y) => [x*Math.cos(a)-y*Math.sin(a), x*Math.sin(a)+y*Math.cos(a)];
  for (let i=0; i<=parts; i++) {
    const p = point(i*a), q = point((i+1)*a);
    for (const [x,y] of [["x","y"],["dx","dy"]]) {
      const [u,v] = rotate(p[x],p[y]);
      assert.ok(Math.hypot(q[x]-u,q[y]-v)<1e-7);
    }
  }
});

test("one thread winds clockwise 37 times and first returns to the top at the end", () => {
  let prev = point(0), angle = 0;
  const steps = 24000;
  for (let i=1; i<=steps; ++i) {
    const p = point(tau*i/steps);
    const delta = Math.atan2(prev.x*p.y-prev.y*p.x,prev.x*p.x+prev.y*p.y);
    assert.ok(delta>0 && delta<.011);
    assert.ok(Math.hypot(p.x,p.y)>=36-1e-9 && Math.hypot(p.x,p.y)<=264+1e-9);
    if (i<steps) assert.ok(Math.hypot(p.x,p.y+264)>1e-8);
    angle+=delta;
    prev=p;
  }
  assert.ok(Math.hypot(prev.x,prev.y+264)<1e-9);
  assert.ok(Math.abs(angle/tau-turns)<1e-10);
});

test("rendered Bézier path follows the polar equation within 0.02 viewBox units at sample points", () => {
  const [move,...arcs] = threadPath().split("C");
  assert.equal(move,"M0 -264");
  assert.equal(arcs.length,600);
  let [x,y] = [0,-264];
  arcs.forEach((s,i) => {
    const [a,b,c,d,e,f] = s.split(" ").map(Number);
    for (const t of [.25,.5,.75,1]) {
      const u = 1-t;
      const at = (p,q,r,s) => p*u**3 + 3*q*t*u*u + 3*r*t*t*u + s*t**3;
      const exact = point(tau*(i+t)/(parts*arcs.length));
      assert.ok(Math.hypot(at(x,a,c,e)-exact.x,at(y,b,d,f)-exact.y)<.02);
    }
    x=e; y=f;
  });
});
