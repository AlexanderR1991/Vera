import test from "node:test";
import assert from "node:assert/strict";
import {releases, sector, totals, gap, time, date, interval, radius, tracePath} from "../src/lib/methane-iris.mjs";
import {runs} from "../src/lib/research-lab.mjs";
import {replay} from "../scripts/replay-methane.mjs";
import {fibres} from "../src/lib/iris-fibres.mjs";

test("R19 preserves every trial and the different consequences of each rule",()=>{
  assert.equal(releases.length,17);
  assert.deepEqual(totals,[[7,10,0,0],[3,10,3,1],[4,4,0,9]]);
  assert.deepEqual(runs.find(r=>r.id==="R19").chart.cases.map(c=>c.values),
    totals.slice(0,2).map(row=>[row[0],releases.length]));
  const peaks=releases.flatMap(r=>r.peaks);
  assert.equal(peaks.length,488);
  assert.equal(peaks.filter(n=>n>=3).length,335);
  assert.ok(peaks.every(n=>Number.isInteger(n)&&n>=0&&n<=10));
  for (const [k,r] of releases.entries()){
    if(k)assert.ok(r.start>=releases[k-1].start+10*releases[k-1].peaks.length);
    assert.deepEqual(sector(k).rays.map(ray=>ray.n),r.peaks);
    assert.equal(tracePath(r.peaks).split("M").length-1,r.peaks.length);
    assert.ok(r.peaks.length<=47);
    assert.equal(r.outcomes.length,3);
  }
  assert.equal(radius(10)-radius(0),100);
});

test("The longest in-release gap excludes pre-alert silence and is interrupted by missing data",()=>{
  assert.equal(gap([0,0,0,3,1,null,1,1]),20);
  assert.equal(gap(releases[0].peaks),0);
  const third=releases[2];
  assert.equal(interval(third.start,third.start+third.peaks.length*10,0),"21:50 – 10. Mai · 05:40 UTC");
  assert.equal(interval(1310,1780,1),"21:50 – 10 May · 05:40 UTC");
  const event=releases[7];
  assert.equal(time(event.start+30),"12:40");
  assert.equal(date(event.start,0),"12. Mai");
  assert.equal(time(event.start+160),"14:50");
  assert.equal(gap(event.peaks),130);
  assert.equal(Math.max(...releases.map(r=>gap(r.peaks))),130);
  assert.equal(event.peaks.slice(3,16).reduce((a,b)=>a+b),1);
  assert.deepEqual(event.outcomes,["early","early","open"]);
});

test("Replaying a tiny input exports only derived counts and respects the valid sensor minimum",()=>{
  const header="time,name,methane,wind.speed,wind.direction";
  const values=Array.from({length:10},(_,k)=>["a","b","c","d"].map(sensor=>
    "2022-05-09 00:"+String(k+1).padStart(2,"0")+":00,"+sensor+","+
    (k===0&&sensor==="a"?"NA":"3")+",1,0")).flat();
  const csv=[header,...values].join("\n");
  const events="tc_ExperimentID,tc_ExpStartDatetime,tc_ExpEndDatetime\n1,2022-05-09 00:00:00,2022-05-09 00:10:00";
  const r=replay(csv,events,true);
  assert.deepEqual(r.index,[{start:0,peaks:[9],outcomes:["open","open","open"]}]);
  assert.deepEqual(replay(csv,events),{summary:r.summary,events:1});
});
test("The optional fibres are reproducible and never change the readings",()=>{
  const before=JSON.stringify(releases);
  const a=fibres(128);
  assert.equal(a.length,128*128*4);
  assert.ok(a.some((v,i)=>i%4===3 && v>0));
  assert.deepEqual(fibres(128),a);
  assert.equal(JSON.stringify(releases),before);
});
