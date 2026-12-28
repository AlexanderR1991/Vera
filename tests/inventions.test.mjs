import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {byPotential,inventions} from "../src/lib/inventions.mjs";
import {wheel,splitAt,shadeAt,weather,thermal,planAt,runPacket,packets,size} from "../src/lib/machine-models.mjs";
import {describe} from "../src/client/inventions.mjs";
import {buildSiteSearchIndex} from "../src/lib/site-search-index.mjs";

function finish(id,packet) {
  const gen=runPacket(id,packet);
  let step,last=0;
  while (!(step=gen.next()).done) {
    assert.ok(step.value>last);
    last=step.value;
  }
  assert.equal(last,size(id));
  return step.value;
}

test("colours can change without conferring evidence, projects have a bilingual trail",()=>{
  const [a,b]=inventions;
  const orange={...b,impact:"orange"};
  assert.deepEqual(byPotential([a,orange]),[orange,a]);
  assert.equal(orange.proof,b.proof);
  assert.throws(()=>byPotential([a,a]));
  assert.throws(()=>byPotential([{...a,impact:"proven"}]));
  for (const p of inventions) {
    const round=JSON.parse(readFileSync("research/engine/rounds/"+p.id+".json","utf8"));
    assert.equal(round.id,p.id);
    assert.equal(round.origin,"ai_draft");
    for (const [i,lang] of ["de","en"].entries()) {
      const match=buildSiteSearchIndex(lang).entries.filter(e=>e.href==="/Vera/"+lang+"/open-source-forschung/#"+p.id);
      assert.equal(match.length,1);
      assert.ok(match[0].title.includes(p.name[i]));
    }
  }
});

// Deliberately independent of the analytic drift bound and suffix update.
function enumerate(plan,includeJam=false) {
  const n=plan.length;
  let end=0, stop=0, jam=0;
  for (let phase=0;phase<n;phase++) for (const first of [0,1])
    for (const l of [-2,0,2]) for (const r of [-2,0,2])
      for (let missed=0;missed<(includeJam?n:1);missed++) {
        let gap=0, pos=phase;
        for (let k=0;k<n;k++) {
          const bucket=(k+first)%2;
          const ml=(bucket?105:95)+Math.floor(k/2)*(bucket?r:l);
          gap+=plan[pos]==="A"?ml:-ml;
          if (!missed) stop=Math.max(stop,Math.abs(gap));
          if (missed!==k+1) pos=(pos+1)%n;
        }
        if (missed) jam=Math.max(jam,Math.abs(gap));
        else end=Math.max(end,Math.abs(gap));
      }
  return {end,stop,jam};
}

