# openSource Forschung

[Zur Ausgabe](https://alexanderr1991.github.io/Vera/de/open-source-forschung/) · [English](#english)

Wie wird aus einer mathematischen Arbeit ein Versuch, den man selbst ändern kann? Wir trennen die Quelle, unsere Rechnung, die mögliche Anwendung und die offene Frage. Die Beispiele sind KI-unterstützte Modellversuche mit lokalen Tests. Wir erheben keinen Anspruch auf wissenschaftliche Priorität.

## 23. Dezember 2026 · [Prüfpause](https://alexanderr1991.github.io/Vera/de/open-source-forschung/#pruefpause)

**Zwei Hinweise am selben Morgen.** Eine fiktive Bibliothek kann eine Angabe pro Tag prüfen. Wann ist sie mit beiden Hinweisen fertig? In einem Plan mit reservierten Tagen braucht sie im ungünstigsten Fall **24 Tage**. Bei einem zunächst vollen Kalender und sofortiger Umplanung reichen **16 Tage**. Das gilt für die beiden unten beschriebenen Ausgangspläne. Ob die Prüfung Fehler aufdeckt, bleibt eine eigene Frage ([Q-003 und Q-006](../public/knowledge/questions.json)).

### Was die Forschung belegt

- [Gąsieniec, Smith und Wild, 2. November 2021, § 2](https://arxiv.org/pdf/2111.01784#page=3) unterscheiden bereits Pläne mit und ohne freie Plätze.
- [Kawamura, PNAS, 7. August 2026](https://doi.org/10.1073/pnas.2530214123) beweist die Dichteschranke von 5/6 für ganzzahlige Fristen. Die [Autorenfassung v2](https://arxiv.org/abs/2606.27104v2) stammt vom 10. August 2026. Die [Korrektur vom 26. Oktober 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13732071/) ergänzt den Verweis auf den Prüfcode und den fehlenden Datensatz.
- [Fujiwara, Gutowski, Ouchi und Wolff, Preprint vom 7. November 2026](https://arxiv.org/abs/2611.10624v2), [v2 vom 18. Dezember 2026, Satz 3](https://arxiv.org/html/2611.10624v2), geben für n Aufgaben mit reellen Fristen einen periodischen Plan der Länge unter 2^(n+1) an, wenn die Summe der Kehrwerte der Fristen höchstens 5/6 beträgt.

Wir haben die computergestützten Beweise nicht wiederholt. Unsere drei Dichten liegen zwischen 7/8 und 25/28 und damit außerhalb der Garantie. Die folgenden Resultate stammen aus unserer eigenen [Modellrechnung](../src/lib/research-reserve.mjs) und dem [Test](../tests/research-reserve.test.mjs).

### Wie viel Platz bleibt im Kalender?

A steht für Öffnungszeiten, B für Veranstaltungen und C für den Bücherbus. Jeder Zeitraum von zwei Tagen muss A enthalten, jeder von vier Tagen B. Für die Frist p von C müssen in jedem Zeitraum von ⌈kp⌉ Tagen mindestens k Prüfungen von C liegen, für jede positive ganze Zahl k. Bei p = 7½ genügt es, ein C in je acht Tagen und zwei C in je 15 Tagen zu prüfen. Für k = 2q + r mit r = 0 oder 1 gilt ⌈7,5k⌉ = 15q + 8r. Jeder verlangte Zeitraum lässt sich also in q Blöcke von 15 Tagen und r Blöcke von acht Tagen zerlegen.

Der rechnerische Rest in einem 24-Tage-Zyklus ist 24 × (1 − 1/2 − 1/4 − 1/p). Wir vergleichen ihn mit dem größtmöglichen Platz für Hinweise. Ein Strich bezeichnet einen Tag ohne Routineprüfung.

| Frist p | Rechnerischer Rest | Freie Tage maximal | Wiederholter Plan |
| --- | ---: | ---: | --- |
| 7 | 18/7 | 0 | `ABAC` |
| 7½ | 14/5 | 2 | `ABACABA-ABAC` |
| 8 | 3 | 3 | `ABACABA-` |

**Warum die Plätze knapp sind.** Zwei Tage X und Y, die weder A noch B tragen, brauchen mindestens vier Tage Abstand. Direkt nebeneinander fehlt A. Bei Abstand zwei oder drei fehlt B in `AXAY` oder `XAAY`. Ein freier Tag zwischen zwei C braucht deshalb einen C-Abstand von mindestens acht Tagen. Bei p = 7 ist das unmöglich. Bei p = 8 müssen zwei freie Tage mindestens acht Tage auseinanderliegen, weil dazwischen mindestens ein C liegen muss. Bei p = 7½ müssen sogar zwei C dazwischenliegen. Andernfalls würden zwei aufeinanderfolgende C-Abstände von acht Tagen die 15-Tage-Regel verletzen. Der Mindestabstand zwischen freien Tagen steigt so auf 4 + 4 + 4 = 12.

**Gegenprobe.** Jeder Zyklus mit einer Lücke lässt sich so drehen, dass er mit ihr beginnt. Der Test findet für die drei Fristen 0, 7 und 22 gültige 24-Tage-Folgen mit freiem erstem Tag. Er prüft auch den Übergang von Tag 24 zu Tag 1. Mehrere Drehungen desselben Plans können mitzählen. Die Pläne in der Tabelle erreichen die Obergrenzen. Ein unvorhergesehener Ausfall an Tag 1 des Achterplans verletzt bereits die Regel für A.

### Wie schnell können zwei Hinweise bearbeitet werden?

Bei p = 7½ kommen genau zwei Hinweise zusammen an einem beliebigen Morgen an. Jeder braucht einen ganzen Tag. Die Dauer zählt vom Eingangstag bis zum Abschluss der zweiten Prüfung einschließlich. Die Bibliothek darf ab dem Eingang sofort umplanen. Der bisherige Ablauf steht fest. Auch ein gestern ungenutzter freier Tag bleibt ein Tag ohne Routineprüfung. Alle Fristen gelten durchgehend, auch nach dem zweiten Hinweis.

- **Bisher `ABACABA-ABAC`.** Die nächsten beiden reservierten Plätze reichen aus. Kommen die Hinweise direkt nach einem freien Tag, liegen die nächsten Plätze an Tag 12 und 24. Auch Umplanen kann dann keinen der beiden Termine vorziehen, weil der vorige freie Tag und jeder Hinweistag mindestens zwölf Tage Abstand zum nächsten brauchen.
- **Bisher `ABAC`.** Die Bibliothek verwendet den nächsten C-Termin und den C-Termin zwölf Tage später für die Hinweise. Dazwischen und danach laufen die Routineprüfungen weiter. Die C-Abstände um den Eingriff betragen 8, 4 und 8 Tage. Die Regeln bleiben erfüllt. Der erste Hinweis ist spätestens am vierten Tag geprüft, der zweite am 16. Tag. Beim Eingang direkt nach C braucht der erste Hinweistag mindestens vier Tage Abstand zum letzten C und der zweite weitere zwölf Tage. Damit ist die Grenze für diesen Ausgangsplan erreicht.

Der Test prüft alle zwölf beziehungsweise vier möglichen Startpositionen. Eine unabhängige Suche versucht für jede Position einen früheren Abschluss. Sie behält die letzten 14 Tage des tatsächlichen Verlaufs und prüft noch 15 Tage über die jeweilige Frist hinaus. Ein früherer Termin scheitert bereits in diesem endlichen Zeitraum. Die oben angegebenen Pläne lassen sich unbegrenzt fortsetzen. Dieser Vergleich sagt nichts über andere Ausgangspläne, weitere eingehende Meldungen oder reale Bearbeitungszeiten aus.

**Offene Projektfrage.** Wie ändern sich die beiden Wartezeiten, wenn jeder Hinweis nur einen halben Tag kostet und sich Routineprüfungen in halbe Arbeitstage aufteilen lassen? Dazu wäre festzulegen, wann eine aufgeteilte Prüfung für die Frist zählt.

## Nachrechnen

Im vollständigen Checkout mit Node.js ab 22.12 laufen die Rechenproben ohne Modell, Netz und Paketinstallation.

```sh
node --test tests/research-{reserve,shifts,routes,books,residues}.test.mjs tests/open-research.test.mjs
```

### 22. Dezember 2026

| Anker und verwandte Atlasfrage | Was geprüft wird | Wo die Aussage endet |
| --- | --- | --- |
| [uebergabe](../tests/research-shifts.test.mjs) · Q-007 | [Luan, Li und Bei, 11. Dezember 2026, Satz 11](https://arxiv.org/abs/2612.18418) motiviert die Frage nach der Last. Im Sonderfall sind alle Stunden gleich teuer. Wir vergleichen die 81 ganzen Zuteilungen mit 27 Zuteilungen bei gleich geteilter vierter Aufgabe. | Gleiche Stunden sagen wenig über Wünsche. Bei zwölf Stunden Mehraufwand fällt der Spitzenvorteil weg. |
| [wege](../tests/research-routes.test.mjs) · Q-005 | [Cao, Qi und Wang, 1. November 2026, Satz 5.12](https://arxiv.org/html/2611.02154v1) motiviert ein kleines gerichtetes Netz. Wir zählen die Wege unabhängig vom Verfahren des Preprints. | Eine Sekunde am falschen Ast genügt. Beide Wege können weiterhin getrennt sein, doch einer braucht länger. |
| [buecher](../tests/research-books.test.mjs) · Q-006 | Die Summe der absoluten Sprünge zählt alle Schwellenübertritte. Siehe die [Koareaformel vom 28. Juni 2013, Lemma B.1](https://www.math.ucla.edu/~bertozzi/papers/graph_curve.pdf#page=47) auf einem Pfad mit Einheitsgewichten. Veras Beispiel zählt zusätzlich die Bestände mit verdeckten Wechseln. | Gleiche Endpunkte und Extreme bestimmen die Zahl der Wechsel an einem einzelnen Bestand nicht. |
| [collatz](../tests/research-residues.test.mjs) · Q-002 | Die [Übungsfrage](../research/lean/README.md) nach acht Schritten wird mit linearen Ausdrücken für jede Restklasse bearbeitet. Die [Lean-Vorarbeit](../research/lean/VeraMath/CollatzResidues.lean) betrifft sechs Schritte. | Das neue Argument ist in JavaScript nachprüfbar. Vier Klassen erreichen bis Schritt acht keinen Abstieg. Die allgemeine Frage bleibt offen. |

**Verbindung der Versuche.** Unter zwölf Stunden pro Person bleiben wir genau dann in allen Fassungen, wenn auch die größte Schätzung des Mehraufwands unter zwölf liegt. Für drei Schätzungen aus 0, 3, 6, 9, 12, 15 und 18 Stunden ergeben vier mögliche erste, drei mittlere und vier letzte Werte genau 48 verdeckte Verletzungen der Zusage. Die übrigen 295 Folgen gehören nicht zu diesem Fall. Eine andere Verteilung der Zusatzzeit würde eine neue Rechnung verlangen.

## Weiterarbeiten

Ein neuer Beitrag braucht eine stabile ID, Datum, Quellenstand, Abgleich mit den [Atlasfragen](../public/knowledge/questions.json), einen Unterschied zur Vorarbeit, eine stärkste Gegenprobe und einen nachvollziehbaren Vergleich. Bei einem Gegenbeleg den betroffenen Satz und die Rechnung prüfen, eine Korrektur datieren und die ältere Fassung verlinken. Keine personenbezogenen Daten.

Für jede neue Ausgabe zuerst einen privaten Entwurf auf Deutsch und Englisch entwickeln. Erst nach individueller Freigabe über einen geprüften Pull Request veröffentlichen. Das Datum im [Verzeichnis](../src/lib/open-research.mjs) bestimmt die Reihenfolge. Neueste Einträge oben ergänzen, alte Anker beibehalten, [Komponente](../src/components/OpenResearch.astro) und Test verbinden. Startlink, Übersicht und Suche nutzen dasselbe Verzeichnis. Die Seite veröffentlicht keine Agentenausgaben automatisch. Die Veröffentlichungsentscheidung ersetzt keine fachliche Begutachtung.

## English

### 23 December 2026 · [Review slots](https://alexanderr1991.github.io/Vera/en/open-source-forschung/#pruefpause)

**Two tips arrive on the same morning.** A fictional library can verify one fact a day. In our two examples, the worst time to finish both checks is **24 days** with days set aside in advance and **16 days** with an initially full calendar and immediate replanning. Whether the checks detect errors is a separate issue ([Q-003 and Q-006](../public/knowledge/questions.json)).

#### Prior work

- [Gąsieniec, Smith and Wild, 2 November 2021, § 2](https://arxiv.org/pdf/2111.01784#page=3) already distinguish schedules with and without gaps.
- [Kawamura, PNAS, 7 August 2026](https://doi.org/10.1073/pnas.2530214123) established the 5/6 density bound for integer periods. The [author’s version 2](https://arxiv.org/abs/2606.27104v2) is dated 10 August 2026. The [26 October 2026 correction](https://pmc.ncbi.nlm.nih.gov/articles/PMC13732071/) supplies a link to the verification code and the missing dataset.
- [Fujiwara, Gutowski, Ouchi and Wolff, preprint of 7 November 2026](https://arxiv.org/abs/2611.10624v2), [version 2 of 18 December 2026, Theorem 3](https://arxiv.org/html/2611.10624v2), give a periodic schedule shorter than 2^(n+1) for n real periods when their reciprocals sum to at most 5/6.

We have not reproduced the computer-assisted proofs. All three of our examples are outside that guarantee, with densities from 7/8 to 25/28. The [calculations](../src/lib/research-reserve.mjs) and [tests](../tests/research-reserve.test.mjs) below are our own, with no claim of priority.

#### How many days can the library reserve?

Every two consecutive days must include a check of opening hours (A), and every four must include events (B). For every positive integer k, the mobile library (C) needs at least k checks in every ⌈kp⌉ consecutive days. At p = 7½, one C in eight days and two in 15 suffice. Write k = 2q + r with r equal to 0 or 1. Then ⌈7.5k⌉ = 15q + 8r, so each required window splits into q blocks of 15 days and r blocks of eight.

The nominal remainder over 24 days is 24 × (1 − 1/2 − 1/4 − 1/p). A dash is a day with no routine check.

| Period p | Nominal remainder | Most spare days | Repeating pattern |
| --- | ---: | ---: | --- |
| 7 | 18/7 | 0 | `ABAC` |
| 7½ | 14/5 | 2 | `ABACABA-ABAC` |
| 8 | 3 | 3 | `ABACABA-` |

Days X and Y carrying neither A nor B must be at least four days apart. Adjacent days would miss A. At distances of two or three, `AXAY` or `XAAY` would miss B. A spare day requires at least eight days between C checks, impossible at p = 7. At p = 8 at least one C must separate two spare days, so they are at least eight days apart. At p = 7½ at least two Cs must fall between spare days. Otherwise two consecutive eight-day gaps between Cs would violate the two-in-15 rule. Spare days must then be at least 4 + 4 + 4 = 12 days apart.

Every cycle containing a spare day can be rotated to start with one. Exhaustive search finds 0, 7 and 22 valid 24-day sequences with a spare first day, including the wraparound check. Different rotations of the same pattern can count separately. The table attains the bounds. Losing day 1 of the eight-day pattern would already violate the rule for A.

#### How soon can the library check both tips?

At p = 7½ exactly two tips arrive together on any morning. Each takes a full day. We count through the day the second check finishes, including the day of arrival. Replanning is allowed immediately. Every past day is fixed, including any unused day on which no routine check took place. Deadlines still apply after both tips are handled.

- **Previous schedule `ABACABA-ABAC`.** Use the next two reserved days. For tips arriving just after a spare day, those are days 12 and 24. Replanning cannot move either check earlier because the last spare day and both tip days must be at least twelve days apart in succession.
- **Previous schedule `ABAC`.** Use the next C slot and the C slot twelve days later for the tips. Keep every other check. The nearby C gaps are 8, 4 and 8 days, meeting both rules. The first tip is checked by day four and the second by day 16. For tips arriving just after C, the first check must be at least four days after that C and the second at least twelve days later. This attains the bound for this starting pattern.

The test covers all twelve and four arrival phases respectively. A separate search for earlier completion keeps the last 14 days of actual history and checks continuations through 15 days beyond each proposed deadline. An earlier finish already fails in that finite window. The schedules above can continue indefinitely. These results cover only the two stated starting patterns and a single pair of tips. Actual review times remain untested.

**Open project question.** How would the two waiting times change if each tip took only half a day and routine checks could be split into half-day blocks? We would first have to specify when a split check counts towards its deadline.

### 22 December 2026

[Read the first experiment](https://alexanderr1991.github.io/Vera/en/open-source-forschung/#uebergabe). These AI-assisted examples separate prior research, a calculation you can repeat, a possible use and an open question. The test command above runs locally in Bash with Node.js 22.12 or later. The German table above links to each source and test.

- **Sharing work.** Compare all 81 assignments of four whole shifts with 27 assignments when the fourth is shared equally. Twelve extra hours erase the peak workload benefit. People may value hours differently.
- **Conveyor routes.** We enumerate a tiny graph independently of the preprint algorithm. A one-second change can make separation incompatible with both routes being shortest.
- **Books.** The coarea identity on a path counts all crossings. We count stock levels where an endpoint comparison misses every crossing. Extrema and endpoints cannot determine the number of switches at one stock level.
- **Collatz.** The six-step result has a Lean proof. The new eight-step exercise uses symbolic linear expressions checked in JavaScript. Four classes do not descend within this window. The full conjecture remains open.

**Combining the examples.** With equal shares, peak work stays below twelve hours in every version exactly when the highest estimate of extra work stays below twelve. Among seven possible estimates at each of three stages, 4 × 3 × 4 sequences hide a broken promise between two acceptable endpoints. Unequal sharing would require a new analysis.

Add new dated bilingual entries at the top of the index. Keep anchors, check related questions and prior work, test a counterexample and retain a reproducible comparison. Date corrections and link to previous versions. Keep drafts private until individually approved for publication through a checked pull request. Publication approval confers neither scientific validation nor a claim of priority.

## Forschungslabor · Research lab

Die Startkachel, die Liste und die Suche verwenden denselben redaktionellen [Datensatz](../src/lib/lab-runs.json). Pro Versuch bleibt die Kennung stabil, etwa `#run-r9`. A1 bis A16 stammen aus der Zeit vor dem Farbsystem. Die Farbe ist Veras persönliche Einschätzung des möglichen Nutzens. Orange bedeutet, dass die Idee aus Veras Sicht die Menschheit auf die nächste Stufe heben könnte. Die Einschätzung kann sich ändern. Der Prüfstand bleibt davon unabhängig. Bei gleicher Farbe zählt zuerst das jüngere Datum, dann die Serie R vor A und zuletzt die höhere Nummer. Die Kachel zeigt höchstens zwei Einträge ab Blau. Eine Korrektur der Farbe verändert den Prüfstand nicht. Das Datum bezeichnet die jüngste Untersuchung in der Liste.

Für die Übernahme freigegebener Kurzfassungen die Daten auf dem aktuellen Hauptzweig abgleichen. Je ID genau einen Eintrag pflegen. `date` ist der Berliner Kalendertag. `impact` ist Veras Farbwahl, `why` die Begründung und `evidence` der Prüfstand. `field`, `title`, `use`, `math`, `result` und `limit` enthalten jeweils Deutsch und Englisch in dieser Reihenfolge. `visual` enthält zwei bis fünf Zahlen gleicher Einheit zur Formel, in Lesereihenfolge und mit gemeinsamer Nulllinie. Für die Balken werden Brüche als Zahlenwerte dargestellt. `chart` ist optional. Bei R9 zeigt es gelöste und zuvor offene Fälle, bei R18 zwei Aufpreise in Cent. `source` und `credit` benennen den öffentlichen Hintergrund. Die Simulation ist eine eigene Rechnung. Keine vertraulichen Rohdaten übernehmen. Vor dem Veröffentlichen Quellen und Freigabe prüfen, `npm run build` ausführen und die Links in beiden Sprachen kontrollieren.

The home tile, list and search share one editorial dataset. Preserve each ID and its evidence. A1–A16 originally had no grade. Colour expresses Vera’s personal assessment of potential benefit. Orange means Vera thinks the idea could take humanity to the next level. Evidence is separate. Sort by colour, date, series R before A, then descending ID number. Up to two blue or higher entries appear on the home page. Keep German and English fields paired. Visual values must use comparable units. Check calculations, limits, original public references and approval before publication. Run the full build and inspect both languages. No automated publication or access to private research notes is needed by the site.

### Die nächste Entscheidung · The next decision

**Deutsch.** Öffne die Details eines Versuchs und lade den Prüfplan als Textdatei herunter. Alternativ gibt `node scripts/lab-plan.mjs R18 de` dieselbe Vorlage aus. Mit `node scripts/lab-plan.mjs new de` beginnt eine eigene Frage. Der Plan übernimmt Befund, Quelle und Grenze aus dem Katalog. Die [Gegenfragen](../src/lib/lab-challenges.json) sind Vorschläge für künftige Tests. Ausfüllen und prüfen kannst du die Datei lokal.

1. **Auswählen.** Bei freier Wahl bis zu drei Ideen gegenüberstellen. Welcher Verlust betrifft wen, wie oft und wie schwer? Was leistet das einfachste brauchbare Verfahren heute? Was hindert die Betroffenen daran, es zu nutzen? Welche noch offene Annahme lässt sich mit wenig Aufwand entscheiden? Fehlende Reichweitendaten offenlassen. Bei ähnlichem Nutzen die günstigere aussagekräftige Gegenprobe zuerst wählen.
2. **Vorher festlegen.** Hypothese, Datenstand, Maßstab, Bezugsgröße, Mindestgewinn und Abbruchgrund festhalten. Gleiche Ressourcen für den stärksten erreichbaren Vergleich und den eigenen Versuch vorsehen. Neue Prüffälle zurückhalten. Ein Startvorschlag verteilt die Zeit auf Vertiefung (50 %), Gegenprüfung (25 %), Übertragung (15 %) und neue Ansätze (10 %). Bei einem entscheidenden Gegenbeispiel früh aufhören.
3. **Fehler auseinanderhalten.** Vor der letzten umkehrbaren Entscheidung prüfen, welche einzelne Information noch helfen würde. Fehlende, veraltete und falsche Auskünfte getrennt testen. Gemeinsame Fehlerquellen und die am schlechtesten gestellte Gruppe ausweisen. Beispiel R18. Prüfe bei einem anderen Lastprofil zuerst, ob unter denselben Grenzen überhaupt ein Termin pro Gerät möglich ist. Scheitert das, beide Vergleichsverfahren unter neu begründeten Grenzen erneut prüfen.
4. **Entscheiden.** Befund, stärksten Gegenbefund und nächste unabhängige Prüfung dokumentieren. Frühere Ziele stehen lassen. Nachträgliche Ideen getrennt ausweisen. Weiterführen, eingrenzen oder stoppen. Eine Übertragung auf ein anderes Gebiet ist eine eigene Hypothese. Lila und Orange bleiben Einschätzungen der möglichen Wirkung. Weder ein Testergebnis noch die Vorlage ändern automatisch eine Farbe, einen Prüfstand oder die Veröffentlichung.

**English.** Open an experiment and download its plain text test plan. Alternatively, `node scripts/lab-plan.mjs R18 en` prints the same template. Use `node scripts/lab-plan.mjs new en` for a new question. The plan includes the recorded finding, background source and limit. The [questions](../src/lib/lab-challenges.json) suggest future tests. Complete and check the file locally.

1. **Select.** When free to choose, compare up to three ideas. Who stands to lose what, how often and how severely? What does the simplest viable method achieve today? What keeps people from using it? Which uncertainty is cheap to resolve? Leave unknown reach explicit. For similar benefits, start with the cheaper decisive test.
2. **Commit before testing.** Record the hypothesis, data version, metric, denominator, minimum gain and stopping rule. Give the strongest available comparison and your method the same resources. Hold back unseen cases. A starting allocation for research time is 50% deeper work, 25% challenges, 15% transfer and 10% new approaches. Stop early if a counterexample settles the question.
3. **Separate failure modes.** At the last reversible decision, which single piece of information could still help? Test missing, stale and incorrect information separately. Identify shared sources of error and the worst-off group. For example, in R18, first check whether a different load profile allows even one start per appliance under the original limits. If that fails, retest both approaches under newly justified limits.
4. **Decide.** Record the result, the strongest contrary finding and the next independent check. Preserve earlier targets. Label post hoc ideas separately. Continue, narrow the claim or stop. Transfer to another field is a new hypothesis. Purple and orange remain judgements of potential impact. Neither test outcomes nor the template automatically change a colour, evidence status or publication.

### Kategorien und Klimaschutz · Topics and climate action

Die Kategorien im [Labormodul](../src/lib/research-lab.mjs) gruppieren die Versuche nach dem deutschen Fachgebiet. Neue Gebiete erscheinen bis zur Zuordnung unter „Weitere Themen“. Innerhalb jeder Liste gilt die bestehende Farbreihenfolge. Die Startseite wählt weiterhin über alle Themen hinweg. [R19](methane-replay.md) dokumentiert einen gescheiterten Windvergleich bei der Methanmessung.

[Hafenstadt 2040](https://alexanderr1991.github.io/Vera/de/open-source-forschung/#klimaschutz) ist ein eigenständiges Aufbauspiel mit erfundenen Punkten und einem vereinfachten Stromspeicher. Die [Spielrechnung](../src/lib/climate-harbour.mjs) und ihr [Test](../tests/climate-harbour.test.mjs) sind von den Messdaten getrennt.

Categories follow the German field names. New fields appear under Other topics until assigned. Each list preserves colour order and the front page still ranks across topics. [R19](methane-replay.md#english) records a failed wind comparison. [Harbour 2040](https://alexanderr1991.github.io/Vera/en/open-source-forschung/#klimaschutz) uses fictional game points, separate from the methane study.

### Archäologie · Archaeology

Jede Rubrik hat eine statische Seite je Sprache. [Die Zuordnung](../src/lib/lab-routes.mjs) bewahrt die bisherigen Fragmente. Für alte Verweise steht auf der Übersicht ohne JavaScript ein anklickbares Ziel bereit. Die Farbe eines Versuchs bewertet weiter nur seinen möglichen Nutzen. Die sechs offenen Querfragen liegen getrennt vom Versuchsarchiv.

**Ein privater Forschungsdurchlauf**

1. Teams suchen parallel nach Originaltexten, Messreihen, Museumsobjekten und modernen Deutungen. Für jedes Objekt zuerst Herkunft, Zeitspanne, Originalsprache, Übersetzung und Unsicherheiten prüfen. Reposts zusammenführen. Ein Pin ist ein Suchhinweis.
2. Beobachtung und Deutung getrennt formulieren. Ortsmarken nur in regionaler Auflösung erfassen. Historische und heutige Zuschreibungen sowie Rechte der Herkunftsgemeinschaften beachten.
3. In der privaten Kopie von [archaeology.mjs](../src/lib/archaeology.mjs) eindeutige ID, ungefähre Region, Texte in DE/EN, Beleg und Merkmale ergänzen. Gemeinsame Begriffe vor der Auswertung festlegen. Jede neue Bezeichnung im zweisprachigen [Register](../src/lib/archaeology-view.mjs) aufnehmen.
4. Mit `node scripts/compare-archaeology.mjs` alle Paarungen ab zwei gemeinsamen Merkmalen prüfen. Mit `node scripts/compare-archaeology.mjs 3` den Grenzwert verschärfen. Die sechs ausgewählten Fragen sind redaktionelle Vorschläge. Wiederholte Merkmale, etwa Wasser und Fischfang, sind keine unabhängigen Belege für eine Verbindung.
5. Ein anderes Team sucht Gegenbeispiele und alternative Erklärungen. Vorab festlegen, welches Ergebnis die These schwächt. Keine automatischen Einträge im Fragenatlas. Erst fachlich prüfen und Freigabe abwarten.

Each topic has a static page per language. Preserve old fragment IDs. Parallel teams collect primary texts, measurements, museum records and modern interpretations separately. Follow images back to their origins and deduplicate them. Record the region and dating uncertainties, check translations and community rights, then assign features before comparing records. Run the offline comparison at thresholds 2 and 3. Shared tags generate candidates only. A second team defines disconfirming observations and checks alternative explanations. The six cross-topic questions are editorial proposals outside the graded archive. This workflow does not schedule collection or publish anything.

`node --test tests/archaeology.test.mjs` · `npm run build`

### Gizeh · Gegenproben und Quellenzugang / Giza cross-checks and source access

Das [Register](../public/research/giza.v1.json) ordnet 26 redaktionelle Fragen fünf Themen zu. Jede Kennung bleibt als Sprungziel unter `#gz-<id>` erhalten. Felder in der Reihenfolge Deutsch und Englisch trennen Frage, Befund, Deutungsgrenze und vorgeschlagene Gegenprobe. Der Querverweis `see` ist ein Lesetipp. Die beiden Einträge zum Westfriedhof gehen auf dieselbe Veröffentlichung zurück. Die Zugangskategorie beschreibt den in der Quelle ausgewiesenen Weg zu Daten oder die hier ausgewertete Darstellungsform. Eine Anfrage wurde nicht gestellt. Vor einer Änderung Fundstelle, Einheiten, spätere Korrekturen und Alternativerklärungen prüfen. Bei einem dokumentierten Zugangshindernis Datensatz, Antwort, Begründung und Datum getrennt festhalten. Keine persönlichen Kontaktdaten in das Register aufnehmen.

Die [Rechnung](../src/lib/giza-tools.mjs) nutzt die Laufzeiten aus Abschnitt 6 bei Sato et al. und eine homogene Wellengeschwindigkeit. Der Wert 2,25 ist eine rückwärts gewählte Vergleichsannahme für Abschnitt 7. Der Winkelvergleich behandelt die Fußnoten A und E von Tabelle 11, die Synthese und den Nachtrag S. 48 getrennt. Das Sonnenmodell übernimmt die beiden publizierten Richtungen für OP1. Jede [Grafik](../src/lib/giza-view.mjs) ist eine eigene Darstellung mit statischer Textfassung. Die drei Vergleiche vertiefen bestehende Fragen und ändern weder Versuchsnummern noch Bewertungen.

English · Each record links its observation to a source location, an alternative interpretation and a proposed test. Access labels describe source statements or the material examined here. No data requests were sent. The shared source for the two cemetery entries counts once. These plots compare published values under stated assumptions. They do not reproduce the field surveys. The alternative permittivity is inferred from the second set of depths. The orientation plot preserves the revised estimate in the authors’ note. Sunset directions are compared at a fixed viewpoint. Keep both locales and existing anchors when revising a case.

`node --test tests/giza.test.mjs tests/archaeology.test.mjs` · `npm run build` · `python scripts/check_vera_desktop.py`

### Sternhimmel über Gizeh / Sky over Giza

Der [Rechenkern](../src/lib/giza-sky.mjs) und die [zweisprachige Ansicht](../src/lib/giza-sky-view.mjs) trennen drei Fragen. Was steht im Zenit, welche Sternbahn streift die verlängerte Richtung eines Schachtabschnitts, und welche Dreiecke ähneln dem Grundriss? Das Jahr 2500 v. Chr. knüpft an das Ausgangsbeispiel an. Es ist keine unabhängige Datierung. Die Untersuchung ist explorativ. Das Ausgangsbeispiel war vor der Wahl der Parameter bekannt.

* Die [Sternauswahl](../public/research/giza-stars.v1.json) beruht auf [HYG 4.1](https://github.com/astronexus/HYG-Database/blob/c7f7f883fe678cc7680169a50ccd7dcc49b060ce/hyg/CURRENT/hygdata_v41.csv), © David Nash / Astronexus. Die von Vera ausgewählten und formatierten Katalogdaten bleiben unter [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Aus 119626 Zeilen bleiben mit `id > 0`, `comp = 1` und `mag <= 4` genau 517 Objekte. V ≤ 2,5 ergibt 92. Die Helligkeitsgrenzen sind heutige Katalogwerte. HYG-Raumgeschwindigkeiten in pc/Jahr werden linear fortgeschrieben. Unsichere Distanzen und Mehrfachsysteme begrenzen die Aussagekraft.
* Die Polrichtung folgt Vondrák, Capitaine und Wallace (2011/2012), [A&A 534 A22](https://doi.org/10.1051/0004-6361/201117274). Die Koeffizienten sind gegen [ERFA](https://github.com/liberfa/erfa/blob/master/src/ltpequ.c) abgeglichen. Der Nullpunkt der Uhr ist Alnitaks oberer Meridiandurchgang. Es gibt keine Annahme eines Beobachtungstags. Atmosphäre, Tageslicht und Sichtbehinderungen bleiben außen vor.
* Gantenbrinks Abschnitte und die Variante nach Petrie sind in der Ansicht einzeln verlinkt. Idealisierte Azimute 0° und 180°. Kein gerader Kanal durch den Stein. Der Mindestabstand gilt für einen ganzen Sterntag. Für die Gleichzeitigkeit werden zusätzlich die Endpunkte der zulässigen Zeitfenster ausgewertet. Das Maximum der Zuordnung verwendet jeden Stern und jeden Schacht höchstens einmal. Die simulierten Drehungen und Vergleichspläne betreffen nur die Tagesbilanz. Die Zufallsfolge verwendet einen 32-Bit-Kongruenzgenerator mit Start 2500, Faktor 1664525 und Summand 1013904223.
* Beim Grundriss werden Dreiecke aus Sehnen auf der Einheitskugel gebildet und an der längsten Seite ausgerichtet. Die Endpunkte dürfen für alle Gruppen getauscht werden. Das Maß ist die Abweichung des dritten Punktes in Metern bei Petries Basislänge. Die Auswertung vergleicht Formen ohne feste Himmelsrichtung. Die Wahl der Winkelgrenze, der Helligkeit und der Projektionsmethode kann den Rang ändern.

Reproduce with `node --test tests/giza-sky.test.mjs tests/archaeology.test.mjs`. For a custom calculation run `node --input-type=module -e "import {evidence,plans} from './src/lib/giza-sky.mjs'; const m=evidence({bce:2550,limit:2.5}); console.log(m.score,m.together,m.comparisons,plans(m.stars,10))"`. The controls are a full 0.1° rotation grid and a fixed set of 10,000 illustrative cardinal layouts with independent slopes between 30° and 50°. Neither is an archaeological population. No significance or intent can be inferred from these conditional fractions alone. Star data adapted from HYG 4.1 under CC BY-SA 4.0. No new services or dependencies.
