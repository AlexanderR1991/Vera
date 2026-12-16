import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { appendRecord, archiveDir, asOf, manifestAt, probe, readArchive } from "../data/archive.mjs";
import { sha256 } from "../data/learning-data.mjs";

const {history} = readArchive();
const first = key => structuredClone(history.find(e => e.record.id === key && e.record.version === 1).record);
const fixture = t => {
  const dir = mkdtempSync(join(tmpdir(), "vera-archive-"));
  t.after(() => rmSync(dir, {recursive: true, force: true}));
  mkdirSync(join(dir, "records"));
  writeFileSync(join(dir, "SHA256SUMS"), "");
  return dir;
};

test("archive verifies all files and keeps the PR base as a prefix", () => {
  const base = process.env.GITHUB_EVENT_NAME === "pull_request"
    ? JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, "utf8")).pull_request.base.sha
    : execFileSync("git", ["rev-parse", "HEAD"], {encoding: "utf8"}).trim();
  const archive = readArchive(archiveDir, manifestAt(base));
  assert.ok(archive.history.length);
  for (const {record} of archive.history) {
    if (record.status === "withdrawn") continue;
    assert.equal(probe(record).dependencies_intact, true);
    for (const s of record.sources) {
      assert.equal(probe(record, s.id).dependencies_intact, !record.requires.includes(s.id));
    }
  }
});

test("the historical passages and file digests match both real Git revisions", () => {
  const [before, after] = first("hilfe").sources.map(source => {
    const [, rev] = source.revision.match(/^Git ([a-f0-9]{40}) /);
    const file = execFileSync("git", ["show", rev + ":docs/grundtext.md"]);
    assert.equal(sha256(file), source.original_sha256);
    assert.equal(file.toString().split("\n")[26], source.excerpt);
    return rev;
  });
  assert.equal(execFileSync("git", ["rev-parse", after + "^"], {encoding:"utf8"}).trim(), before);
});

test("two statistical vintages and a time trend answer different questions", () => {
  const [old, revised] = first("bevoelkerung").sources.slice(0, 2).map(s => {
    const rows = s.excerpt.split("\n").map(row => row.split(","));
    assert.deepEqual(rows.map(([date]) => date), ["2023-03-31","2023-06-30","2023-09-30","2023-12-31"]);
    return rows.map(([, value]) => Number(value));
  });
  assert.deepEqual(revised.map((n, i) => n - old[i]), [-1234042, -1228038, -1221277, -1213281]);
  assert.deepEqual([old[3]-old[0], revised[3]-revised[0]], [236656, 257417]);
});

test("new version preserves the earlier view, detects stale references and honors withdrawal", t => {
  const dir = fixture(t);
  const a = first("m87");
  const hash = appendRecord(a, dir);
  const next = {...a, version: 2, previous_sha256: hash, recorded_at: "2026-12-16",
    reason: "Synthetic withdrawal", status: "withdrawn"};
  assert.throws(() => appendRecord({...next, previous_sha256: "0".repeat(64)}, dir), /predecessor/);
  appendRecord(next, dir);
  assert.throws(() => appendRecord(next, dir), /next version/);
  assert.throws(() => appendRecord(first("hilfe"), dir), /Backdated/);
  const archive = readArchive(dir);
  assert.equal(asOf(archive.history, "2026-12-14").size, 0);
  assert.deepEqual(asOf(archive.history, "2026-12-15").get("m87"), {record: a, hash});
  assert.deepEqual(asOf(archive.history, "2026-12-16").get("m87").record, next);
  assert.throws(() => probe(archive.latest.get("m87").record), /withdrawn/);
  assert.throws(() => probe(a, "no-such-source"), /origins/);
});

test("changing bytes, recomputing hashes and silently removing entries are distinct checks", t => {
  const dir = fixture(t);
  const record = first("m87");
  const hash = appendRecord(record, dir);
  const sums = join(dir, "SHA256SUMS");
  const prefix = readFileSync(sums, "utf8");
  const file = join(dir, "records", "m87.v1.json");
  const changed = JSON.stringify({...record, claim: "Unannounced change"});
  writeFileSync(file, changed);
  assert.throws(() => readArchive(dir), /Checksum/);
  writeFileSync(sums, prefix.replace(hash, sha256(changed)));
  assert.equal(readArchive(dir).history.length, 1); // A self-consistent rewrite.
  assert.throws(() => readArchive(dir, prefix), /history changed/);
  rmSync(file);
  assert.throws(() => readArchive(dir), /missing/);
  writeFileSync(sums, "");
  assert.throws(() => readArchive(dir, prefix), /history changed/);
  writeFileSync(file, changed);
  assert.throws(() => readArchive(dir), /Unlisted/);
});

test("invalid or untraceable additions fail before writing", t => {
  const dir = fixture(t);
  for (const patch of [{id: "../other"}, {version: 0}, {recorded_at:"2026-02-29"},
    {status:"verified"}, {reason:""}, {requires:["absent"]}, {requires:[]}, {reviewer:"AI"}]) {
    assert.throws(() => appendRecord({...first("m87"), ...patch}, dir));
  }
  for (const patch of [{id:"eht-2018"}, {rights:""}, {url:"file:///etc/hosts"},
    {excerpt:"\ud800"}, {original_sha256:"unknown"}, {retrieved_at:"2026-12-16"}]) {
    const a = first("m87");
    Object.assign(a.sources[0], patch);
    assert.throws(() => appendRecord(a, dir));
  }
  assert.equal(readArchive(dir).history.length, 0);
});

test("CLI lets the reader find a passage and simulate losing it offline", () => {
  const cli = (...args) => execFileSync(process.execPath, ["scripts/vera-archiv.mjs", ...args], {encoding:"utf8"});
  assert.match(cli("find", "Gleichberechtigung"), /grundgesetz/);
  assert.equal(JSON.parse(cli("show", "hilfe", "1")).record.id, "hilfe");
  assert.match(cli("list", "2026-12-15"), /m87/);
  assert.equal(JSON.parse(cli("probe", "bevoelkerung", "revision")).dependencies_intact, false);
});
