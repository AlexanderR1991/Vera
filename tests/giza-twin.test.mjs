import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {buildSiteSearchIndex} from "../src/lib/site-search-index.mjs";
import {renderArchaeology} from "../src/lib/archaeology-view.mjs";
import {oneLoss} from "../src/lib/source-trace.mjs";
import report from "../public/research/giza/roof.v1.json" with {type:"json"};
import request from "../public/research/giza/request.v1.json" with {type:"json"};

test("GIZA response is bound to the research question and its sole origin",()=>{
  const question=JSON.stringify(request,Object.keys(request).sort(),2)+"\n";
  assert.equal(report.request_sha256,createHash("sha256").update(question).digest("hex"));
  assert.equal(report.request,request.id);
  assert.equal(request.site,"khufu");
  assert.equal(request.scope,report.scope);
  assert.equal(report.schema,"giza.profiles/v1");
  assert.equal(report.unit,"0.1 British imperial inch");
  assert.equal(report.mm_per_tick,"2.54");
  assert.equal(report.source.id,request.epoch);
  assert.equal(report.source.url,"https://pdfs.petrieproject.com/cu31924012038927.pdf#page=120");
  assert.deepEqual(oneLoss([[report.source.family]]),{robust:false,critical:["petrie-survey"]});
  for(const field of ["edge_overhangs","world_transform","uncertainty","profile_separation","solid"])
    assert.equal(report[field],null);
  for(const obj of [request,report])assert.equal(obj.geometry_authority,false);
});

test("GIZA visible beam widths and joint offsets are different observables",()=>{
  const {beams,stations,skew_south_minus_north:offsets}=report;
  assert.equal(beams.length,9);
  for(const side of ["north","south"]){
    const cumulative=[0];
    for(const b of beams){
      assert.ok(Number.isInteger(b[side])&&b[side]>0);
      cumulative.push(cumulative.at(-1)+b[side]);
    }
    assert.deepEqual(stations[side],cumulative);
    assert.equal(cumulative.at(-1),4123);
  }
  for(const [k,b] of beams.entries()){
    assert.equal(b.id,report.scope+".b0"+(k+1));
    assert.equal(b.number,k+1);
    assert.equal(b.edge,k===0||k===8);
    assert.equal(b.delta,b.south-b.north);
  }
  assert.deepEqual(offsets,stations.south.slice(1,-1).map((s,k)=>s-stations.north[k+1]));
  assert.equal(offsets[3],-19);
  assert.equal(beams[3].delta,19);
  assert.deepEqual(report.open_readings,[{joint:4,column:"Skew",reading:"unclear_decimal_mark",status:"open"}]);
});

for(const lang of ["de","en"])test("GIZA can be found from Khufu and read without scripts · "+lang,()=>{
  const html=renderArchaeology(lang,()=>"#","/Vera/");
  assert.equal(html.match(/ id="giza"/g)?.length,1);
  assert.match(html,/<section id="ort-khufu"[^]*?href="#giza"/);
  assert.equal(html.match(/href="#giza"/g)?.length,2);
  assert.equal(html.match(/data-twin-beam=/g)?.length,9);
  assert.equal(html.match(/data-twin-interval=/g)?.length,18);
  const panel=html.split('id="giza"')[1].split("</section>")[0];
  assert.equal(panel.match(/scope="row"/g)?.length,9);
  assert.ok(panel.includes(lang==="de"?"+7,62 mm":"+7.62 mm"));
  assert.ok(panel.includes(lang==="de"?"Quellenprüfung":"source check"));
  assert.ok(panel.includes('href="https://github.com/AlexanderR1991/GIZA"'));
  for(const doc of ["roof","request"])assert.ok(panel.includes("/Vera/research/giza/"+doc+".v1.json"));
  const item=buildSiteSearchIndex(lang).entries.find(e=>e.href.endsWith("/archaeologie/#giza"));
  assert.ok(item?.search.includes("Petrie"));
});
