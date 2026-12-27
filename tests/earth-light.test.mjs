import test from "node:test";
import assert from "node:assert/strict";
import {linear, lightGrid, smooth, contours, profile} from "../src/lib/earth-light.mjs";

const near = (a,b) => assert.ok(Math.abs(a - b) < 1e-10);
const grid = values => ({cols:2,rows:2,values});
const segments = (values, level=.5) => {
  const edges = [];
  contours(grid(values), level, (a,b) => edges.push([a,b]));
  return edges;
};

test("sRGB transfer, primary weights and linear averaging", () => {
  near(linear(10), 10 / 255 / 12.92);
  near(linear(128), .21586050011389926);
  const pixels = [255,0,0,255, 0,255,0,255, 0,0,255,255];
  assert.deepEqual([...lightGrid(pixels,3,1,3,1).values], [.2126,.7152,.0722]);
  near(lightGrid([0,0,0,255,255,255,255,255],2,1,1,1).values[0], .5);
  assert.throws(() => lightGrid([],1,1,1,1), RangeError);
});

test("photo pixels enter exactly one cell, including uneven dimensions", () => {
  const pixels = Array.from({length:5}, (_, i) => i===2 ? [255,255,255,255] : [0,0,0,255]).flat();
  const g = lightGrid(pixels,5,1,2,1);
  near(g.values[0],0);
  near(g.values[1],1/3);
});

test("profile follows top to bottom and reaches both photograph edges", () => {
  const g = grid([0,.4,.6,1]);
  assert.deepEqual(profile(g,0), {col:0,samples:[0,.6],mean:.3});
  assert.deepEqual(profile(g,100), {col:1,samples:[.4,1],mean:.7});
  assert.equal(profile(g,50).col,1);
  assert.deepEqual([...smooth(grid([1,1,1,1])).values], [1,1,1,1]);
  assert.deepEqual([...smooth(grid([1,0,0,0])).values], [9/16,3/16,3/16,1/16]);
  assert.deepEqual(g.values,[0,.4,.6,1]);
});

test("a linear ramp is intersected at the interpolated sub-cell position", () => {
  assert.deepEqual(segments([0,1,0,1],.25), [[[.75,.5],[.75,1.5]]]);
  assert.deepEqual(segments([1,1,1,1],1), []);
  for (let mask=0; mask<16; mask++) {
    const values=[1,2,4,8].map(bit=>Number(!!(mask & bit)));
    assert.ok(segments(values).flat(2).every(Number.isFinite));
  }
});

test("saddle topology switches with the determinant and crosses at equality", () => {
  assert.equal(segments([1,0,0,1]).length,4);
  assert.deepEqual(segments([1,0,0,1]).map(s=>s[1]), Array(4).fill([1,1]));
  const positive=segments([1,.25,.25,1]), negative=segments([.75,0,0,.75]);
  const adjacent = (lines, x, y) => lines.some(([a,b]) =>
    (a[0]===x && b[1]===y) || (b[0]===x && a[1]===y));
  assert.equal(positive.length,2);
  assert.equal(negative.length,2);
  assert.ok(adjacent(positive,1.5,.5) && adjacent(positive,.5,1.5));
  assert.ok(adjacent(negative,1.5,1.5) && adjacent(negative,.5,.5));
});
