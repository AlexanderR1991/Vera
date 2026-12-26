import test from "node:test";
import assert from "node:assert/strict";
import {plan,examples,readSpace,snapshot,remaining} from "../src/lib/vera-space.mjs";
import {camera,filament,tau,minutesForDrag} from "../src/lib/vera-filaments.mjs";

test("the first 25 minutes make two notes reachable without pretending that 30 minutes fit",()=>{
  for(const lang of ["de","en"]) {
    const notes=examples(lang);
    assert.deepEqual(plan(notes,25),{ids:[0,2],minutes:25,score:5,shortfall:0});
    notes[1].pinned=true;
    assert.deepEqual(plan(notes,25),{ids:[1],minutes:30,score:3,shortfall:5});
    notes[1].done=true;
    assert.deepEqual(plan(notes,25).ids,[0,2]);
  }
});

test("compare all subsets for every budget, including pins, completed work and ties",()=>{
  const base=examples("de");
  const n=base.length;
  for(let fixed=0;fixed<2**n;fixed++) {
    const items=base.map((v,i)=>({...v,pinned:Boolean(fixed&(1<<i)),done:i===fixed%7}));
    const need=items.filter(v=>v.pinned&&!v.done).reduce((s,v)=>s+v.minutes,0);
    const valid=[];
    for(let mask=0;mask<2**n;mask++){
      const group=items.filter((_,i)=>mask&(1<<i));
      if(group.some(v=>v.done)||items.some(v=>v.pinned&&!v.done&&!group.includes(v))) continue;
      valid.push({score:group.reduce((s,v)=>s+v.weight,0),minutes:group.reduce((s,v)=>s+v.minutes,0)});
    }
    valid.sort((a,b)=>b.score-a.score||a.minutes-b.minutes);
    for(let b=1;b<=180;b++) {
      const actual=plan(items,b), expected=valid.find(g=>g.minutes<=b);
      assert.equal(new Set(actual.ids).size,actual.ids.length);
      assert.ok(items.every((v,i)=>v.done?!actual.ids.includes(i):!v.pinned||actual.ids.includes(i)));
      assert.equal(actual.shortfall,Math.max(0,need-b));
      if(expected){
        assert.equal(actual.score,expected.score);
        assert.equal(actual.minutes,expected.minutes);
      }
    }
  }
});

test("spaces contain only plain notes, valid weights and bounded time",()=>{
  const notes=examples("de");
  notes[0].note="a < b\nλ = 3";
  assert.deepEqual(readSpace(snapshot(notes,95)),{budget:95,items:notes});
  for(const bad of [{art:"../x"},{title:""},{weight:8},{minutes:-3},{note:[]},{done:1},{pinned:null}]){
    assert.throws(()=>readSpace(snapshot([{...notes[0],...bad}],25)));
  }
  assert.throws(()=>readSpace(snapshot(notes,0)));
  assert.throws(()=>readSpace(snapshot(Array(37).fill(notes[0]),25)));
  assert.deepEqual(plan([],5).ids,[]);
});

test("the focus clock follows elapsed time across suspended tabs and pauses",()=>{
  assert.equal(remaining({left:60000,since:2000},42000),20000);
  assert.equal(remaining({left:20000,since:null},200000),20000);
  assert.equal(remaining({left:20000,since:2000},300000),0);
});

test("time gesture clamps at both bounds and all 132 space curves close under rotation",()=>{
  assert.equal(minutesForDrag(25,-500,300,180),1);
  assert.equal(minutesForDrag(25,150,300,180),70);
  assert.equal(minutesForDrag(25,1000,300,180),180);
  for(let i=0;i<132;i++) {
    const view=camera(i/132,.1*i);
    const p=filament(0,tau*i/132,1),q=filament(tau,tau*i/132,1);
    assert.ok(Math.hypot(...p.map((x,j)=>x-q[j]))<1e-12);
    assert.ok(Math.abs(Math.hypot(...view(p))-Math.hypot(...p))<1e-12);
  }
});

test("an interrupted focus session travels with the note and only reserves the remaining minutes",()=>{
  const n={...examples("de")[1],pinned:true,left:60001};
  const {items}=readSpace(snapshot([n],2));
  assert.deepEqual(items,[n]);
  assert.deepEqual(plan(items,2),{ids:[0],minutes:2,score:3,shortfall:0});
  assert.equal(plan(items,1).shortfall,1);
  assert.equal(plan([{...n,left:60000,pinned:false}],1).minutes,1);
  for(const left of [0,null,0.5,-1,"9000",1800001]) {
    assert.throws(()=>readSpace(snapshot([{...n,left}],10)));
  }
  assert.throws(()=>readSpace(snapshot([{...n,done:true}],10)));
});
