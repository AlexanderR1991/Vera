import test from "node:test";
import assert from "node:assert/strict";
import {crc32,inflateSync} from "node:zlib";
import {GET,getStaticPaths} from "../src/pages/images/forschung/[view].png.js";
import {allowed,costs,initial,step,weather} from "../src/lib/climate-harbour.mjs";
import {harbourFlow} from "../src/lib/harbour-flow.mjs";

test("both lab landscapes are complete indexed PNGs at twice display resolution",async()=>{
  const sizes={ridge:[2400,692],harbour:[1800,960]};
  const paths=getStaticPaths();
  assert.deepEqual(paths.map(p=>p.params.view),Object.keys(sizes));
  for(const path of paths){
    const res=GET(path);
    assert.equal(res.headers.get("content-type"),"image/png");
    const buf=Buffer.from(await res.arrayBuffer());
    const [w,h]=sizes[path.params.view];
    assert.equal(buf.subarray(0,8).toString("hex"),"89504e470d0a1a0a");
    const chunks={};
    for(let i=8;i<buf.length;){
      const size=buf.readUInt32BE(i);
      const end=i+size+8;
      assert.equal(crc32(buf.subarray(i+4,end)),buf.readUInt32BE(end));
      chunks[buf.toString("ascii",i+4,i+8)]=buf.subarray(i+8,end);
      i=end+4;
    }
    assert.deepEqual(Object.keys(chunks),["IHDR","PLTE","IDAT","IEND"]);
    assert.equal(chunks.IHDR.readUInt32BE(0),w);
    assert.equal(chunks.IHDR.readUInt32BE(4),h);
    assert.deepEqual([...chunks.IHDR.subarray(8)],[8,3,0,0,0]);
    assert.equal(chunks.PLTE.length,768);
    const rows=inflateSync(chunks.IDAT);
    assert.equal(rows.length,h*(w+1));
    for(let j=0;j<h;j++)assert.equal(rows[j*(w+1)],0);
    assert.ok(new Set(rows).size>170);
  }
});

test("every possible preview conserves power, including charging, spill and shortages",()=>{
  let end=0;
  const cases=new Set();
  function visit(state){
    if(state.turn===weather.length){
      end++;
      assert.deepEqual(harbourFlow(state,null),{wind:0,sun:0,gas:0,store:0});
      return;
    }
    for(const key of Object.keys(costs)){
      if(!allowed(state,key))continue;
      const p=step(state,key);
      const {wind,sun,gas,store}=harbourFlow(state,p,weather[state.turn]);
      assert.ok(Math.abs(wind+sun+gas+store+p.shortage-p.demand)<1e-10);
      assert.ok(wind>=0&&sun>=0&&gas===p.gas);
      assert.equal(Math.max(store,0),p.discharge);
      assert.ok(Math.abs(wind+sun+p.spill-p.clean)<1e-10);
      if(store<0)cases.add("charge");
      if(store>0)cases.add("discharge");
      if(p.spill)cases.add("spill");
      if(p.shortage)cases.add("shortage");
      visit(p.next);
    }
  }
  visit(initial());
  assert.equal(end,16876);
  assert.equal(cases.size,4);
});
