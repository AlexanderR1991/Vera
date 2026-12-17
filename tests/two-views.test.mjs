import test from "node:test";
import assert from "node:assert/strict";
import {twoViews, cubeObject, weAndI} from "../src/lib/two-views.mjs";

for (const lang of ["de","en"]) test(lang+" projections survive reduction, meeting each layer's lower bound",()=>{
  const {front,side,full,sparse} = twoViews(lang);
  assert.deepEqual([full.length,sparse.length],lang==="de" ? [292,49] : [204,40]);
  const available = new Set(full.map(String));
  assert.equal(available.size,full.length);
  assert.ok(sparse.every(c=>available.has(String(c))));
  for (const cubes of [full,sparse]) {
    const project = (mask,axis) => mask.map((row,y)=>[...row].map((_,i)=>
      cubes.some(c=>c[1]===y && c[axis]===i) ? "1" : "0").join(""));
    assert.deepEqual(project(front,0),front);
    assert.deepEqual(project(side,2),side);
  }
  const pixels = row => row.split("1").length-1;
  for (let y=0;y<front.length;y++) {
    const a = pixels(front[y]), b = pixels(side[y]);
    assert.equal(sparse.filter(c=>c[1]===y).length,Math.max(a,b));
    assert.equal(full.filter(c=>c[1]===y).length,a*b);
  }
});

test("OBJ files contain every separate cube with valid local face indices",()=>{
  for (const lang of ["de","en"]) {
    const {full,sparse} = twoViews(lang);
    for (const cubes of [full,sparse]) {
      const blocks = cubeObject(cubes).trim().split(/^o Vera_\d+\n/m).slice(1);
      assert.equal(blocks.length,cubes.length);
      blocks.forEach((block,i)=>{
        const lines=block.trim().split("\n");
        const [x,y,z]=cubes[i];
        assert.equal(lines[0],`v ${x} ${-z-1} ${6-y}`);
        assert.equal(lines.filter(l=>l.startsWith("v ")).length,8);
        const faces=lines.filter(l=>l.startsWith("f "));
        assert.equal(faces.length,6);
        for (const face of faces) {
          const ids=face.slice(2).split(" ").map(Number);
          assert.equal(new Set(ids).size,4);
          assert.ok(ids.every(id=>id>8*i && id<=8*i+8));
        }
      });
    }
  }
});

test("WE and I survive removing 13 cubes from the English home sculpture", () => {
  const {front,side,sculpture,sparse} = weAndI();
  assert.deepEqual(front,twoViews("en").side); // WE
  assert.deepEqual(side,twoViews("de").front.map(row=>row.slice(0,3))); // I
  assert.equal(sculpture.length,49);
  assert.equal(new Set(sculpture.map(String)).size,49);
  assert.equal(sparse.length,36);
  assert.equal(front.join("").split("1").length-1,36);
  assert.ok(sparse.every(c=>sculpture.some(other=>String(c)===String(other))));
  for (const cubes of [sculpture,sparse]) {
    for (const [axis,mask] of [[0,front],[2,side]]) {
      const expected = mask.flatMap((row,y)=>[...row].flatMap((bit,i)=>bit==="1"?[y+","+i]:[]));
      assert.deepEqual(new Set(cubes.map(c=>c[1]+","+c[axis])),new Set(expected));
    }
  }
});
