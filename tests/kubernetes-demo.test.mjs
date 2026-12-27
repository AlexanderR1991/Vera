import test from "node:test";
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {load} from "js-yaml";
import {collectDraft, scenarios, jobName, jobTemplate} from "../src/lib/kubernetes-demo.mjs";

test("the documented Job uses the real local example and a bounded retry",()=>{
  const {kind,metadata,spec}=load(jobTemplate);
  assert.equal(kind,"Job");
  assert.equal(metadata.name,jobName);
  assert.deepEqual([spec.completions,spec.parallelism,spec.backoffLimit,spec.activeDeadlineSeconds],[1,1,1,60]);
  const pod=spec.template.spec;
  assert.equal(pod.restartPolicy,"Never");
  assert.equal(pod.automountServiceAccountToken,false);
  assert.equal(pod.containers.length,1);
  assert.match(pod.containers[0].image,/^example\.invalid\/.+@sha256:<digest>$/);
  const {command:[command],args}=pod.containers[0];
  assert.deepEqual([command,...args],["node","scripts/quellenprobe.mjs","bus"]);
  const result=JSON.parse(execFileSync(process.execPath,args,{encoding:"utf8"}));
  assert.equal(result.status,"conflict");
  assert.deepEqual(result.supports.critical,["notice"]);
  for (const s of scenarios.filter(s=>s.condition==="Complete")) assert.deepEqual(s.draft,result);
});
test("a retry after delivery preserves one draft, an early timeout has none",()=>{
  assert.deepEqual(scenarios.map(s=>[s.id,s.pods.length,s.writes,s.condition,s.draft?.status]),[
    ["normal",1,1,"Complete","conflict"],
    ["retry",2,2,"Complete","conflict"],
    ["deadline",1,0,"Failed",undefined]
  ]);
});
test("the example collector withholds divergent outputs in either order",()=>{
  const a='{"status":"open"}', b='{"status":"conflict"}';
  assert.deepEqual(collectDraft([a,a,a]),{state:"draft",draft:{status:"open"}});
  for(const outputs of [[a,b],[b,a],[b,a,b]]) {
    assert.deepEqual(collectDraft(outputs),{state:"divergent",draft:null});
  }
  assert.deepEqual(collectDraft([]),{state:"empty",draft:null});
});
