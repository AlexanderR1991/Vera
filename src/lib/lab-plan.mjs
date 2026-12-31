import project from "../../public/project.json" with {type:"json"};
import challenges from "./lab-challenges.json" with {type:"json"};
import {anchor, evidence, locale, topicOf} from "./research-lab.mjs";
import {topicSlug} from "./lab-routes.mjs";

// A research question can change without rewriting an earlier result.
export const planKey = (run, lang) => run.id.toLowerCase()+"-"+lang;
export const planPath = (run, lang) => "research/plans/"+planKey(run,lang)+".txt";
export function challengeFor(run, lang) {
  return challenges[run.id]?.[locale(lang)] ?? (lang === "de"
    ? "Welcher neue Fall könnte zeigen, dass die einfachere Lösung ebenso gut hilft?"
    : "What new case could show that the simpler approach works just as well?");
}

const nextStep = {
  archive: ["Prüfe zuerst, ob Quelle und Annahmen noch gelten.", "Check whether the source and assumptions still apply."],
  open: ["Beschreibe eine Beobachtung, die gegen die Idee sprechen würde.", "Describe an observation that would count against the idea."],
  hypothesis: ["Halte eine Vorhersage fest, bevor du neue Daten ansiehst.", "Record a prediction before looking at new data."],
  initial: ["Wiederhole den Vergleich mit bisher ungesehenen Fällen.", "Repeat the comparison on unseen cases."],
  model: ["Tausche eine Modellannahme gegen einen unabhängig beobachteten Wert aus.", "Replace a model assumption with an independently observed value."],
  field: ["Plane eine Wiederholung durch ein anderes Team an einem zweiten Ort.", "Plan a repeat by another team at a second site."],
  replicated: ["Suche die Gruppe, für die der Vorteil ausbleibt oder zum Nachteil wird.", "Look for a group that loses the benefit or is worse off."],
  miss: ["Bewahre das verfehlte Ziel. Was rechtfertigt einen neuen Versuch statt eines Abbruchs?", "Keep the missed target on record. What warrants another test rather than stopping?"]
};

// Plain text only. The CLI and the static downloads use the same public input.
export function renderLabPlan(run, lang) {
  if (!["de","en"].includes(lang)) throw new Error("Expected de or en");
  const i = locale(lang);
  const t = (de,en) => i ? en : de;
  const lines = [
    t("Vera · Prüfplan","Vera · Test plan")+" · "+(run ? run.id : t("Neue Frage","New question")),
    t("Vorlage für einen privaten Entwurf. Keine Freigabe. Keine persönlichen Daten eintragen.",
      "Template for a private draft. No approval granted. Leave out personal data."), ""
  ];
  if (run) {
    const url = new URL(lang+"/"+topicSlug(topicOf(run)[0])+"/#"+anchor(run.id), project.website);
    lines.push(run.title[i], url.href,
      t("Bisheriger Stand","Previous evidence")+" · "+run.date+" · "+evidence[run.evidence][i],
      run.result[i], t("Grenze","Limit")+" · "+run.limit[i],
      t("Hintergrund","Background")+" · "+run.credit+" · "+run.source, "",
      t("Vorgeschlagene Gegenfrage","Suggested challenge"), challengeFor(run,lang), nextStep[run.evidence][i], "");
  } else {
    lines.push(t("Vergleiche bis zu drei Fragen. Was steht für wen auf dem Spiel und welcher kleine Test würde an der Entscheidung etwas ändern?",
      "Compare up to three questions. What is at stake for whom, and which small test would change the decision?"), "");
  }
  lines.push(
    t("VOR DEM TEST · Datum, Hypothese und ursprüngliches Ziel festhalten",
      "BEFORE TESTING · Record the date, hypothesis and original target"),
    t("Die Zeitanteile sind ein Vorschlag. Beginne mit der günstigsten entscheidenden Gegenprobe.",
      "Time shares are suggestions. Start with the least costly decisive challenge."), "",
    t("1 · Vertiefung · 50 %","1 · Investigate · 50%"),
    t("Wer kann was anders entscheiden? Welche Möglichkeit geht wann verloren?",
      "Who could make a different decision? Which option is lost, and when?"),
    t("Was leisten die beste verfügbare und die einfachste brauchbare Lösung? Nenne Quellen und geteilte Annahmen.",
      "What can the best available and the simplest viable approaches do? Cite sources and shared assumptions."),
    t("Was misst den Nutzen für Betroffene? Lege Einheit, Bezugsgröße, Mindestgewinn und gleiches Budget fest.",
      "What measures benefit to those affected? Set units, denominator, minimum gain and the same budget for both methods."), "",
    t("2 · Gegenprüfung · 25 %","2 · Challenge · 25%"),
    t("Welche Annahme entscheidet? Welches kleinste Gegenbeispiel würde zum Stopp führen?",
      "Which assumption matters most? What is the smallest counterexample that would stop the trial?"),
    t("Prüfe getrennt, was bei einer fehlenden, einer falschen und einer veralteten Angabe passiert. Was bleibt ohne Antwort möglich?",
      "Test missing, incorrect and stale information separately. What remains possible without a reply?"),
    t("Wer könnte schlechter abschneiden? Wie erfasst du Nachteile, offene Fälle und Ausfälle?",
      "Who might be worse off? How will you count harms, unresolved cases and dropouts?"), "",
    t("3 · Übertragung · 15 %","3 · Transfer · 15%"),
    t("Welche neuen Fälle bleiben bis zur Prüfung ungesehen? Was ändert sich an einem anderen Ort oder in einem anderen Fachgebiet?",
      "Which cases will stay unseen until testing? What changes at another site or in another field?"), "",
    t("4 · Neuer Ansatz · 10 %","4 · New approach · 10%"),
    t("Welche bisher gesetzte Grenze kannst du aufheben? Wie könnte eine ganz andere Lösung mit weniger Aufwand auskommen?",
      "Which assumed constraint could you remove? How could a different approach require less effort?"), "",
    t("NACH DEM TEST · Befund, Gegenbefund und offene Grenzen",
      "AFTER TESTING · Findings, contrary evidence and remaining limits"),
    t("Datenstand, Rechenweg, Vergleich und Ergebnis je Gruppe dokumentieren. Neue Ziele und nachträgliche Tests gesondert kennzeichnen.",
      "Document data version, method, comparison and outcomes by group. Label new targets and post hoc tests separately."),
    t("Weiterverfolgen, ändern oder stoppen? Begründe die Entscheidung und nenne die nächste unabhängige Prüfung.",
      "Continue, revise or stop? Give reasons and identify the next independent check."),
    t("Mögliche Wirkung und Beleglage getrennt beurteilen. Keine automatische Farbänderung oder Veröffentlichung.",
      "Assess potential impact and evidence separately. No automatic changes to colours or publication.")
  );
  return lines.join("\n")+"\n";
}
