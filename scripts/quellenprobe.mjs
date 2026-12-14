import { readFileSync } from "node:fs";
import { attribution, timetable } from "../src/lib/source-examples.mjs";
import { traceSources } from "../src/lib/source-trace.mjs";

const demos = new Map([
  ["left", attribution("left")], ["right", attribution("right")],
  ["bus", timetable()], ["revision", timetable(true)]
]);
const [which="bus", action=null, ...extra] = process.argv.slice(2);
try {
  if (extra.length || !(demos.has(which) || which === "-")) {
    throw new Error("Usage: node scripts/quellenprobe.mjs [left|right|bus|revision|-] [--input|ORIGIN]");
  }
  const input = which === "-" ? JSON.parse(readFileSync(0, "utf8")) : demos.get(which);
  const output = action === "--input" ? (traceSources(input), input) : traceSources(input, action);
  console.log(JSON.stringify(output, null, 2));
} catch (error) {
  console.error(error instanceof SyntaxError ? "Invalid JSON" : error.message);
  process.exitCode = 1;
}
