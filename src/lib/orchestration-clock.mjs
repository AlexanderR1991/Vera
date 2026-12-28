import {readFileSync} from "node:fs";
import {load} from "js-yaml";

// Only daily UTC schedules with a fixed minute and a single or stepped hour
// fit this clock. Surface changes in CI instead of plotting a misleading day.
export function dailyMinutes(schedule) {
  if (!Array.isArray(schedule) || !schedule.length) throw new Error("Missing daily schedule");
  const minutes = new Set();
  for (const {cron, timezone = "UTC"} of schedule) {
    const match = /^(\d{1,2})\s+(?:(\d{1,2})|\*\/(\d{1,2}))\s+\*\s+\*\s+\*$/.exec(cron);
    const minute = Number(match?.[1]);
    const start = Number(match?.[2] ?? 0);
    const step = Number(match?.[3] ?? 24);
    if (!match || timezone !== "UTC" || minute > 59 || start > 23 || !step || step > 24) {
      throw new Error(`Unsupported daily schedule: ${cron} (${timezone})`);
    }
    for (let hour = start; hour < 24; hour += step) minutes.add(hour * 60 + minute);
  }
  return [...minutes].sort((a, b) => a - b);
}

export function workflowClock() {
  return ["wahrheitsschwarm", "angriffsschwarm", "weltbeobachtung", "pages"].map(id => {
    const path = `.github/workflows/${id}.yml`;
    const workflow = load(readFileSync(path, "utf8"));
    return {id, path, minutes: dailyMinutes(workflow.on.schedule)};
  });
}
