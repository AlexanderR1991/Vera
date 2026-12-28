import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,readdirSync,mkdtempSync,mkdirSync,cpSync,writeFileSync,rmSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {spawnSync} from "node:child_process";
import runs from "../src/lib/lab-runs.json" with {type:"json"};
import kits from "../research/engine/kits.json" with {type:"json"};
import {assemble,packet,inbox,slots,neighbours} from "../research/engine/engine.mjs";
import {report,bars} from "../research/engine/examples.mjs";

const base=fileURLToPath(new URL("../research/engine/",import.meta.url));
function read(dir){
  return readdirSync(join(base,dir)).filter(x=>x.endsWith(".json")).sort().map(x=>{
    const row=JSON.parse(readFileSync(join(base,dir,x),"utf8"));
    if(dir==="rounds") assert.equal(x,row.id+".json");
    return row;
  });
}
const decks=read("sources"), rounds=read("rounds");
const lab=assemble(runs,decks,rounds);
const trial=rounds.find(r=>r.id==="regalfach");

test("six distinct prompts per original run, a test in each language and a stable address",()=>{
  const ids=[...Array.from({length:16},(_,i)=>"A"+(i+1)),...Array.from({length:19},(_,i)=>"R"+(i+1)),"R24"];
  const seeds=lab.rows.filter(r=>!r.round && ids.includes(r.root) && !r.id.endsWith(".start"));
  assert.equal(seeds.length,216);
  for(const id of ids) for(const key of slots) assert.ok(seeds.some(r=>r.id===id+"."+key));
  for(const i of [0,1]) for(const key of ["question","test"])
    assert.equal(new Set(seeds.map(r=>r[key][i].toLowerCase())).size,seeds.length);
  assert.deepEqual(new Set(lab.order),new Set(lab.rows.filter(x=>!x.children.length).map(x=>x.id)));
  assert.equal(lab.order.length,new Set(lab.order).size);
  assert.deepEqual(assemble([...runs].reverse(),[...decks].reverse(),[...rounds].reverse()),lab);
});

test("a future experiment gets a starting point, retained after a curated deck is added",()=>{
  const future={...runs[0],id:"R9999999"}, rows=[...runs,future];
  const parent=future.id+".start";
  assert.ok(assemble(rows,decks,rounds).order.includes(parent));
  const result={...trial,parent,id:"test-round"};
  const expanded=assemble(rows,[...decks,{[future.id]:decks.find(d=>d.A1).A1}],[...rounds,result]);
  assert.ok(expanded.order.includes("q.test-round"));
  assert.ok(expanded.rows.some(x=>x.id===parent));
});

test("three successive rounds preserve failure, scope, next test and dissent on the same parent",()=>{
  const chain=rounds.filter(x=>["regalfach","ein-tausch","zwei-tausche"].includes(x.id));
  const rival={...trial,id:"test-rival",kind:"inconclusive",origin:"human_submission"};
  const branched=assemble(runs,decks,[...chain,rival]);
  const pack=packet(branched,runs,"q.zwei-tausche");
  assert.deepEqual(pack.attempts.map(x=>x.attempt),["regalfach","test-rival","ein-tausch","zwei-tausche"]);
  assert.match(pack.attempts.at(-1).finding,/2\.184/);
  assert.equal(pack.draft.parent,pack.id);
  assert.ok(!branched.order.includes("R1.refute"));
  assert.ok(branched.order.includes("q.test-rival"));
  assert.ok(packet(branched,runs,"A3.refute",1).lessons.some(x=>x.from==="q.regalfach"));
  const duplicate=branched.rows.find(x=>x.id==="q.test-rival");
  assert.ok(neighbours(branched.rows,duplicate,0).some(m=>m.id==="q.regalfach" && m.score===1));
});

