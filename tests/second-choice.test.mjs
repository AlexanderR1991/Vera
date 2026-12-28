// Run with node --test tests/second-choice.test.mjs.
// VERA_SECOND_CHOICE_ALL=1 also enumerates every full set of first-round replies.
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import days from "../public/research/second-choice/days.js";
import {evening,preview,answersForMask} from "../public/research/second-choice/model.js";
import {labSearchText,secondChoice} from "../src/lib/lab-routes.mjs";
import {runs} from "../src/lib/research-lab.mjs";

const files=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
test("The R18 follow-up and return links stay local in both languages",()=>{
  const entry=runs.find(r=>r.id==="R18");
  for(const [i,lang] of ["de","en"].entries()){
    const doc=files("public/research/second-choice/"+lang+".html");
    assert.ok(doc.includes('<html lang="'+lang+'">'));
    assert.ok(doc.includes('href="../../'+lang+'/open-source-forschung/energie/#run-r18"'));
    assert.ok(doc.includes(secondChoice[i]));
    assert.ok(labSearchText(entry,i).includes(secondChoice[i]));
  }
});

const slots=s=>[s,s+3,s+4];
const extra=(s,t)=>slots(t).filter(k=>!slots(s).includes(k));
// A valid offer must fit the price budget for each delay separately.
// Compute the per-person upper-bound correction from all possible starts,
// independently of the schedule generator and of the stored alternatives.
function checkBound(q,record){
  const [prices,seconds,,,,weights]=record;
  assert.equal(weights.length,32);
  assert.ok(weights.every(w=>Number.isSafeInteger(w)&&w>=0));
  const balance=q.base.map(x=>q.limit-x);
  for(const h of q.people)for(const t of slots(h.first.s))balance[t]--;
  assert.equal(Math.min(...balance),0);
  const used=Array(32).fill(0);
  let charge=balance.reduce((v,r,t)=>v+r*weights[t],0),actual=0;
  for(const h of q.people){
    const price=t=>prices[Math.floor(t/4)];
    const starts=Array.from({length:h.hi-h.lo+1},(_,k)=>h.lo+k);
    const cost=s=>[price(s)+price(s+3),price(s)+price(s+4)];
    const sum=s=>cost(s).reduce((a,b)=>a+b);
    const ref=cost(starts.reduce((a,b)=>sum(a)<=sum(b)?a:b));
    const feasible=s=>cost(s).every((v,k)=>v-ref[k]<=4000);
    const s=h.first.s,z=seconds[h.id];
    assert.ok(starts.includes(s)&&feasible(s));
    const options=starts.filter(t=>Math.abs(t-s)>=4&&feasible(t)&&extra(s,t).every(k=>balance[k]>0));
    // Each extra offer uses its slot weights plus a household-specific
    // allowance of at least 1000 minus that offer's weight. Sum, then floor.
    charge+=Math.max(0,...options.map(t=>1000-extra(s,t).reduce((n,k)=>n+weights[k],0)));
    if(z===-1)continue;
    assert.ok(options.includes(z));
    actual++;
    for(const k of extra(s,z))used[k]++;
  }
  assert.ok(used.every((n,t)=>n<=balance[t]));
  assert.equal(Math.floor(charge/1000),actual);
  return actual;
}

test("Every fixed schedule reaches its certified one-round bound and honours silence",()=>{
  let total=0,min=0,max=0,cases=0,gain=0,empty=0;
  const full=process.env.VERA_SECOND_CHOICE_ALL==="1";
  for(let i=0;i<365;i++){
    const date=new Date(Date.UTC(2025,0,i+1)).toISOString().slice(0,10);
    const rec=days[date],q=evening(date,rec);
    const n=checkBound(q,rec);
    const trial=mask=>n+preview(q,answersForMask(q,mask)).chosen.size;
    assert.equal(preview(q,Array(24).fill(-1)).chosen.size,0);
    assert.equal(trial(rec[4]),rec[2]);
    assert.ok(rec[2]>=n&&rec[3]>=rec[2]&&rec[3]<=24);
    if(full||i%31===0||date==="2025-03-08"){
      let lo=24,hi=0;
      for(let m=0;m<2**n;m++){
        const count=trial(m);
        lo=Math.min(lo,count);hi=Math.max(hi,count);
      }
      assert.deepEqual([lo,hi],rec.slice(2,4),date);
    }
    total+=n;min+=rec[2];max+=rec[3];cases+=2**n;gain+=Number(rec[2]>n);empty+=Number(n===0);
  }
  assert.deepEqual([total,min,max,cases,gain,empty],[2102,2327,3136,390325,142,39]);
});
