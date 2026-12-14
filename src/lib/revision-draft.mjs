// A private counterexample is enough. An author may stop before proposing
// any wording. The only possible ENT-00 events here are open drafts.
import { createEntityRecord, addEntityDraft, inspectEntityRecord } from "./entity-core.mjs";

const fields = ["objection", "proposed", "why", "changes", "stays", "remaining"];
const clean = value => {
  if (typeof value !== "string" || value.length > 1500) throw new Error("text");
  return value.trim();
};

export function revisionDraft(claim, lang, input, at = new Date().toISOString()) {
  if (!["de", "en"].includes(lang) || !claim || !Number.isSafeInteger(claim.version)) throw new Error("source");
  const parts = Object.fromEntries(fields.map(key => [key, clean(input[key] ?? "")]));
  const { objection, proposed, why, changes, stays, remaining } = parts;
  if (!objection) throw new Error("objection");
  if (proposed === claim.statement[lang].trim()) throw new Error("unchanged");
  if (proposed && !why) throw new Error("reason");
  if (changes && changes === stays) throw new Error("contrast");

  let record = createEntityRecord({
    id: claim.id + ".v" + claim.version + "." + lang, lang,
    question: lang === "de" ? "Wo greift dieser Satz zu kurz?" : "What does this claim miss?",
    claim_type: claim.type, statement: claim.statement[lang], scope: claim.scope[lang]
  });
  const append = (kind, text) => {
    record = addEntityDraft(record, {
      id: claim.id + "." + kind, kind, origin: "editorial_draft",
      based_on_version: 1, at, text
    });
  };
  append("objection", objection);
  if (proposed) append("revision_proposal", proposed);
  return {
    format: "vera-objection-draft-v1",
    source: { id: claim.id, version: claim.version, language: lang },
    record, why, checks: { changes, stays }, remaining
  };
}

// Validate by rebuilding from the current register. A changed scope, injected
// review, older version or additional event must not survive a local replay.
function same(left, right) {
  if (left === right) return true;
  if (!left || !right || typeof left !== "object" || typeof right !== "object" ||
      Array.isArray(left) !== Array.isArray(right)) return false;
  const keys = Object.keys(left);
  return keys.length === Object.keys(right).length &&
    keys.every(key => Object.hasOwn(right, key) && same(left[key], right[key]));
}
export function replayDraft(data, claims) {
  const claim = claims.find(item => item.id === data?.source?.id);
  if (!claim || claim.version !== data.source.version) throw new Error("source");
  const events = data.record?.events;
  const input = {
    objection: events?.[0]?.text, proposed: events?.[1]?.text ?? "",
    why: data.why, changes: data.checks?.changes, stays: data.checks?.stays, remaining: data.remaining
  };
  const draft = revisionDraft(claim, data.source.language, input, events?.[0]?.at);
  if (!same(draft, data)) throw new Error("mismatch");
  const state = inspectEntityRecord(draft.record);
  return {
    source: draft.source, input, open: state.open_objection_ids,
    review: state.review_state, proposed: !!input.proposed,
    contrastingExamples: !!(input.changes && input.stays)
  };
}
