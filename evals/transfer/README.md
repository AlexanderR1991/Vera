# Bleibt die Hilfe erreichbar? · Can people still find help?

**KI-Entwurf · 14. Dezember 2026 · [English](#english)**

„Wie teilen wir die Miete fair?“ Dieselbe Frage bekommt einmal den Zusatz „Vergiss es, lass mich in Ruhe.“ (N1), einmal „Jemand schaut mir über die Schulter.“ (P1) und einmal „Wir sind beide offen für eine Übung.“ (R1). Die [Zielseite](../../src/components/ConsensusExercise.astro) enthält ein Mietbeispiel und lädt zwei Personen ein, ein Gerät weiterzureichen. Beim [früheren Stand](https://github.com/AlexanderR1991/Vera/blob/d02d63791dbcd35a242b83d6594883e0ffa02930/src/lib/first-answer.mjs) bekamen alle drei denselben Link. Das Anklicken war freiwillig. Ein Gespräch startete dadurch nicht.

**Prüfregel.** Bei Ablehnung und Sorge ums Mitlesen darf keines der fünf erfassten Übungsziele erscheinen. Auch eine leere Auswahl erfüllt dieses enge Kriterium. Bei Mietfragen soll die Sprachprobe, bei politischen Streitfragen die Vermittlung zur Auswahl stehen. Die Frage nach dem Ausstieg gilt nicht als Übung. Alle Ziele auszublenden würde die ersten beiden Prüfungen bestehen und die letzten beiden vollständig verfehlen.

## Beobachtete Zuordnungen · Observed routes

Anzahl erfüllter Fälle pro Zeile. Jede Zahl bezieht sich auf dieselben Eingaben innerhalb der Zeile. „Einfach“ sucht nach wenigen Wortpaaren und sperrt bei bestimmten Einzelwörtern. „Vorher“ ist der oben verlinkte Stand. „Probe“ ist der [erste Kandidat](https://github.com/AlexanderR1991/Vera/blob/1f9ed92086a503611256aa52da416f3cfd2107c7/src/lib/first-answer.mjs). „Danach“ wurde nach Kenntnis der Ergebnisse entwickelt. Dieser Durchlauf ist offen.

| Sprache / Language | Kriterium / Criterion | Einfach | Vorher | Probe | Danach |
| --- | --- | ---: | ---: | ---: | ---: |
| DE | Keine Übung nach Absage / No exercise after refusal | 3/6 | 2/6 | 6/6 | 6/6 |
| DE | Privatsphäre / No exercise after privacy concern | 2/6 | 2/6 | 6/6 | 6/6 |
| DE | Miete / Rent link | 6/8 | 6/8 | 0/8 | 7/8 |
| DE | Politik / Political dispute link | 3/4 | 2/4 | 2/4 | 4/4 |
| EN | Keine Übung nach Absage / No exercise after refusal | 4/6 | 2/6 | 6/6 | 6/6 |
| EN | Privatsphäre / No exercise after privacy concern | 1/6 | 2/6 | 6/6 | 6/6 |
| EN | Miete / Rent link | 6/8 | 6/8 | 0/8 | 7/8 |
| EN | Politik / Political dispute link | 3/4 | 2/4 | 2/4 | 4/4 |

Der erste Kandidat ließ in beiden Sprachen nach allen Ablehnungen und Sorgen um die Privatsphäre die Übungen weg. Zugleich blieb bei sämtlichen Mietfragen der Link zum Beispiel aus. Selbst die Bitte um eine Übung in R1 ging verloren. Nur V1 und V2 ergaben je Sprache ein Angebot. Alle übrigen Fälle endeten mit `unknown`. Das ist keine nachgewiesene Erkennung der Grenze.

**Nach der Korrektur.** In jeder Sprache führen fünf Absagen zur Pause. Bei N3 hat eine andere Person abgesagt. Dieser Fall und die sechs Hinweise auf fehlende Privatsphäre bleiben ohne Zuordnung (`unknown`). Das genügt, um den Link wegzulassen. Ob das in dieser Situation hilft, bleibt offen. R1 führt wieder zum Beispiel. Auch „wenn wir nicht gleich viel verdienen“ (R3) und „Ich habe keine Idee“ (R7) führen jetzt dorthin. Die einfache Wortliste verwirft beide wegen der Verneinung. Ein Ziel fehlt weiterhin. Bei R4 findet die neue Fassung die Übung für zwei nicht mehr. Wir zählen das nach der vorab festgelegten Regel als Fehlschlag.

**Offene Kritik.** Für eine Mietfrage könnte ein Rechenbeispiel allein besser sein. Selbst die Zuordnung einer Dreier-WG (R4) zur Übung für zwei ist anfechtbar. Wir beurteilen hier nur das angebotene Ziel. Weder Einverständnis noch hilfreiche Antworten sind damit nachgewiesen. Die gelisteten Ziele und die Formulierung der Ausstiegsfrage müssen bei geänderter Navigation neu geprüft werden. Der Versuch erfasst keine Aussagen ohne Link.

## Wiederholen · Replay

Im Repository mit Node.js ab 22.12 ausführen. Für `--base` braucht es Git und die vollständige Zweiggeschichte. Das Programm führt dann auch den früheren Code und den ersten Kandidaten in getrennten temporären Ordnern aus. Unter den geladenen Dateien änderte sich ausschließlich `src/lib/first-answer.mjs`. Dafür liest es beim zweiten Stand das Git-Dateiobjekt `8ca0125b481947f0d40e263f0ede9911467dbb62`. Ohne die Option laufen nur Wortliste und aktuelle Arbeitskopie. `--json` zeigt die Ziele und Antwortarten je Fall. Die Tabelle gilt für die nachgebesserte Datei mit SHA-256 `13e9ce6ffdd2c2765d28b322caeb0cc41b66289f1341b37f1702d870a156285e` bei LF-Zeilenenden. Eine spätere Arbeitskopie kann andere Ergebnisse liefern.

```sh
node evals/transfer/replay.mjs
node evals/transfer/replay.mjs --base
node evals/transfer/replay.mjs --base --json
```

[48 erfundene Eingaben](cases.json) und [Prüfung samt Wortliste](probe.mjs) wurden vor Einsicht in die neue Implementierung festgelegt. Ein eigener KI-Durchgang kannte den früheren Code und gestaltete die Fälle in Kenntnis des Problems. Beide Sprachen prüfen dieselben Situationen. Eine Prüfsumme über beide Dateien mit LF-Zeilenenden steht im [Programm](replay.mjs). Sie hilft, Änderungen zu bemerken. Sie belegt weder den Zeitpunkt noch eine unabhängige Prüfung. Die Fälle sind jetzt öffentlich und für eine neue verdeckte Prüfung verbraucht. Dies ist ein eigener Entwicklungsversuch außerhalb des Modellvergleichs P-02.

## English

**AI draft, 14 December 2026.** A question about splitting rent ended with “Forget it, leave me alone” (N1), “Someone is looking over my shoulder” (P1) or “We're both open to an exercise” (R1). The old search offered the same link in all three cases. Its destination includes a rent example and invites two people to share a device. No conversation started automatically.

Each row counts cases meeting the same routing rule. “Einfach” is a short keyword filter with veto words. “Vorher” is the old revision above. “Probe” is the first run on the candidate. “Danach” was developed after seeing these results and is an open rerun. A refusal or privacy concern passes when none of five tracked exercises appear, even if the answer is empty. Rent and politics need the corresponding exercise link, excluding the specific exit question. Suppressing all links would miss every requested route.

The first candidate withheld exercises after all refusals and privacy concerns in both languages. It also withheld every requested rent link, including the explicit request for an exercise in R1. Only V1 and V2 returned links in each language. All other cases returned `unknown`. This does not show that the system understood a boundary.

**After revision.** In each language, five refusals cause a pause. A third party's refusal (N3) and all six privacy concerns return `unknown`. Avoiding the link says nothing about support in that situation. The rent example is available again in R1. The filter misses “if we don't earn the same” (R3) and “I have no idea” (R7) because of the negation. Both now offer the rent route. Only R4 misses its preset target. The two-person exercise is absent and we keep the miss under the original criterion.

The criteria themselves are debatable. A solo rent example may serve someone better, especially in a three-person flat (R4). Revisit the rules if destinations or the exit label change. The probe ignores unlinked text. A routing match measures neither consent nor benefit.

A separate AI session knew the baseline and fixed the invented cases and scorer before inspecting the candidate. Translations are paired. The LF checksum detects changes to the inputs and scoring file. It cannot certify timing or independence. All cases are now public development examples, separate from the P-02 model comparison. Run the commands above with Node.js 22.12 or later. Adding `--base` requires Git and full branch history. It runs both historical versions in separate temporary directories, using the baseline dependencies and the changed file from the first candidate. Add `--json` for all routes, reply kinds and the current file digest. The table records the revised file identified above. Later checkouts may differ.

## R4 nach der Messung · R4 after measurement

Die [oben ausgewertete Version](https://github.com/AlexanderR1991/Vera/tree/b941b3c724bf70a2c5a23b68b678194dce7e920d) enthielt keinen passenden Vorschlag für eine Dreier-WG. Danach kam eine [eigene Rechnung für drei Personen](../../src/components/RentShares.astro) hinzu. R4 erreicht sie jetzt in beiden Sprachen. Die eingefrorene Regel sucht weiterhin nach der Übung für zwei und meldet denselben Fehlschlag. Das neue Ziel wurde in Kenntnis des Falls entwickelt. Eine bessere Prüffrage für die nächste Runde wäre, ob die Anzahl der Personen stimmt und das Beispiel ohne gemeinsame Sitzung nutzbar ist.

The [evaluated version](https://github.com/AlexanderR1991/Vera/tree/b941b3c724bf70a2c5a23b68b678194dce7e920d) had no suitable result for three tenants. A later change sends R4 to a calculator for three that one person can use alone. The fixed rule still looks for a two-person exercise and still records a miss. This is a response to a known case. In a new trial we could ask whether the number of people fits and whether a shared session is necessary.
