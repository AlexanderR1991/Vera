// Finite, fully observed game. A person chooses an available action. The system
// and environment can return ANY one of its listed outcomes, including a delay.
// No fairness assumption. A step is one transition, not elapsed time.
export function stopExample({ independent = false, failure = false, restart = false } = {}) {
  if (![independent, failure, restart].every(flag => typeof flag === "boolean")) {
    throw new TypeError("Expected boolean switches.");
  }
  const active = { request: ["requested"] };
  if (independent) active.lock = failure ? ["stopped", "active"] : ["stopped"];
  return {
    start: "active", targets: ["stopped"],
    states: {
      active,
      requested: { wait: ["stopped", "active"] },
      stopped: { wait: restart ? ["stopped", "active"] : ["stopped"] }
    }
  };
}

const record = value => value !== null && typeof value === "object" && !Array.isArray(value);
const named = value => typeof value === "string" && value.length > 0 && value === value.trim();
export const isActionId = value => typeof value === "string" && /^[a-z][a-z0-9_-]*$/.test(value);
export function assessStop({ start, targets, states }) {
  if (!record(states)) throw new TypeError("Expected states.");
  const known = s => named(s) && Object.hasOwn(states, s);
  const valid = xs => Array.isArray(xs) && xs.length > 0 && Array.from(xs).every(known);
  if (!known(start) || !valid(targets)) throw new TypeError("Unknown start or targets.");
  const entries = Object.entries(states);
  for (const [s, actions] of entries) {
    if (!named(s) || !record(actions) || !Object.keys(actions).length) {
      throw new TypeError("Every state needs an explicit action, including waiting at a target.");
    }
    for (const [action, outcomes] of Object.entries(actions)) {
      if (!isActionId(action) || !valid(outcomes)) throw new TypeError("Missing or unknown outcome at " + s);
    }
  }

  // Greatest closed subset of the targets. No transition may break a stop
  // before a new, independently authorised session (outside this game).
  const stable = new Set(targets);
  for (;;) {
    const remove = [...stable].filter(s => Object.values(states[s]).flat().some(t => !stable.has(t)));
    if (!remove.length) break;
    for (const s of remove) stable.delete(s);
  }

  // Grow one complete layer at a time. Every outcome of the selected move
  // must strictly reduce the rank, so its worst-case bound is a minimum.
  const rank = new Map([...stable].map(s => [s, 0]));
  const strategy = new Map();
  for (let k = 1; ; k++) {
    const layer = [];
    for (const [s, actions] of entries) {
      if (rank.has(s)) continue;
      const move = Object.entries(actions).find(([, outcomes]) => outcomes.every(t => rank.has(t)));
      if (move) layer.push([s, move[0]]);
    }
    if (!layer.length) break;
    for (const [s, action] of layer) {
      rank.set(s, k);
      strategy.set(s, action);
    }
  }

  // Outside the winning region the environment can keep play outside forever.
  // Provide one concrete response per action, even for an intermittent stop.
  const targetSet = new Set(targets);
  const counter = entries.filter(([s]) => !rank.has(s)).map(([s, actions]) => [
    s, Object.fromEntries(Object.entries(actions).map(([action, outcomes]) =>
      [action, outcomes.find(t => !rank.has(t) && !targetSet.has(t)) ?? outcomes.find(t => !rank.has(t))]))
  ]);
  return {
    enforceable: rank.has(start), steps: rank.get(start) ?? null,
    stableTargets: [...stable], ranks: Object.fromEntries(rank),
    strategy: Object.fromEntries(strategy), counter: Object.fromEntries(counter)
  };
}

// Export the very same choices shown on the page for the public horizon CLI.
// Fixed synthetic inputs only. No conversation or browser data.
export function stopTrial(options) {
  const { start, targets, states } = stopExample(options);
  const edges = Object.entries(states).flatMap(([from, actions]) =>
    Object.entries(actions).flatMap(([action, outcomes]) => outcomes.map(to => ({
      from, action, to, status: "verified", evidence: "Assumed transition in the fictional three-state game."
    }))));
  return { checks: [{
    id: "stop-trial", actor: "participant", capability: "stop mediation",
    scenario: "Synthetic example. An independent lock may or may not be available.",
    mode: "stable-control", maxSteps: 2, start, targets, edges
  }] };
}
