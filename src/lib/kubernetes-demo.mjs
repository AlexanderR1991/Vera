// Fixed teaching cases. Run the existing source check at build time.
// The Pod outcomes and deliveries below are hypothetical, never cluster telemetry.
import {timetable} from "./source-examples.mjs";
import {traceSources} from "./source-trace.mjs";

export const jobName = "vera-bus-017";
export const deadline = 60;
export const jobTemplate = `apiVersion: batch/v1
kind: Job
metadata:
  name: ${jobName}
spec:
  completions: 1
  parallelism: 1
  backoffLimit: 1
  activeDeadlineSeconds: ${deadline}
  template:
    spec:
      restartPolicy: Never
      automountServiceAccountToken: false
      containers:
        - name: probe
          image: "example.invalid/vera@sha256:<digest>"
          command: ["node"]
          args: ["scripts/quellenprobe.mjs", "bus"]
          resources:
            requests: {cpu: 100m, memory: 64Mi}
            limits: {cpu: 500m, memory: 128Mi}`;

// Model a serial collector for ONE mission. Never merge differing output.
// Byte equality works here because this exact CLI has deterministic JSON output.
export function collectDraft(outputs) {
  const versions = new Set(outputs);
  if (versions.size > 1) return {state:"divergent", draft:null};
  if (!versions.size) return {state:"empty", draft:null};
  return {state:"draft", draft:JSON.parse(outputs[0])};
}

export const scenarios = [
  {id:"normal", pods:["Succeeded"]},
  {id:"retry", pods:["Failed","Succeeded"]},
  {id:"deadline", pods:["DeadlineExceeded"]}
].map(({id,pods}) => {
  // The failed first attempt exits after delivering its output. The timed-out
  // attempt is deliberately a different case, stopped before producing output.
  const deliveries = pods.filter(p => p !== "DeadlineExceeded")
    .map(() => JSON.stringify(traceSources(timetable())));
  const {state,draft} = collectDraft(deliveries);
  if (state === "divergent" || (draft && draft.status !== "conflict"))
    throw new Error("Review the bus example and the illustrated result");
  return {id, pods, writes:deliveries.length, draft,
    condition:pods.includes("Succeeded") ? "Complete" : "Failed"};
});
