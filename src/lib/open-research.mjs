// Newest issue first. Keep each fragment stable when adding a new issue.
export const researchSlug = "open-source-forschung";
const both = (de, en) => ({de, en});
export const researchTitle = both("openSource Forschung", "openSource Research");
export const research = [
  {
    id: "pruefpause", date: "2026-12-23", experiment: "reserve",
    field: both("Zeitplanung", "Scheduling"),
    title: both("Wie werden aus 12 Stunden zwei freie Tage?", "How can 12 hours free up two days?"),
    intro: both("Eine Bibliothek prüft täglich eine Angabe. Vergleiche beim Bücherbus die Fristen von 7 und 7½ Tagen.",
      "A library checks one fact a day. Try a 7-day period and a 7½-day period for checking the bus schedule."),
    kind: both("Preprint vom 7. November 2026 · aktualisiert am 18. Dezember", "Preprint dated 7 November 2026 · revised 18 December"),
    finding: both("Eine Frist von 7½ Tagen verlangt mindestens eine Prüfung in je acht Tagen, zwei in je 15, drei in je 23 und so weiter. Man rundet erst nach dem Multiplizieren auf. Fujiwara und Kollegen zeigen für solche Fristen, dass ein wiederholbarer Plan existiert, wenn die Summe der Kehrwerte höchstens 5/6 beträgt. Alle drei Beispiele liegen darüber. Wie viel Zeit frei bleibt, rechnen wir selbst aus.",
      "A period of 7½ days requires at least one check in every eight days, two in every 15, three in every 23, and so on. Round up only after multiplying. Fujiwara and colleagues show that a repeating schedule exists for such periods if their reciprocals sum to at most 5/6. All three examples exceed that threshold. We calculate the spare time ourselves."),
    cite: "Fujiwara, Gutowski, Ouchi & Wolff · Real-Period Pinwheel Scheduling · Thm. 3",
    url: "https://arxiv.org/html/2611.10624v2",
    use: both("Eine Redaktion könnte die freien Tage im Kalender markieren, bevor sie eine Antwortfrist verspricht. Ein Hinweis kurz nach einem freien Tag muss womöglich warten. Wie gut die Prüfung ausfällt, sagt der Plan nicht.",
      "An editorial team could mark spare days on its calendar before promising a response time. A tip arriving just after a spare day may have to wait. The schedule says nothing about the quality of a check."),
    next: both("Was ändert sich, wenn ein Hinweis nur einen halben Tag kostet und sich auch die Routineprüfungen teilen lassen?",
      "What changes if each tip takes half a day and routine checks can also be split?")
  },
  {
    id: "uebergabe", date: "2026-12-22", experiment: "shifts",
    field: both("Faire Verteilung", "Fair division"),
    title: both("Kann Teilen mehr Arbeit machen?", "Can sharing create more work?"),
    intro: both("Drei Menschen übernehmen vier Dienste zu je sechs Stunden. Eine Person müsste zweimal ran. Was passiert, wenn alle drei den vierten Dienst teilen und dafür Zeit zur Übergabe brauchen?",
      "Three people cover four six-hour shifts. One person has to work twice. What if they share the fourth shift, but the handover takes extra time?"),
    kind: both("Preprint vom 11. Dezember 2026", "Preprint dated 11 December 2026"),
    finding: both("Für n Personen reicht es im Modell, höchstens n − 1 Aufgaben teilbar zu machen. Dann gibt es eine Verteilung, bei der niemand lieber das Aufgabenpaket eines anderen hätte. Die Belastungen addieren sich. Fürs Teilen gilt ein gemeinsamer Kostenfaktor von mindestens eins.",
      "For n people, making at most n − 1 chores divisible suffices in this model. There is then an allocation where nobody prefers anyone else’s bundle. Costs add up, and sharing multiplies a chore’s cost by a common factor of at least one."),
    cite: "Luan, Li & Bei · Fair Division with Convertible Resources · § 4, Thm. 11", url: "https://arxiv.org/abs/2612.18418",
    use: both("Ein Team könnte beim Planen die höchste Einzellast und die Gesamtzeit nebeneinanderlegen. Wer wird entlastet und wer arbeitet dafür länger?",
      "A team could compare the heaviest individual workload with total hours. Whose workload drops and who works more?"),
    next: both("Wie ändert sich die Verteilung, wenn die Einarbeitung je nach Person eine andere Zeit kostet?",
      "What if the time needed to learn a task varies from person to person?")
  },
  {
    id: "wege", date: "2026-12-22", experiment: "routes",
    field: both("Graphentheorie", "Graph theory"),
    title: both("Zwei Pakete, ein Engpass", "Two parcels, one bottleneck"),
    intro: both("Auf einer Förderanlage sollen zwei Pakete getrennte Stationen nutzen. Können beide ihren jeweils schnellsten Weg nehmen?",
      "Two parcels need separate stations on a conveyor network. Can both take a fastest route?"),
    kind: both("Preprint vom 1. November 2026", "Preprint dated 1 November 2026"),
    finding: both("Für zwei Start-Ziel-Paare mit vier verschiedenen Endpunkten in einem gerichteten Netz ohne Zyklen beschreiben die Autoren ein Zufallsverfahren. Es sucht zwei kürzeste Wege ohne gemeinsame Knoten. Die erwartete Rechenzeit wächst im Modell höchstens linear mit der Zahl der Knoten und Kanten. Ein gefundenes Paar ist gültig. Ein Nein kann irren.",
      "For two prescribed pairs with four distinct endpoints in a directed acyclic graph, the authors give a randomised algorithm for finding two vertex-disjoint shortest paths. In their model the expected running time is linear in the number of vertices plus edges. A reported pair is valid. A negative answer can be wrong."),
    cite: "Cao, Qi & Wang · Faster Algorithms for Disjoint Paths in DAGs and Two Disjoint Shortest Paths · Thm. 5.12", url: "https://arxiv.org/html/2611.02154v1",
    use: both("Beim Entwurf einer Anlage lässt sich prüfen, wo eine gleich schnelle Alternative einen Engpass vermeidet. Ob das den Durchsatz erhöht, müsste eine Simulation mit Fahrzeiten und Warteplätzen zeigen.",
      "A designer can check where an equally fast alternative avoids a bottleneck. A simulation with travel times and buffers would have to test whether throughput improves."),
    next: both("Wann ist kurzes Warten an einer gemeinsamen Station schneller als die getrennte Fahrt?",
      "When does a short wait at a shared station beat taking separate routes?")
  },
  {
    id: "buecher", date: "2026-12-22", experiment: "books",
    field: both("Revision von Wissen", "Revising knowledge"),
    title: both("Das Ja, das zwischendurch ein Nein war", "The yes that was once a no"),
    intro: both("Vergleiche die erste und die letzte Liste. Würdest du merken, wenn dazwischen ein Kind eine Absage bekommen hätte?",
      "Compare the first and last lists. Would you notice if a child had been turned down in between?"),
    kind: both("Veras Rechnung · mathematische Vorarbeit von 2013", "Vera’s calculation · mathematical background from 2013"),
    finding: both("Der Sprung von 96 auf 103 kippt die Antwort für sieben Bestände. Der Rückweg auf 98 kippt fünf davon erneut. Die insgesamt zwölf Wechsel sind ein Beispiel für die diskrete Koareaformel. Wir fragen zusätzlich, bei welchen Beständen der Endvergleich alle Wechsel verdeckt.",
      "Going from 96 to 103 changes the answer for seven stock levels. Returning to 98 reverses five. The twelve changes illustrate the discrete coarea formula. We also ask which stock levels hide every change in a comparison of endpoints."),
    cite: "Van Gennip, Guillen, Osting & Bertozzi · Graph coarea formula · Appendix B, Lemma B.1", url: "https://www.math.ucla.edu/~bertozzi/papers/graph_curve.pdf#page=47",
    use: both("Die Schule könnte bei einer zurückgenommenen Absage nachsehen, ob alle betroffenen Familien die neue Zusage bekommen haben. Die Zahlen allein verraten nicht, wer einen Brief erhalten hat.",
      "After reversing a rejection, a school could check that every affected family received the new offer. The counts alone cannot tell us who got a letter."),
    next: both("Welche Zwischenstände braucht man noch, wenn für alle Listen derselbe unbekannte Zählfehler gilt?",
      "Which intermediate versions do we need if every list shares the same unknown counting error?")
  },
  {
    id: "collatz", date: "2026-12-22", experiment: "residues",
    field: both("Zahlentheorie", "Number theory"),
    title: both("Was bringen zwei Schritte mehr?", "What do two extra steps buy us?"),
    intro: both("Wie kann eine einzige Rechnung für unendlich viele Zahlen gelten? Wir greifen eine offene Aufgabe aus Veras Arbeit an der Collatz-Vermutung auf.",
      "How can one calculation cover infinitely many numbers? We revisit an exercise from Vera’s work on the Collatz conjecture."),
    kind: both("Veras Rechnung · offene Aufgabe aus dem Projekt", "Vera’s calculation · a project exercise"),
    finding: both("In Vera war der Abstieg binnen sechs Schritten bereits für 13 von 16 Restklassen gezeigt. Das entspricht 26 von 32. Die Rechnung mit acht Schritten erfasst zwei weitere Klassen. Die allgemeine Collatz-Vermutung bleibt offen.",
      "Vera already had a six-step result for 13 of 16 residue classes, equivalent to 26 of 32. The eight-step calculation covers two more. The full Collatz conjecture remains open."),
    cite: "Vera · Descent & Collatz · README", url: "https://github.com/AlexanderR1991/Vera/blob/7eb2212e4cdfc1c8e58c11658f2014c6fa14572c/research/lean/README.md",
    use: both("Beim Testen von Software kann eine gemeinsame Rechenregel viele Eingaben abdecken. Dafür muss man hier zeigen, dass alle Eingaben der Gruppe die gleichen Verzweigungen nehmen.",
      "When testing software, a single calculation can cover many inputs. For this method to work we need to show that they all follow the same branches."),
    next: both("Welche der vier verbleibenden Klassen lässt sich zuerst weiter aufteilen, um einen späteren Abstieg zu zeigen?",
      "Which of the four remaining classes can we split first to show a later drop?")
  }
];

export const issueDate = (date, lang) => new Intl.DateTimeFormat(lang === "de" ? "de-DE" : "en-GB",
  {day:"numeric", month:"long", year:"numeric", timeZone:"UTC"}).format(new Date(date));
