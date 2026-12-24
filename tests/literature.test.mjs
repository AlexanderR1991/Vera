import test from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,writeFileSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {gzipSync} from "node:zlib";
import {graph,key,shared,record,unpack,neighbours,route,mentions,veraStream} from "../research/literature/graph.mjs";
import {project} from "../research/literature/project.mjs";

const raw=(id,refs=[],doi=null)=>({id:"https://openalex.org/"+id,doi,title:"Same title",referenced_works:refs});
const cr={DOI:"10.1234/Alpha",title:["Example"],reference:[{DOI:"10.1234/B"},{unstructured:"missing"}]};
const sqlite=async t=>{
  // The graph works without SQLite. Node 22.12 needs --experimental-sqlite.
  if (process.versions.node.startsWith("22.12.") && !process.execArgv.includes("--experimental-sqlite")) {
    t.skip("Start Node 22.12 with --experimental-sqlite");return;
  }
  return import("../research/literature/store.mjs");
};

test("literal identifiers, explicit versions, unknown URLs and links in Vera",()=>{
  assert.equal(key("https://doi.org/10.1234/AB(cd)"),"doi:10.1234/ab(cd)");
  assert.equal(key("10.48550/arXiv.1706.03762"),"arxiv:1706.03762");
  assert.equal(key("https://arxiv.org/pdf/1906.11238v1.pdf"),"arxiv:1906.11238v1");
  assert.equal(key("https://example.org/W1"),null);
  assert.equal(key("doi:W1"),null);
  assert.equal(key("https://doi.org/W123"),null);
  assert.equal(key("https://openalex.org/10.1234/abc"),null);
  assert.equal(key("https://arxiv.org/abs/W123"),null);
  assert.deepEqual(mentions("[a](https://doi.org/10.1016/0003-2697(76)90527-3)"),
    [["doi:10.1016/0003-2697(76)90527-3",1]]);
  assert.deepEqual(mentions("https://doi.org/10.1016/a(b"),[]);
  assert.deepEqual(mentions("X\n[a](https://doi.org/10.1234/A)\nhttps://doi.org/10.1234/a"),[["doi:10.1234/a",2]]);
  assert.throws(()=>veraStream([{id:"W1",url:"https://openalex.org/W2"}]));
  assert.throws(()=>unpack({title:"No ID"}));
});

test("unique DOI joins sources while preserving two provenances, not two confirmations",()=>{
  const rows=[...unpack({results:[raw("W1",["W2","W2"],cr.DOI),raw("W2",[],"10.1234/B")]}),
    ...unpack({message:{items:[cr]}})];
  const g=graph([...rows,...rows]);
  assert.equal(g.counts.cites,1);
  assert.equal(g.counts.unresolved,1);
  assert.equal(g.outgoing.get("W1")[0].evidence.length,2);
  assert.equal(route(g,"W2","W1"),null);
  const split=graph([...rows,record(raw("W3",[],cr.DOI))]);
  assert.equal(split.collisions.length,1);
  assert.equal(split.resolve("doi:10.1234/alpha"),"doi:10.1234/alpha");
  assert.equal(split.counts.works,4);
});

test("shared references are candidates only, cycles terminate, references can be withheld",()=>{
  const g=graph([record(raw("W1",["W2"])),record(raw("W2",["W1","W4"])),record(raw("W3",["W2"]))]);
  assert.deepEqual(neighbours(g,"W1"),[["W3",["W2"]]]);
  assert.equal(route(g,"W1","W3"),null);
  assert.equal(route(g,"W1","W4",1),null);
  assert.equal(route(g,"W1","W4",3,new Set(["W2"])),null);
  assert.equal(route(g,"W1","W4").length,2);
  assert.equal(g.counts.stubs,1);
});

test("changed references replace old observations, unresolved conflicts are quarantined",()=>{
  const a=record(raw("W1",["W2"]));
  const b=record({...raw("W1",["W3"]),updated_date:"2026-01-03",is_retracted:true});
  const c=record(raw("W1",["W4"]));
  assert.equal(graph([a,c]).counts.cites,0);
  const g=graph([a,b,c]);
  assert.ok(g.nodes.get("W1").flags.has("retracted"));
  assert.equal(g.outgoing.get("W1")[0].to,"W3");
  assert.equal(g.counts.cites,1);
});

