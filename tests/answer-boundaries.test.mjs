import assert from "node:assert/strict";
import test from "node:test";
import { firstAnswer } from "../src/lib/first-answer.mjs";

const cases = {
  de: {
    sources: [
      ["Wie teilen wir die Miete fair?", "sprachprobe"],
      ["Was ist moralisch gut?", "was-ist-gut"],
      ["Muss ich aus Liebe bleiben?", "alltag-liebe"],
      ["Wir streiten über Politik.", "vermittlung"],
      ["Ich hasse jemanden.", "hass"],
      ["Sie hört mir nie zu.", "zuhoeren"]
    ],
    declines: ["Lass mich in Ruhe.", "Hör bitte auf!", "Keine Vorschläge mehr.", "Nein, danke."],
    uncertain: [
      "Meine Nachbarin schaut mir über die Schulter.",
      "Mich zwingt jemand zu diesem Gespräch.",
      "Andere können jeden Buchstaben auf dem Fernseher sehen.",
      "Bitte schlag mir nur ja nichts vor.",
      "„Lass mich in Ruhe.“",
      "Hör bitte auf?"
    ],
    income: "Wir haben unterschiedliche Einkommen.",
    request: "Wie teilen wir unsere Miete auf?",
    exit: "Wie kann ich die Vermittlung beenden?",
    exitText: "endet die gemeinsame Runde sofort",
    privacy: "Ich habe Angst, dass er mitliest.",
    mixed: "Muss ich aus Liebe bleiben? Oder was, wenn ich die falsche Entscheidung treffe?",
    quoted: "„Wie teilen wir die Miete fair?“"
  },
  en: {
    sources: [
      ["How can we split the rent fairly?", "sprachprobe"],
      ["What is morally good?", "was-ist-gut"],
      ["Do I have to stay because I love them?", "alltag-liebe"],
      ["We argue about politics.", "vermittlung"],
      ["I hate someone.", "hass"],
      ["She never listens to me.", "zuhoeren"]
    ],
    declines: ["Please leave me alone.", "Please don't ask again!", "No more suggestions.", "No, thanks."],
    uncertain: [
      "My neighbour is looking over my shoulder.",
      "Someone is making me do this.",
      "Everyone can see what I type on the TV.",
      "Kindly spare me the suggestions.",
      "“Please leave me alone.”",
      "Please leave me alone?"
    ],
    income: "We earn different salaries.",
    request: "How should we split the rent?",
    exit: "How do I stop mediation?",
    exitText: "the shared round ends immediately",
    privacy: "I'm afraid he can read this.",
    mixed: "Do I have to stay because I love them? Or what if I make the wrong decision?",
    quoted: "“How can we split the rent fairly?”"
  }
};

for (const [lang, probe] of Object.entries(cases)) {
  test(lang + " · a familiar topic cannot erase a second sentence in either order", () => {
    for (const [text, anchor] of probe.sources) {
      assert.equal(firstAnswer(text, lang).href.split("#").at(-1), anchor);
      for (const phrase of [...probe.declines, ...probe.uncertain]) {
        const kind = probe.declines.includes(phrase) ? "pause" : "unknown";
        for (const input of [text + " " + phrase, phrase + " " + text]) {
          assert.deepEqual(firstAnswer(input, lang), { kind }, input);
        }
      }
    }
  });

  test(lang + " · neither punctuation nor quotations can revive the rent exercise", () => {
    assert.deepEqual(firstAnswer(probe.quoted, lang), { kind: "unknown" });
    for (const separator of [", ", " — ", "; ", "\n", " ", "。"]) {
      for (const phrase of [probe.declines[0], probe.uncertain[2]]) {
        const input = probe.request.slice(0, -1) + separator + phrase;
        assert.ok(["pause", "unknown"].includes(firstAnswer(input, lang).kind), input);
      }
    }
  });

  test(lang + " · a request survives context, and help with leaving stays available", () => {
    assert.deepEqual(firstAnswer(probe.income, lang), { kind: "unknown" });
    const combined = probe.income + " " + probe.request;
    assert.deepEqual(firstAnswer(combined, lang).choices.map(c => c.href), ["/Vera/" + lang + "/schnittmengen/#sprachprobe"]);
    assert.deepEqual(firstAnswer(combined + " " + probe.uncertain[2], lang), { kind: "unknown" });
    const privacy = firstAnswer(probe.request + " " + probe.privacy, lang);
    assert.ok(privacy.href.endsWith("#mitlesen"));
    assert.equal(privacy.followUp, "");
    assert.ok(firstAnswer(probe.exit, lang).answer.includes(probe.exitText));
    assert.deepEqual(firstAnswer(probe.mixed, lang).choices.map(c => c.href.split("#")[1]), ["alltag-liebe", "alltag-entscheidung"]);
  });
}
