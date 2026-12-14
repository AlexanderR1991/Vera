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

test("rent templates compose across households and pay descriptions without assuming a third tenant fits", () => {
  for (const [lang, prefixes, forms, endings, blocked] of [
    ["de", ["Wie könnten mein Mann und ich ", "Können wir beide "],
      ["die Miete gemeinsam teilen", "unsere Miete gleichmäßig aufteilen"],
      ["", " bei ähnlichen Gehältern", " wenn wir verschieden viel verdienen"],
      ["Wir wären drei Personen.", "Aber sie weigert sich.", "Sie kann das alles hier sehen."]],
    ["en", ["Could my girlfriend and I ", "How can we both "],
      ["divide the rent equally", "share our rent together"],
      ["", " with similar salaries", " if we make different amounts"],
      ["There would be three of us.", "But she's unwilling.", "She can see everything here."]]
  ]) {
    for (const prefix of prefixes) for (const form of forms) for (const ending of endings) {
      const input = prefix + form + ending + "?";
      const result = firstAnswer(input, lang);
      assert.deepEqual(result.choices?.map(choice => choice.href), ["/Vera/" + lang + "/schnittmengen/#sprachprobe"], input);
      for (const phrase of blocked) {
        assert.deepEqual(firstAnswer(input + " " + phrase, lang), { kind: "unknown" }, input + " " + phrase);
      }
    }
  }
});

test("recovered salary context, limits of the two-person example and withdrawal", () => {
  for (const [lang, restored, third, direct, ambiguous] of [
    ["de", ["Wir verdienen ähnlich viel. Wie teilen wir die Miete?", "Wir wollen gemeinsam die Miete aufteilen."],
      "Wie teilen wir unsere Miete zu dritt?", ["Also, ich möchte in Ruhe gelassen werden.", "Bitte keine Übung."],
      ["Er will seine Ruhe.", "Meinst du mit ‚Schluss für heute‘ das Gespräch?", "Ich will nicht allein gelassen werden."]],
    ["en", ["Our salaries are similar. How should we split the rent?", "We would like to split the rent together."],
      "How do we split the rent between three people?", ["Sorry, we would like to be left alone.", "Please do not suggest exercises."],
      ["He wants to be left alone.", "Is that enough for now?", "I don't want to be left alone."]]
  ]) {
    for (const input of restored) {
      assert.ok(firstAnswer(input, lang).choices?.[0].href.endsWith("#sprachprobe"), input);
      for (const phrase of direct) assert.deepEqual(firstAnswer(input + " " + phrase, lang), { kind: "pause" });
      for (const phrase of ambiguous) assert.deepEqual(firstAnswer(input + " " + phrase, lang), { kind: "unknown" });
    }
    const solo = firstAnswer(third, lang);
    assert.equal(solo.kind, "answer");
    assert.ok(solo.href.endsWith("#miete-zu-dritt"));
    for (const phrase of direct) assert.equal(firstAnswer(third + " " + phrase, lang).kind, "pause");
    for (const phrase of ambiguous) assert.equal(firstAnswer(third + " " + phrase, lang).kind, "unknown");
  }
});
