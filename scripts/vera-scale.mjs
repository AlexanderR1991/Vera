import assert from "node:assert/strict";
import {performance} from "node:perf_hooks";
import {createParticipationQueue, restoreParticipationQueue} from "../src/lib/participation-queue.mjs";
import {createCorrectionWave} from "../src/lib/correction-wave.mjs";

// Synthetic, local load probe only: no service, API calls or personal data.
const start = performance.now();
const n = 100_000;
const maxInFlight = 32;
const queue = createParticipationQueue({lanes: ["de", "en"], maxRecords: n + 1, maxInFlight});
for (let i = 0; i < n; i++) queue.submit({id: `support-${i}`, lane: "de", text: "Everyone can register."});
queue.submit({id: "objection", lane: "en", text: "There is a counterexample."});
assert.throws(() => queue.submit({id: "overflow", lane: "en", text: "Not admitted."}), /capacity/);
const batch = Array.from({length: maxInFlight}, () => queue.next());
assert.equal(queue.next(), null);
assert.equal(batch[1].id, "objection");
const acceptedAt = performance.now();

const checkpoint = JSON.stringify(queue.checkpoint());
const restored = restoreParticipationQueue(JSON.parse(checkpoint));
assert.deepEqual(restored.stats(), queue.stats());
const old = batch[1];
restored.retry(old.id, {round: old.round, reason: "Synthetic worker failure"});
// A retried entry rejoins the rotation; it does not jump an active lane.
const intervening = restored.next();
assert.notEqual(intervening.id, old.id);
restored.complete(intervening.id, {round: intervening.round, outcome: "recorded", reason: "Synthetic submission"});
const fresh = restored.next();
assert.equal(fresh.id, old.id);
assert.equal(fresh.round, old.round + 1);
const result = {outcome: "objection", reason: "Counterexample stipulated by fixture"};
assert.throws(() => restored.complete(old.id, {...result, round: old.round}), /Stale/);
restored.complete(fresh.id, {...result, round: fresh.round});
for (const item of batch.filter(item => item.id !== old.id)) {
  restored.complete(item.id, {round: item.round, outcome: "recorded", reason: "Synthetic submission"});
}
for (let item = restored.next(); item; item = restored.next()) {
  restored.complete(item.id, {round: item.round, outcome: "recorded", reason: "Synthetic submission"});
}
const drainedAt = performance.now();
assert.equal(restored.stats().completed, n + 1);
assert.equal(restored.stats().pending + restored.stats().inFlight, 0);

// Existing correction engine; independent synthetic branches and one fanout.
const branches = 10_000;
const facts = ["source", ...Array.from({length: branches}, (_, i) => `other-${i}`)];
const rules = Array.from({length: branches}, (_, i) => ({
  id: `rule-${i}`, premises: i < 10 ? ["source"] : [`other-${i}`], conclusion: `claim-${i}`
}));
rules.push({id: "alternative", premises: ["other-0"], conclusion: "claim-0"});
const wave = createCorrectionWave({facts, rules});
const waveResult = wave.revise({removeFacts: ["source"]});
const baseline = createCorrectionWave({facts: facts.filter(id => id !== "source"), rules});
for (let i = 0; i < branches; i++) assert.equal(wave.has(`claim-${i}`), baseline.has(`claim-${i}`));
assert.equal(waveResult.affected.length, 11);
assert.equal(waveResult.lost.length, 10); // source + nine dependent claims
assert.equal(wave.has("claim-0"), true); // independent stipulated route
const end = performance.now();

console.log(JSON.stringify({
  synthetic: true, publication: false,
  admission: {accepted: n + 1, rejected: 1, maxInFlight, rareObjectionAssignment: 2, fifoBaselineAssignment: n + 1},
  recovery: {checkpointBytes: Buffer.byteLength(checkpoint), staleResponseRejected: true, freshRound: fresh.round, ...restored.stats()},
  correction: {conclusions: branches, affectedNodes: waveResult.affected.length, lostNodes: waveResult.lost.length, alternativeSurvives: wave.has("claim-0"), matchedFullRebuild: true},
  localTimingMs: {admitAndAssign: Math.round(acceptedAt - start), replayRetryDrain: Math.round(drainedAt - acceptedAt), correctionAndComparison: Math.round(end - drainedAt)},
  limitations: "In-memory, serialized synthetic workload; timings vary. No network, durable store, model, authenticated review or human efficacy test."
}, null, 2));
