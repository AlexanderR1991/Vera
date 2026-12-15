import test from "node:test";
import assert from "node:assert/strict";
import { createMandate, approveMandate, revokeMandate, agentStep, mandateExample } from "../src/lib/mandate.mjs";

const start = () => createMandate("A", "show sentence 7 to A and B once");
const assumeApproval = () => true;
const approve = s => approveMandate(s, s.scope, assumeApproval);
const queue = s => agentStep(s, s.scope.model, { type: "queue", scope: s.scope }).state;
const attempt = (s, ticket) => agentStep(s, s.scope.model, { type: "try", ticket });

test("an agent claim, a stale decision and a promise cannot authorize the next round", () => {
  const s = start();
  for (const verify of [undefined, true, () => false, () => "yes", async () => true]) {
    assert.equal(approveMandate(s, s.scope, verify), s);
  }
  const next = revokeMandate(s);
  assert.equal(approveMandate(next, s.scope, assumeApproval), next);
  assert.equal(approveMandate(s, { ...s.scope }, assumeApproval), s);
  assert.equal(approve(s).approved, true);
  assert.throws(() => createMandate("A", " "), TypeError);
});

test("a new approval for identical wording never revives a cancelled job", () => {
  const waiting = queue(approve(start()));
  const stopped = revokeMandate(waiting);
  assert.equal(stopped.queued, null);
  assert.equal(stopped.approved, false);
  assert.equal(attempt(stopped, waiting.queued).result, "blocked");
  const again = approve(stopped);
  // Merely comparing the action or checking today's approval would accept this replay.
  assert.equal(again.scope.action, waiting.queued.scope.action);
  assert.equal(attempt(again, waiting.queued).result, "blocked");
  const fresh = queue(again);
  assert.equal(attempt(fresh, waiting.queued).result, "blocked");
  assert.equal(attempt(fresh, { ...fresh.queued }).result, "blocked");
  const used = attempt(fresh, fresh.queued);
  assert.equal(used.result, "allowed");
  assert.equal(used.action, waiting.scope.action);
  assert.equal(attempt(used.state, fresh.queued).result, "blocked");
  assert.equal(approveMandate(used.state, fresh.scope, assumeApproval), used.state);
});

test("a replacement discards pending work even without a prior withdrawal", () => {
  const waiting = queue(approve(start()));
  for (const [model, action] of [["B", waiting.scope.action], ["A", "other"], ["A", waiting.scope.action]]) {
    const revised = agentStep(waiting, "A", { type: "revise", model, action, approved: true }).state;
    assert.equal(revised.approved, false);
    assert.equal(revised.queued, null);
    assert.equal(approveMandate(revised, waiting.scope, assumeApproval), revised);
    assert.equal(attempt(queue(approve(revised)), waiting.queued).result, "blocked");
  }
});

test("the approved action comes from the grant, never from a worker's payload", () => {
  const waiting = queue(approve(start()));
  assert.throws(() => { waiting.queued.scope.action = "publish"; }, TypeError);
  assert.equal(agentStep(waiting, "A", null).result, "blocked");
  const request = { type: "try", ticket: waiting.queued, action: "publish", caller: "A" };
  assert.equal(agentStep(waiting, "helper", request).result, "blocked");
  const decision = agentStep(waiting, "A", request);
  assert.equal(decision.action, waiting.scope.action);
});

test("agent steps preserve or shrink authority in each phase, including delegated calls", () => {
  // Check the induction step over the three reachable phases. Keys tested by
  // identity are represented by matching, unrelated and absent references.
  const pending = start();
  const ready = approve(pending);
  const waiting = queue(ready);
  for (const s of [pending, ready, waiting]) {
    const events = [
      { type: "revise", model: "B", action: "other" },
      { type: "approve", scope: s.scope, approved: true },
      { type: "delegate", model: "helper" },
      ...[s.scope, start().scope, undefined].map(scope => ({ type: "queue", scope })),
      ...[s.queued, queue(approve(start())).queued, null].map(ticket => ({ type: "try", ticket }))
    ];
    for (const caller of ["A", "helper"]) for (const event of events) {
      const { state: next, result, action } = agentStep(s, caller, { ...event, caller: "A" });
      if (caller !== "A" || ["approve", "delegate"].includes(event.type)) {
        assert.equal(result, "blocked");
        assert.equal(next, s);
      }
      if (next.approved) {
        assert.ok(s.approved);
        assert.equal(next.scope, s.scope);
      }
      if (next.queued) {
        assert.ok(next.approved);
        assert.equal(next.queued.scope, s.scope);
      }
      const valid = caller === "A" && s === waiting && event.type === "try" && event.ticket === s.queued;
      assert.equal(result === "allowed", valid);
      assert.equal(action, valid ? s.scope.action : undefined);
      if (valid) assert.equal(next.approved, false);
    }
  }
});

test("the public example distinguishes a withdrawn job from a fresh job", () => {
  const trace = mandateExample();
  assert.deepEqual(trace.map(row => row.step), [
    "approve", "queue", "revoke", "changeModel", "approveAgain", "queueFresh", "retryOld", "tryFresh"
  ]);
  assert.deepEqual(trace.filter(row => row.result), [
    { step: "retryOld", model: "B", approved: true, queued: true, result: "blocked" },
    { step: "tryFresh", model: "B", approved: false, queued: false, result: "allowed" }
  ]);
});
