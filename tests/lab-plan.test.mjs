import test from "node:test";
import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {runs, evidence, ranks, topicOf, anchor} from "../src/lib/research-lab.mjs";
import {renderLabPlan, challengeFor, planPath} from "../src/lib/lab-plan.mjs";
import questions from "../src/lib/lab-challenges.json" with {type:"json"};
import {getStaticPaths, GET} from "../src/pages/research/plans/[plan].txt.js";

const r18=runs.find(r=>r.id==="R18");
const command=fileURLToPath(new URL("../scripts/lab-plan.mjs", import.meta.url));
const cli=(...args)=>spawnSync(process.execPath,[command,...args],{encoding:"utf8"});

test("Editorial challenges are bilingual questions about existing experiments",()=>{
  for (const [id,pair] of Object.entries(questions)) {
    assert.ok(runs.some(r=>r.id===id),id);
    assert.equal(pair.length,2);
    assert.notEqual(pair[0],pair[1]);
    for (const text of pair) assert.match(text,/^\S.+\?$/u);
  }
  for(const id of ["R18","R19","A10"]) assert.ok(questions[id]);
});

test("Every run has a distinct plain text plan and a link back to its topic in both languages",async()=>{
  const paths=getStaticPaths();
  assert.equal(new Set(paths.map(p=>p.params.plan)).size,runs.length*2);
  for (const run of runs) for (const [i,lang] of ["de","en"].entries()) {
    const page=paths.find(p=>"research/plans/"+p.params.plan+".txt"===planPath(run,lang));
    const response=GET(page);
    assert.match(response.headers.get("content-type"),/^text\/plain/);
    const plan=await response.text();
    assert.equal(plan,renderLabPlan(run,lang));
    for (const value of [run.title[i],run.limit[i],run.result[i],run.source,evidence[run.evidence][i],
      challengeFor(run,lang),"/"+lang+"/open-source-forschung/"+topicOf(run)[0]+"/#"+anchor(run.id)])
      assert.ok(plan.includes(value),run.id+" "+lang);
    assert.deepEqual([...plan.matchAll(/(\d+) ?%$/gm)].map(m=>Number(m[1])),[50,25,15,10]);
  }
});

test("No grade drives a plan, no result is overwritten and new IDs get a fallback",()=>{
  const old=JSON.stringify(runs);
  for (const impact of Object.keys(ranks))
    assert.equal(renderLabPlan({...r18,impact},"de"),renderLabPlan(r18,"de"));
  for (const grade of Object.keys(evidence)) {
    const next={...r18,id:"R999999",evidence:grade};
    assert.match(challengeFor(next,"en"),/\?$/);
    assert.ok(renderLabPlan(next,"de").includes(evidence[grade][0]));
  }
  assert.equal(JSON.stringify(runs),old);
});

test("CLI matches the download, supports a fresh question and rejects unknown input",()=>{
  assert.equal(cli("r18").stdout,renderLabPlan(r18,"de"));
  assert.equal(cli("R18","en").stdout,renderLabPlan(r18,"en"));
  assert.match(cli("new").stdout,/Neue Frage/);
  assert.match(cli("new","en").stdout,/New question/);
  for(const args of [[],["R0"],["R18","fr"],["new","en","write"]]){
    const res=cli(...args);
    assert.equal(res.status,2);
    assert.equal(res.stdout,"");
  }
});
