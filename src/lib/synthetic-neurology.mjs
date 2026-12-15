// Abstract state machine: one synthetic pulse, no biological units or measurements.
export function signalTrace({feedback = false, inhibition = false} = {}) {
  const values = [3];
  for (let step = 1; step <= 6; step++) {
    const last = values.at(-1);
    values.push(Math.max(0, last - 1 + (feedback && last > 0 ? 1 : 0) - (inhibition ? 1 : 0)));
  }
  return values;
}

// A second experiment. Distinct from the single-node rule above, each node
// splits its activity equally between two outgoing paths. It never copies it.
export const ringSize = 24;
export const ringEdges = Object.freeze(Array.from({length: ringSize}, (_, source) =>
  [1, 6].map(jump => Object.freeze({
    source, jump, target: (source + jump) % ringSize, returns: source + jump >= ringSize,
  }))
).flat());

// At any given step all surviving paths carry the same share. Count paths
// exactly (at most 2^24) instead of storing millions of individual histories.
export function ringTrace({feedback = true, inhibition = false} = {}) {
  const edges = feedback ? ringEdges : ringEdges.filter(edge => !edge.returns);
  const trace = [];
  let paths = Array(ringSize).fill(0);
  paths[0] = 1;
  let share = 3;
  for (let step = 0; step <= ringSize; step++) {
    const count = paths.reduce((sum, n) => sum + n, 0);
    trace.push({step, count, pathCounts:paths, total: count * share, activity: paths.map(n => n * share)});
    if (step === ringSize) break;
    const next = Array(ringSize).fill(0);
    for (const {source, target} of edges) next[target] += paths[source];
    paths = next;
    share *= (inhibition ? 0.75 : 1) / 2;
  }
  return trace;
}

// Shared by the static SVG and its interactive updates. Dot area is linear
// in activity. The surrounding glow and fibres are qualitative cues only.
export function ringMark(activity) {
  const light = Math.min(1, Math.sqrt(activity / 0.32));
  return {radius: 25 * Math.sqrt(activity / 3), glow: 50 * Math.sqrt(light), opacity: 0.2 + 0.73 * light};
}
