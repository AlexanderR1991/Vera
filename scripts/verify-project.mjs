// Run the local parts of Pages and Lean against one checkout. No install or publish.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync, realpathSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { delimiter, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const root = fileURLToPath(new URL("../", import.meta.url));
const proofs = join(root, "research", "lean");
const windows = process.platform === "win32";
const usage = "node scripts/verify-project.mjs [--scope=all|site|lean] [--preview] [--plan] [--timeout=600]";
const output = "public/research/forward-motor.v1.json";

export function options(args) {
  const { values, tokens } = parseArgs({ args, tokens: true, options: {
    scope: { type: "string", default: "all" }, timeout: { type: "string", default: "600" },
    plan: { type: "boolean" }, preview: { type: "boolean" }, help: { type: "boolean" }
  } });
  if (new Set(tokens.map(t => t.name)).size !== tokens.length ||
      !["all", "site", "lean"].includes(values.scope) ||
      !/^[1-9]\d*$/.test(values.timeout) || Number(values.timeout) > 86400) throw Error(usage);
  return { ...values, timeout: Number(values.timeout) };
}

// Use a preinstalled distribution directly. Calling an elan proxy first can start a download.
function pinToolchain(env) {
  const pin = readFileSync(join(proofs, "lean-toolchain"), "utf8").trim();
  const installed = join(env.ELAN_HOME || join(homedir(), ".elan"), "toolchains",
    pin.replaceAll("/", "--").replaceAll(":", "---"), "bin");
  for (const dir of [installed, ...env.PATH.split(delimiter).filter(Boolean)]) {
    const lean = join(dir, windows ? "lean.exe" : "lean");
    if (!existsSync(lean)) continue;
    const bin = dirname(realpathSync(lean));
    if (existsSync(join(bin, "..", "lib", "lean", "Init.olean")) &&
        existsSync(join(bin, windows ? "lake.exe" : "lake"))) {
      env.PATH = bin + delimiter + env.PATH;
      return pin.split(":v")[1];
    }
  }
  throw Error(`Missing ${pin}. Put its installed bin directory on PATH.`);
}

export function checkExport(actual, expected) {
  if (!actual.equals(expected)) throw Error(`Lean output differs from ${output}. The file was left intact.`);
}

export function makePlan({ scope, preview }, env, log = () => {}) {
  const steps = [];
  const add = (name, file, args, check, cwd = root, prepare) => steps.push({ name, file, args, check, cwd, prepare });
  const py = env.PYTHON || (windows ? "python" : "python3");
  const node = process.execPath;
  let revision;
  function snapshot(phase) {
    add(`revision-${phase}`, "git", ["rev-parse", "--is-shallow-repository", "HEAD"], bytes => {
      const match = /^false\r?\n([a-f0-9]{40})$/.exec(bytes.toString().trim());
      if (!match) throw Error("A full Git checkout with its history is required.");
      if (revision && revision !== match[1]) throw Error("HEAD changed during verification.");
      revision = match[1];
      env.GITHUB_SHA = preview ? "" : revision;
      log(`HEAD ${revision}${preview ? " · working copy only" : ""}`);
    });
    if (!preview) add(`clean-${phase}`, "git", ["status", "--porcelain", "--untracked-files=normal"], bytes => {
      if (bytes.length) throw Error("Working tree has changes. Use --preview for an unversioned local check.");
    });
  }
  snapshot("start");
  if (scope !== "site") {
    let expected;
    add("lean-pin", "lean", ["--version"], bytes => {
      if (!expected || !bytes.toString().startsWith(`Lean (version ${expected},`))
        throw Error(`Expected Lean ${expected}. Got ${bytes.toString().trim()}`);
    }, proofs, () => { expected = pinToolchain(env); });
    add("lean-build", "lake", ["build"], null, proofs);
    add("axioms", py, ["scripts/audit-lean.py"]);
    add("motor", "lake", ["exe", "vera_motor", "--check"], null, proofs);
    add("export", "lake", ["exe", "vera_motor_export"],
      bytes => checkExport(bytes, readFileSync(join(root, output))), proofs);
    add("coverage", node, ["scripts/probe-correction-reach.mjs", "--lean"]);
    add("study", node, ["research/lean/check-study.mjs"]);
    add("origins", node, ["research/lean/check-origin-loss.mjs"]);
    add("stop", node, ["research/lean/check-stop.mjs"]);
  }
  if (scope !== "lean") {
    add("python-syntax", py, ["-m", "py_compile", "scripts/wahrheitsschwarm.py", "scripts/angriffsschwarm.py"],
      null, root, () => {
        const files = readdirSync(join(root, "tests"));
        if (!files.some(f => f.startsWith("test_") && f.endsWith(".py")) || !files.some(f => f.endsWith(".test.mjs")))
          throw Error("Missing Python or Node test files.");
      });
    add("python-tests", py, ["-m", "unittest", "discover", "-s", "tests", "-p", "test_*.py"]);
    for (const name of ["stream", "angriffe"])
      add(name, py, ["-m", "json.tool", `public/research/${name}.json`], () => {});
    add("memory", node, ["scripts/verify-memory.mjs"]);
    add("model-contracts", node, ["scripts/check-model-foundation.mjs"]);
    // Explicit lifecycle calls keep prebuild (including Node tests) mandatory even if npm ignores hooks.
    for (const phase of ["prebuild", "build"]) {
      if (windows) add(phase, "cmd.exe", ["/d", "/c", `npm --offline --ignore-scripts run ${phase}`]);
      else add(phase, "npm", ["--offline", "--ignore-scripts", "run", phase]);
    }
    add("site", py, ["scripts/validate_site.py"]);
    add("entry", py, () => ["scripts/check_vera_entry.py", ...(preview ? [] : ["--revision", revision])]);
  }
  snapshot("finish");
  return steps;
}

