import test from "node:test";
import assert from "node:assert/strict";
import {topicOf,categories, topics, groupRuns, rankRuns, runs, selectHighlights, anchor, locale} from "../src/lib/research-lab.mjs";
import {buildSiteSearchIndex} from "../src/lib/site-search-index.mjs";
const find=id=>runs.find(r=>r.id===id);
test("The original lab catalogue retains every ID and the unrated archive",()=>{
  for (const [prefix,n] of [["A",16],["R",18]]) {
    for(let i=1;i<=n;i++) assert.ok(find(prefix+i));
  }
  assert.ok(runs.filter(r=>r.id.startsWith("A")).every(r=>r.evidence==="archive"));
});
test("A better potential rating moves to the top, a new grey entry stays outside the highlight selection",()=>{
  const mock=(id,impact,date="2026-12-25")=>({...find("R18"),id,impact,date});
  const rows=[mock("R1","blue"),mock("R2","orange","2026-12-22"),mock("R3","blue"),mock("R4","gray","2026-12-27")];
  const sorted=rankRuns(rows);
  assert.deepEqual(sorted.map(r=>r.id),["R2","R3","R1","R4"]);
  assert.deepEqual(selectHighlights(sorted).map(r=>r.id),["R2","R3"]);
  assert.equal(selectHighlights([mock("R5","green"),mock("R6","white")]).length,0);
  assert.equal(rows[0].id,"R1");
});
test("Fail the build on invalid metadata, internal references or malformed charts",()=>{
  const a=find("R9");
  assert.throws(()=>rankRuns([a,a]));
  for (const change of [{note:"internal"},{source:"https://example.org/?tracking=1"},{source:"http://example.org"},{source:"https://chatgpt.com/space/page_example"},
    {date:"2026-02-31"},{impact:"red"},{evidence:"archive"},{evidence:"orange"},{impact:"archive"},{why:[""]},{use:["one"]},{visual:[NaN,1]},
    {chart:{...a.chart,cases:a.chart.cases.map(c=>({...c,values:[1,0]}))}}])
    assert.throws(()=>rankRuns([{...a,...change}]));
});
test("A withheld entry does not block the next approved run or change previous anchors",()=>{
  const past={...find("R18"),id:"R18",impact:"blue"};
  const next={...past,id:"R20",date:"2026-12-27",impact:"violet"};
  const top=selectHighlights(rankRuns([past,next,find("R9")]));
  assert.deepEqual(top.map(r=>anchor(r.id)),["run-r20","run-r18"]);
  assert.deepEqual(selectHighlights(rankRuns([past,{...next,impact:"gray"},find("R9")])).map(r=>r.id),["R18","R9"]);
});
test("An orange idea may be untested, a confirmed benefit may stay green",()=>{
  const idea={...find("R18"),impact:"orange",evidence:"hypothesis"};
  const tested={...find("R9"),impact:"green",evidence:"replicated"};
  assert.deepEqual(rankRuns([tested,idea]).map(r=>[r.impact,r.evidence]),[["orange","hypothesis"],["green","replicated"]]);
  assert.equal(idea.evidence,"hypothesis");
  assert.deepEqual(selectHighlights(rankRuns([tested,idea])),[idea]);
});
test("Site search resolves each title and application to the correct localized fragment",()=>{
  for(const lang of ["de","en"]){
    const idx=buildSiteSearchIndex(lang).entries;
    for(const r of runs){
      const hits=idx.filter(e=>e.href==="/Vera/"+lang+"/open-source-forschung/"+topicOf(r)[0]+"/#"+anchor(r.id));
      assert.equal(hits.length,1);
      assert.equal(hits[0].title,r.title[locale(lang)]);
      assert.equal(hits[0].description,r.use[locale(lang)]);
    }
  }
});
test("R9 keeps the denominators of both model scenarios distinct",()=>{
  const cases=find("R9").chart.cases;
  assert.deepEqual(cases.map(c=>c.values),[[350,829],[1545,6631]]);
  assert.deepEqual(cases.map(({values:[a,b]})=>(100*a/b).toFixed(1)),["42.2","23.3"]);
});
test("R18 chart follows the minimax cost over all 4^7 model price profiles",()=>{
  const prices=[15,25,30,45];
  const chart=find("R18").chart;
  for(const err of [0,1]){
    const fixed=Array(10).fill(0);
    let adaptive=0;
    for(let h=0;h<4**7;h++){
      const p=Array.from({length:7},(_,i)=>prices[(h>>(2*i))&3]);
      // Integer units of 1/40 cent. An affine cost gap peaks at an interval endpoint.
      const cost=k=>[0,1,2].map(s=>10*p[s]+(10-k)*p[s+3]+k*p[s+4]);
      const regret=Array.from({length:11},(_,k)=>{
        const c=cost(k);return c.map(x=>x-Math.min(...c));
      });
      const worst=(lo,hi)=>Math.min(...[0,1,2].map(s=>Math.max(regret[lo][s],regret[hi][s])));
      let best=Infinity;
      for(let t=1;t<=10;t++){
        const loss=Math.max(worst(0,t-1+err),worst(t-err,10));
        fixed[t-1]+=loss;best=Math.min(best,loss);
      }
      adaptive+=best;
    }
    const model=[Math.min(...fixed),adaptive].map(x=>+(x/(4**7*40)).toFixed(3));
    assert.deepEqual(chart.cases[1-err].values,model);
  }
});

test("The topic lists partition the catalogue without changing rank or hiding new subjects",()=>{
  const keys=topics.flatMap(t=>t[2]);
  assert.equal(new Set(keys).size,keys.length);
  assert.equal(new Set(categories.map(c=>c.id)).size,categories.length);
  assert.deepEqual(categories.flatMap(c=>c.items.map(r=>r.id)).sort(),runs.map(r=>r.id).sort());
  for(const c of categories){
    assert.ok(c.items.length&&c.name.length===2&&c.name.every(Boolean));
    assert.deepEqual(c.items,rankRuns(c.items));
  }
  assert.equal(groupRuns([{...find("R19"),field:["Neues Gebiet","New field"]}])[0].id,"lab-weitere");
  assert.ok(categories.find(g=>g.id==="lab-klima").items.includes(find("R19")));
});
test("A failed wind comparison is not a verified climate benefit",()=>{
  const r=find("R19");
  assert.equal(r.evidence,"miss");
  assert.deepEqual(r.chart.cases.map(c=>c.values),[[7,17],[3,17]]);
});
