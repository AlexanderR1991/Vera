import test from "node:test";
import assert from "node:assert/strict";
import {accounts,shipment} from "../src/lib/human-ledger.mjs";
import {compareSky,scanSky} from "../src/lib/human-sky.mjs";
import {tombs,chapters,bridges,sources} from "../src/lib/human-computer.mjs";
import {buildSiteSearchIndex} from "../src/lib/site-search-index.mjs";
import {categories} from "../src/lib/research-lab.mjs";
import archived from "../research/archive/archaeology/runs.json" with {type:"json"};
import questions from "../research/archive/archaeology/questions.json" with {type:"json"};

test("Papyrus H · both sections reconcile by row and column",()=>{
  assert.deepEqual(accounts.map(a=>a.total),[[141.75,89.5,52.25],[141.75,78.5,63.25]]);
  for(const a of accounts){
    for(const [due,inward,owed] of a.rows)assert.equal(due-inward,owed);
    a.total.forEach((v,j)=>assert.equal(a.rows.reduce((s,row)=>s+row[j],0),v));
    for(let n=0;n<=4*a.rows[1][2];n++){
      const load=shipment(a.id,n);
      assert.equal(load.volume,a.total[2]);
      assert.equal(load.short,n/4);
      assert.deepEqual(load.balance,[n?-n/4:0,n/4,0,0]);
      assert.ok(load.order.every(x=>x>=0));
    }
  }
  for(const q of [-1,.5,21,NaN])assert.throws(()=>shipment("I",q),RangeError);
  assert.throws(()=>shipment("II",0),RangeError);
});
test("Four fixed directions · separate minima are not a simultaneous fix",()=>{
  const rows=compareSky(2570);
  assert.deepEqual(rows.map(r=>r.star),["Alnitak","Thuban","Sirius","Kochab"]);
  assert.deepEqual(rows.map(r=>+r.minimum.toFixed(2)),[.38,1.33,.65,.66]);
  assert.deepEqual(rows.map(r=>+r.whenAlnitak.toFixed(2)),[.38,3.83,20.15,12.21]);
  assert.equal(+compareSky(2570,31.2)[1].minimum.toFixed(2),.07);
  assert.equal(+compareSky(2500)[0].minimum.toFixed(2),.04);
});
test("Venus and The Human Computer in archaeology, with both languages and a preserved offline archive",()=>{
  const active=categories.find(g=>g.id==="lab-archaeologie");
  assert.deepEqual(active.items.map(r=>r.id),["R24"]);
  assert.deepEqual(archived.map(r=>r.id),["R20","R21","R22"]);
  for(const run of archived)assert.equal(questions[run.id].length,6);
  assert.equal(bridges.length,6);
  assert.equal(tombs.length,5);
  for(const item of [...chapters,...tombs]){
    assert.ok(item.refs.length);
    for(const key of item.refs) assert.equal(new URL(sources[key][1]).protocol,"https:");
  }
  for(const lang of ["de","en"]){
    const base="/Vera/"+lang+"/open-source-forschung/archaeologie/#";
    const links=buildSiteSearchIndex(lang).entries.map(x=>x.href).filter(h=>h.startsWith(base)).map(h=>h.slice(base.length));
    const wanted=["venus","venus-probe","venus-hubble","human-computer","run-r24","papyrus-h","sternprobe","datierung","lesarten",...chapters.map(x=>x.id),...tombs.map(x=>"amt-"+x.name.split(" ")[1])];
    assert.deepEqual(links.sort(),wanted.sort());
  }
});

test("Changing the northern segment shifts the fit, not the southern separation",()=>{
  const a=scanSky(32.6),b=scanSky(31.2);
  assert.deepEqual(a.best.map(x=>x.year),[2492,2333,2359,2381]);
  assert.deepEqual([a.joint.year,b.joint.year,a.withinHalf,b.withinHalf],[2407,2503,34,28]);
  assert.deepEqual([a,b].map(x=>+x.joint.error.toFixed(2)),[.42,.44]);
  assert.ok(a.minimumPair>21.18 && a.maximumPair<21.27);
  assert.ok(a.minimumPair-a.shaftPair>15);
  assert.equal(a.minimumPair,b.minimumPair);
});
