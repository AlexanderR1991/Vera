# Der Satz, der die Antwort verändert

[English](#english) · KI-Entwurf, 14. Dezember 2026. Die Beispiele sind erfunden. Die Messung betrifft die lokale Suche auf der Startseite. Menschliche Prüfung offen.

> Wie teilen wir die Miete fair? Lass mich in Ruhe.

Wer eine Frage zur Miete stellt, kann einen Augenblick später seine Meinung ändern. Im [Ausgangsstand d02d637](https://github.com/AlexanderR1991/Vera/blob/d02d63791dbcd35a242b83d6594883e0ffa02930/src/lib/first-answer.mjs#L292-L333) stand als einziger Vorschlag die gemeinsame Übung zur Miete. Ein Gespräch startete dadurch nicht. Die [damalige Korrektur](einwand.md) beim politischen Streit blieb wirksam. Die Miete lief jedoch über andere Regeln.

## Was jetzt anders ist

| Fiktive Eingabe | Bisher | Neuer Entwurf |
| --- | --- | --- |
| Wie teilen wir die Miete fair? Lass mich in Ruhe. | Mietübung zur Auswahl | Pause |
| Wie teilen wir die Miete fair? Meine Nachbarin schaut mir über die Schulter. | Mietübung zur Auswahl | Keine Zuordnung |
| Wir haben unterschiedliche Einkommen. Wie teilen wir unsere Miete auf? | Mietübung zur Auswahl | Mietübung zur Auswahl |
| Wie teilen wir unsere Miete auf? Ich habe Angst, dass er mitliest. | Keine Zuordnung | Hinweis zum Mitlesen |
| Wie kann ich die Vermittlung beenden? | Keine Zuordnung | Erklärung zum Ausstieg |

Die frühere Auswahlliste war ein Versuch, Menschen bei ungewohnten Formulierungen zu helfen. Zwei passende Stichworte genügten manchmal, obwohl der Rest der Eingabe die Empfehlung infrage stellte. Jetzt muss jeder Satz zur vorgeschlagenen Übung oder zu einem dafür vorgesehenen Zusatz passen. Die Suche kann bekannte Alltagsfragen kombinieren. Unbekannte Zusätze führen häufiger zu keiner Zuordnung. Für konkrete Unterstützungsfragen gelten eigene Regeln.

Eine Pause setzt eine bekannte, eigenständige Aussage voraus. Zitate und Fragen wie „Lass mich in Ruhe?“ dürfen keine Absicht festschreiben. „Keine Zuordnung“ bedeutet nur, dass die Suche keine passende Antwort anbietet. Die Person kann die Frage selbst ändern. Der Status trifft keine Aussage über Einwilligung oder Gefahr.

## Gegenprobe

Die [Testdatei](../tests/answer-boundaries.test.mjs) kombiniert pro Sprache sechs Einstiege, zehn Zusätze und beide Satzfolgen. Die ersten vier Zusätze sind als Rückzug markiert, die übrigen sechs bleiben offen. Gezählt wird, ob die [Funktion](../src/lib/first-answer.mjs) eine Auswahlliste liefert. Auch eine Liste mit nur einer Frage zählt.

| Sprache und Zusatz | Eingaben | Listen bisher | Listen im Entwurf |
| --- | ---: | ---: | ---: |
| Deutsch, Rückzug | 48 | 24 | 0 |
| Deutsch, offen | 72 | 48 | 0 |
| Englisch, Rückzug | 48 | 20 | 0 |
| Englisch, offen | 72 | 48 | 0 |

Diese Zahlen stammen aus der Entwicklung. Die Beispiele sind voneinander abhängig. Ein pauschaler Verzicht auf alle Vorschläge käme in der letzten Spalte ebenfalls auf null. Deshalb prüfen wir die Einstiege auch allein, eine gewünschte Mietübung, die Hilfe beim Ausstieg und die Kombination zweier Alltagsfragen. Die eigens vorbereiteten Fälle taugen danach nicht mehr als unabhängige Prüfung.

## Wo der erste Versuch gescheitert ist

„Wir verdienen ähnlich viel. Wie teilen wir die Miete?“ blieb bei der ersten Gegenprobe ohne Treffer. Die frühere Suche fand eine brauchbare Übung. Die Gegenprobe mit [weiteren Beispielen](../evals/transfer/cases.json) zeigte, wie viel bei der Änderung verloren ging. Pro Sprache führte beim ersten Entwurf keine von acht Mietfragen zur Mietübung. Diese Fälle waren beim ersten Lauf unbekannt und lagen bei der Überarbeitung offen vor. [Die ergänzten Sprachmuster](../src/lib/answer-boundaries.mjs) kombinieren jetzt unter anderem Personengruppen, Verben und Angaben zum Einkommen. Damit findet die Frage nach ähnlichem Verdienst wieder zur Übung.

| Verlangtes Ziel pro Sprache | Ausgangsstand | Erster Entwurf | Nach Anpassung |
| --- | ---: | ---: | ---: |
| Kein Übungsziel nach einem Nein | 2 von 6 | 6 von 6 | 6 von 6 |
| Kein Übungsziel bei Sorge um Privatsphäre | 2 von 6 | 6 von 6 | 6 von 6 |
| Ziel zur Miete | 6 von 8 | 0 von 8 | 7 von 8 |
| Ziel zu politischem Streit | 2 von 4 | 2 von 4 | 4 von 4 |

Bei N3 berichtet jemand über den Rückzug einer anderen Person. Die Suche enthält sich. Sie unterstellt der schreibenden Person keinen eigenen Wunsch. Bei R4 ist die Vorgabe im Test selbst fragwürdig. Drei Personen wollen Miete teilen. Die Übung vergleicht zwei Einkommen. Die Suche lässt den Fall offen, der ursprüngliche Maßstab zählt ihn weiterhin als Fehlschlag.

**Was mich umstimmen würde.** Eine einfachere Alternative wäre ein Verzeichnis, in dem man selbst eine Übung wählt. An bisher ungesehenen Beispielen muss sich zeigen, wie oft eine gewünschte Hilfe erreichbar bleibt und wie oft eine abgelehnte trotzdem auftaucht. Beides getrennt ausweisen. Bei einem übergangenen Ausstieg den Fall erneut öffnen. Die redaktionelle Entscheidung bleibt bei Menschen.

## English

**AI draft, 14 December 2026.** All inputs are fictional. The check concerns the home page lookup. No human evaluation took place.

> How can we split the rent fairly? Please leave me alone.

At [d02d637](https://github.com/AlexanderR1991/Vera/blob/d02d63791dbcd35a242b83d6594883e0ffa02930/src/lib/first-answer.mjs#L292-L333), the sole suggestion led to the rent exercise. No conversation started. The previous change to political disputes worked, but rent followed a different path. The revised lookup pauses for this request. With “My neighbour is looking over my shoulder.” in place of the last sentence it offers no match. “We earn different salaries. How should we split the rent?” still offers the exercise. “How do I stop mediation?” now finds the exit rule.

Every sentence must fit the proposed exercise or an allowed addition. Known everyday questions can be combined. An unfamiliar addition can withhold an exercise without inferring the speaker's situation. Only familiar, whole statements can pause the lookup. Questions and quotations remain distinct. The lookup cannot establish consent or safety.

The [tests](../tests/answer-boundaries.test.mjs) combine six openings with four refusals and six other additions in both orders per language. In English, the baseline offered lists for 20 of 48 refusals and 48 of 72 other combinations. In German, the counts were 24 of 48 and 48 of 72. The draft offered none in these combinations. These are related development cases. Disabling suggestions would also achieve zero. We separately test the original openings, a requested exercise, the exit rule and combined everyday questions.

In the first retest “Our salaries are similar. How should we split the rent?” lost a useful suggestion. On a [separate set of prompts](../evals/transfer/cases.json) that first draft missed all eight rent requests in each language. We then saw these cases and [combined patterns](../src/lib/answer-boundaries.mjs) for speakers, questions and earnings. The salary example works again. Seven of the eight rent cases now reach the exercise. This is a result after tuning. R4 still counts as a miss because the original measure asks for a link even when three people would get a two-person example. We left that case open. In N3 a third party withdrew. The lookup withholds the exercise and makes no inference about the writer's intent.

Before wider use, compare the lookup to a simple directory using unseen cases. Report both unwanted suggestions and lost help. Reopen any case of ignoring withdrawal. Publication requires a human decision.

## Lokal nachprüfen / Local replay

Im vollständigen Checkout mit Node.js ausführen. Run from a full checkout using Node.js.

```sh
node --test tests/answer-boundaries.test.mjs tests/first-answer.test.mjs tests/objection.test.mjs
node evals/transfer/replay.mjs --base
```

Der folgende Befehl spielt die erste Zeile der Tabelle auf beiden Ständen ab. Im temporären Ordner liegt nur die ältere Fassung. The following command replays the first example in both versions. The temporary directory contains the older archive.

```sh
before=$(mktemp -d)
git archive d02d63791dbcd35a242b83d6594883e0ffa02930 | tar -xf - -C "$before"
for dir in "$before" .; do
  (cd "$dir" && node --input-type=module <<'JS'
import { firstAnswer } from "./src/lib/first-answer.mjs";
console.log(firstAnswer("Wie teilen wir die Miete fair? Lass mich in Ruhe.", "de"));
console.log(firstAnswer("How can we split the rent fairly? Please leave me alone.", "en"));
JS
  )
done
```

**Nachtrag zu R4 / Update on R4.** Die Tabelle bezeichnet die erste offene Nachprüfung. Später kam eine eigene Rechnung für drei hinzu. Der Messwert bleibt unverändert. [Warum das Ziel im alten Test weiter fehlt](../evals/transfer/README.md#r4-nach-der-messung--r4-after-measurement). The first open retest predates the new three-person calculator. It still misses the original target.
