import test from "node:test";
import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {oneLoss, traceSources} from "../src/lib/source-trace.mjs";
import {attribution, timetable, papers, exhibits, clockReports} from "../src/lib/source-examples.mjs";

test("identical counts and all six pair intersections hide different responses to loss", () => {
  const profile = rows => rows.flatMap((r, i) => rows.slice(i).map(s => [...r].filter(x => s.includes(x)).length));
  const outcomes = side => papers.map(id => traceSources(attribution(side), id).rows.filter(r => !r.reason).length);
  assert.deepEqual(profile(exhibits.left), profile(exhibits.right));
  assert.deepEqual(outcomes("left"), [1,1,1,3]);
  assert.deepEqual(outcomes("right"), [0,2,2,2]);
  assert.deepEqual(traceSources(attribution("left")).supports, {robust:true,critical:[]});
  assert.deepEqual(traceSources(attribution("right")).supports, {robust:false,critical:["A"]});
  assert.equal(traceSources(attribution("right"), "A").status, "open");
  assert.equal(traceSources(attribution("left")).audit.independence_verified, false);
});

test("copies do not settle conflict or restore a superseded report", () => {
  const bus = timetable(), initial = traceSources(bus);
  assert.equal(initial.status, "conflict");
  assert.deepEqual(initial.supports, {critical:["notice"],robust:false});
  assert.deepEqual(initial.challenges, {critical:["driver"],robust:false});
  assert.deepEqual(initial.scope.excluded, [{id:"archive", reason:"slot"}]);
  assert.equal(traceSources(bus, "driver").status, "supported");
  assert.equal(traceSources(bus, "notice").status, "challenged");
  const revised = traceSources(timetable(true), "revision");
  assert.deepEqual(revised.rows.filter(row => row.reason === "withdrawn").map(row => row.id), ["paper","board"]);
  assert.equal(revised.scope.status, "conflict");
  assert.equal(revised.status, "challenged");
  assert.equal(traceSources(timetable(true)).challenges.robust, true);
});

test("an unresolved challenge stays visible, no label of independence is manufactured", () => {
  const bus = timetable();
  bus.nodes.find(n=>n.id==="driver").needs = null;
  const report = traceSources(bus);
  assert.equal(report.status, "unresolved");
  assert.equal(report.tracedStatus, "supported");
  assert.deepEqual(report.unresolved, ["driver"]);
  assert.throws(()=>traceSources(bus, "driver"),/declared/);
  bus.nodes[0].needs = null;
  assert.equal(traceSources(bus).unresolved.length, 4);
  assert.equal(traceSources(bus).supports.robust, false);
});

test("overlapping chains use every necessary root once, independently of graph order", () => {
  const tree = attribution("left");
  tree.nodes.push({id:"both",needs:["R2","R3"]});
  tree.nodes.find(n=>n.id==="R4").needs = ["both","A"];
  tree.nodes.reverse();
  const frozen = JSON.stringify(tree);
  assert.deepEqual(traceSources(tree).rows.at(-1).requires, ["A","B","C"]);
  assert.equal(traceSources(tree, "A").status, "open");
  assert.equal(JSON.stringify(tree), frozen);
  assert.deepEqual(oneLoss([["x","x"],["x","y"]]),{robust:false,critical:["x"]});
  assert.deepEqual(oneLoss([]), {robust:false,critical:[]});
  for (const bad of [null, [[]], ["x"], [[1]], [[null]], [[" "]], [new Array(1)]]) assert.throws(()=>oneLoss(bad));
});

test("malformed declarations and unauthorized corrections cannot silently change dependencies", () => {
  for (const corrupt of [
    b => b.nodes.push({id:"lost",needs:["missing"]}),
    b => b.nodes.push({id:"ring",needs:["ring"]}),
    b => b.nodes[0].needs=["board"],
    b => b.nodes[2].needs=["paper","paper"],
    b => b.nodes.push(b.nodes[0]),
    b => b.nodes.pop(),
    b => delete b.nodes[0].needs,
    b => b.notes[0].dependencies=["driver"],
    b => b.notes[5].issuer="other",
    b => b.notes[5].slot="Tuesday",
    b => b.version=2,
    b => b.decision="approved"
  ]) {
    const b = timetable(true); corrupt(b);
    assert.throws(()=>traceSources(b));
  }
  assert.throws(()=>traceSources(timetable(),"board"),/declared/);
});

test("offline CLI can replay declarations but never imports its own verdict as evidence", () => {
  const cli = fileURLToPath(new URL("../scripts/quellenprobe.mjs", import.meta.url));
  const run = (args, input="") => spawnSync(process.execPath,[cli, ...args], {encoding:"utf8",input});
  const fixture = run(["right","--input"]);
  assert.deepEqual(JSON.parse(fixture.stdout), attribution("right"));
  const answer = run(["-", "A"],fixture.stdout);
  assert.equal(JSON.parse(answer.stdout).status, "open");
  assert.equal(run(["-"],answer.stdout).status, 1);
  assert.equal(run(["-"],"private example").stderr, "Invalid JSON\n");
});

test("the clock reports distinguish a copy, a witness and an unknown source", () => {
  for (const [source, status, remaining] of [
    ["copy", "open", []], ["witness", "supported", ["evening"]], ["unknown", "unresolved", []]
  ]) {
    const input = clockReports(source);
    assert.equal(traceSources(input).rows.length, 3);
    const result = traceSources(input, "release");
    assert.equal(result.status, status);
    assert.deepEqual(result.rows.filter(row => !row.reason).map(row => row.id), remaining);
    assert.deepEqual(result.unresolved, source === "unknown" ? ["evening"] : []);
    assert.equal(result.audit.independence_verified, false);
  }
  assert.throws(() => clockReports("other"), /Unknown evening source/);
});
