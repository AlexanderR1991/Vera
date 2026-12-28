import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync,readdirSync} from "node:fs";
import runs from "../src/lib/lab-runs.json" with {type:"json"};
import {assemble} from "../research/engine/engine.mjs";
import {researchCards,pickCard,assignment} from "../src/lib/research-start.mjs";

const read = dir => {
  const base = new URL("../research/engine/"+dir+"/",import.meta.url);
  return readdirSync(base).filter(x=>x.endsWith(".json")).sort()
    .map(x=>JSON.parse(readFileSync(new URL(x,base),"utf8")));
};
const lab = assemble(runs,read("sources"),read("rounds"));
const de = researchCards(lab,"de"), en = researchCards(lab,"en");

test("quick tasks are bilingual, grounded in open cases and complete without a connection",()=>{
  assert.ok(de.length>=2);
  assert.deepEqual(de.map(c=>c.id),en.map(c=>c.id));
  for (const [i,lang] of ["de","en"].entries()) {
    const base="https://alexanderr1991.github.io/Vera/"+lang+"/";
    for (const c of [de,en][i]) {
      const row=lab.rows.find(q=>q.id===c.id);
      assert.equal(row.children.length,0);
      assert.equal(c.question,row.question[i]);
      assert.equal(c.test,row.test[i]);
      const {link,prompt}=assignment(c,lang,base+"open-source-forschung/",base+"mitwirken/#rueckmeldung");
      assert.equal(new URL(link).searchParams.get("frage"),c.id);
      assert.equal(new URL(link).hash,"#forschungsmotor");
      for(const token of [c.id,c.test,c.question,c.setup,link,"#rueckmeldung",i?"AI draft":"KI-Entwurf",i?"one round":"einer Runde"])
        assert.ok(prompt.includes(token),token);
      assert.ok(prompt.length<1400);
      assert.doesNotMatch(prompt,/undefined|NaN|issues\/new/);
    }
  }
});

test("no arbitrary or completed task can enter the quick picker",()=>{
  const unknown={id:"new.external",question:["x","x"],test:["x","x"]};
  const cards=researchCards({rows:[unknown,...lab.rows],order:[unknown.id,de[0].id]},"de");
  assert.deepEqual(cards,[de[0]]);
  assert.deepEqual(researchCards({...lab,order:[]},"en"),[]);
});

test("copy stays on one case and explicit rotation picks a different case when possible",()=>{
  const first=pickCard(de,null,()=>0);
  assert.equal(first,de[0]);
  assert.equal(pickCard(de,first,()=>0),de[1]);
  assert.equal(pickCard(de,first,()=>0.99999),de.at(-1));
  assert.equal(pickCard([first],first),first);
  assert.equal(pickCard([]),undefined);
});

import {mountResearchStart} from "../src/client/research-start.mjs";

function mount(cards) {
  const elements = new Map();
  const find = name => {
    if (!elements.has(name)) elements.set(name,{
      hidden: true, textContent:"",
      addEventListener(type,fn){this[type]=fn;},
      setAttribute(key,value){this[key]=value;},
      focus(){this.focused=true;},
      select(){this.selected=true;}
    });
    return elements.get(name);
  };
  mountResearchStart({dataset:{language:"de",cases:JSON.stringify(cards),
    labUrl:"https://example.org/lab/",feedbackUrl:"https://example.org/feedback/"},querySelector:find});
  return find;
}

test("copy is opt-in, repeats the same case and falls back to selected text on denial",async t=>{
  const writes=[];
  const old=Object.getOwnPropertyDescriptor(globalThis,"navigator");
  t.after(()=>{if(old) Object.defineProperty(globalThis,"navigator",old);else delete globalThis.navigator;});
  let deny=false;
  Object.defineProperty(globalThis,"navigator",{configurable:true,value:{clipboard:{
    async writeText(s){if(deny)throw new Error("blocked");writes.push(s);}
  }}});
  const get=mount(de);
  const input=get("#quick-text"), button=get("[data-run]");
  assert.equal(writes.length,0);
  assert.equal(get("[data-chats]").hidden,true);
  const pending=button.click();
  assert.equal(get("[data-next]").disabled,true);
  await pending;
  await button.click();
  assert.equal(get("[data-chats]").hidden,false);
  assert.deepEqual(writes,[input.value,input.value]);
  get("[data-next]").click();
  assert.notEqual(writes[0],input.value);
  assert.equal(get("[data-chats]").hidden,true);
  deny=true;
  await button.click();
  assert.ok(input.focused && input.selected);
  assert.equal(get("#quick-review").hidden,false);
  assert.match(get("[data-status]").textContent,/markiert/);
  assert.equal(writes.length,2);
});
