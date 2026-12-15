import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { signalTrace } from "../src/lib/synthetic-neurology.mjs";

const folder = new URL("../public/papers/warum-ich-glaube-dass-ich-funktioniere/", import.meta.url);
const html = readFileSync(new URL("paper.html", folder), "utf8");

test("self-study anchors, English entry, and archived editions resolve locally", () => {
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(ids.includes(decodeURIComponent(id)), "missing #" + id);
  }
  assert.match(html, /id="english" lang="en"/);
  for (const version of ["", "-v1", "-v2", "-v3", "-v4"]) {
    const paper = "paper" + version + ".html";
    const pdf = "vera-selbststudie" + version + ".pdf";
    assert.ok(readFileSync(new URL(paper, folder), "utf8").includes(pdf), paper);
    assert.equal(readFileSync(new URL(pdf, folder)).subarray(0, 5).toString(), "%PDF-");
    if (version) assert.ok(html.includes('href="' + paper + '"'), paper);
    assert.ok(html.includes('href="' + pdf + '"'), pdf);
  }
});

test("figure 1 plots the single-node traces including the indistinguishable pair", () => {
  const figure = html.match(/<section id="signal">[\s\S]*?<\/figure>/)[0];
  const lines = [...figure.matchAll(/<polyline [^>]*points="([^"]+)"/g)].map(([, points]) =>
    points.split(/\s+/).map(point => point.split(",").map(Number))
  );
  // Figure 1 uses 51 horizontal units per step and 33 vertical units per activity unit.
  const projected = options => signalTrace(options).map((value, step) => [31 + 51 * step, 128 - 33 * value]);
  assert.deepEqual(lines, [
    projected({}),
    projected({feedback: true}),
    projected({feedback: true, inhibition: true})
  ]);
  assert.deepEqual(lines[0], lines[2]);
  assert.notDeepEqual(lines[0], lines[1]);
});

test("the reported verdict matrix reproduces the six-state experiment", () => {
  const { counts } = JSON.parse(execFileSync(process.execPath, ["scripts/probe-vera-selbststudie.mjs"], {
    cwd: new URL("../", import.meta.url), encoding: "utf8"
  }));
  const table = html.match(/<table [^>]*id="verdicts">[\s\S]*?<\/table>/)[0];
  const values = [...table.matchAll(/<td>(\d+)<\/td>/g)].map(match => Number(match[1]));
  const expected = ["complete", "omitOne", "invertOne"].flatMap(key => {
    const {correct, incorrect, open, conflict} = counts[key];
    return [correct + incorrect + open + conflict, correct, incorrect, open, conflict];
  });
  assert.deepEqual(values, expected);
});
