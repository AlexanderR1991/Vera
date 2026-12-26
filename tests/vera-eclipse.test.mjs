import test from "node:test";
import assert from "node:assert/strict";
import {angles,camera,eclipse} from "../src/lib/vera-eclipse.mjs";

test("the camera preserves length and the depth follows the x-axis rotation",()=>{
  assert.deepEqual(angles,[0,37,73]);
  for(const angle of angles) {
    const rotate=camera(angle), a=angle*Math.PI/180;
    for(const v of [[1,0,0],[0,1,0],[0,0,1],[43,-115,97]]) {
      const p=rotate(...v);
      assert.ok(Math.abs(Math.hypot(...v)-Math.hypot(...p))<1e-10);
      assert.ok(Math.abs(p[2]-(v[1]*Math.sin(a)+v[2]*Math.cos(a)))<1e-10);
      assert.ok(Math.abs(p[1]*Math.cos(.28)+p[0]*Math.sin(.28)-(v[1]*Math.cos(a)-v[2]*Math.sin(a)))<1e-10);
    }
  }
});

test("changing the viewing angle changes the filaments and keeps the central light",()=>{
  const width=400,height=225;
  const centre=3*(Math.round(height*.46)*width+Math.round(width*.672));
  let prev;
  for(const a of angles) {
    const data=eclipse(width,height,a);
    assert.equal(data.length,width*height*3);
    assert.ok(data[centre]>210);
    if(prev) {
      assert.equal(data[centre],prev[centre]);
      assert.ok(data.some((x,i)=>Math.abs(x-prev[i])>50));
    }
    prev=data;
  }
});
