// Inputs are explicit editorial annotations, never extracted from free text.
// Strict identity of the time slot is deliberate. Intervals need prior coding.
import { assessEvidence } from "./vera-entity.mjs";

const fields = ["subject", "predicate", "slot"];
const label = value => typeof value === "string" && value.trim() === value && !!value;
const differs = (a,b) => fields.find(field => a[field] !== b[field]);
export function scopedEvidence(target, notes) {
  if (!fields.every(key => label(target?.[key])) || !Array.isArray(notes)) throw new TypeError("Invalid target or notes");
  const history = new Map(), replaced = new Map();
  for (const note of notes) {
    if (![note?.id, note?.issuer, ...fields.map(key => note?.[key])].every(label) ||
        history.has(note.id) || !["supports","challenges"].includes(note.polarity)) throw new TypeError("Invalid source annotation");
    if (Object.hasOwn(note, "corrects")) {
      const prior = history.get(note.corrects);
      if (!prior || replaced.has(prior.id) || prior.issuer !== note.issuer || differs(prior,note)) {
        throw new Error("Correction needs an earlier, current annotation from the same issuer about the same target");
      }
      replaced.set(prior.id, note.id);
    }
    history.set(note.id, note);
  }
  const used = [], excluded = [];
  for (const note of history.values()) {
    if (replaced.has(note.id)) excluded.push({id:note.id, reason:"corrected", by:replaced.get(note.id)});
    else if (differs(note,target)) excluded.push({id:note.id, reason:differs(note,target)});
    else used.push(note);
  }
  return { ...assessEvidence(used), used:used.map(note => note.id), excluded };
}

// First two entries annotate public DEV-04 after observing a model error.
// F1…F3 are new fictional variants, never inputs to the model comparison.
export const entrance = {subject:"south", predicate:"step-free-operation", slot:"18 May 09:00"};
export const examples = [
  {...entrance, id:"S1", issuer:"archive", predicate:"ramp-in-plan", slot:"previous year", polarity:"supports"},
  {...entrance, id:"S2", issuer:"schedule", predicate:"test-planned", slot:"18 May", polarity:"supports"},
  {...entrance, id:"F1", issuer:"office", polarity:"supports"},
  {...entrance, id:"F2", issuer:"office", polarity:"challenges"},
  {...entrance, id:"F3", issuer:"office", polarity:"challenges", corrects:"F1"}
];
