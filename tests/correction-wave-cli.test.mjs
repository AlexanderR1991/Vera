import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {mkdtempSync, rmSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import test from "node:test";
import {fileURLToPath} from "node:url";

const cli = fileURLToPath(new URL("../scripts/vera-correction-wave.mjs", import.meta.url));

test("scenario inspection distinguishes a missing ID from a claim with no current support", t => {
  const dir = mkdtempSync(join(tmpdir(), "vera-inspect-"));
  t.after(() => rmSync(dir, {recursive: true, force: true}));
  const path = join(dir, "scenario.json");
  function run(inspect) {
    writeFileSync(path, JSON.stringify({initial: {}, revisions: [{addFacts: ["later"]}], inspect}));
    return spawnSync(process.execPath, [cli, path], {encoding: "utf8"});
  }
  const invalid = run(["later", null]);
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /inspect/);
  assert.equal(invalid.stdout, "");

  const valid = run(["later", "null"]);
  assert.equal(valid.status, 0, valid.stderr);
  const {before, after} = JSON.parse(valid.stdout);
  assert.deepEqual(before.map(row => row.derived), [false, false]);
  assert.deepEqual(after.map(row => row.derived), [true, false]);
});
