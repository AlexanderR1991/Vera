# openSource Forschung

[Zur Ausgabe](https://alexanderr1991.github.io/Vera/de/open-source-forschung/) · [English](#english)

Wie wird aus einer mathematischen Arbeit ein Versuch, den man selbst ändern kann? Wir trennen die Quelle, unsere Rechnung, die mögliche Anwendung und die offene Frage. Die vier Beispiele vom 22. Dezember 2026 sind KI-unterstützte Entwürfe mit lokalen Tests. Die Auswahl und die Verbindung zu einem Alltagsproblem können für Vera neu sein. Die Suche nach Vorarbeiten kann weltweite Priorität weder belegen noch garantieren.

## Nachrechnen

Im vollständigen Checkout mit Node.js ab 22.12 laufen die Rechenproben ohne Modell, Netz und Paketinstallation.

```sh
node --test tests/research-{shifts,routes,books,residues}.test.mjs tests/open-research.test.mjs
```

| Anker und verwandte Atlasfrage | Was geprüft wird | Wo die Aussage endet |
| --- | --- | --- |
| [uebergabe](../tests/research-shifts.test.mjs) · Q-007 | [Luan, Li und Bei, Satz 11](https://arxiv.org/abs/2612.18418) motiviert die Frage nach der Last. Im Sonderfall sind alle Stunden gleich teuer. Wir vergleichen die 81 ganzen Zuteilungen mit 27 Zuteilungen bei gleich geteilter vierter Aufgabe. | Gleiche Stunden sagen wenig über Wünsche. Bei zwölf Stunden Mehraufwand fällt der Spitzenvorteil weg. |
| [wege](../tests/research-routes.test.mjs) · Q-005 | [Cao, Qi und Wang, Satz 5.12](https://arxiv.org/html/2611.02154v1) motiviert ein kleines gerichtetes Netz. Wir zählen die Wege unabhängig vom Verfahren des Preprints. | Eine Sekunde am falschen Ast genügt. Beide Wege können weiterhin getrennt sein, doch einer braucht länger. |
| [buecher](../tests/research-books.test.mjs) · Q-006 | Die Summe der absoluten Sprünge zählt alle Schwellenübertritte. Siehe die [Koareaformel, Lemma B.1](https://www.math.ucla.edu/~bertozzi/papers/graph_curve.pdf#page=47) auf einem Pfad mit Einheitsgewichten. Veras Beispiel zählt zusätzlich die Bestände mit verdeckten Wechseln. | Gleiche Endpunkte und Extreme bestimmen die Zahl der Wechsel an einem einzelnen Bestand nicht. |
| [collatz](../tests/research-residues.test.mjs) · Q-002 | Die [Übungsfrage](../research/lean/README.md) nach acht Schritten wird mit linearen Ausdrücken für jede Restklasse bearbeitet. Die [Lean-Vorarbeit](../research/lean/VeraMath/CollatzResidues.lean) betrifft sechs Schritte. | Das neue Argument ist in JavaScript nachprüfbar. Vier Klassen erreichen bis Schritt acht keinen Abstieg. Die allgemeine Frage bleibt offen. |

**Verbindung der Versuche.** Unter zwölf Stunden pro Person bleiben wir genau dann in allen Fassungen, wenn auch die größte Schätzung des Mehraufwands unter zwölf liegt. Für drei Schätzungen aus 0, 3, 6, 9, 12, 15 und 18 Stunden ergeben vier mögliche erste, drei mittlere und vier letzte Werte genau 48 verdeckte Verletzungen der Zusage. Die übrigen 295 Folgen gehören nicht zu diesem Fall. Eine andere Verteilung der Zusatzzeit würde eine neue Rechnung verlangen.

## Weiterarbeiten

Ein neuer Beitrag braucht eine stabile ID, Datum, Quellenstand, Abgleich mit den [Atlasfragen](../public/knowledge/questions.json), einen Unterschied zur Vorarbeit, eine stärkste Gegenprobe und einen nachvollziehbaren Vergleich. Bei einem Gegenbeleg den betroffenen Satz und die Rechnung prüfen, eine Korrektur datieren und die ältere Fassung verlinken. Keine personenbezogenen Daten.

Für jede neue Ausgabe zuerst einen privaten Entwurf auf Deutsch und Englisch entwickeln. Erst nach individueller Freigabe über einen geprüften Pull Request veröffentlichen. Das Datum im [Verzeichnis](../src/lib/open-research.mjs) bestimmt die Reihenfolge. Neueste Einträge oben ergänzen, alte Anker beibehalten, [Komponente](../src/components/OpenResearch.astro) und Test verbinden. Startlink, Übersicht und Suche nutzen dasselbe Verzeichnis. Die Seite veröffentlicht keine Agentenausgaben automatisch. Die Veröffentlichungsentscheidung ersetzt keine fachliche Begutachtung.

## English

[Read the issue](https://alexanderr1991.github.io/Vera/en/open-source-forschung/). These AI-assisted examples separate prior research, a calculation you can repeat, a possible use and an open question. The test command above runs locally in Bash with Node.js 22.12 or later. Each row links to the original source and the example test.

- **Sharing work.** Compare all 81 assignments of four whole shifts with 27 assignments when the fourth is shared equally. Twelve extra hours erase the peak workload benefit. People may value hours differently.
- **Conveyor routes.** We enumerate a tiny graph independently of the preprint algorithm. A one-second change can make separation incompatible with both routes being shortest.
- **Books.** The coarea identity on a path counts all crossings. We count stock levels where an endpoint comparison misses every crossing. Extrema and endpoints cannot determine the number of switches at one stock level.
- **Collatz.** The six-step result has a Lean proof. The new eight-step exercise uses symbolic linear expressions checked in JavaScript. Four classes do not descend within this window. The full conjecture remains open.

**Combining the examples.** With equal shares, peak work stays below twelve hours in every version exactly when the highest estimate of extra work stays below twelve. Among seven possible estimates at each of three stages, 4 × 3 × 4 sequences hide a broken promise between two acceptable endpoints. Unequal sharing would require a new analysis.

Add new dated bilingual entries at the top of the index. Keep anchors, check related questions and prior work, test a counterexample and retain a reproducible comparison. Date corrections and link to previous versions. Keep drafts private until individually approved for publication through a checked pull request. Publication approval confers neither scientific validation nor a claim of priority.
