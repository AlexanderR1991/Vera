// Local, serialized intake for draft review. No external I/O or authorization.
const nonblank = value => typeof value === "string" && value.trim().length > 0;
const positive = value => Number.isSafeInteger(value) && value > 0;
const defaults = {maxRecords: 100_001, maxInFlight: 32, maxText: 20_000};
const bounded = (value, limit) => nonblank(value) && value.length <= limit;

function snapshot(record) {
  return {...record, history: record.history.map(event => ({...event}))};
}

export function createParticipationQueue({
  lanes = ["default"], maxRecords = defaults.maxRecords,
  maxInFlight = defaults.maxInFlight, maxText = defaults.maxText
} = {}) {
  if (!Array.isArray(lanes) || !lanes.length || !Array.from(lanes).every(lane => bounded(lane, 160)) || new Set(lanes).size !== lanes.length) {
    throw new TypeError("Review lanes must be unique nonblank strings");
  }
  if (![maxRecords, maxInFlight, maxText].every(positive)) throw new TypeError("Limits must be positive safe integers");

  const config = {lanes: [...lanes], maxRecords, maxInFlight, maxText};
  const queues = new Map(lanes.map(lane => [lane, {ids: [], offset: 0}]));
  const active = new Set();
  const records = new Map();
  const journal = [];
  let inFlight = 0;
  let completed = 0;
  let pending = 0;

  function enqueue(record) {
    queues.get(record.lane).ids.push(record.id);
    active.add(record.lane);
    pending++;
  }

  function submit({id, lane = "default", text} = {}) {
    if (!bounded(id, 160) || !bounded(text, maxText) || !queues.has(lane)) {
      throw new TypeError("Submission needs an ID, text, and a configured review lane within configured limits");
    }
    const previous = records.get(id);
    if (previous) {
      if (previous.lane !== lane || previous.text !== text) throw new Error("Conflicting submission ID");
      return snapshot(previous);
    }
    // Never evict an admitted receipt to make space. Rejection is not admission.
    if (records.size >= maxRecords) throw new Error("Admission capacity reached; not accepted");

    const record = {id, lane, text, status: "pending", round: 0, history: []};
    records.set(id, record);
    enqueue(record);
    journal.push({type: "submit", id, lane, text});
    return snapshot(record);
  }

  function next() {
    if (inFlight >= maxInFlight) return null;
    const {value: lane, done} = active.values().next();
    if (done) return null;

    // Rotate among backlogged lanes, taking one FIFO entry per turn.
    const queue = queues.get(lane);
    const record = records.get(queue.ids[queue.offset]);
    if (record.round === Number.MAX_SAFE_INTEGER) throw new Error("Review round exhausted");
    queue.offset++;
    active.delete(lane);
    if (queue.offset < queue.ids.length) active.add(lane);
    if (queue.offset * 2 >= queue.ids.length) {
      queue.ids = queue.ids.slice(queue.offset);
      queue.offset = 0;
    }

    pending--;
    inFlight++;
    record.round++;
    record.status = "reviewing";
    journal.push({type: "assign", id: record.id, round: record.round});
    return snapshot(record);
  }

  function current(id, round) {
    const record = records.get(id);
    if (record?.status !== "reviewing") throw new Error("Submission must be reviewing");
    if (!positive(round) || round !== record.round) throw new Error("Stale or missing review round");
    return record;
  }

  function complete(id, {round, outcome, reason} = {}) {
    const record = current(id, round);
    if (!bounded(outcome, 160) || !bounded(reason, maxText)) throw new TypeError("Review needs an outcome and a reason within configured limits");

    record.history.push({type: "completed", round, outcome, reason});
    record.status = "completed";
    inFlight--;
    completed++;
    journal.push({type: "complete", id, round, outcome, reason});
    return snapshot(record);
  }

  function appeal(id, reason) {
    const record = records.get(id);
    if (record?.status !== "completed") throw new Error("Submission must be completed");
    if (!bounded(reason, maxText)) throw new TypeError("Appeal needs a reason within configured limits");

    record.history.push({type: "appealed", round: record.round, reason});
    record.status = "pending";
    completed--;
    enqueue(record);
    journal.push({type: "appeal", id, reason});
    return snapshot(record);
  }

  // A trusted host explicitly abandons a current assignment. The next one has
  // a fresh round even if its text and eventual answer are unchanged.
  function retry(id, {round, reason} = {}) {
    const record = current(id, round);
    if (!bounded(reason, maxText)) throw new TypeError("Retry needs a reason within configured limits");
    record.history.push({type: "retried", round, reason});
    record.status = "pending";
    inFlight--;
    enqueue(record);
    journal.push({type: "retry", id, round, reason});
    return snapshot(record);
  }

  function get(id) {
    const record = records.get(id);
    return record ? snapshot(record) : null;
  }

  function stats() {
    return {accepted: records.size, pending, inFlight, completed,
      admissionFull: records.size >= maxRecords, workersFull: inFlight >= maxInFlight};
  }

  // This is an in-memory replay export, NOT an atomic or authenticated backup.
  function checkpoint() {
    return {version: 1, config: {...config, lanes: [...config.lanes]}, events: journal.map(event => ({...event}))};
  }

  return {submit, next, complete, appeal, retry, get, stats, checkpoint};
}

// Replay a trusted complete checkpoint from the same serialized host. Never
// accept checkpoints from workers; no authenticity or rollback protection.
export function restoreParticipationQueue(input) {
  if (input?.version !== 1 || !input.config || !Array.isArray(input.events)) throw new TypeError("Invalid queue checkpoint");
  const queue = createParticipationQueue(input.config);
  for (const event of input.events) {
    switch (event?.type) {
      case "submit": queue.submit(event); break;
      case "assign": {
        const assignment = queue.next();
        if (!assignment || assignment.id !== event.id || assignment.round !== event.round) throw new Error("Checkpoint assignment mismatch");
        break;
      }
      case "complete": queue.complete(event.id, event); break;
      case "appeal": queue.appeal(event.id, event.reason); break;
      case "retry": queue.retry(event.id, event); break;
      default: throw new Error("Unknown checkpoint event");
    }
  }
  // Reject duplicate/no-op events and noncanonical event payloads rather than
  // silently ignoring them. This is consistency, not a signature.
  const rebuilt = queue.checkpoint();
  if (JSON.stringify(rebuilt) !== JSON.stringify(input)) throw new Error("Checkpoint is not canonical");
  return queue;
}
