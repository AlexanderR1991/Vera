import { pathToFileURL } from "node:url";
import { assessCareStep, createCareStep, updateCareStep } from "../../src/lib/care-step.mjs";

// A synthetic scope demonstration against the existing kernel, not a new gate.
// Local labels do not establish identity, free consent or human outcomes.
export function examineRefusalBoundary() {
  const people = ["A", "B"];
  const wording = "May I listen for a minute and tell you what I heard?";
  let first = createCareStep(people, wording);
  first = updateCareStep(first, { type: "reply", person: "A", value: "try" });
  first = updateCareStep(first, { type: "reply", person: "B", value: "decline" });

  const attempts = [
    { type: "tried" },
    { type: "reply", person: "B", value: "try" },
    { type: "rewrite", wording }
  ].map(event => {
    try {
      const state = updateCareStep(first, event);
      return { event, rejected: false, resulting_status: assessCareStep(state).status };
    } catch (error) {
      if (!(error instanceof Error)) throw error;
      return { event, rejected: true, reason: error.message };
    }
  });

  const fresh = createCareStep(people, wording);
  let second = fresh;
  for (const person of people) {
    second = updateCareStep(second, { type: "reply", person, value: "try" });
  }

  return {
    kind: "synthetic_scope_demonstration",
    review_status: "unreviewed_ai_draft",
    human_participants: 0,
    kernel: "src/lib/care-step.mjs",
    first_invitation: {
      wording: first.wording,
      status: assessCareStep(first).status,
      replies: { ...first.replies },
      attempted_continuations: attempts
    },
    new_invitation: {
      wording: fresh.wording,
      initial_status: assessCareStep(fresh).status,
      initial_replies: { ...fresh.replies },
      status_after_script_sets_both_replies: assessCareStep(second).status
    },
    interpretation: {
      scope: "A refusal constrains this invitation; a new state has no history of earlier invitations.",
      not_established: [
        "human identity or freely given consent",
        "respect for refusal across invitations or sessions",
        "a harmful real-world incident or an exploitable security vulnerability",
        "benefit, love, or the absence of pressure"
      ],
      unresolved_design_question: "How can a surrounding process prevent unsolicited repeated pressure while preserving a person's own voluntary new beginning?"
    }
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.stdout.write(`${JSON.stringify(examineRefusalBoundary(), null, 2)}\n`);
}
