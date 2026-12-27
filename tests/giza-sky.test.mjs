import test from "node:test";
import assert from "node:assert/strict";
import source from "../public/research/giza-stars.v1.json" with {type:"json"};
import {catalogue,distinct,direction,evidence,horizontal,northPole,plans,separation} from "../src/lib/giza-sky.mjs";
import {renderSky} from "../src/lib/giza-sky-view.mjs";

const near=(x,y,tol=1e-8)=>assert.ok(Math.abs(x-y)<tol,x+" vs "+y);
const model=evidence();

test("J2000 pole, signed latitude, sample and upper transit",()=>{
  near(northPole(2000)[2],1);
  near(direction(45,180),-15.02);
  near(direction(32.6,0),87.38);
  assert.equal(model.stars.length,92);
  assert.equal(source.stars.length,517);
  assert.equal(new Set(source.stars.map(r=>r[0])).size,517);
  assert.ok(source.stars.every(([id,name,mag,...v])=>id&&name&&mag<=4&&v.length===6&&v.every(Number.isFinite)));
  const peaks=[44.96,45.26,45.74];
  model.orion.forEach((s,j)=>{
    near(horizontal(s,s.phase).h,peaks[j],.006);
    near(separation(s,model.axes[0].dec,s.phase),Math.abs(s.peak-45));
  });
  near(model.zenithKm,304.15,.02);
  assert.throws(()=>evidence({bce:0}),RangeError);
});

test("Matching respects distinct targets even in overlapping windows",()=>{
  assert.equal(distinct([[1],[1],[],[1,2]]),2);
  assert.equal(distinct([[1,2],[1],[2,3],[]]),3);
  assert.equal(model.score,3);
  assert.equal(model.together.score,1);
  assert.deepEqual(model.axes.map(a=>a.hits.map(s=>s.label)),[["Alnitak","Alnilam","Larawag"],[],["Sirius"],["Kochab"]]);
  assert.deepEqual(model.comparisons.map(c=>[c.tail,c.total]),[[779,3600],[1983,10000]]);
  assert.equal(evidence({epsilon:.1}).score,1);
  assert.equal(evidence({alternate:true}).score,2);
  const old=evidence({bce:2550});
  assert.equal(old.axes[0].nearest.label,"Alnilam");
  assert.equal(old.score,2);
});

test("An independent time sweep checks simultaneous passage for the larger sample",()=>{
  const rich=evidence({limit:4});
  let best=0;
  for(let k=0;k<3600;k++){
    const hits=rich.axes.map(a=>a.hits.filter(s=>separation(s,a.dec,k/10)<=.5).map(s=>s.hip));
    best=Math.max(best,distinct(hits));
  }
  assert.equal(best,2);
  assert.equal(rich.together.score,best);
  assert.equal(rich.zenith.nearest.hip,14328);
  near(rich.zenith.nearest.peak,89.9894,.0001);
  assert.equal(rich.axes.length,4);
  assert.equal(rich.axes[1].nearest.label,"Thuban");
  assert.equal(rich.axes[0].nearest.label,"Gam Psc");
});

test("The triangle score depends on the comparison set, not just the belt",()=>{
  const narrow=plans(model.stars),wide=plans(model.stars,20);
  near(narrow.span,936.16,.01);
  near(narrow.orion.error,20.45,.01);
  assert.deepEqual([narrow.count,narrow.closer,wide.count,wide.closer],[25,0,168,3]);
  near(wide.orion.error,narrow.orion.error);
  assert.equal(plans(catalogue(2500,4)).count,1703);
  for(const i of [0,1]){
    const html=renderSky(i,"/Vera/");
    assert.ok(html.includes('href="/Vera/research/giza-stars.v1.json"')&&html.includes("CC BY-SA 4.0"));
    assert.doesNotMatch(html,/NaN|undefined|Infinity/);
  }
});
