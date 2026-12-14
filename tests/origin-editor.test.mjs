import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { originInput } from "../src/client/origin-editor.mjs";
import { attribution } from "../src/lib/source-examples.mjs";
import { traceSources } from "../src/lib/source-trace.mjs";

const example = () => ["ABCD", "AB", "AC", "AD"].map(ids => ({
  polarity:"supports", needs:[...ids]
}));

test("the source editor starts on the right, and changing only R4 recovers the left", () => {
  const rows = example();
  assert.deepEqual(originInput(rows), attribution("right"));
  rows[3].needs = ["C", "B", "B"];
  assert.deepEqual(originInput(rows), attribution("left"));
  assert.equal(traceSources(originInput(rows), "A").status, "supported");
});

test("an unchecked source row stays unresolved and an unused report is omitted", () => {
  const rows = example();
  rows[0].needs = [];
  rows[1].polarity = "unused";
  const input = originInput(rows);
  assert.equal(input.nodes.find(n => n.id === "R1").needs, null);
  assert.deepEqual(input.notes.map(n => n.id), ["R1","R3","R4"]);
  assert(!input.nodes.some(n => n.id === "R2"));
  assert.equal(traceSources(input).status, "unresolved");
  for (const row of rows) row.polarity = "unused";
  assert.equal(traceSources(originInput(rows)).status, "open");
});

test("the saved input replays in the CLI with or without a simulated loss", () => {
  const rows = example();
  rows[3] = {polarity:"challenges", needs:["D"]};
  const source = originInput(rows);
  const run = (...args) => JSON.parse(execFileSync(process.execPath, ["scripts/quellenprobe.mjs", "-", ...args], {
    cwd:new URL("../", import.meta.url), input:JSON.stringify(source), encoding:"utf8"
  }));
  assert.deepEqual(run("--input"), source);
  assert.equal(run().status, "conflict");
  assert.equal(run("A").status, "challenged");
  assert.equal(run("D").status, "supported");
  assert.deepEqual(Object.keys(source).sort(), ["nodes", "notes", "target", "version"]);
  assert.throws(() => originInput([{polarity:"supports", needs:["other"]}, ...rows.slice(1)]));
  assert.throws(() => originInput(rows.slice(1)));
});
