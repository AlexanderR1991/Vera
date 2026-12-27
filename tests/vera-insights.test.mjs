import test from "node:test";
import assert from "node:assert/strict";
import {examples,horizon,limit,plan} from "../src/lib/vera-space.mjs";
import {insights} from "../src/lib/vera-insights.mjs";

const note=(minutes,weight=1,extra={})=>({
  title:"Not part of the word count",note:"",done:false,pinned:false,minutes,weight,...extra
});

test("an empty or completed room has no fictitious work or next step",()=>{
  const empty={
    total:0,pending:0,done:0,required:0,selected:0,free:25,later:0,
    shortage:0,ids:[],next:null,parts:[],words:0
  };
  assert.deepEqual(insights([],25),empty);
  assert.deepEqual(insights([note(20,3,{done:true,pinned:true,note:"Diese Zeile bleibt."})],25),
    {...empty,done:1,words:3});
});

test("remaining minutes and words use only the room's own note data",()=>{
  const notes=Object.freeze([
    note(30,2,{left:60001,note:"Über den Fluss – ein Impuls."}),
    note(4,3,{done:true,note:"Don't count titles."}),
    note(25,1,{pinned:true,left:60000,note:"E-Mail & Cafe\u0301"}),
    note(5,1,{note:"… 🌱"})
  ].map(Object.freeze));
  assert.deepEqual(insights(notes,4),{
    total:8,pending:3,done:1,required:1,selected:3,free:1,later:5,
    shortage:0,ids:[2,0],next:{budget:8,delta:4,add:[3],drop:[]},
    parts:[
      {id:0,minutes:2,kind:"picked",weight:2},
      {id:2,minutes:1,kind:"fixed",weight:1},
      {id:3,minutes:5,kind:"later",weight:1}
    ],words:10
  });
});

test("a better plan may swap work, an equal weight alone is no improvement",()=>{
  const value=insights([note(6,2),note(7,2),note(9,3)],6);
  assert.deepEqual(value.ids,[0]);
  assert.deepEqual(value.next,{budget:9,delta:3,add:[2],drop:[0]});
});

test("editing a note updates its word count even when the object is reused",()=>{
  const entry=note(15,1,{note:"Let's go."});
  assert.equal(insights([entry],25).words,2);
  entry.note="Die Erde von oben.";
  assert.equal(insights([entry],25).words,4);
  entry.note="";
  assert.equal(insights([entry],30).words,0);
});

test("honour every reservation even when the time control cannot cover it",()=>{
  const fixed=note(90,1,{pinned:true});
  const value=insights([fixed,note(1),fixed],179);
  assert.deepEqual(value.parts.map(p=>p.kind),["fixed","later","fixed"]);
  assert.deepEqual(value.next,{budget:180,delta:1,add:[],drop:[]});
  assert.equal(value.selected,180);
  assert.equal(value.free,0);
  assert.equal(value.shortage,1);
  assert.equal(value.later,1);
  const overflow=insights(Array(limit).fill(fixed),horizon);
  assert.equal(overflow.shortage,limit*90-horizon);
  assert.equal(overflow.next,null);
  assert.equal(insights([fixed,note(91)],1).next.budget,90);
  assert.equal(insights([fixed,note(91)],90).next,null);
});

test("the first helpful budget matches a complete scan of all 180 choices",()=>{
  for(const lang of ["de","en"]) {
    const notes=examples(lang);
    if(lang==="en") {
      notes[0].done=true;
      notes[1].pinned=true;
      notes[2].left=30001;
    }
    const choices=Array.from({length:horizon},(_,i)=>plan(notes,i+1));
    choices.forEach((current,i)=>{
      const {next,selected,later,total,free,shortage}=insights(notes,i+1);
      assert.equal(selected+later,total);
      assert.equal(selected+free,i+1+shortage);
      const first=choices.findIndex((v,j)=>j>i && !v.shortfall &&
        (current.shortfall>0 || v.score>current.score));
      if(first<0) return assert.equal(next,null);
      assert.equal(next.budget,first+1);
      assert.equal(next.delta,first-i);
      const from=current.ids,to=choices[first].ids;
      assert.deepEqual(next.add,to.filter(id=>!from.includes(id)));
      assert.deepEqual(next.drop,from.filter(id=>!to.includes(id)));
    });
  }
});
