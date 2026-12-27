import test from "node:test";
import assert from "node:assert/strict";
import {initial,allowed,step,won,costs,weather,continuations,projectRow,planLine} from "../src/lib/climate-harbour.mjs";

test("Energy is conserved and every legal game ends after six rounds",()=>{
  let plans=0, wins=0, best=Infinity;
  function play(s){
    if(s.turn===weather.length){
      plans++;
      if(won(s)){wins++;best=Math.min(best,s.emissions);}
      assert.equal(allowed(s,"wait"),false);
      return;
    }
    for(const key of Object.keys(costs)){
      if(!allowed(s,key))continue;
      const {next,clean,gas,spill,shortage,demand}=step(Object.freeze(s),key);
      assert.equal(clean+gas+s.charge+shortage,demand+spill+next.charge);
      assert.ok(gas>=0&&gas<=4&&spill>=0&&shortage>=0);
      assert.ok(next.charge>=0&&next.charge<=5*next.store);
      assert.equal(next.credits,s.credits-costs[key]);
      assert.ok(next.credits>=0);
      assert.equal(next.emissions,s.emissions+2*gas+(next.seal?0:2));
      play(next);
    }
  }
  play(initial());
  assert.deepEqual({plans,wins,best},{plans:16876,wins:663,best:8});
});
test("A survey alone never stops emissions, and repairs require a survey",()=>{
  assert.throws(()=>step(initial(),"seal"),RangeError);
  const a=step(initial(),"check");
  assert.equal(a.leak,2);
  assert.equal(step(a.next,"seal").leak,0);
  assert.throws(()=>step(a.next,"check"),RangeError);
  assert.throws(()=>step(initial(),"constructor"),RangeError);
  const run=keys=>keys.reduce((s,k)=>step(s,k).next, initial());
  assert.equal(won(run(["wind","wind","store","check","seal","wait"])),true);
  assert.equal(won(run(Array(6).fill("wait"))),false);
});

test("The white lines show legal wins consistent with the preview, including the single wait-first plan",()=>{
  const all=continuations([]);
  assert.equal(all.total,16876);
  assert.equal(all.plans.length,663);
  assert.equal(new Set(all.plans.map(row=>row.join(","))).size,663);
  for(const key of Object.keys(costs)){
    if(!allowed(initial(),key))continue;
    const {plans}=continuations([key]);
    assert.deepEqual(plans,all.plans.filter(p=>p[0]===key));
    for(const plan of plans){
      assert.ok(won(plan.reduce((s,k)=>step(s,k).next,initial())));
      const line=planLine(plan,-1);
      const points=line.split(/[MC]/).slice(1).map(c=>c.split(" ").slice(-2).map(Number));
      assert.deepEqual(points,plan.map((p,j)=>[j*100,projectRow(p)*100]));
    }
  }
  assert.deepEqual(continuations(["wait"]),{total:4096,plans:[["wait","wind","store","heat","check","seal"]]});
  assert.equal(continuations(["wait","wait"]).plans.length,0);
  assert.throws(()=>continuations(["seal"]),RangeError);
});