test("full blocks cancel a bias, short showers can increase it",()=>{
  assert.deepEqual(splitAt(4),[[190,210],[200,200]]);
  assert.deepEqual(splitAt(3),[[190,105],[95,200]]);
  const minima=[];
  for (let i=0;i<256;i++) {
    const plan=i.toString(2).padStart(8,"0").replaceAll("0","A").replaceAll("1","B");
    const {end,stop,jam}=wheel(plan);
    assert.deepEqual({end,stop,jam},enumerate(plan,true));
    minima.push(end);
  }
  assert.equal(Math.min(...minima),8);
  assert.equal(minima.filter(x=>x===8).length,4);
  assert.deepEqual(enumerate("ABBAABBA"),{end:8,stop:204,jam:0});
  assert.deepEqual(enumerate("ABABABAB"),{end:64,stop:153,jam:0});
  assert.deepEqual(enumerate("ABBA".repeat(6),true),{end:24,stop:220,jam:254});
});
test("same ray limit and lag counterexample survive a full range sweep",()=>{
  for (let t=0;t<=100;t++) assert.equal(shadeAt(t).reduce((a,b)=>a+b)/2,50);
  const errors=Array.from({length:50},(_,t)=>weather.filter(([,f,target])=>Number(f>=t)!==target).length);
  assert.equal(errors[30],1);
  assert.equal(Math.min(...errors),1);
  assert.deepEqual(thermal("2".repeat(12)),{single:0,pair:12});
  assert.deepEqual(thermal("0".repeat(12)),{single:12,pair:0});
});
test("bounded disjoint packets, replayable reference results and no automatic uploads",()=>{
  assert.equal(size("regenwaage")*packets,2**23);
  assert.equal(size("sonnenfenster")*packets,4**12);
  assert.equal(planAt(0),"A".repeat(24));
  assert.equal(planAt(2**23-1),"A"+"B".repeat(23));
  const rain=finish("regenwaage",820), sun=finish("sonnenfenster",1);
  assert.deepEqual(rain.best,rain.control);
  assert.equal(rain.from,8192*819);
  assert.equal(sun.wins+sun.ties+sun.losses,sun.count);
  assert.deepEqual(sun.worst,{sequence:"000002222222",single:5,pair:7});
  for (const r of [rain,sun]) {
    assert.deepEqual(finish(r.id,r.packet),r);
    for(const en of [false,true]) assert.ok(describe(r,en).includes(String(r.packet)));
  }
  for(const n of [0,-1,1.1,NaN,1025]) assert.throws(()=>runPacket("regenwaage",n).next());
  assert.throws(()=>runPacket("unknown",1).next());
  assert.throws(()=>thermal("4"));
  assert.throws(()=>wheel("CABA"));
  for (const file of ["src/lib/machine-models.mjs","src/client/inventions.mjs"]) {
    assert.doesNotMatch(readFileSync(file,"utf8"),/\b(fetch|XMLHttpRequest|sendBeacon|WebSocket|localStorage|eval|setInterval)\b/);
  }
});

import {mountInventions} from "../src/client/inventions.mjs";
test("no work on load, abort on hiding, then an explicit replay with no auto-send", t=>{
  const events=new Map(), queue=new Map(), els=new Map();
  const element=key=>{
    if(!els.has(key)) els.set(key,{
      hidden:false, style:{}, textContent:"", value:"", focus(){},
      addEventListener(type,fn){this[type]=fn;}
    });
    return els.get(key);
  };
  const card=Object.assign(element("card"),{open:true,dataset:{machine:"sonnenfenster",language:"en"},
    querySelector:element,querySelectorAll:()=>[]});
  const doc={hidden:false,addEventListener:(type,fn)=>events.set(type,fn)};
  const old={};
  let serial=0;
  for (const [k,v] of Object.entries({document:doc,window:doc,
    setTimeout:(fn,delay)=>{queue.set(++serial,{fn,delay}); return serial;},
    clearTimeout:key=>queue.delete(key)})) {
    old[k]=Object.getOwnPropertyDescriptor(globalThis,k);
    Object.defineProperty(globalThis,k,{configurable:true,value:v});
    t.after(()=>{if(old[k]) Object.defineProperty(globalThis,k,old[k]);else delete globalThis[k];});
  }
  element("[data-slider]").valueAsNumber=40;
  mountInventions({querySelectorAll:()=>[card]});
  assert.equal(queue.size,0);
  element("[data-packet]").valueAsNumber=1;
  const start=element("[data-start]"),report=element("[data-report]");
  start.click();
  assert.ok(queue.size>0);
  doc.hidden=true;
  events.get("visibilitychange")();
  assert.equal(queue.size,0);
  assert.equal(report.value,"");
  doc.hidden=false;
  events.get("visibilitychange")();
  assert.equal(queue.size,0);
  start.click();
  element("[data-stop]").click();
  assert.equal(queue.size,0);
  start.click();
  for(let n=0;queue.size && n<40;n++) {
    const [key,job]=[...queue].find(([,x])=>x.delay<10000);
    queue.delete(key);
    job.fn();
  }
  assert.equal(queue.size,0);
  assert.deepEqual(JSON.parse(report.value),finish("sonnenfenster",1));
  assert.equal(element("[data-done]").hidden,false);
});