test("offline snapshot, source ablation and two reading paths to VGG",()=>{
  const {rows,passages,docs}=project();
  const frozen=rows.filter(r=>r.source!=="Vera");
  const g=graph(frozen,passages);
  assert.equal(frozen.length,91);
  assert.equal(g.counts.cites,2762);
  assert.equal(g.counts.unresolved,103);
  assert.equal(passages.length,18);
  assert.ok(passages.every(([, ,url,note,role])=>url.startsWith("https://") && note && role));
  assert.equal(route(g,"W2963341956","W1686810756").length,3);
  assert.equal(route(g,"arxiv:2209.07071","W1686810756").length,2);
  assert.equal(route(g,"arxiv:2209.07071","arxiv:0908.2062").length,2);
  const targets=shared(g,"W2963341956","arxiv:2209.07071");
  assert.equal(targets.length,12);
  assert.deepEqual(targets.filter(x=>g.nodes.get(x.id).title).map(x=>x.id),["W1686810756"]);
  assert.equal(shared(g,"W2963341956","arxiv:2209.07071",2).length,0);
  assert.equal(shared(g,"W2963341956","arxiv:2209.07071",3,new Set(["W2626778328"])).length,0);
  const index=graph(frozen,passages,[],true);
  assert.equal(shared(index,"W2963341956","arxiv:2209.07071").length,0);
  assert.equal(index.counts.cites,2748);
  assert.equal(route(index,"W2963341956","W2626778328"),null);
  const complete=graph(rows,passages,docs);
  assert.equal(complete.conflicts.size,0);
  assert.ok(complete.counts.mentions>0);
  assert.equal(route(complete,"arxiv:1906.11238v1","arxiv:1906.11238"),null);
  assert.equal(route(complete,"vera:docs/quellenfall.md","arxiv:1906.11241"),null);
});

test("SQLite keeps history, reverse edges, alias collisions and transactional checkpoints",async t=>{
  const mod=await sqlite(t); if(!mod) return;
  const dir=mkdtempSync(join(tmpdir(),"vera-literature-"));
  const file=join(dir,"input.gz"), path=join(dir,"test.db");
  let db=mod.openIndex(path);
  try {
    const first=JSON.stringify(raw("W1",["W2"],cr.DOI));
    await assert.rejects(mod.ingest(db,[first,"broken"],"part",1),/line 2/);
    assert.equal(db.offset("part"),1);
    db.close(); db=mod.openIndex(path);
    writeFileSync(file,gzipSync(first+"\n"+JSON.stringify(raw("W2"))+"\n"));
    await mod.ingestFile(db,file,"part");
    await mod.ingestFile(db,file,"part");
    assert.equal(db.stats().records,2);
    assert.equal(db.stats().revisions,2);
    assert.equal(db.window(["W2"]).rows.length,2);
    db.write([record(raw("W3",[],cr.DOI))]);
    assert.equal(graph(db.window(["W1"]).rows).collisions.length,1);
    db.write([record({...raw("W1",[]),updated_date:"2026-05-01"})]);
    assert.equal(db.stats().provider_links,0);
    db.write([record({...raw("W1",["W5"]),updated_date:"2026-05-01"})]);
    assert.equal(db.stats().conflicts,1);
    assert.throws(()=>db.write([record(raw("W6")),{}],"bad",1));
    assert.equal(db.offset("bad"),0);
    assert.equal(db.window(["W6"]).rows.length,0);
  } finally {db.close();rmSync(dir,{recursive:true,force:true});}
});

test("bounded growth without real requests and no writes on mismatched IDs or rate limits",async t=>{
  const mod=await sqlite(t); if(!mod) return;
  const db=mod.openIndex(":memory:");
  try {
    db.write([record(raw("W1",["W2","W3"]))]);
    await assert.rejects(mod.grow(db,0),/Budget/);
    await assert.rejects(mod.grow(db,1,async()=>new Response(null,{status:429})),/429/);
    await assert.rejects(mod.grow(db,1,async()=>Response.json(raw("W9"))),/mismatch/);
    assert.equal(db.stats().records,1);
    const calls=[];
    const result=await mod.grow(db,2,async url=>{
      calls.push(url);
      return url.endsWith("W2") ? Response.json(raw("W2")) : new Response(null,{status:404});
    },async()=>{});
    assert.deepEqual(result,{added:1,missing:1});
    assert.equal(calls.length,2);
    assert.equal(db.next(),undefined);
    assert.equal(db.stats().pending,1);
  } finally {db.close();}
});

test("a single BERT lookup can use the missing link in the text layer",async t=>{
  const mod=await sqlite(t); if(!mod) return;
  const db=mod.openIndex(":memory:");
  try {
    const {rows,passages}=project();
    db.write(rows.filter(r=>r.source==="OpenAlex"||r.source==="Crossref"));
    const context=new Set(passages.flatMap(([a,b])=>[a,b]));
    const selected=db.window(["W2963341956"],context).rows;
    const g=graph([...selected,...rows.filter(r=>r.source==="arXiv")],passages);
    assert.equal(route(g,"W2963341956","W2626778328")[0].evidence[0].source,"Text");
    assert.equal(db.stats().provider_links,2748);
  } finally {db.close();}
});
