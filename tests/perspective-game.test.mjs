import test from "node:test";
import assert from "node:assert/strict";
import {arrangement, cubesFor, model, newRound, solution, swap, total} from "../src/lib/perspective-game.mjs";

test("all 9! depth assignments occur once in lexicographic order",()=>{
  assert.equal(total,362880);
  const first = "012345678";
  let previous = "";
  for (let rank=0; rank<total; rank++) {
    const order = arrangement(rank);
    const key = order.join("");
    if (key <= previous || order.sort().join("") !== first)
      assert.fail("Invalid or repeated permutation at rank "+rank);
    previous = key;
  }
  assert.equal(previous,"876543210");
});

test("only the top nine depths change and both silhouettes stay intact",()=>{
  assert.deepEqual(model.words,["ICH","WIR"]);
  assert.deepEqual(cubesFor(arrangement(0)),model.sparse);
  const top = model.sparse.slice(0,9);
  const bottom = model.sparse.slice(9);
  assert.equal(bottom.length,40);
  for (const rank of [0,1,12345,181440,total-1]) {
    const order = arrangement(rank);
    const cubes = cubesFor(order);
    assert.deepEqual(cubes.slice(9),bottom);
    assert.deepEqual(cubes.slice(0,9),order.map((d,i)=>[top[i][0],0,top[d][2]]));
    for (const [axis,mask] of [[0,model.front],[2,model.side]]) {
      const projection = mask.map((row,y)=>[...row].map((_,x)=>
        cubes.some(c=>c[1]===y && c[axis]===x) ? "1" : "0").join(""));
      assert.deepEqual(projection,mask);
    }
  }
});

test("every pair is reachable and each round can be undone in one move",()=>{
  const pairs = new Set();
  for (let a=0; a<9; a++) for (let b=0; b<8; b++) {
    const samples = [0.75,(a+.5)/9,(b+.5)/8];
    const {target,current} = newRound(()=>samples.shift());
    const moved = target.flatMap((depth,i)=>current[i]===depth?[]:[i]);
    assert.equal(moved.length,2);
    assert.deepEqual(solution(target,current),[moved]);
    pairs.add(moved.join());
    assert.deepEqual(swap(Object.freeze(current),...moved),target);
  }
  assert.equal(pairs.size,36);
  assert.deepEqual(newRound(()=>0).target,arrangement(0));
  assert.deepEqual(newRound(()=>1-Number.EPSILON).target,arrangement(total-1));
});

test("hints undo cycles in the minimum number of moves",()=>{
  const target=Object.freeze(arrangement(15723));
  for (const [indices,count] of [
    [[0,1,2,3,4,5,6,7,8],0],
    [[1,0,3,4,2,5,6,7,8],3],
    [[1,2,3,4,5,6,7,8,0],8]
  ]) {
    const start=Object.freeze(indices.map(i=>target[i]));
    const moves=solution(target,start);
    assert.equal(moves.length,count);
    assert.deepEqual(moves.reduce((order,[a,b])=>swap(order,a,b),start),target);
  }
});

test("coordinates and permutations are independent copies and invalid inputs fail",()=>{
  const order = Object.freeze(arrangement(0));
  const cubes = cubesFor(order);
  const changed = swap(order,0,8);
  changed[0] = 77;
  cubes[0][0] = cubes[48][0] = -1;
  assert.deepEqual(order,arrangement(0));
  assert.deepEqual(cubesFor(order),model.sparse);
  assert.ok(model.sparse.every(([x])=>x>=0));
  for (const bad of [null,[],Array(9),Array(9).fill(0),[0,1,2,3,4,5,6,7,9]]) {
    assert.throws(()=>cubesFor(bad),RangeError);
    assert.throws(()=>swap(bad,0,1),RangeError);
  }
  for (const index of [-1,9,1.5,NaN]) assert.throws(()=>swap(order,index,0),RangeError);
  for (const rank of [-1,total,0.1,NaN]) assert.throws(()=>arrangement(rank),RangeError);
  for (const n of [-1,1,NaN,"0"]) assert.throws(()=>newRound(()=>n),RangeError);
});
