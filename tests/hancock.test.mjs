import test from "node:test";
import assert from "node:assert/strict";
import {side,heights,spread,earth,fit,checkScale,candidates,ratios,meridian,shicra} from "../src/lib/hancock-math.mjs";
import {records,video,time} from "../src/lib/hancock-cases.mjs";
import {renderHancock} from "../src/lib/hancock-view.mjs";
import {buildSiteSearchIndex} from "../src/lib/site-search-index.mjs";
import {catalogue,plans} from "../src/lib/giza-sky.mjs";
const near=(a,b,tolerance=1e-6)=>assert.ok(Math.abs(a-b)<tolerance,`${a} vs ${b}`);

test("Petrie in inches, WGS 84 in metres, Hancock scale and two distinct targets",()=>{
  near(side,230.34752);
  near(heights[0],146.7104);
  near(spread,0.04572);
  near(earth.polar,6356752.314245);
  near(earth.equator,40075016.685578);
  const [radius,belt]=checkScale(43200);
  near(radius.km,-18.863034);
  near(belt.km,-270.965230);
  near(radius.error*100,-.296740);
  near(belt.error*100,-.676145);
  near(6e6/(side**2*heights[0]/3),2.312302);
});
test("A common minimax fit does not make the date, scale or intent unique",()=>{
  near(fit().balanced,43411.170412);
  for(const height of heights){
    const {radial,around,balanced,minimum}=fit(height);
    assert.ok(radial<around);
    near(checkScale(radial,height)[0].error,0);
    near(checkScale(around,height)[1].error,0);
    const [x,y]=checkScale(balanced,height);
    near(x.error,-y.error);
    near(x.error,minimum);
    for(let k=42400;k<=44400;k++){
      assert.ok(Math.max(...checkScale(k,height).map(r=>Math.abs(r.error)))>=minimum-1e-12);
    }
    for(let j=1;j<=15;j++){
      const expected=[];
      for(let k=72;k<=50000;k+=72){
        if(checkScale(k,height).every(r=>Math.abs(r.error)<=j/1000))expected.push(k);
      }
      assert.deepEqual(candidates(j/1000,height),expected);
    }
  }
  assert.equal(candidates(.01).length,9);
  assert.ok(candidates(.01).includes(43200));
  assert.ok(!candidates(.005).includes(43200));
  assert.deepEqual(candidates(.001),[]);
  const [,c,e]=ratios();
  near(c.miss,.789577);
  near(e.miss,3.519597);
});
test("Meridian arc, Shicra transfer and independent Orion rankings reproduce the case notes",()=>{
  near(meridian(90),10001965.7293,1e-3);
  near((meridian(30)-meridian(29.979))/1000,2.328,.001);
  near((meridian(90)/3-meridian(29.979))/1000,16.203,.001);
  near(shicra().prediction,4.575);
  near(shicra().heavyDrop,11/30);
  for(const [limit,n,closer] of [[2.5,25,0],[4,1703,15]]){
    const p=plans(catalogue(2500,limit));
    assert.deepEqual([p.count,p.closer],[n,closer]);
  }
});
test("Book cases never receive video timestamps. All claims, tests and sources are addressable in both languages",()=>{
  assert.equal(new Set(records.map(r=>r.id)).size,30);
  assert.equal(records.filter(c=>c.sec==null).length,4);
  assert.equal(time(2499),"41:39");
  assert.equal(time(3613),"1:00:13");
  for(const c of records){
    assert.ok(/^[a-z0-9-]+$/.test(c.id));
    if(c.sec===null)assert.ok(c.book);
    else assert.ok(Number.isInteger(c.sec)&&c.sec>=0&&c.sec<6960&&!c.book);
    for(const v of [c.claim,c.finding,c.title,c.test])assert.ok(v.length===2&&v.every(s=>s.trim().length>0));
    assert.ok(c.sources.length);
    for(const source of c.sources)assert.ok(source.name&&new URL(source.url).protocol==="https:");
  }
  for(const [i,lang] of ["de","en"].entries()){
    const html=renderHancock(i,"/Vera/");
    assert.doesNotMatch(html,/NaN|undefined|<iframe|<script/);
    const urls=buildSiteSearchIndex(lang).entries.map(e=>e.href);
    for(const id of ["hancock",...records.map(c=>"hc-"+c.id)]){
      assert.match(html,new RegExp('<section [^>]*id="'+id+'"'));
      assert.ok(!urls.some(u=>u.endsWith("archaeologie/#"+id)));
    }
    for(const c of records.filter(r=>r.sec))assert.ok(html.includes(video(c.sec).replace("&","&amp;")));
  }
});
