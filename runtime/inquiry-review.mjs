import { createHash } from "node:crypto";
import { isDeepStrictEqual as equal } from "node:util";
import { addEntityDraft, entityLimits, inspectEntityRecord } from "../src/lib/entity-core.mjs";
import { createInquiryDraftRecord, inquiryLedger } from "./recorded-inquiry.mjs";
import { createGitProjectSource } from "./project-source.mjs";

const kind = "vera-inquiry-review-v1";
const text = (value, limit) => typeof value === "string" && value.trim() && value.length <= limit;
const requireMatch = (ok, message = "Inconsistent local review.") => {
  if (!ok) throw new Error(message);
};

// Identifies the base inquiry, independent of JSON key order. Anyone can
// recompute it. It does not sign the answer, identify a person or attest time.
function baseId(source) {
  const {revision, language, at, model, question, answer, search} = source;
  const fields = [revision, language, at, model.provider, model.model, model.reported,
    question, answer, search.state, search.term, search.gap];
  return "ASK-" + createHash("sha256").update(JSON.stringify(fields)).digest("hex");
}

function envelope(source, record, counterchecks = []) {
  return { kind, source, record, ...(counterchecks.length ? {counterchecks} : {}), summary: inspectEntityRecord(record),
    authority: { publish: false, humanDecision: false, updateWeights: false } };
}

// The question and raw answer are retained, but the system prompt, earlier
// chat and hidden provider fields do not belong on a counter-reader's sheet.
export function createInquiryReview({root, language, draft, searchEnabled = true, at = new Date().toISOString()}) {
  const trace = draft?.trace;
  const searched = trace?.[1];
  requireMatch(Array.isArray(trace) && (trace.length === 1 ||
    (trace.length === 3 && searched?.kind === "project-search" && searchEnabled)) &&
    [trace[0], trace.at(-1)].every(step => step?.kind === "generation" && step.finishReason === "stop"),
    "Expected a completed inquiry with at most one enabled search.");
  const source = {
    revision: draft.revision, language, at,
    model: {provider: draft.model?.provider, model: draft.model?.model, reported: draft.model?.reported ?? null},
    question: draft.messages?.findLast(m => m.role === "user")?.content, answer: draft.message?.content,
    search: searched ? { state: "searched", term: searched.term, gap: searched.gap }
      : { state: searchEnabled ? "unused" : "disabled" }
  };
  const {record} = createInquiryDraftRecord({ id: baseId(source), draft, lang: language, at });
  const result = envelope(source, record);
  replayInquiryReview({ root, review: result });
  return result;
}

function readSource(input) {
  const { revision, language, at, question, answer, search, model } = input ?? {};
  requireMatch(text(question, entityLimits.text) && text(answer, entityLimits.text),
    "Expected both question and answer within the ENT-00 text limit.");
  requireMatch(typeof revision === "string" && ["de","en"].includes(language) &&
    ["ollama","simulation"].includes(model?.provider) && text(model.model, 512) &&
    (model.reported === null || text(model.reported, 512)));
  requireMatch(["searched", "unused", "disabled"].includes(search?.state));
  const lookup = search.state === "searched";
  if (lookup) requireMatch(text(search.term, 80) && text(search.gap, 350));
  const source = { revision, language, at, question, answer,
    model: {provider: model.provider, model: model.model, reported: model.reported},
    search: lookup ? {state: search.state, term: search.term, gap: search.gap} : {state: search.state} };
  requireMatch(equal(source, input));
  return source;
}

function append(record, kind, eventText, at) {
  requireMatch(["objection","revision_proposal"].includes(kind), "Only objections and proposals are allowed.");
  const index = inspectEntityRecord(record);
  if (kind === "revision_proposal") {
    requireMatch(index.open_objection_ids.length > 0, "Add an objection before proposing a change.");
    requireMatch(eventText?.trim() !== index.current_statement, "A proposal must change the wording.");
  }
  return addEntityDraft(record, { kind, at, based_on_version: 1, origin: "editorial_draft",
    text: eventText, id: "NOTE-" + (index.draft_counts.objection + index.draft_counts.revision_proposal + 1) });
}

// Rebuild even the source events from this checkout's pinned Git object.
// Imported events cannot grant authority, set a verdict or close an objection.
export function replayInquiryReview({root, review, note}) {
  requireMatch(review?.kind === kind && Array.isArray(review.record?.events) &&
    review.record.events.length <= entityLimits.events);
  const source = readSource(review.source);
  const {language, question, answer, revision, at, search} = source;
  const requested = review.counterchecks === undefined ? [] : review.counterchecks;
  requireMatch(Array.isArray(requested) && requested.length <= 3);
  const terms = requested.map(item => item?.term);
  if (note?.kind === "countercheck") terms.push(note.text.trim());
  requireMatch(terms.length <= 3 && new Set(terms).size === terms.length &&
    terms.every(term => text(term, 80) && term === term.trim()), "Use up to three distinct short terms.");
  let sources, counterchecks;
  try {
    const git = createGitProjectSource({ root, language, revision });
    sources = search.state === "searched" ? git.search(search.term) : [];
    // A later search is never attributed to the model. Re-read all earlier
    // counterchecks before appending, even if they had no hits.
    counterchecks = terms.map(term => ({ term, passages: git.search(term) }));
  } catch {
    throw new Error("Cannot replay the search. Check the revision, query and local Git history.");
  }
  let record = inquiryLedger({id:baseId(source), lang:language, question, statement:answer, sources, at});
  const events = review.record.events;
  requireMatch(equal(record.events, events.slice(0, record.events.length)),
    "Answer or retrieved passages differ from the replay at this Git revision.");
  for (const event of events.slice(record.events.length)) record = append(record, event.kind, event.text, event.at);
  const result = envelope(source, record, counterchecks.slice(0, requested.length));
  requireMatch(equal(result, review));
  if (!note) return result;
  if (note.kind === "countercheck") return envelope(source, record, counterchecks);
  return envelope(source, append(record, note.kind, note.text, note.at ?? new Date().toISOString()), counterchecks);
}
