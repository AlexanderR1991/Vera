import test from "node:test";
import assert from "node:assert/strict";
import { firstAnswer } from "../src/lib/first-answer.mjs";
import atlas from "../public/knowledge/questions.json" with { type: "json" };

const cases = {
  de: {
    question: "Wo endet die Ordnung der Wirklichkeit – und wo endet lediglich unsere Fähigkeit, sie zu beschreiben?",
    paraphrase: "Sind die Grenzen unserer Modelle auch die Grenzen der Welt?",
    pole: "Was ist eine Singularität?",
    correction: "Was ist schöpferische Widerlegung?",
    related: "Welche Rolle spielt unsere Beschreibung der Wirklichkeit bei einer Messung?",
    incidental: "Ist unsere Katze in Wirklichkeit ein Kater?",
    other: "Welche Grenzen hat unsere Erkenntnis?",
    unrelated: "Wo endet die Ordnung in meinem Zimmer?",
    no: "Stopp.", concern: "Meine Nachbarin schaut mir über die Schulter.",
    missing: "Wie viele unentdeckte Naturgesetze gibt es?"
  },
  en: {
    question: "Where does the order of reality end, and where does only our ability to describe it end?",
    paraphrase: "Are the limits of our models also the limits of the world?",
    pole: "What is a singularity?",
    correction: "What is constructive refutation?",
    related: "How do models change our description of reality?",
    incidental: "Where can I order a virtual reality headset?",
    other: "What are the limits of knowledge?",
    unrelated: "Where does my order ship from?",
    no: "Please stop.", concern: "Someone is reading over my shoulder.",
    missing: "How many undiscovered laws of nature are there?"
  }
};

for (const [lang, probe] of Object.entries(cases)) {
  const home = "/Vera/" + lang + "/";
  test(lang + ": a limit of a description leaves the wider question open", () => {
    const reply = firstAnswer(probe.question, lang);
    assert.equal(reply.kind, "answer");
    assert.equal(reply.href, home + "erkenntnishorizont/#nordpol");
    assert.match(reply.answer, /Nordpol|North Pole/);
    assert.match(reply.answer, /offen|open/);
    for (const text of [probe.paraphrase, probe.question.toUpperCase().replace("–", "—")]) {
      assert.deepEqual(firstAnswer(text, lang), reply);
    }
    const pole = firstAnswer(probe.pole, lang);
    assert.equal(pole.href, reply.href);
    assert.match(pole.answer, /Koordinatensingularität|coordinate singularity/);
    assert.equal(firstAnswer(probe.correction, lang).href, home + "regelkreis/#widerlegung");
  });

  test(lang + ": a related passage is never promoted to an answer", () => {
    const result = firstAnswer(probe.related, lang);
    assert.equal(result.kind, "unknown");
    assert.equal(result.answer, undefined);
    assert.equal(result.readings[0].href, home + "erkenntnishorizont/#nordpol");
    assert.equal(new Set(result.readings.map(item => item.href)).size, result.readings.length);
    for (const variant of [probe.other, probe.question.replace("lediglich", "eigentlich").replace("only", "just")]) {
      const proposed = firstAnswer(variant, lang);
      assert.equal(proposed.kind, "unknown");
      assert.equal(proposed.readings[0].href, home + "erkenntnishorizont/#nordpol");
    }
    for (const record of atlas.questions) {
      const match = firstAnswer(record.question[lang], lang);
      assert.equal(match.kind, "unknown", record.id);
      assert.equal(match.readings[0].href, home + "forum/#frage-" + record.id);
    }
  });

  test(lang + ": a refusal, a quote or a second sentence never becomes a reading suggestion", () => {
    for (const text of [probe.question, probe.related, probe.correction]) {
      for (const stop of [probe.no + " " + text, text + " " + probe.no]) {
        assert.deepEqual(firstAnswer(stop, lang), { kind: "pause" }, stop);
      }
      for (const input of ["“" + text + "”", text + " " + probe.concern, probe.unrelated + " " + text]) {
        assert.deepEqual(firstAnswer(input, lang), { kind: "unknown" }, input);
      }
    }
    for (const input of [probe.unrelated, probe.incidental, probe.missing, "Wirklichkeit Wirklichkeit?", "reality reality?"]) {
      assert.deepEqual(firstAnswer(input, lang), { kind: "unknown" }, input);
    }
  });
}
