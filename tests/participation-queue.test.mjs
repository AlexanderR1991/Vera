import test from "node:test";
import assert from "node:assert/strict";
import {createParticipationQueue, restoreParticipationQueue} from "../src/lib/participation-queue.mjs";

test("exact replays keep one receipt while identical texts with different IDs stay separate", () => {
  const queue = createParticipationQueue();
  const input = {id: "first", text: "  Zustimmung.\n"};
  const receipt = queue.submit(input);
  assert.equal(receipt.status, "pending");
  assert.equal(receipt.text, input.text);
  assert.deepEqual(queue.submit(input), receipt);
  assert.equal(queue.submit({...input, id: "second"}).id, "second");
  assert.throws(() => queue.submit({...input, text: "Another contribution"}), /Conflicting/);
  assert.throws(() => queue.submit({...input, lane: "unknown"}), /configured review lane/);

  assert.equal(queue.next().id, "first");
  assert.equal(queue.submit(input).status, "reviewing");
  assert.equal(queue.next().id, "second");
  assert.equal(queue.next(), null);
});

test("a rare language gets its next turn even behind 10,000 similar submissions", () => {
  const queue = createParticipationQueue({lanes: ["de", "pl"], maxInFlight: 10_001});
  for (let index = 0; index < 10_000; index++) {
    queue.submit({id: `support-${index}`, lane: "de", text: "Alle können teilnehmen."});
  }
  queue.submit({id: "objection", lane: "pl", text: "Nie mogę wziąć udziału bez telefonu."});

  assert.equal(queue.next().id, "support-0");
  assert.equal(queue.next().id, "objection");
  const reviewed = queue.complete("objection", {round: 1, outcome: "objection", reason: "Access requirement disputed"});
  assert.equal(reviewed.status, "completed");
  assert.deepEqual(reviewed.history, [{type: "completed", round: 1, outcome: "objection", reason: "Access requirement disputed"}]);

  // When the Polish lane is empty, German submissions can use each remaining turn.
  for (let index = 1; index < 10_000; index++) {
    assert.equal(queue.next().id, `support-${index}`);
  }
  assert.equal(queue.next(), null);
});

test("an appeal requeues the original at the back of its lane and preserves review history", () => {
  const queue = createParticipationQueue();
  queue.submit({id: "a", text: "I have a specific objection."});
  queue.submit({id: "b", text: "Another contribution"});
  assert.throws(() => queue.appeal("a", "Reason"), /must be completed/);
  assert.throws(() => queue.complete("a", {round: 1, outcome: "grouped", reason: "Reason"}), /must be reviewing/);

  assert.equal(queue.next().id, "a");
  assert.throws(() => queue.complete("a", {round: 1, outcome: "grouped", reason: " "}), /needs an outcome and a reason/);
  const originalReview = queue.complete("a", {round: 1, outcome: "grouped", reason: "Looks like an existing entry"});
  originalReview.history[0].reason = "Changed by caller";
  assert.equal(queue.appeal("a", "The scope is different").status, "pending");
  assert.throws(() => queue.appeal("a", "Duplicate appeal"), /must be completed/);
  assert.equal(queue.next().id, "b");
  assert.equal(queue.next().id, "a");
  queue.complete("a", {round: 2, outcome: "unresolved", reason: "Scope needs clarification"});

  assert.deepEqual(queue.get("a"), {
    id: "a", lane: "default", text: "I have a specific objection.", status: "completed", round: 2,
    history: [
      {type: "completed", round: 1, outcome: "grouped", reason: "Looks like an existing entry"},
      {type: "appealed", round: 1, reason: "The scope is different"},
      {type: "completed", round: 2, outcome: "unresolved", reason: "Scope needs clarification"}
    ]
  });
  assert.equal(queue.get("unknown"), null);
});

test("late answers cannot close a new round, even with identical result", () => {
  const queue = createParticipationQueue({maxInFlight: 1});
  queue.submit({id: "a", text: "One objection"});
  const first = queue.next();
  const answer = {round: first.round, outcome: "unresolved", reason: "Still unclear"};
  queue.complete("a", answer);
  queue.appeal("a", "Recheck the source");
  assert.equal(queue.next().round, 2);
  assert.throws(() => queue.complete("a", answer), /Stale/);
  assert.throws(() => queue.complete("a", {outcome: "x", reason: "y"}), /round/);
  assert.equal(queue.get("a").status, "reviewing");
  assert.equal(queue.get("a").history.length, 2);
  queue.complete("a", {...answer, round: 2});
  assert.equal(queue.get("a").status, "completed");
});