// Stop the whole npm/lake process tree on a timeout or Ctrl+C. A killed child never passes.
export function execute({ file, args, check, cwd }, { env, signal, timeout }) {
  return new Promise((ok, fail) => {
    signal.throwIfAborted();
    const child = spawn(file, typeof args === "function" ? args() : args, {
      env, cwd, detached: !windows, stdio: ["ignore", check ? "pipe" : "inherit", "inherit"]
    });
    const chunks = [];
    child.stdout?.on("data", chunk => chunks.push(chunk));
    let failure;
    function stop() {
      if (failure || !child.pid) return;
      failure = signal.aborted ? signal.reason : Error(`Timeout after ${timeout}s`);
      if (windows) {
        const task = spawnSync("taskkill", ["/pid", String(child.pid), "/t", "/f"], { timeout: 5000 });
        if (task.status !== 0) child.kill();
      } else {
        try { process.kill(-child.pid, "SIGKILL"); }
        catch (error) { if (error.code !== "ESRCH") child.kill("SIGKILL"); }
      }
    }
    signal.addEventListener("abort", stop);
    const timer = setTimeout(stop, timeout * 1000);
    child.once("error", err => { failure = err; });
    child.once("close", (code, sig) => {
      clearTimeout(timer);
      signal.removeEventListener("abort", stop);
      if (failure) return fail(failure);
      if (code !== 0) return fail(Error(`${file} exited with ${sig ?? code}`));
      ok(Buffer.concat(chunks));
    });
  });
}

export async function verify(opts, signal, invoke = execute, log = console.log) {
  const env = { ...process.env, GIT_NO_LAZY_FETCH: "1", GIT_TERMINAL_PROMPT: "0", GIT_OPTIONAL_LOCKS: "0",
    ASTRO_TELEMETRY_DISABLED: "1", npm_config_offline: "true", npm_config_update_notifier: "false",
    PYTHONUTF8: "1", PATH: process.env.PATH || "", npm_config_if_present: "false" };
  const steps = makePlan(opts, env, log);
  log(`Scope ${opts.scope}${opts.preview ? " · PREVIEW (skipping clean-tree and revision binding)" : ""}`);
  if (opts.scope !== "all") log(`SKIP ${opts.scope === "site" ? "lean" : "site"} (outside requested scope)`);
  if (opts.plan) return log(`PLAN ONLY · no checks run\n${steps.map(s => s.name).join(" → ")}`);
  for (const [i, step] of steps.entries()) {
    const start = performance.now();
    log(`[${i + 1}/${steps.length}] ${step.name}`);
    try {
      signal.throwIfAborted();
      step.prepare?.();
      const bytes = await invoke(step, { env, signal, timeout: opts.timeout });
      signal.throwIfAborted();
      step.check?.(bytes);
    } catch (error) {
      log(`FAILED ${step.name}`);
      if (i + 1 < steps.length) log("NOT RUN " + steps.slice(i + 1).map(s => s.name).join(", "));
      throw error;
    }
    log(`OK ${step.name} (${((performance.now() - start) / 1000).toFixed(1)}s)`);
  }
  log(`Completed ${steps.length} steps · ${opts.scope}${opts.preview ? " · PREVIEW" : ""}`);
}

if (process.argv[1] && existsSync(process.argv[1]) && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const controller = new AbortController();
  for (const name of ["SIGINT", "SIGTERM"]) process.on(name, () => {
    process.exitCode = name === "SIGINT" ? 130 : 143;
    controller.abort(Error(name));
  });
  try {
    const opts = options(process.argv.slice(2));
    if (opts.help) console.log(usage);
    else await verify(opts, controller.signal);
  } catch (error) {
    if (!process.exitCode) process.exitCode = 1;
    console.error(error.message);
  }
}
