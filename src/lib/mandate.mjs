// One reviewed action, one model instance, at most one waiting job. No I/O.
// Assumptions: a host keeps the latest state, serializes steps, identifies the
// caller independently of event data and checks all required human approvals.
// Object identity distinguishes rounds in this local model. It cannot authenticate
// a person, prevent rollback of a host or stop effects already committed.
export function createMandate(model, action) {
  if (![model, action].every(value => typeof value === "string" && value.trim())) {
    throw new TypeError("Specify the model instance and the exact action.");
  }
  const scope = Object.freeze({ model, action });
  return Object.freeze({ scope, approved: false, queued: null });
}

// Separate from the agent's input channel. Even an unchanged proposal needs a
// fresh review after withdrawal, replacement or use.
export function approveMandate(state, reviewedScope, verify) {
  if (state.approved || state.scope !== reviewedScope ||
      typeof verify !== "function" || verify(reviewedScope) !== true) return state;
  return Object.freeze({ ...state, approved: true });
}

export function revokeMandate(state) {
  return createMandate(state.scope.model, state.scope.action);
}

export function agentStep(state, caller, event) {
  const blocked = { state, result: "blocked" };
  if (caller !== state.scope.model || !event || typeof event !== "object") return blocked;
  if (event.type === "revise") {
    return { state: createMandate(event.model, event.action), result: null };
  }
  if (!state.approved) return blocked;
  if (event.type === "queue" && event.scope === state.scope && !state.queued) {
    const queued = Object.freeze({ scope: state.scope });
    return { state: Object.freeze({ ...state, queued }), result: null };
  }
  if (event.type === "try" && state.queued && event.ticket === state.queued) {
    // The only eligible action comes from the current grant. Consume it here.
    return { state: revokeMandate(state), result: "allowed", action: state.scope.action };
  }
  return blocked;
}

export function mandateExample() {
  const rows = [];
  const sentence = "show-agreed-sentence-once";
  let state = createMandate("A", sentence);
  const assumeApproval = () => true; // Fictional input for this example only.
  function record(step, next, result = null) {
    state = next;
    rows.push({ step, model: state.scope.model, approved: state.approved, queued: !!state.queued, result });
  }
  function agent(step, event) {
    const next = agentStep(state, state.scope.model, event);
    record(step, next.state, next.result);
  }
  record("approve", approveMandate(state, state.scope, assumeApproval));
  agent("queue", { type: "queue", scope: state.scope });
  const old = state.queued;
  record("revoke", revokeMandate(state));
  agent("changeModel", { type: "revise", model: "B", action: sentence });
  record("approveAgain", approveMandate(state, state.scope, assumeApproval));
  agent("queueFresh", { type: "queue", scope: state.scope });
  agent("retryOld", { type: "try", ticket: old });
  agent("tryFresh", { type: "try", ticket: state.queued });
  return rows;
}