test("checkpoint replay preserves rotating lanes, active assignments, retries and receipts", () => {
  const queue = createParticipationQueue({lanes: ["de", "en"], maxInFlight: 1});
  queue.submit({id: "a", lane: "de", text: "A"});
  queue.submit({id: "b", lane: "en", text: "B"});
  queue.submit({id: "c", lane: "de", text: "C"});
  const first = queue.next();
  const saved = JSON.parse(JSON.stringify(queue.checkpoint()));
  const recovered = restoreParticipationQueue(saved);
  assert.deepEqual(recovered.stats(), queue.stats());
  assert.deepEqual(recovered.get("a"), first);
  assert.equal(recovered.next(), null);
  const answer = {round: first.round, outcome: "open", reason: "Review"};
  recovered.retry("a", {round: first.round, reason: "Worker stopped"});
  assert.equal(recovered.next().id, "b");
  recovered.complete("b", answer);
  assert.equal(recovered.next().id, "c");
  recovered.complete("c", answer);
  const next = recovered.next();
  assert.equal(next.id, "a");
  assert.equal(next.round, 2);
  assert.throws(() => recovered.complete("a", answer), /Stale/);
  const twice = restoreParticipationQueue(recovered.checkpoint());
  twice.complete("a", {...answer, round: 2});
  assert.deepEqual(twice.stats(), {accepted: 3, pending: 0, inFlight: 0, completed: 3, admissionFull: false, workersFull: false});
  assert.equal(twice.get("a").history[0].type, "retried");
  assert.deepEqual(queue.get("a"), first);
  assert.deepEqual(restoreParticipationQueue(twice.checkpoint()).checkpoint(), twice.checkpoint());
});

test("explicit backpressure rejects new receipts without losing previously accepted ones", () => {
  const queue = createParticipationQueue({maxRecords: 2, maxInFlight: 1, maxText: 8});
  const input = {id: "a", text: "A"};
  queue.submit(input);
  queue.submit({id: "b", text: "B"});
  assert.throws(() => queue.submit({id: "c", text: "C"}), /not accepted/);
  assert.deepEqual(queue.submit(input), queue.get("a"));
  assert.equal(queue.get("c"), null);
  assert.equal(queue.next().id, "a");
  assert.equal(queue.next(), null);
  assert.equal(queue.stats().pending, 1);
  assert.equal(queue.stats().workersFull, true);
  assert.equal(queue.stats().admissionFull, true);
  assert.throws(() => queue.complete("a", {round: 1, outcome: "ok", reason: "too long!"}), /limits/);
  queue.complete("a", {round: 1, outcome: "open", reason: "reason"});
  assert.equal(queue.next().id, "b");
  assert.deepEqual(queue.stats(), {accepted: 2, pending: 0, inFlight: 1, completed: 1, admissionFull: true, workersFull: true});
});

test("replay rejects changed assignment, missing fields, duplicate event and unknown event", () => {
  const queue = createParticipationQueue();
  queue.submit({id: "a", text: "A"});
  queue.next();
  const one = queue.checkpoint();
  one.events[1].round = 2;
  assert.throws(() => restoreParticipationQueue(one), /mismatch/);
  const two = queue.checkpoint();
  delete two.events[0].text;
  assert.throws(() => restoreParticipationQueue(two), /Submission/);
  const three = queue.checkpoint();
  three.events.push(three.events[0]);
  assert.throws(() => restoreParticipationQueue(three), /canonical/);
  const four = queue.checkpoint();
  four.events.push({type: "publish"});
  assert.throws(() => restoreParticipationQueue(four), /Unknown/);
  assert.equal(queue.get("a").round, 1);
});

test("many mixed review cycles conserve all accepted receipts and replay exactly", () => {
  const queue = createParticipationQueue({lanes: ["de", "en"], maxInFlight: 4, maxRecords: 500});
  for (let i = 0; i < 500; i++) queue.submit({id: String(i), lane: i % 2 ? "en" : "de", text: "Synthetic"});
  const check = () => {
    const stats = queue.stats();
    assert.equal(stats.accepted, stats.pending + stats.inFlight + stats.completed);
    assert.ok(stats.inFlight <= 4);
  };
  for (let i = 0; i < 500; i++) {
    const item = queue.next();
    assert.ok(item);
    queue.complete(item.id, {round: item.round, outcome: "open", reason: "Synthetic"});
    if (i % 5 === 0) queue.appeal(item.id, "Revisit");
    check();
  }
  for (let item = queue.next(); item; item = queue.next()) {
    queue.complete(item.id, {round: item.round, outcome: "open", reason: "Synthetic"});
    check();
  }
  const recovered = restoreParticipationQueue(queue.checkpoint());
  assert.deepEqual(recovered.stats(), queue.stats());
  for (let i = 0; i < 500; i++) assert.deepEqual(recovered.get(String(i)), queue.get(String(i)));
  assert.equal(recovered.stats().completed, 500);
});
