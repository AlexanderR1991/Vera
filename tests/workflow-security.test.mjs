import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { load } from "js-yaml";

const directory = new URL("../.github/workflows/", import.meta.url);
const workflows = Object.fromEntries(readdirSync(directory)
  .filter(file => /\.ya?ml$/i.test(file))
  .map(file => [file, load(readFileSync(new URL(file, directory), "utf8"))]));
const triggers = {
  "pages.yml": ["pull_request", "push", "schedule", "workflow_dispatch"],
  "lean.yml": ["pull_request", "push"],
  "angriffsschwarm.yml": ["schedule", "workflow_dispatch"],
  "weltbeobachtung.yml": ["push", "schedule", "workflow_dispatch"],
  "wahrheitsschwarm.yml": ["schedule", "workflow_dispatch"]
};
const mainOnly = "github.ref == 'refs/heads/main' && github.event_name != 'pull_request'";

// Regression checks on the reviewed workflow definitions. A PR can edit these tests too.
function checkPermissions(files) {
  assert.deepEqual(Object.keys(files).sort(), Object.keys(triggers).sort());
  for (const [file, flow] of Object.entries(files)) {
    assert.deepEqual(Object.keys(flow.on).sort(), triggers[file], file);
    const pages = file === "pages.yml";
    const read = { contents: "read" };
    assert.deepEqual(flow.permissions, pages ? { ...read, issues: "read" } : read, file);
    if (flow.on.pull_request) assert.doesNotMatch(JSON.stringify(flow), /\bsecrets\b/i, file);
    for (const [id, job] of Object.entries(flow.jobs)) {
      const deploy = pages && id === "deploy";
      if (deploy) {
        assert.deepEqual(job.permissions, { pages: "write", "id-token": "write" });
        assert.equal(job.environment.name, "github-pages");
        assert.equal(job.if, mainOnly);
        assert.equal(job.needs, "build");
        assert.equal(job.steps.length, 1);
        assert.match(job.steps[0].uses, /^actions\/deploy-pages@/);
      } else {
        if (job.permissions !== undefined) assert.deepEqual(job.permissions, read, id);
        assert.equal(job.environment, undefined);
      }
      assert.equal(job["runs-on"], "ubuntu-latest");
      assert.ok(Number.isInteger(job["timeout-minutes"]) && job["timeout-minutes"] > 0 && job["timeout-minutes"] <= 30);
      for (const step of job.steps) {
        if (step.uses) assert.match(step.uses, /^[\w.-]+\/[\w.-]+@[0-9a-f]{40}$/);
        if (step.uses?.startsWith("actions/checkout@")) {
          assert.equal(step.with?.["persist-credentials"], false, file);
        }
        if (step.env?.GH_TOKEN || step.uses?.startsWith("actions/upload-pages-artifact@")) {
          assert.equal(step.if, mainOnly);
        }
      }
    }
  }
}

test("all workflow permissions, events, external actions and checkouts stay bounded", () => {
  checkPermissions(workflows);
  const pages = workflows["pages.yml"];
  assert.deepEqual(pages.on.pull_request, { branches: ["main"] });
  assert.equal(pages.jobs.build.if, undefined);
  assert.ok(pages.jobs.build.steps.some(step => step.run?.startsWith("npm ci --ignore-scripts ")));
  assert.ok(pages.jobs.build.steps.some(step => step.run?.includes("npm run build")));
  assert.ok(pages.jobs.deploy);
});

test("world watch stays on the upstream main branch with a pause switch and two draft files", () => {
  const flow = workflows["weltbeobachtung.yml"];
  assert.deepEqual(flow.on.push, {
    branches: ["main"],
    paths: [".github/workflows/weltbeobachtung.yml", "scripts/weltbeobachtung/**"]
  });
  assert.deepEqual(flow.on.schedule, [{ cron: "37 5 * * *" }]);
  assert.equal(flow.concurrency["cancel-in-progress"], false);
  assert.doesNotMatch(JSON.stringify(flow), /\b(?:secrets|github\.token|gh_token|github_token)\b/i);
  assert.deepEqual(Object.keys(flow.jobs), ["observe"]);
  const job = flow.jobs.observe;
  assert.equal(job.if, "github.repository == 'AlexanderR1991/Vera' && github.ref == 'refs/heads/main' && vars.VERA_WORLD_WATCH_PAUSED != 'true'");
  assert.equal(job["timeout-minutes"], 12);
  assert.deepEqual(job.steps.map(step => step.uses?.split("@")[0] ?? step.run), [
    "actions/checkout", "actions/setup-python",
    "python -B scripts/weltbeobachtung/watch.py --online", "actions/upload-artifact"
  ]);
  assert.deepEqual(job.steps.at(-1).with, {
    name: "vera-world-draft-${{ github.run_id }}-${{ github.run_attempt }}",
    path: "work/weltbeobachtung/report.json\nwork/weltbeobachtung/report.md",
    "if-no-files-found": "error",
    "retention-days": 7
  });
});

test("reject permission drift even if a workflow keeps its read-only default", () => {
  for (const mutate of [
    flow => { flow.jobs.build.permissions = { contents: "write" }; },
    flow => { flow.on.pull_request_target = {}; },
    flow => { delete flow.jobs.deploy.if; },
    flow => { flow.jobs.build.steps[0].with["persist-credentials"] = true; },
    flow => { flow.jobs.build.steps[0].uses = "actions/checkout@main"; }
  ]) {
    const copy = structuredClone(workflows);
    mutate(copy["pages.yml"]);
    assert.throws(() => checkPermissions(copy), assert.AssertionError);
  }
});

for (const [file, output] of [["wahrheitsschwarm.yml", "stream"], ["angriffsschwarm.yml", "angriffe"]]) {
  test(file + " saves only a changed draft with limited retention and cannot push", () => {
    const jobs = Object.values(workflows[file].jobs);
    assert.equal(jobs.length, 1);
    const [job] = jobs;
    assert.equal(job.if, "github.ref == 'refs/heads/main'");
    assert.doesNotMatch(JSON.stringify(job), /\b(?:git\s+push|gh\s+(?:issue|pr|api))\b/);
    const uploads = job.steps.filter(step => step.uses?.startsWith("actions/upload-artifact@"));
    assert.equal(uploads.length, 1);
    const [upload] = uploads;
    assert.equal(upload.if, "steps.draft.outputs.changed == 'true'");
    assert.equal(upload.with.path, "public/research/" + output + ".json");
    assert.equal(upload.with["retention-days"], 7);
    assert.equal(upload.with["if-no-files-found"], "error");
    const keyed = job.steps.filter(step => JSON.stringify(step).includes("secrets."));
    assert.equal(keyed.length, 1);
    assert.match(keyed[0].env.OPENAI_API_KEY, /vars\.WIRKLICH_AI_ENABLED == 'true' && secrets\.OPENAI_API_KEY/);
    assert.equal(keyed[0].run, "python scripts/" + file.replace(".yml", ".py"));
  });
}
