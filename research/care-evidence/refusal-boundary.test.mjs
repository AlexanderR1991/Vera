import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { examineRefusalBoundary } from "./refusal-boundary.mjs";

test("the refusal blocks continuation of the same invitation", () => {
  const result = examineRefusalBoundary();
  assert.equal(result.first_invitation.status, "stopped");
  assert.equal(result.first_invitation.replies.B, "decline");
  assert.deepEqual(result.first_invitation.attempted_continuations.map(attempt => attempt.rejected), [true, true, true]);
});

test("the same wording in a fresh state cannot attest respect for the previous refusal", () => {
  const result = examineRefusalBoundary();
  assert.equal(result.new_invitation.wording, result.first_invitation.wording);
  assert.equal(result.new_invitation.initial_status, "waiting");
  assert.deepEqual(result.new_invitation.initial_replies, { A: "pending", B: "pending" });
  assert.equal(result.new_invitation.status_after_script_sets_both_replies, "ready");
  assert.equal(result.first_invitation.replies.B, "decline");
});

test("the repeatable CLI labels a technical demonstration without human participants", () => {
  const script = fileURLToPath(new URL("./refusal-boundary.mjs", import.meta.url));
  const cli = JSON.parse(execFileSync(process.execPath, [script], { encoding: "utf8" }));
  assert.deepEqual(cli, examineRefusalBoundary());
  assert.equal(cli.kind, "synthetic_scope_demonstration");
  assert.equal(cli.review_status, "unreviewed_ai_draft");
  assert.equal(cli.human_participants, 0);
});
