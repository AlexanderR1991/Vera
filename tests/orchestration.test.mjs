import {test} from "node:test";
import assert from "node:assert/strict";
import {existsSync} from "node:fs";
import {polar, repositorySectors, timeUTC} from "../src/lib/orchestration.mjs";
import {orchestrationCopy} from "../src/lib/orchestration-copy.mjs";
import {publicRepositoryTree} from "../src/lib/repository-tree.mjs";
import {workflowClock} from "../src/lib/orchestration-clock.mjs";

test("the day begins above Vera and runs clockwise", () => {
  for (const [minute, label, xy] of [[0,"00:00",[0,-1]],[360,"06:00",[1,0]],[720,"12:00",[0,1]],[1080,"18:00",[-1,0]]]) {
    assert.equal(timeUTC(minute),label);
    polar(minute/1440,1).forEach((value,i)=>assert.ok(Math.abs(value-xy[i])<1e-10));
  }
  assert.equal(360*337/1440,84.25);
});

test("sectors cover exactly the public files in the snapshot, including root files", () => {
  const blob = path => ({path,type:"blob"});
  const {entries} = publicRepositoryTree({entries:[
    {type:"tree",path:"src"},blob("src/a"),blob("src/b/c"),blob("README.md"),
    blob("docs/archiv/die-richtung.txt"),{type:"commit",path:"module"}
  ]});
  assert.deepEqual(repositorySectors(entries),{total:3,sectors:[
    {path:"src",count:2,start:0,end:2/3},
    {path:"",count:1,start:2/3,end:1}
  ]});
  assert.deepEqual(repositorySectors([]),{total:0,sectors:[]});
});

test("both readings of the example cite the same existing sources and jobs", () => {
  const [de,en] = ["de","en"].map(orchestrationCopy);
  assert.deepEqual(de.steps.map(s=>s.files),en.steps.map(s=>s.files));
  assert.equal(de.steps.length,6);
  for (const step of de.steps) for (const path of step.files) assert.ok(existsSync(path),path);
  for (const job of workflowClock()) {
    const file = de.schedules[job.id].file;
    assert.equal(file,en.schedules[job.id].file);
    assert.ok(existsSync(file),file);
  }
  assert.deepEqual(Object.keys(de.directories),Object.keys(en.directories));
});
