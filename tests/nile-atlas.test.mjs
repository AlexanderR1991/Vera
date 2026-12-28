import test from "node:test";
import assert from "node:assert/strict";
import list from "../public/research/nile-sites.v1.json" with {type:"json"};
import temples from "../public/research/nile-temples.v1.json" with {type:"json"};
import landscape from "../public/research/nile-landscape.v1.json" with {type:"json"};
import {baseline,deviation,localities,filterSites,projection,rising,simulate} from "../src/lib/nile-math.mjs";
import {selectedRows,skyNames,skyReading,epochLabel} from "../src/lib/nile-experiments.mjs";
import {renderNile} from "../src/lib/nile-atlas.mjs";
import {buildSiteSearchIndex} from "../src/lib/site-search-index.mjs";
import {catalogue,horizontal} from "../src/lib/giza-sky.mjs";
const {sites}=list;
const {rows}=temples;
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6);
test("The Nile register separates buildings from axes and dates from scan results",()=>{
  for(const sample of [sites,rows]){
    assert.equal(new Set(sample.map(r=>r.id)).size,sample.length);
    for(const s of sample){
      assert.ok(s.name.length===2&&s.name.every(Boolean));
      const [x,y]=projection({},1).xy(s.lon,s.lat);
      assert.ok(x>4&&x<516&&y>4&&y<616,s.id);
    }
  }
  for(const s of sites){
    assert.ok(s.start<=s.end&&s.start!==0&&s.end!==0);
    for(const url of [s.geo,s.source,s.dating].filter(Boolean))assert.equal(new URL(url).protocol,"https:");
    assert.equal(!!s.depthLabel,s.depth!==null);
    if(s.depth!==null)assert.ok(s.depth>0&&s.depthLabel.length===2&&s.depthLabel.every(Boolean));
  }
  assert.equal(sites.length,26);
  assert.equal(filterSites(sites,"temple",0).length,13);
  assert.equal(filterSites(sites,"underground",0).length,9);
  assert.deepEqual(filterSites(sites,"anomaly",1).map(s=>s.id),["khufu","mykerinos"]);
  assert.deepEqual(filterSites(sites,"anomaly",4),[]);
  assert.ok(landscape.geology.length>=3&&landscape.ancient.length>2);
});
test("Great-circle length, projected centre, bearing, and orientation modulo 180°",()=>{
  const origin={lat:0,lon:0};
  close(baseline(origin,{lat:0,lon:1}).km,111.195080233);
  close(baseline(origin,{lat:0,lon:-1}).az,270);
  assert.equal(baseline(origin,origin).az,null);
  assert.deepEqual(projection({lat:25,lon:32},5).xy(32,25),[260,310]);
  assert.equal(deviation(269),1);
  assert.equal(deviation(-95),5);
  assert.equal(deviation(179,0),1);
  assert.equal(deviation(360,0),0);
});
test("One rotation per connected group, inclusive ±5° and a repeatable sensitivity check",()=>{
  assert.equal(rows.length,93);
  assert.ok(rows.every(r=>r.az>=0&&r.az<360&&r.delta>=0&&r.delta<360&&r.ref.startsWith("Table 1,")));
  const example=[["a",30],["b",31],["b",30]].map(([p,lon])=>({place:[p,p],lon,lat:25,delta:85}));
  assert.equal(localities(example).length,1);
  assert.equal(simulate(example,5).observed,3);
  assert.equal(rows.filter(r=>Math.abs(r.delta-90)<=5||Math.abs(r.delta-270)<=5).length,21);
  const a=simulate(rows,5);
  assert.deepEqual(a,{observed:21,groups:20,count:1999,low:1,median:5,high:12,atLeast:0,expected:93/18});
  assert.equal(selectedRows(true).length,35);
  const b=simulate(selectedRows(true),5);
  assert.equal(b.observed,6);
  assert.equal(b.atLeast,85);
});
test("Stellar transit depends on the observing latitude and the year changes without a civil year zero",()=>{
  assert.equal(epochLabel(0,0),"1 v. Chr.");
  assert.equal(epochLabel(1,1),"1 CE");
  close(rising(24,0),90);
  assert.equal(rising(30,85),null);
  const stars=catalogue(2550,4);
  for(const [hip] of skyNames){
    const s=stars.find(r=>r.hip===hip);
    for(const lat of [22.34,30.98])close(horizontal(s,s.phase,lat).h,90-Math.abs(lat-s.dec));
    const sky=skyReading(0,{hip,year:-2549,clock:1},sites[0]);
    assert.doesNotMatch(sky,/NaN|undefined|Infinity/);
  }
});
test("Both editions include a static map, sources, downloads and a searchable address",()=>{
  for(const [i,lang] of ["de","en"].entries()){
    const html=renderNile(i,"/Vera/");
    for(const s of sites)assert.ok(html.includes(s.source.replaceAll("&","&amp;")));
    assert.match(html,/data-nl-pin="abu"/);
    assert.doesNotMatch(html,/NaN|undefined|Infinity/);
    for(const layer of ["sites","temples","landscape"])assert.ok(html.includes("/Vera/research/nile-"+layer+".v1.json"));
    assert.ok(!buildSiteSearchIndex(lang).entries.some(x=>x.href.endsWith("archaeologie/#nilatlas")));
  }
});
