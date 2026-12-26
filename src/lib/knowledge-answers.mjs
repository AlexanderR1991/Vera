import atlas from "../../public/knowledge/questions.json" with { type: "json" };
import { contentWords, queryMatcher } from "./search-terms.mjs";

// The chapter and the question box share the same examples. Only a whole
// question or a complete alternative wording can select a prepared answer.
export const horizon = {
  path: "erkenntnishorizont/#nordpol",
  topics: {
    de: ["Wirklichkeit", "Erkenntnis", "Beschreibung", "beschreiben", "Modelle", "Erkenntnishorizont", "Grenze", "Grenzen"],
    en: ["reality", "knowledge", "description", "describe", "models", "horizon", "limit", "limits"]
  },
  de: {
    question: "Wo endet die Ordnung der Wirklichkeit – und wo endet lediglich unsere Fähigkeit, sie zu beschreiben?",
    aliases: [
      "Wo endet die Ordnung der Wirklichkeit und wo endet unsere Fähigkeit, sie zu beschreiben?",
      "Sind die Grenzen unserer Modelle auch die Grenzen der Welt?",
      "Wo endet die Wirklichkeit und wo endet unsere Beschreibung?",
      "Sind die Grenzen unserer Erkenntnis auch die Grenzen der Wirklichkeit?"
    ],
    answer: "Am Nordpol treffen sich alle Meridiane. Der Ort ist eindeutig, sein Längengrad bleibt unbestimmt. Hier kennen wir also eine Grenze unserer Beschreibung. Ob die Ordnung der Wirklichkeit irgendwo endet, bleibt offen.",
    followUp: "Was bleibt gleich, wenn du den Weg zum Pol wechselst?",
    action: "Drei Wege zum Nordpol ausprobieren"
  },
  en: {
    question: "Where does the order of reality end, and where does only our ability to describe it end?",
    aliases: [
      "Where does the order of reality end and where does our ability to describe it end?",
      "Are the limits of our models also the limits of the world?",
      "Where does reality end and where does our description end?",
      "Are the limits of our knowledge also the limits of reality?"
    ],
    answer: "All meridians meet at the North Pole. You can pinpoint the place, yet its longitude is undefined. Here we can identify a limit of our description. Whether the order of reality ends anywhere remains an open question.",
    followUp: "What stays the same when you take a different route to the pole?",
    action: "Try three routes to the North Pole"
  }
};

export const singularity = {
  path: horizon.path,
  topics: {
    de: ["Singularität", "Koordinatensingularität", "Längengrad", "Meridiane", "Nordpol"],
    en: ["singularity", "longitude", "meridians", "North Pole"]
  },
  de: {
    question: "Was ist eine Singularität?",
    aliases: ["Was ist Singularität?", "Was ist eine Koordinatensingularität?", "Was bedeutet Singularität?"],
    answer: "Das hängt vom Fachgebiet ab. Eine Koordinatensingularität findest du am Nordpol. Dort treffen sich alle Meridiane. Du kannst genau angeben, wo du stehst, obwohl kein einzelner Längengrad diesen Ort auszeichnet.",
    followUp: "Ob eine andere Singularität sich ebenfalls durch einen Wechsel der Koordinaten auflösen lässt, muss man eigens prüfen.",
    action: horizon.de.action
  },
  en: {
    question: "What is a singularity?",
    aliases: ["What is singularity?", "What is a coordinate singularity?", "What does singularity mean?"],
    answer: "It depends on the field. The North Pole is an example of a coordinate singularity. All meridians meet there. You can say exactly where you stand even though no single longitude identifies the pole.",
    followUp: "Whether a change of coordinates can resolve another singularity needs a separate check.",
    action: horizon.en.action
  }
};

export const refutation = {
  path: "regelkreis/#widerlegung",
  topics: {
    de: ["Widerlegung", "Fehler", "scheitert", "Gegenprobe", "Antwort", "Verfahren"],
    en: ["refutation", "mistakes", "fails", "counterexample", "answer", "process"]
  },
  de: {
    question: "Was ist schöpferische Widerlegung?",
    aliases: ["Was ist das Prinzip der schöpferischen Widerlegung?", "Wie lernt Vera aus Fehlern?", "Was prüft Vera, wenn eine Antwort scheitert?", "Was passiert, wenn eine Antwort scheitert?"],
    answer: "Wenn eine Antwort scheitert, prüfen wir auch, wie sie zustande kam. Bei der Frage nach den Grenzen unserer Erkenntnis fand Vera keinen passenden Text. Das Kapitel gab es schon. Dem Fragefeld fehlte der Weg dorthin.",
    followUp: "Woran würden wir merken, dass die neue Verbindung zu weit geht?",
    action: "Den Fehler und die Gegenprobe ansehen"
  },
  en: {
    question: "What is constructive refutation?",
    aliases: ["What is the principle of constructive refutation?", "How does Vera learn from mistakes?", "What does Vera check when an answer fails?", "What happens when an answer fails?"],
    answer: "When an answer fails, we also examine how it came about. Vera once found no match for a question about the limits of knowledge. The chapter already existed. The question box had no way to reach it.",
    followUp: "How could we tell if the new link went too far?",
    action: "See the mistake and the counterexample"
  }
};

export const knowledgeAnswers = [horizon, singularity, refutation];

// Word overlap can point to reading material. It cannot resolve an open
// question. Keep personal exercises out of this second pass.
function readingIndex(lang) {
  const chapters = knowledgeAnswers.map(entry => ({
    title: entry[lang].question, path: entry.path, words: entry.topics[lang], minimum: 2
  }));
  const questions = atlas.questions.map(entry => {
    const title = entry.question[lang];
    const words = contentWords(title, lang).filter(word => word.length >= 5);
    return { title, path: "forum/#frage-" + entry.id, words, minimum: Math.max(2, Math.ceil(words.length / 2)) };
  });
  return [...chapters, ...questions];
}

const index = { de: readingIndex("de"), en: readingIndex("en") };

export function relatedReadings(input, lang, home) {
  const match = queryMatcher(input, lang);
  const hits = new Map();
  for (const { title, path, words, minimum } of index[lang]) {
    const terms = match(words);
    if (terms.length < minimum || terms.length <= (hits.get(path)?.terms.length ?? 0)) continue;
    hits.set(path, { title, href: home + path, terms });
  }
  return [...hits.values()].sort((a, b) => b.terms.length - a.terms.length).slice(0, 3);
}
