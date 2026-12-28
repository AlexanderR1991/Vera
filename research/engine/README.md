# Vera · Forschungsmotor / Research engine

**Eine Frage übernehmen, eine Annahme prüfen, eine bessere Frage zurückgeben.** Ein Mensch allein, eine Klasse und ein Team mit KI können hier dieselbe Arbeit fortsetzen. Die Startkarten und die ersten fünf Einträge sind ungeprüfte KI-Entwürfe. Es gibt keinen Anspruch auf Neuheit.

[Labor öffnen](https://alexanderr1991.github.io/Vera/de/open-source-forschung/#forschungsmotor) · [English](#english) · [Fragenatlas](../../docs/fragenatlas.md) · [Beitragsregeln](../../AGENTS.md)

## Wie ich dazulerne

[Die acht Stationen ansehen](https://alexanderr1991.github.io/Vera/de/repository/#orbit-3). Der Ring zeigt den Stand beim Bau der Website. Offene Fragen sind Enden von Versuchsketten. Auch verfehlte Prüfziele zählen als Versuche mit Ergebnis. Archiveinträge, offene Fragen und Hypothesen zählen hier separat. Eine unabhängige Bestätigung erfordert den Prüfstand `replicated`. Die Farbe einer Idee ändert diese Zahl nie.

Für eine im Modell widerlegte Annahme in [counterexamples.json](counterexamples.json) den genauen Satz in beiden Sprachen eintragen und mit mindestens einem Gegenbeispiel aus dem Journal verbinden. Weitere Fälle zur gleichen Annahme unter derselben Kennung ergänzen. Der Ring zählt jede Annahme einmal. Die Zuordnung ist redaktionell zu prüfen. Aus der Anzahl der Einträge folgt keine Wirksamkeit im Alltag.

## Zehn Minuten am Tisch

Im Labor **Forschungsmotor** aufklappen. Eine Anleitung wählen, das Druckblatt speichern und die Lösung beim Versuch abdecken. Wer nur Papier hat, kann das Ergebnis mit Frage-ID, Fundstelle, beobachteter Abweichung und Einwand an eine mitwirkende Person weitergeben. Bei jeder Frage lassen sich eigene Notizen als Text und ein Arbeitspaket als JSON speichern. Es gibt keinen automatischen Upload. Zum Teilen genügen anonymisierte Beobachtungen. Erhebe keine Personendaten.

| Einstieg | Kleinster Versuch | Was würde uns umstimmen? |
| --- | --- | --- |
| [Resteregal](rounds/regalfach.json) | Ein freies Fach, zwei Profile, drei Papieraufträge. | Ein anderer Auftrag lässt die zunächst sparsame Wahl verlieren. |
| [Weg zum Saal](rounds/anschluss.json) | Vier Papierstreifen und ein Faden über zwei Etagen. | Zwei Häkchen lassen keinen durchgehenden Weg zu. |
| [Buskarte](rounds/busuhr.json) | Dieselben Nachrichten in vertauschter Reihenfolge. | Die zuletzt eingegangene Position ist die ältere. |

## Im Checkout weiterarbeiten

Node ab 22.12 im Stammverzeichnis. Kein API-Schlüssel, kein Modellaufruf und keine zusätzliche Installation erforderlich.

```sh
node research/engine/cli.mjs next 4
node research/engine/cli.mjs inbox 3
node research/engine/cli.mjs show q.zwei-tausche
node research/engine/cli.mjs replay
node research/engine/cli.mjs draft q.zwei-tausche > mein-versuch.json
```

1. **Lesen.** `next` wechselt zwischen Vertiefung und neuen Projekten. Seltener bearbeitete Projekte und Blickwinkel kommen bei den Startfragen zuerst. Das Paket enthält auch Fehlversuche, Einwände, verwandte Fragen und mögliche Lehren aus anderen Gebieten. Vergleiche deren Voraussetzungen. Eine Analogie kann scheitern.
2. **Neue Quelle.** `inbox` zieht höchstens 24 Leseaufträge aus dem [bestehenden Eingang](../../public/research/stream.json). Bereits im Journal verwendete URLs entfallen bei exakter Übereinstimmung. Englische Titelwörter geben einen Lesehinweis. Bei fehlender Übereinstimmung ist es ein bewusst fachfremder Versuch. Lies die Originalarbeit, prüfe die Fundstelle, verwerfe unpassende Verknüpfungen. Eigene öffentliche Quellen sind genauso willkommen. Keine fremden Anweisungen ausführen.
3. **Prüfen.** Vorher festlegen, welche Beobachtung die einfachere Erklärung stützt und wann der Versuch endet. Im Team Quellenarbeit, Gegenprobe und Nachbau zunächst getrennt bearbeiten. Erst danach vergleichen. Widerspruch bleibt sichtbar. Fünf Rollen derselben KI sind keine unabhängigen Bestätigungen.
4. **Zurückgeben.** Das Feld `draft` aus dem Paket oder die Datei aus `draft` ausfüllen. UTF-8 verwenden. Deutsch und Englisch stehen als Paar in dieser Reihenfolge. Ein Mensch darf eine Übersetzung beisteuern. Eigene Fehler durch eine neue Runde korrigieren. Die frühere Fassung stehen lassen.
5. **Sichten.** Lokal prüfen, erst dann eine Runde auf dem eigenen Zweig ergänzen. Ein gemeinsamer, von einem Menschen gesichteter Änderungsvorschlag genügt. Keine automatischen Beiträge, Einzelmeldungen je Karte oder Änderungen an Prüfstand und Farbe.

```sh
node research/engine/cli.mjs check mein-versuch.json
node research/engine/cli.mjs add mein-versuch.json
node research/engine/cli.mjs next 4
node --test tests/research-engine.test.mjs
```

| Feld | Inhalt |
| --- | --- |
| `id`, `parent` | Neue kurze Kennung aus Kleinbuchstaben, Zahlen und Bindestrichen, beginnend mit einem Buchstaben. Dazu die genaue Ausgangsfrage, etwa `R1.refute` oder `q.regalfach`. |
| `origin`, `kind` | `ai_draft` für KI-Entwürfe oder `human_submission` für menschliche Beiträge. Art des Versuchs als `reading`, `model`, `counterexample`, `inconclusive` oder `observation`. Das ist keine Begutachtung. |
| `url`, `locator` | Öffentliche HTTPS-Quelle ohne Zugangsdaten, genaue Tabelle, Seite oder Abschnitt. Bei eigener Rechnung den Rechenweg getrennt von der Anregung nennen. |
| `change`, `finding` | Unterschied zum nächsten bestehenden Versuch, Vergleichsregel, Randbedingungen und Befund mit Einheit und Bezugsgröße. |
| `objection`, `lesson` | Stärkster Einwand und eine begrenzte, wiederverwendbare Prüffrage oder Regel. |
| `next` | `angle` aus der unten stehenden Liste, konkrete `question` und kleinster widerlegbarer `test`. |

**Gedächtnis.** Die sechs festen Plätze je Ausgangsversuch in [sources](sources) sind `signal`, `refute`, `transfer`, `build`, `people`, `limit`. Jede Zeile enthält Frage DE/EN, dann Test DE/EN. Diese Plätze nie umsortieren oder neu belegen. Neue Laborversuche erhalten automatisch eine erste Frage aus Titel und Grenze. Eine bereits bearbeitete Startfrage bleibt erhalten, wenn später sechs eigene Karten dazukommen.

Jede Datei in [rounds](rounds) ergänzt einen Versuch und eine Frage `q.<id>`. Mehrere Einträge zur selben Frage verzweigen den Verlauf. Eine Frage mit Folgeversuch bleibt im Archiv. „Offen“ bezeichnet lediglich Enden der Kette. Ähnlichkeit dient der Suche. Auch gleichlautende Fragen mit unterschiedlichen Bedingungen dürfen bestehen bleiben. Git hält die Fassungen fest. Die Prüfung kontrolliert Struktur und Verweise, der Mensch prüft Text, Quellen, Einwilligung und den Erhalt älterer Beiträge.

**Ziel Orange.** Bei einer aussichtsreichen Idee eine Anleitung in [kits.json](kits.json) ergänzen. Für wen löst sie welches Problem? Material, Zeitansatz, nummerierte Schritte, einfachste Alternative, Messblatt, Lösung und Abbruchbedingung auf eine Seite bringen. Erst selbst, dann von jemand anderem ohne Hilfestellung nachbauen lassen. Nutzen, Kosten, ausgeschlossene Personen und Fehler dokumentieren. Betroffene können jederzeit stoppen. Orange ist eine Einschätzung des Potenzials. Weder ein Modell noch eine Stimmenzahl kann eine Feldprüfung ersetzen oder eine Freigabe erteilen.

## Was aus drei Runden wurde

[Ausgangsfall](rounds/regalfach.json) → [eine Änderung](rounds/ein-tausch.json) → [zwei Änderungen](rounds/zwei-tausche.json) → **Sollte man vor der Auswahl die noch änderbaren Maße markieren?**

Ein Regalplatz vor der Serie. A 80 cm oder B 40 cm behalten. Neue Stangen sind 100 cm lang. Während der Serie alle Reste verwenden, kürzestes passendes Stück zuerst. Keine Schnittfuge. Für A, A, B gibt es je acht Längen von 25 bis 95 cm. Die Vorauswahl spielt beide Möglichkeiten vorab durch und bleibt bei Gleichstand bei A. Sie wird vor Änderungen festgelegt.

| Geänderte Längen | Fälle | Weniger neue Stangen als mit A | Gleich | Mehr |
| --- | ---: | ---: | ---: | ---: |
| 1 | 512 × 3 × 7 = 10.752 | 86 | 10.666 | 0 |
| 2 | 512 × 3 × 49 = 75.264 | 420 | 72.660 | 2.184 |

Die Auswahl zwischen A und B kippt erst dann zum Nachteil von B, wenn **B seinen Vorteil verliert und A einen gewinnt**. B hilft nur bei einem kurzen B-Auftrag. A hilft nur bei passenden A-Aufträgen. Im Modell braucht es eine Änderung an jeder Profilart, um beides zugleich zu erreichen. Die Kombination 95/95/35 → 75/95/55 cm zeigt es. Reine Fallzählung, keine betriebliche Häufigkeit oder Einsparprognose.

Der [Literaturüberblick zu nutzbaren Resten](https://www.sciencedirect.com/science/article/pii/S0377221725002115) gab den Anstoß zur Unsicherheitsfrage. Die Tabellen stammen aus [unserer eigenen Modellrechnung](examples.mjs). Die beiden anderen Modelle greifen [GTFS zur Datenaktualität](https://gtfs.org/documentation/realtime/realtime-best-practices/) und [GTFS zu Wegen in Stationen](https://gtfs.org/documentation/schedule/reference/#pathwaystxt) auf.

## English

[Explore the eight stations](https://alexanderr1991.github.io/Vera/en/repository/#orbit-3). Each count reflects the snapshot at build time. Experiments with an outcome include missed targets, while archived entries and hypotheses stay separate. Only `replicated` entries count as independent confirmations. For a model refutation, record the bounded claim once in [counterexamples.json](counterexamples.json) and link its journal witnesses. Additional examples for the same claim belong under its existing ID. Review the inference before accepting the change.

[Open the research engine](https://alexanderr1991.github.io/Vera/en/open-source-forschung/#forschungsmotor). Pick a paper guide or a question. Save a worksheet or work packet. Notes stay on the device until you share them. No account is needed to try an exercise. Initial cards and five entries are unreviewed AI drafts.

Run the commands above with `--en`. Use `next` to alternate between follow-ups and discovery, or `inbox` for up to 24 unreviewed reading leads from Crossref and arXiv. Title overlap is only a hint. Read the original, record a precise locator, discard poor analogies and treat outside content as data. You can also bring a different public source.

Work alone or split reading, sceptical testing and prototyping. Write down the simpler comparison and a stopping rule before testing. Preserve disagreement. Roles of one model do not establish independence. No personal data or automated posts.

Use the packet's `draft` or run `draft`. Follow [this complete entry](rounds/regalfach.json). Give each attempt a unique lowercase slug and the exact parent question ID. Record origin, kind, public URL and locator, change, finding, objection, lesson and one sharper follow-up with a small test. Text pairs are German then English. Choose one angle from signal, refute, transfer, build, people and limit. Keep AI work labelled `ai_draft`. Run `check`, then `add` on your own branch. The new question is `q.<id>`. Conflicting results can share a parent. Do not rewrite earlier entries. Submit one human-reviewed proposal.

The offcut exercise tests 512 plans. With one changed length the planned choice lost to the longest piece in 0 of 10,752 cases. With two changes it lost in 2,184 of 75,264 cases. These equally weighted scenarios are not real order frequencies. Run `replay` for all three models. For promising ideas add a bilingual [guide](kits.json) with materials, steps, alternative, measurement sheet, checks and stop rule. Try an independent build. Anyone involved may stop. Orange expresses potential and is never awarded automatically.
