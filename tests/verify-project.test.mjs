import test from "node:test";
import assert from "node:assert/strict";
import { checkExport, execute, makePlan, options, verify } from "../scripts/verify-project.mjs";

const sha = "1".repeat(40);
const git = Buffer.from(`false\n${sha}\n`);
const signal = new AbortController().signal;

test("plan mode needs only Node, lists cross-checks, never reports completion", async () => {
  const lines = [];
  await verify(options(["--plan"]), signal, () => assert.fail("ran a command"), line => lines.push(line));
  const plan = lines.join("\n");
  assert.match(plan, /PLAN ONLY/);
  assert.match(plan, /lean-build.*axioms.*export.*coverage.*study.*origins.*stop.*python-tests.*memory.*model-contracts.*prebuild.*build.*site.*entry/);
  assert.doesNotMatch(plan, /Completed/);
});

test("typos, mixed scopes and invalid time limits cannot narrow the run silently", () => {
  for (const args of [["--only=site"], ["--scope=none"], ["--scope=all", "--scope=site"],
    ["--timeout=2s"], ["--timeout=0"], ["--timeout=9999999"]]) assert.throws(() => options(args));
});

test("both homepage checks use checked-out HEAD, never a stale environment revision", () => {
  for (const preview of [true, false]) {
    const env = { GITHUB_SHA: "a".repeat(40) };
    const plan = makePlan({ scope: "site", preview }, env);
    const step = name => plan.find(s => s.name === name);
    assert.equal(step("lean-pin"), undefined);
    step("revision-start").check(git);
    assert.equal(env.GITHUB_SHA, preview ? "" : sha);
    assert.deepEqual(step("entry").args(), ["scripts/check_vera_entry.py", ...(preview ? [] : ["--revision", sha])]);
    assert.throws(() => step("revision-finish").check(Buffer.from(`false\n${"b".repeat(40)}\n`)), /HEAD changed/);
    if (!preview) assert.throws(() => step("clean-finish").check(Buffer.from(" M changed.txt\n")), /changes/);
  }
});

test("shallow checkouts and prebuild failures block the rest, including checks of stale dist", async () => {
  for (const failure of ["revision-start", "prebuild"]) {
    const called = [], lines = [];
    await assert.rejects(verify(options(["--scope=site"]), signal, async s => {
      called.push(s.name);
      if (s.name === failure) {
        if (failure === "prebuild") throw Error("missing npm");
        return Buffer.from(`true\n${sha}\n`);
      }
      return s.name === "revision-start" ? git : Buffer.alloc(0);
    }, line => lines.push(line)), /full Git checkout|missing npm/);
    assert.equal(called.at(-1), failure);
    assert.match(lines.join("\n"), /SKIP lean.*\n[\s\S]*NOT RUN .*entry/);
    assert.doesNotMatch(lines.join("\n"), /Completed/);
  }
});

test("the Lean export comparison catches byte drift without replacing the original", () => {
  const source = Buffer.from("{}\n");
  checkExport(Buffer.from(source), source);
  assert.throws(() => checkExport(Buffer.from("{}"), source), /differs/);
  assert.equal(source.toString(), "{}\n");
});

test("missing commands, nonzero exits, timeouts and cancellation all fail", async () => {
  const run = (code, overrides, file = process.execPath) => execute({ file, args: ["-e", code] },
    { env: process.env, signal, timeout: 10, ...overrides });
  await assert.rejects(run("", {}, process.execPath + "-missing-vera"), {code: "ENOENT"});
  await assert.rejects(run("process.exit(7)"), /exited with 7/);
  await assert.rejects(run("setInterval(()=>{},1000)", { timeout: 0.05 }), /Timeout/);
  const controller = new AbortController();
  const running = run("setInterval(()=>{},1000)", { signal: controller.signal });
  controller.abort(Error("stop the check"));
  await assert.rejects(running, /stop the check/);
});
