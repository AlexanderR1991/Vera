import test from "node:test";
import assert from "node:assert/strict";
import {revealLabTarget} from "../src/lib/lab-catalogue.mjs";

function tree() {
  const lab = {contains:target => target.inLab};
  function el(tagName, parentElement, id) {
    return {
      tagName, parentElement, id, inLab:true, open:false, hidden:false, scrolled:false,
      matches:selector => selector === ".lab-run" && id.startsWith("run-"),
      closest() {
        for (let n=this; n && n!==lab; n=n.parentElement) if (n.hidden) return n;
        return null;
      },
      scrollIntoView() {
        for (let n=this.parentElement; n!==lab; n=n.parentElement) {
          if (n.tagName==="DETAILS") assert.equal(n.open,true);
          assert.equal(n.hidden,false);
        }
        this.scrolled=true;
      }
    };
  }
  const topic=el("DETAILS",lab,"lab-klima");
  const demo=el("DETAILS",topic,"");
  const iris=el("DIV",demo,"iris");
  const field=el("SECTION",demo,"klimaschutz");
  const city=el("DETAILS",field,"hafenstadt");
  field.querySelector=sel=>sel==="[data-harbour]" ? city : null;
  const run=el("SECTION",topic,"run-r19");
  const info=el("DETAILS",run,"");
  run.querySelector=sel=>sel===".lab-info" ? info : null;
  return {lab,topic,demo,iris,field,city,run,info};
}

test("blank and unrelated links leave every topic closed",()=>{
  const {lab,topic,demo}=tree();
  for(const dst of [null,{inLab:false}]) revealLabTarget(lab,dst,null);
  assert.equal(topic.open,false);
  assert.equal(demo.open,false);
});

test("filtered R19 deep link opens the finding, not the full experiments",()=>{
  const {lab,topic,run,info,demo}=tree();
  topic.hidden=true;
  revealLabTarget(lab,run,()=>{topic.hidden=false;});
  assert.equal(info.open,true);
  assert.equal(demo.open,false);
  assert.equal(run.scrolled,true);
});

test("nested direct links expose all ancestors before scrolling",()=>{
  for (const key of ["iris","field","city","topic"]) {
    const view=tree();
    revealLabTarget(view.lab,view[key],null);
    assert.equal(view[key].scrolled,true);
    assert.equal(view.topic.open,true);
    assert.equal(view.demo.open,key!=="topic");
    assert.equal(view.city.open,key==="field" || key==="city");
    assert.equal(view.info.open,false);
  }
});
