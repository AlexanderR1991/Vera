import test from "node:test";
import assert from "node:assert/strict";
import {stackAfter,clampPosition,respond} from "../src/lib/vera-desk.mjs";
import {stars,paint} from "../src/lib/vera-universe.mjs";

test("the desktop keeps exactly one instance per application",()=>{
  const base=["vera","files","terminal"];
  const raised=stackAfter(base,"files",true);
  assert.deepEqual(raised,["vera","terminal","files"]);
  assert.deepEqual(stackAfter(raised,"files",false),["vera","terminal"]);
  assert.deepEqual(stackAfter(base,"unknown",true),base);
  assert.deepEqual(clampPosition(-100,380,250,300),[0,300]);
  assert.deepEqual(clampPosition(750,80,40,-1),[40,0]);
});

test("browser terminal reproduces both orbit results and treats everything else as data",()=>{
  assert.match(respond(" 36 ","en"),/^VERA_ORBIT step=36 reached=100 cycles=12\n600 → 636/);
  assert.match(respond("37","de"),/^VERA_ORBIT step=37 reached=1200 cycles=1\n600 → 637/);
  assert.equal(respond("p","en","example"),"example");
  assert.match(respond("37 && date","en"),/^Unknown/);
  assert.equal(respond("clear","de"),"");
});

test("the wallpaper has a stable catalogue and a lit centre",()=>{
  const points=stars();
  assert.equal(points.length,1200);
  assert.equal(new Set(points.map(([x,y])=>x+","+y)).size,1200);
  assert.deepEqual(points,stars());
  assert.ok(points.flat().every(v=>v>=0 && v<1));
  const w=480,h=270;
  const pixels=paint(w,h);
  assert.equal(pixels.length,3*w*h);
  const k=3*(Math.round(.46*h)*w+Math.round(.672*w));
  assert.ok(pixels[k+1]>140);
});
