import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {compare,options,people,strand,namesFor,verdict} from "../src/lib/vera-unity.mjs";

test("one desktop and free choice use the same five preferences",()=>{
  const {one,many}=compare();
  assert.deepEqual(namesFor(one.mask),["GNOME"]);
  assert.deepEqual(one.paths,[-1,1,1,1,-1]);
  assert.equal(one.count,3);
  assert.match(verdict("de",one),/Mina, Jan$/);
  assert.equal(many.count,5);
  assert.deepEqual(namesFor(many.mask),["Plasma","GNOME","Sway"]);
  assert.deepEqual(many.paths,[0,0,1,1,2]);
  assert.equal(people.length,5);
});

test("an unsupported choice stays open, equal coverage favours fewer desktops",()=>{
  for(const own of [0,2]){
    const {many}=compare(own);
    assert.deepEqual([many.count,many.size,many.mask],[5,2,5]);
    assert.equal(many.paths[2],own);
  }
  const {one,many}=compare(3);
  assert.deepEqual([one.count,one.mask,many.count,many.mask],[2,1,4,5]);
  assert.equal(many.paths[2],-1);
  assert.match(verdict("en",many),/you$/);
  assert.match(verdict("de",many),/du$/);
  for(const bad of [false,null,-1,4,1.8,"1",NaN]) assert.throws(()=>compare(bad),RangeError);
});

test("all 28 offers match an independent set enumeration, each person at most once",()=>{
  const P="Plasma",G="GNOME",S="Sway";
  const offers=[[P],[G],[P,G],[S],[P,S],[G,S],[P,G,S]];
  assert.deepEqual(options,[P,G,S,"other"]);
  for(const [own,name] of options.entries()){
    const likes=[[P],[P,G],[name],[G,S],[S]];
    const {trials,one,many}=compare(own);
    assert.equal(trials.length,offers.length);
    const scores=offers.map((offer,j)=>{
      const matches=likes.map(list=>offer.find(item=>list.includes(item)));
      const count=matches.filter(Boolean).length;
      const row=trials[j];
      assert.deepEqual(namesFor(row.mask),offer);
      assert.equal(row.count,count);
      assert.equal(row.size,offer.length);
      assert.deepEqual(row.paths,matches.map(item=>item?options.indexOf(item):-1));
      for(const [i,d] of row.paths.entries()){
        const path=strand(i,d);
        assert.doesNotMatch(path,/undefined|NaN|Infinity/);
        assert.equal(path.endsWith("844 150"),d>=0);
      }
      return {offer,count};
    });
    for(const result of [one,many]){
      const allowed=scores.filter(item=>result===many || item.offer.length===1);
      const best=allowed.sort((a,b)=>b.count-a.count || a.offer.length-b.offer.length)[0];
      assert.deepEqual(namesFor(result.mask),best.offer);
    }
  }
});

test("one slim home link leads to the trial, with the old workspaces still reachable",()=>{
  const view=name=>readFileSync(new URL("../src/components/"+name+".astro",import.meta.url),"utf8");
  assert.equal(view("MissionHome").match(/<VeraOSLink /g)?.length,1);
  assert.doesNotMatch(view("MissionHome")+view("VeraOSLink"),/VeraSpace|VeraWorlds|VeraDesk/);
  assert.doesNotMatch(view("VeraOSLink"),/<canvas|<script/);
  assert.match(view("VeraOSLink"),/Ein vereintes Linux","A united Linux/);
  assert.match(view("VeraOSPage"),/<VeraUnity [^>]+>[\s\S]+id="vorschau">[\s\S]+<VeraSpace [\s\S]+id="entwicklung">[\s\S]+<VeraWorlds /);
  assert.doesNotMatch(view("VeraSpace"),/<h1|<Heading/);
});
