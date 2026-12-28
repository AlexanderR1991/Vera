import test from "node:test";
import assert from "node:assert/strict";
import snapshot from "../src/lib/venus-study.json" with {type:"json"};

test("Venus · neighbouring fields are counted separately from overlapping crops",()=>{
  const flags=r=>r.every((n,i)=>i%2?n>0:n<0);
  const {sites}=snapshot;
  assert.deepEqual(sites.map(s=>s.target),["PIA00149-A3","PIA00147-B3"]);
  assert.deepEqual(sites.map(s=>s.shifts),[[[81,4.95],[168,4.8]],[[51,5.625],[114,4.5]]]);
  assert.deepEqual(sites.map(s=>s.windows.filter(w=>w.every(flags)).length),[9,8]);
  assert.equal(sites[1].windows[0][1][2],.0052);
  for(const s of sites){
    assert.equal(s.windows.length,9);
    assert.deepEqual(s.strips.map(p=>[p.side,p.values.length]),[["w",8],["e",8],["outer",4]]);
  }
  const panels=sites.flatMap(s=>s.strips);
  const controls=panels.flatMap(p=>p.values).filter(Boolean);
  assert.equal(controls.length,36);
  assert.equal(controls.filter(v=>v.every(Boolean)).length,0);
  assert.deepEqual(panels.map(p=>p.values.filter(v=>v===null).length),[4,0,0,0,0,0]);
  assert.equal(panels.filter(p=>p.side!=="outer").flatMap(p=>p.values).filter(v=>v?.some(Boolean)).length,7);
});
