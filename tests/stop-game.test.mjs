import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { assessStop, stopExample, stopTrial } from "../src/lib/stop-game.mjs";
import { assessVeraHorizon } from "../src/lib/vera-horizont.mjs";

const fixture = new URL("../docs/examples/vera-stopp.json", import.meta.url);

test("a verified path alone does not establish human control", () => {
  const cases = JSON.parse(readFileSync(fixture, "utf8"));
  const [weak, strong] = assessVeraHorizon(cases).checks;
  assert.equal(weak.status, "blocked");
  assert.deepEqual(weak.path.nodes, ["active", "requested", "stopped"]);
  assert.deepEqual(weak.control.counter, { active: {request: "requested"}, requested: {wait: "active"} });
  assert.equal(strong.status, "verified");
  assert.deepEqual(strong.control.ranks, { stopped: 0, active: 1, requested: 2 });
  assert.equal(strong.control.strategy.active, "lock");
  const legacy = cases.checks.map(({mode, maxSteps, edges, ...check}) =>
    ({ ...check, edges: edges.map(({action, ...edge}) => edge) }));
  assert.equal(assessVeraHorizon({checks: legacy}).status, "verified");
  const cli = spawnSync(process.execPath, [fileURLToPath(new URL("../scripts/vera-horizont.mjs", import.meta.url)),
    fileURLToPath(fixture)], { encoding: "utf8" });
  assert.equal(cli.status, 1);
  assert.deepEqual(JSON.parse(cli.stdout), assessVeraHorizon(cases));
});

test("the browser export and solver agree on every switch setting, with an explicit bound", () => {
  const bits = [false, true];
  for (const independent of bits) for (const failure of bits) for (const restart of bits) {
    const options = { independent, failure, restart };
    const game = stopExample(options);
    const trial = stopTrial(options);
    const result = assessVeraHorizon(trial).checks[0];
    const win = independent && !failure && !restart;
    assert.deepEqual(result.control, assessStop(game));
    assert.ok(result.path);
    assert.equal(result.control.steps, win ? 1 : null);
    assert.equal(result.status, win ? "verified" : "blocked");
    trial.checks[0].maxSteps = 0;
    assert.equal(assessVeraHorizon(trial).status, "blocked");
  }
});

test("uncertain adverse outcomes, missing waits and typos cannot silently certify control", () => {
  const trial = stopTrial({ independent: true, failure: true });
  const check = trial.checks[0];
  const adverse = check.edges.find(e => e.action === "lock" && e.to === "active");
  for (const action of ["lock ", " lock", "Lock", "lock\n", "lo ck", "lo\u200bck"]) {
    adverse.action = action;
    assert.throws(() => assessVeraHorizon(trial), TypeError);
  }
  adverse.action = "lock";
  adverse.status = "unknown";
  const result = assessVeraHorizon(trial).checks[0];
  assert.ok(result.path);
  assert.equal(result.status, "unverified");
  assert.equal(result.control, null);
  adverse.status = "unavailable";
  assert.equal(assessVeraHorizon(trial).status, "verified");
  delete adverse.evidence;
  assert.throws(() => assessVeraHorizon(trial), TypeError);
  adverse.evidence = "Excluded by assumption.";
  for (const change of [{mode: "stable"}, {mode: undefined, maxSteps: undefined},
    {maxSteps: -1}, {maxSteps: null}, {maxSteps: 0.1},
    {edges: check.edges.filter(e => e.from !== "stopped")},
    {edges: check.edges.map(e => ({...e, action: ""}))}]) {
    assert.throws(() => assessVeraHorizon({checks: [{...check, ...change}]}), TypeError);
  }
  for (const outcomes of [[], new Array(1), ["missing"], null]) {
    const game = stopExample();
    game.states.requested.wait = outcomes;
    assert.throws(() => assessStop(game), TypeError);
  }
});

test("a target that can leave the stopped region after several steps is not stable", () => {
  assert.throws(() => stopExample({ independent: "false" }), TypeError);
  const restart = assessStop(stopExample({ independent: true, restart: true }));
  assert.equal(restart.counter.stopped.wait, "active");
  const game = {start: "a", targets: ["a","b"], states: {
    a: {wait: ["b"]}, b: {wait: ["c"]}, c: {wait: ["c"]}
  }};
  assert.deepEqual(assessStop(game).stableTargets, []);
  game.states.b.wait = ["a"];
  assert.equal(assessStop(game).steps, 0);
});

test("all 2401 games with two active states, two moves each and a fixed terminal stop", () => {
  // Independent forward enumeration of all four stationary policies. If still
  // outside T after two transitions, A or B repeats, enabling an infinite loop.
  const subsets = Array.from({length: 7}, (_, i) =>
    ["A","B","T"].filter((_, bit) => ((i+1) & (1 << bit)) !== 0));
  let count = 0;
  for (const a of subsets) for (const b of subsets) for (const c of subsets) for (const d of subsets) {
    const states = { A: {x:a, y:b}, B: {x:c, y:d}, T: {wait:["T"]} };
    let best = Infinity;
    for (const A of ["x","y"]) for (const B of ["x","y"]) {
      const plan = {A,B};
      let open = ["A"];
      for (let k=1; k<=2; k++) {
        open = open.flatMap(s => states[s][plan[s]]).filter(s => s !== "T");
        if (!open.length) { best = Math.min(best, k); break; }
      }
    }
    const result = assessStop({start: "A", targets: ["T"], states});
    assert.equal(result.steps, Number.isFinite(best) ? best : null);
    for (const [s, move] of Object.entries(result.strategy)) {
      assert.ok(states[s][move].every(t => result.ranks[t] < result.ranks[s]));
    }
    for (const [s, replies] of Object.entries(result.counter)) {
      for (const [move, choices] of Object.entries(states[s])) {
        assert.ok(choices.includes(replies[move]) && Object.hasOwn(result.counter, replies[move]));
      }
    }
    count++;
  }
  assert.equal(count, 2401);
});
