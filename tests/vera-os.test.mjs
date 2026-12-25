import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { people, orbit, divisors, profile, desktops, hosts, tools, match, cases, checkCase, restart, change } from "../src/lib/vera-os.mjs";

test("human paths close exactly at the claimed period", () => {
  assert.equal(people,1200);
  for (const [k,length] of [[36,100],[37,1200]]) {
    const {order,count} = orbit(k,600);
    assert.equal(new Set(order).size,length);
    assert.equal(order.length*count,people);
    assert.equal((order.at(-1)+k)%people,600);
  }
  assert.deepEqual([6,8,12,28,496].map(n=>divisors(n).reduce((a,b)=>a+b)),[6,7,16,28,496]);
});

test("only explicit profile choices, no portable desktop changes or implicit assistant",()=>{
  for (const h of hosts) for (const d of desktops) for (const w of tools) for (const on of [true,false]) {
    const s=profile(h,d,w,on);
    assert.ok(s.includes('desktop = "'+(h==="vera"?d.toLowerCase():"keep")+'"'));
    assert.equal(s.includes('assistant = "local"'),on);
    assert.ok(s.includes("telemetry = false\nauto_reboot = false"));
  }
  assert.throws(()=>profile("unknown","Sway","none",true));
});

test("all 512 intersections including six pairwise-only patterns",()=>{
  const counts=[0,0,0,0];
  let exceptions=0;
  for(let a=0;a<8;a++) for(let b=0;b<8;b++) for(let c=0;c<8;c++) {
    const {pairwise,confirmed,pending}=match(a,b,c);
    const contains=(s,i)=>Math.floor(s/2**i)%2;
    const valid=desktops.map((_,i)=>[a,b,c].every(s=>contains(s,i)));
    assert.deepEqual(valid,desktops.map((_,i)=>Boolean(contains(confirmed,i))));
    assert.equal(pending & confirmed,0);
    counts[valid.filter(Boolean).length]++;
    if(pairwise&&!confirmed) exceptions++;
  }
  assert.deepEqual(counts,[343,147,21,1]);
  assert.equal(exceptions,6);
  assert.deepEqual(match(5,6,3),{confirmed:0,pending:4,pairwise:true});
});

test("all restart settings agree with the independent class minima",()=>{
  assert.deepEqual(restart(6,4,false,false).best,[0,6]);
  assert.deepEqual(restart(6,4,true,false).best,[6]);
  assert.deepEqual(restart(6,4,true,true).best,[]);
  const counts=[0,0,0];
  for(let i=0;i<cases;i++) counts[checkCase(i)]++;
  assert.deepEqual(counts,[31808,94562,39518]);
});

test("boot selection preserves the last revision, including recovery",()=>{
  const run=actions=>actions.reduce(change,{phase:"a",file:17});
  assert.deepEqual(run(["stage","boot","save","revert","reboot"]),{phase:"done",file:18});
  assert.deepEqual(run(["stage","fail","rescue"]),{phase:"done",file:17});
  assert.throws(()=>run(["boot"]));
});

test("the public version has direct links, two locales and no private viewer",()=>{
  const file=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
  const presentation=file("src/components/VeraOSPage.astro");
  assert.doesNotMatch(presentation,/chatgpt\.com|visualize:|<iframe/);
  assert.match(file("src/components/MissionHome.astro"),/<VeraOSLink /);
  assert.match(file("src/components/VeraOSLink.astro"),/pathFor\(lang,"vera-os"\)/);
  assert.match(file("src/lib/ui.mjs"),/Wie aus uns ein Linux wird/);
  for(const lang of ["de","en"]) assert.ok(file("src/pages/"+lang+"/vera-os.astro").includes('lang="'+lang+'"'));
  for(const chapter of ["einheit","vollkommen","profil","desktop","neustart","rueckweg","mitbauen"])
    assert.ok(presentation.includes('id="'+chapter+'"'));
});
