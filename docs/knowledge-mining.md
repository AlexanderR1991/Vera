# OpenSource Knowledge Mining

[Auf der Website ausprobieren](https://alexanderr1991.github.io/Vera/de/knowledge-mining/) · [English](#english)

Wenn KI eine Aufgabe um zwei Stunden verkürzt, kann ich dann früher nach Hause gehen? Der Dienstplan kann gleich bleiben. Wer nur die Dauer der Aufgabe erhebt, kann die Frage nach meiner freien Zeit nicht beantworten.

**So arbeitet Vera.** Wir suchen in öffentlichen Quellen nach übersehenen Verbindungen, Widersprüchen und Lücken. Zu einem Fund gehören die genauen Stellen und Fassungen, die Suchregel, eine konkurrierende Erklärung und eine Prüfung, bei der wir unsere Einschätzung ändern würden. Andere können die Regel verändern und denselben Vergleich wiederholen. Die erste ausführbare Suche wertet Veras redaktionelle Verweise aus. Sie liest keine freien Texte und benötigt weder Modell noch Netzzugang.

## Selbst prüfen

Im Projektverzeichnis mit Node.js ab 22.12 ausführen. Für einen reproduzierbaren Vergleich den Git-Stand und lokale Abweichungen festhalten.

```sh
git rev-parse HEAD
git status --short
node scripts/knowledge-mining.mjs
node scripts/knowledge-mining.mjs --without Q-007 Q-005
node --test tests/knowledge-mining.test.mjs
```

Der [Befehl](../scripts/knowledge-mining.mjs) gibt JSON mit Prüfsummen der drei Eingaben, Verweisen, Einwänden und Revisionsbedingungen aus. Die [Regel](../src/lib/knowledge-mining.mjs) liest [Grundfragen](../public/knowledge/universal-questions.v1.json), [Fragenatlas](../public/knowledge/questions.json) und [Aussagen](../public/knowledge/claims.json). Eine Suche ändert keine Datei. Die Ausgabe bleibt ein Vorschlag (`ai_draft`).

| Was bleibt nach jedem Schritt? | Mit allen Verweisen | Ohne Q-007 ↔ Q-005 |
| --- | ---: | ---: |
| Alle Paare aus 16 Grundfragen und 7 Atlasfragen | 112 | 112 |
| Nach Ausschluss der 20 direkten Zuordnungen | 92 | 92 |
| Mindestens zwei verschiedene gemeinsame Themen | 3 | 3 |
| Begründeter Bezug zu einer bereits zugeordneten Atlasfrage | 3 | 2 |
| Mindestens eine zusätzliche Aussage im Vergleich zu **allen** direkt zugeordneten Atlasfragen | 2 | 1 |

Vergleich am [Ausgangsbestand](https://github.com/AlexanderR1991/Vera/tree/53953ce3714351aa381f02ccf0c8fbb446095f64/public/knowledge). Jede Zeile zählt Paare, auch bei mehreren Verweisen. Die Suche folgt Beziehungen in beide Richtungen. Die Richtung der ursprünglichen Begründung bleibt erhalten. Die Schwelle von zwei Themen ist eine überprüfbare Wahl. Ein einziger treffender Begriff kann reichen, zwei unpassende können täuschen.

## Was haben wir dazugelernt?

- **Arbeitszeit.** U-011 verweist auf Q-005. Q-007 steht mit Q-005 in Beziehung und führt zur Verteilungshypothese P-001. Die [Alltagsfrage zur KI](../public/knowledge/everyday-questions.json) gab es längst, und U-011 führte bereits zum Politikpapier. Neu ist der vorgeschlagene direkte Verweis auf Q-007. Entferne die Beziehung im Versuch. Dann entfällt dieser Vorschlag. Die Hypothese bleibt offen. Vergleiche bei ähnlicher Arbeit über die Zeit Aufgabenzeit, tatsächliche Arbeitszeit, Lohn und Auslastung. Auch eine höhere Nachfrage kann erklären, weshalb die Schicht gleich lang bleibt.
- **Selbstbestimmung.** U-008 führt über Q-003 zu Q-005 und damit zum Wert G-005. Eine Bearbeitungszeit kann sinken, während der Betroffene weniger mitentscheiden kann. Prüfe, ob er einen Vorschlag ablehnen und weiterhin gewünschte Hilfe erhalten kann. Wer freiwillig die ganze Aufgabe abgibt, kann gerade damit selbst entscheiden.
- **Verworfener Vorschlag.** U-012 und Q-002 teilen Themen und einen Weg über Q-006. H-001 ist über Q-006 bereits erreichbar. Eine eigene Frage kann trotzdem nützlich sein. Der Filter bewertet nur den zusätzlichen Verweis auf eine Aussage.

## Wann hilft das Verfahren?

Vergleicht für dieselbe Frage und dasselbe Zeitbudget den direkten Einstieg im Atlas mit den Vorschlägen. Können Leser die relevante Stelle, ihren stärksten Einwand und eine Grenze korrekt wiedergeben? Haltet auch Fehlverknüpfungen fest. Wenn die Vorschläge Leser zu unbelegten Behauptungen verleiten, nehmt die betroffene Empfehlung zurück und überprüft die Regel. Ein Nutzen für Menschen ist bislang offen.

Die [Quellenprobe](quellenprobe.md) prüft Abhängigkeiten gesondert. Für eine Aufnahme als Teilbefund gilt die [menschliche Prüfung](grundfragen-kreislauf.md). Weder die Anzahl der Verweise noch eine KI-Antwort ändert den Prüfstand. Keine privaten Gespräche als Material. [Code unter MIT, eigene Texte unter CC BY-SA 4.0, fremde Inhalte nach ihren jeweiligen Rechten](../LICENSING.md).

## English

[Try the example](https://alexanderr1991.github.io/Vera/en/knowledge-mining/). If AI saves two hours on a task, can I go home early? A shift can stay the same length. Measuring task duration alone cannot answer the question.

Vera looks for overlooked connections, contradictions and gaps in public sources. Record the exact passages and versions, the search rule, an alternative explanation and a test that could change the conclusion. Anyone can change the rule and repeat the comparison. The first implementation reads three editorial registers offline. It has no model or free-text interpretation.

Run the commands above in a checkout with Node.js 22.12 or newer. Record the revision and any local changes. The JSON includes input digests, proposed connections, objections and revision conditions. The scan writes no files. The [source](../src/lib/knowledge-mining.mjs) checks each pair only once. It follows links both ways for discovery while preserving the original direction.

| Remaining pairs in the example above | All links | Without Q-007 ↔ Q-005 |
| --- | ---: | ---: |
| 16 broad questions paired with 7 atlas questions | 112 | 112 |
| Exclude 20 direct links | 92 | 92 |
| At least two distinct shared topics | 3 | 3 |
| Documented relation to a directly linked atlas question | 3 | 2 |
| At least one claim absent from all directly linked questions combined | 2 | 1 |

- **Time.** U-011 already points to Q-005 and the policy paper. Q-007 links to Q-005 and leads to hypothesis P-001. The everyday question already existed. Removing the relation drops the proposed shortcut to Q-007. The hypothesis remains open. Compare task time, hours worked, pay and workload across similar workplaces over time. Rising demand could also explain an unchanged shift.
- **Agency.** U-008 connects through Q-003 to Q-005 and the value G-005. Faster service may leave less choice. Can someone refuse a recommendation and still get help? Freely handing off a whole task can itself be a choice.
- **Excluded pair.** Q-002 offers U-012 no additional claim because Q-006 already points to H-001. Its wording could still help. Two topics are a design choice that may miss good links or admit poor ones.

Compare direct lookup with the proposed paths on the same question and time budget. Can readers identify a relevant passage, its strongest objection and a limit? Check misleading suggestions and withdraw them if they encourage unsupported conclusions. Benefits to readers remain untested. Check source independence separately. Proposals stay drafts pending human review. Keep private conversations out. [MIT for code and CC BY-SA 4.0 for original prose, subject to third-party rights](../LICENSING.md).