test("no orphan, cycle, silent overwrite, privileged fields or active URL",()=>{
  for(const invalid of [{parent:"missing"},{parent:"q.regalfach"},{id:"../oops"},
      {origin:"reviewed"},{impact:"orange"},{kind:"replicated"},{url:"javascript:alert(0)"},
      {url:"https://abc:xyz@example.org/"},{objection:["unbekannt",""]},
      {next:{...trial.next,angle:"other"}}])
    assert.throws(()=>assemble(runs,decks,[{...trial,...invalid}]));
  assert.throws(()=>assemble(runs,decks,[trial,trial]),/duplicate round/);
  assert.throws(()=>assemble(runs,[...decks,decks[0]],[]),/duplicate run/);
  assert.throws(()=>packet(lab,runs,"unknown"));
});

test("metadata is labelled, bounded and never treated as an observation",()=>{
  const item={url:"https://doi.org/10.0000/example",title:"A fictional example of measurement time"};
  const feed={items:[{...item,url:"https://unknown.example/"},item,item]};
  const jobs=inbox(lab,runs,feed,1);
  assert.equal(jobs.length,1);
  assert.equal(jobs[0].reading.status,"metadata_only");
  assert.equal(jobs[0].draft.url,item.url);
  assert.equal(jobs[0].draft.kind,"reading");
  assert.deepEqual(jobs[0].draft.finding,["",""]);
  const done=assemble(runs,decks,[{...trial,url:item.url,kind:"reading"}]);
  assert.equal(inbox(done,runs,feed).length,0);
});

test("repeat the paper exercises and the full order-change grid",()=>{
  const r=report();
  assert.deepEqual(r.offcuts,{A:3,B:2});
  assert.deepEqual(r.one,{plans:512,preferB:30,changes:10752,win:86,tie:10666,loss:0});
  assert.deepEqual(r.two,{plans:512,preferB:30,changes:75264,win:420,tie:72660,loss:2184});
  for(const [a,b,c,left,right] of [[95,95,35,3,2],[75,95,35,2,2],[75,95,55,2,3]]){
    assert.equal(bars("A",[a,b,c]),left);
    assert.equal(bars("B",[a,b,c]),right);
  }
  assert.deepEqual(r.access,{cases:16,accepted:9,connected:7,broken:["0110","1001"]});
  assert.deepEqual(r.bus.map(x=>[x.byReceipt,x.byMeasurement]),[[20,20],[120,20]]);
});

test("each guide points to an existing question and is usable in both languages",()=>{
  assert.equal(new Set(kits.map(x=>x.id)).size,kits.length);
  for(const k of kits){
    assert.ok(lab.rows.some(q=>q.id===k.id));
    assert.ok(k.time>0 && k.steps.length>=3 && k.rows.length>0 && k.columns.length===3);
    for(const a of [k.title,k.purpose,k.material,...k.steps,...k.columns,k.answer,k.stop])
      assert.ok(a.length===2 && a.every(s=>s.trim()));
  }
});

test("CLI check is read-only, add grows an isolated copy once, and next can resume",t=>{
  const dir=mkdtempSync(join(tmpdir(),"vera-round-"));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const root=join(dir,"research","engine");
  cpSync(base,root,{recursive:true});
  mkdirSync(join(dir,"src","lib"),{recursive:true});
  writeFileSync(join(dir,"src","lib","lab-runs.json"),JSON.stringify(runs));
  const cli=(...args)=>spawnSync(process.execPath,[join(root,"cli.mjs"),...args],{cwd:dir,encoding:"utf8"});
  const proposal={...trial,parent:"q.zwei-tausche",id:"cli-test-round"};
  writeFileSync(join(dir,"case.json"),JSON.stringify(proposal));
  const dest=join(root,"rounds","cli-test-round.json");
  assert.equal(cli("check","case.json").status,0);
  assert.throws(()=>readFileSync(dest),/ENOENT/);
  assert.equal(cli("add","case.json").status,0);
  assert.equal(cli("add","case.json").status,1);
  assert.deepEqual(JSON.parse(readFileSync(dest,"utf8")),proposal);
  assert.equal(JSON.parse(cli("show","q.cli-test-round","--en").stdout).question,proposal.next.question[1]);
  assert.equal(JSON.parse(cli("next","3").stdout).length,3);
  assert.equal(cli("next","25").status,1);
});
