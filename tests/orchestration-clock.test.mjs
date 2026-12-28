import test from "node:test";
import assert from "node:assert/strict";
import {dailyMinutes, workflowClock} from "../src/lib/orchestration-clock.mjs";

test("the clock reads the four workflow schedules as UTC minutes after midnight", () => {
  const expected = {
    wahrheitsschwarm: [17, 377, 737, 1097],
    angriffsschwarm: [213],
    weltbeobachtung: [337],
    pages: [23, 263, 503, 743, 983, 1223]
  };
  assert.deepEqual(workflowClock(), Object.entries(expected).map(([id, minutes]) =>
    ({id, path: `.github/workflows/${id}.yml`, minutes})));
});

test("daily start times are distinct and in chronological order", () => {
  const rules = ["59 23 * * *", "2 */8 * * *", "2 8 * * *"];
  assert.deepEqual(dailyMinutes(rules.map(cron => ({cron}))), [2, 482, 962, 1439]);
});

test("unsupported schedules cannot silently produce UTC marks", () => {
  for (const cron of ["0 1 * * 2", "60 3 * * *", "0 24 * * *", "0 */0 * * *"]) {
    assert.throws(() => dailyMinutes([{cron}]), /Unsupported/);
  }
  assert.throws(() => dailyMinutes([{cron:"0 1 * * *", timezone:"Europe/Berlin"}]), /Unsupported/);
  assert.throws(() => dailyMinutes([]), /Missing/);
});
