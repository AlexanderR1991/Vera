import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { solve, bounds, availability } from "../public/research/invisible-door/model.js";
import { runs, topicOf, anchor } from "../src/lib/research-lab.mjs";
import { labTargets } from "../src/lib/lab-routes.mjs";

const read = path => readFile(new URL("../" + path, import.meta.url), "utf8");
const root = "public/research/invisible-door/";
const entry = runs.find(r => r.id === "R23");

test("R23 and the archived questions lead to the bilingual study and back", async () => {
  assert.equal(topicOf(entry)[0], "logik");
  assert.equal(labTargets[anchor(entry.id)], "lab-logik");
  assert.equal(entry.evidence, "model");
  const component = await read("src/components/ResearchLab.astro");
  assert.match(component, /base\+"research\/invisible-door\/"\+lang\+"\.html"/);
  assert.match(component, /r\.id==="R23" && <a class="lab-door" href=\{door\}/);
  assert.match(component, /\["A10","A11","A12"\]\.includes\(r\.id\)/);
  for (const lang of ["de","en"]) {
    const html = await read(root + lang + ".html");
    assert.ok(html.includes('lang="' + lang + '"'));
    assert.ok(html.includes("../../" + lang + "/open-source-forschung/logik/#run-r23"));
    assert.ok(html.includes('href="' + (lang === "de" ? "en" : "de") + '.html"'));
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(ids).size, ids.length);
    for (const key of ["versuch","a11","berlin","menschen","atlas","belege","feld"]) assert.ok(ids.includes(key));
    for (const [, local] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(local),local);
    for (const asset of ["lab.css","lab.js","portals.svg","evidence.zip"]) {
      assert.ok(html.includes('="' + asset + '"'));
      assert.ok((await read(root + asset)).length);
    }
    assert.equal((html.match(/class="chapter"/g) || []).length,20);
    assert.equal((html.match(/class="proof"/g) || []).length,9);
    assert.ok(html.includes(entry.source));
    assert.doesNotMatch(html,/%%|libfile_|sandbox:|\/mnt\/data|[A-Z]:\\Users\\|<script\s+src="https:/i);
  }
});

test("Every 2 by 3 repair is minimal against independent exhaustive enumeration", () => {
  const count = v => (v & 1) + (v >> 1);
  // For a fixed augmented plan, each row and column must have a common door.
  const possible = [];
  for (let k = 0; k < 3**6; k++) {
    const q = Array.from({length:6}, (_, i) => 1 + Math.floor(k / 3**i) % 3);
    if ((q[0]&q[1]&q[2]) && (q[3]&q[4]&q[5]) && (q[0]&q[3]) && (q[1]&q[4]) && (q[2]&q[5])) possible.push(q);
  }
  assert.equal(possible.length,151);
  let savings = 0;
  for (let k = 0; k < 4**6; k++) {
    const p = Array.from({length:6}, (_, i) => (k >> (2*i)) & 3);
    const {best, base, add, advice} = solve(2, 3, p, Array(6).fill(1));
    const optimum = Math.min(...possible.filter(q => q.every((v,i) => !(p[i] & ~v)))
      .map(q => q.reduce((s,v,i) => s + count(v & ~p[i]), 0)));
    assert.equal(best, optimum);
    assert.equal(add.reduce((s,v) => s + count(v), 0), best);
    for (let i=0; i<6; i++) {
      const after = add[i] | p[i];
      assert.ok(after & advice[Math.floor(i/3)]);
      assert.ok(after & advice[2+i%3]);
    }
    if (best < base) savings++;
  }
  assert.equal(savings,72);
});

test("First uniform savings at 3 by 4 and a counterexample with unequal costs", () => {
  let wins = 0;
  for (let k = 0; k < 4096; k++) {
    const p = Array.from({length:12}, (_, i) => 1 + ((k >> i) & 1));
    const {base,best} = solve(3,4,p,Array(12).fill(1));
    if (best < base) wins++;
    assert.ok(base - best <= 1);
  }
  assert.equal(wins,24);
  const x = solve(2,2,[1,1,2,2],[100,1,1,100]);
  assert.deepEqual([x.base,x.best],[101,2]);
  assert.throws(() => solve(2,2,[1,1,2,2],[1,1,0,1]));
});

test("Four-person ambiguity, incompatible inputs and the regular Berlin week", () => {
  const {lo,hi,offset,loss} = bounds([4,2,2,2,1,1,1]);
  assert.deepEqual([lo,hi,offset,loss],[0,1,1,[1,1,1]]);
  const impossible = bounds([4,2,2,2,3,1,1]);
  assert.ok(impossible.lo > impossible.hi);
  const cells = Array.from({length:63}, (_, i) => availability(Math.floor(i/9),i%9));
  const open = cells.filter(s => s.some(Boolean)).length;
  const service = cells.filter(s => s.includes(2)).length;
  assert.deepEqual([open,service],[63,48]);
  assert.deepEqual(entry.visual,[open,service]);
  assert.deepEqual(entry.chart.cases.map(c => c.values),[[63,63],[48,63]]);
  assert.deepEqual(availability(5,5),[1,2,2,0]);
  assert.equal(cells.filter((s,i) => s[i%9===5 ? 1 : 0] === 2).length,service);
  const missed = branch => cells.filter(s => s[branch] !== 2).length;
  const byDay = Array.from({length:7}, (_,day) => Math.min(...[0,1,2,3].map(b =>
    cells.slice(day*9,day*9+9).filter(s => s[b] !== 2).length)));
  // A fixed route attains the lower bound imposed by having only the day.
  assert.equal(byDay.reduce((a,b) => a+b,0),16);
  assert.equal(Math.min(...[0,1,2,3].map(missed)),16);
});
