import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {firstAnswer} from "../src/lib/first-answer.mjs";
const read = async path => JSON.parse(await readFile(new URL(path,import.meta.url),"utf8"));
test("the planetary question leads to a local exercise, without guessing from a political keyword",async()=>{
 const policy=await read("../src/lib/policy-copy.json");
 for(const [lang,question,alternative,unrelated] of [
  ["de","Was ist das beste politische System für den gesamten Planeten ?","Brauchen wir eine Weltregierung?","Wer benutzt das Wort Weltregierung?"],
  ["en","What is the best political system for the entire planet?","Do we need a world government?","Who uses the term world government?"]
 ]){
  const response=firstAnswer(question,lang);
  assert.equal(response.kind,"answer");
  assert.equal(response.href,"/Vera/"+lang+"/politik-die-dem-menschen-dient/#fluss");
  assert.deepEqual(firstAnswer(alternative,lang),response);
  assert.equal(firstAnswer(unrelated,lang).kind,"unknown");
  assert.equal(firstAnswer(question+" "+unrelated,lang).kind,"unknown");
  const {river,hypotheses}=policy[lang];
  assert.equal(river.turns.length,3);
  for(const [role,prompt] of river.turns)assert.ok(role.trim() && prompt.trim().endsWith("?"));
  const tests=hypotheses.filter(h=>h.code==="P-G");
  assert.equal(tests.length,1);
  assert.ok(tests[0].idea && tests[0].test && tests[0].against);
 }
});
test("political cases are bilingual, sourced and explicitly bounded",async()=>{
 const policy=await read("../src/lib/policy-copy.json");
 for(const lang of ["de","en"]){
  const part=policy[lang];
  assert.equal(part.systemCases.length,5);
  assert.equal(part.hypotheses.find(h=>h.code==="P-F")?.code,"P-F");
  for(const item of part.systemCases){
   assert.ok(item.title&&item.text&&item.counter&&item.limit&&item.source);
   assert.equal(new URL(item.url).protocol,"https:");
  }
 }
});
test("political questions, public hypothesis and links remain editorial and unreviewed",async()=>{
 const claims=await read("../public/knowledge/claims.json");
 const atlas=await read("../public/knowledge/questions.json");
 const everyday=await read("../public/knowledge/everyday-questions.json");
 const claim=claims.claims.find(c=>c.id==="P-001");
 assert.ok(claim);
 assert.equal(claim.type,"empirical");
 assert.equal(claim.maturity.level,0);
 assert.equal(claim.review_status,"unreviewed");
 assert.equal(claim.human_review,null);
 assert.equal(claim.consensus.status,"not_assessed");
 const question=atlas.questions.find(q=>q.id==="Q-007");
 assert.ok(question);
 assert.deepEqual(question.claim_ids,["P-001"]);
 assert.deepEqual(question.topics,["politik","wirtschaft"]);
 assert.equal(question.review_status,"unreviewed");
 for(const id of ["verteilung","mehrheit","machtkontrolle","steuern","ki-arbeit","generationen"]){
  const entry=everyday.questions.find(q=>q.id===id);
  assert.ok(entry,"Missing forum question: "+id);
  assert.equal(entry.related_page,"politik-die-dem-menschen-dient");
  for(const field of ["topic","question","answer","challenge"])
   for(const lang of ["de","en"])assert.ok(entry[field][lang]);
 }
});
