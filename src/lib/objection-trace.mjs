// Fixed, invented examples. The earlier outputs can be reproduced from Git.
// The current outputs are evaluated by the same function as the home page.
import { firstAnswer } from "./first-answer.mjs";

export const baseline = "d5fec4dda8c0a687fab2b036d3ab49ab3eedad92";
const cases = [
  ["refusal", "choices:vermittlung", "pause", "Ich lehne die Vermittlung ab.", "I refuse mediation."],
  ["reader", "choices:vermittlung", "unknown", "Ich habe Angst, dass mein Vater mitliest.", "I'm afraid my father is reading along."],
  ["transfer", "choices:vermittlung", "unknown", "Ich fürchte, dass die Nachbarin mitliest.", "I am afraid that he reads all my messages."],
  ["unchanged", "answer:vermittlung", "answer:vermittlung", "", ""],
  ["known", "answer:mitlesen", "answer:mitlesen", "Ich habe Angst, dass er mitliest.", "I'm afraid he's reading along."]
];

export function objectionTrace(lang, answer = firstAnswer) {
  if (!["de", "en"].includes(lang)) throw new TypeError("Unsupported language");
  const prefix = lang === "de" ? "Wir streiten über Politik." : "We argue about politics.";
  return cases.map(([id, before, expected, de, en]) => {
    const input = (prefix + " " + (lang === "de" ? de : en)).trim();
    const response = answer(input, lang);
    const links = response.choices ?? (response.href ? [response] : []);
    const route = [response.kind, ...links.map(item => item.href.split("#").at(-1))].join(":");
    return { id, input, before, expected, route };
  });
}
