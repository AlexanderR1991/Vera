import {test} from "node:test";
import assert from "node:assert/strict";
import {existsSync,readFileSync,readdirSync} from "node:fs";
import {assemble} from "../research/engine/engine.mjs";
import {bars,batch,paths,bus} from "../research/engine/examples.mjs";
import {runs} from "../src/lib/research-lab.mjs";
import {researchOrbit, researchCounts, modelClaims, reportLabel} from "../src/lib/research-orbit.mjs";
import kits from "../research/engine/kits.json" with {type:"json"};
import stream from "../public/research/stream.json" with {type:"json"};

const read=dir=>readdirSync(dir).filter(p=>p.endsWith(".json")).map(p=>JSON.parse(readFileSync(dir+"/"+p,"utf8")));
const decks=read("research/engine/sources"), rounds=read("research/engine/rounds");
const lab=assemble(runs,decks,rounds);
const data={lab,runs,kits,stream};

test("the two tours use the same linked evidence, questions and worksheet",()=>{
  const [de,en]=["de","en"].map(lang=>researchOrbit(lang,data));
  assert.equal(de.length,8);
  const links=items=>items.map(({action,file,value})=>[action,file,value]);
  assert.deepEqual(links(de),links(en));
  for (const [action,file,value] of links(de)) {
    assert.ok(existsSync(file),file);
    assert.ok(Number.isInteger(value) && value>=0);
    if(!["open","sheet","history","reading"].includes(action)) assert.ok(lab.rows.some(q=>q.id===action));
  }
  assert.ok(kits.some(k=>k.id==="q.zwei-tausche"));
  assert.equal(de[1].value,lab.rows.filter(q=>!q.children.length).length);
  assert.equal(de[5].value,rounds.length);
  assert.equal(de[6].value,kits.length);
  assert.equal(de[7].value,runs.filter(r=>r.evidence==="replicated").length);
});

test("questions branch, while activities and confirmations remain distinct",()=>{
  const base=researchCounts(data);
  const extra={...rounds[0],id:"dissent-in-test",kind:"inconclusive"};
  const branch=assemble(runs,decks,[...rounds,extra]);
  const fork=researchCounts({...data,lab:branch});
  assert.equal(fork.open,base.open+1);
  assert.equal(fork.rounds,base.rounds+1);
  assert.equal(fork.replicated,base.replicated);
  assert.equal(fork.refuted,base.refuted);
  const fixture=["open","hypothesis","archive","miss","initial","model","field","replicated"];
  const numbers=researchCounts({...data,runs:fixture.map(evidence=>({evidence,impact:"orange"}))});
  assert.equal(numbers.tested,5);
  assert.equal(numbers.replicated,1);
});

test("count scoped claims once, even with multiple witnesses, and reject missing evidence",()=>{
  const claim={id:"example",claim:["Beispiel","Example"],rounds:["regalfach","zwei-tausche"]};
  assert.equal(modelClaims(lab,[claim]).length,1);
  assert.throws(()=>modelClaims(lab,[claim,claim]));
  for(const id of ["missing","ein-tausch"]) assert.throws(()=>modelClaims(lab,[{...claim,rounds:[id]}]));
  const cases=modelClaims(lab).flatMap(x=>x.witnesses.map(w=>w.id));
  for(const id of ["regalfach","zwei-tausche","busuhr","anschluss"]) assert.ok(cases.includes(id));
  assert.ok(bars("B",[90,90,35])<bars("A",[90,90,35]));
  assert.ok(bars("B",[95,95,35])<bars("A",[95,95,35]));
  assert.ok(bars("B",[75,95,55])>bars("A",[75,95,55]));
  assert.ok(paths().some(p=>p.checklist && !p.connected));
  assert.ok(bus().some(p=>p.byReceipt>p.byMeasurement));
  const one=batch(1);
  assert.equal(one.changes,10752);
  assert.equal(one.loss,0);
});

test("reports describe their own date, not the current runtime or the number of sources",()=>{
  assert.match(reportLabel("de",{updated_at:null,agents_enabled:true}),/Kein datierter/);
  const report={updated_at:"2026-12-17T05:53:27Z",agents_enabled:false,
    items:[{agent_notes:{}},{agent_notes:{a:"x",b:"y"}},{}]};
  assert.match(reportLabel("de",report),/2026.*KI inaktiv/);
  assert.match(reportLabel("en",{...report,agents_enabled:true}),/2026.*AI enabled/);
  const counts=researchCounts({...data,stream:report});
  assert.equal(counts.annotated,1);
  assert.equal(counts.sources,3);
});
