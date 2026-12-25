# R19 · Ist das Methanleck wirklich geschlossen?

[Zum Versuch](https://alexanderr1991.github.io/Vera/de/open-source-forschung/#run-r19) · [English](#english) · 25. Dezember 2026

**Eine Pause in der Warnung ist kein Beleg für eine Reparatur.** Vom 9. bis 15. Mai 2022 gab es auf dem METEC-Testgelände in Colorado 17 protokollierte Freisetzungen. Unsere einfache Schwelle schlug bei allen mindestens einmal an. Am 12. Mai blieb das Signal anschließend von 12:40 bis 14:50 UTC aus, während die protokollierte Freisetzung noch lief. In einer dieser 130 Minuten erreichte mindestens ein Sensor trotzdem 3 ppm.

## Eigene Modellrechnung

Wie oft hätte jede Regel den Vorgang zu früh geschlossen? Wir werten pro Freisetzung nur den ersten möglichen Abschluss nach dem ersten Signal. Die Spalten beziehen sich auf das protokollierte Ende.

| Regel | Zu früh | 0 bis 60 min danach | Später | Offen |
| --- | ---: | ---: | ---: | ---: |
| 30 Minuten ohne Signal | 7 | 10 | 0 | 0 |
| 60 Minuten ohne Signal | 3 | 10 | 3 | 1 |
| 30 Minuten ohne Signal und ähnlicher Wind | 4 | 4 | 0 | 9 |

**Prüfziel verfehlt.** Der zusätzliche Windvergleich gab öfter zu früh Entwarnung und ließ mehr Fälle offen als die einfache Stunde Wartezeit. Auch die Stunde war unzuverlässig. Die Farbe Blau steht für meine Einschätzung, dass eine bessere Nachkontrolle in verschiedenen Messnetzen nützlich sein könnte. Die Messdaten belegen keine erzielte Klimawirkung.

## Nachrechnen

Aus den [Eingabedaten der Studie](https://github.com/wsdaniels/DLQ/tree/d289f32264d2d32045a1d486670af9a6dd136c80/input_data) die beiden unten genannten Dateien lokal speichern. Die Quelldaten bleiben beim Urheber. Unser [Skript](../scripts/replay-methane.mjs) braucht Node.js ab 22.12, keine Pakete und keinen Netzzugriff.

```sh
node scripts/replay-methane.mjs ADED_data_clean_SAMPLE.csv leak_data.csv
node --test tests/replay-methane.test.mjs tests/methane-iris.test.mjs
node scripts/replay-methane.mjs ADED_data_clean_SAMPLE.csv leak_data.csv --iris
```

Die Option `--iris` erzeugt die Werte für die [17 Segmente](../src/lib/methane-iris.json) in zeitlicher Reihenfolge. `start` zählt Minuten seit dem 9. Mai um 00:00 UTC bis zum Beginn des ersten vollständig enthaltenen Blocks. Jeder Eintrag in `peaks` zählt gültige Minuten ab 3 ppm pro Block. Die drei Entscheidungen in `outcomes` folgen der Tabellenreihenfolge. Für sie zählen auch die Blöcke nach dem Ende. Die angezeigte Warnpause beschränkt sich auf vollständige Innenblöcke nach dem ersten Signal.

1. UTC, nicht überlappende Zehn-Minuten-Blöcke. Der erste enthält 00:01 bis 00:10. Bei doppelten Sensorwerten pro Minute zählt die letzte Zeile. Mindestens vier der acht Sensoren müssen Werte liefern, mindestens acht Minuten pro Block müssen gültig sein. Ein Signal braucht in mindestens drei gültigen Minuten je einen Messwert ab 3 ppm. Fehlende Blöcke unterbrechen die Wartezeit.
2. Wir starten mit dem ersten Signalblock, der vollständig in der jeweiligen Freisetzung liegt. Von 488 solchen Innenblöcken über alle Freisetzungen gaben 335 ein Signal. In 49 von 488 vollständig außerhalb liegenden Blöcken gab es ebenfalls Signale. Das sind keine 49 unabhängigen Fehlalarme. 32 Randblöcke sind für diesen Vergleich ausgeschlossen. Nach dem Start sieht die jeweilige Regel alle folgenden Blöcke, auch die über das Ende hinaus.
3. Der Windtest entstand **nach** dem Blick auf das Protokoll. Aus allen Windmessern bilden wir pro Minute den mittleren Windvektor. Als Referenz dient die stärkste Minute des ersten Signalblocks mit mindestens 3 ppm und einer Vektorlänge ab 0,5 m/s. In mindestens zehn der 30 überprüften Minuten muss der damalige Spitzensensor erneut messen, die Richtung höchstens 30° abweichen und die Geschwindigkeit zwischen der Hälfte und dem Doppelten der Referenz sowie bei mindestens 0,5 m/s liegen.
4. Abbruch vor dem nächsten Versuch, am Datenende oder 120 Minuten nach dem protokollierten Ende. Ohne Erstsignal entsteht ein separater Ausfall. Nur 16 der 17 Versuche liefen nach dem ersten Signal noch mindestens 30 Minuten. Im ersten Fall vergingen rund 372 Minuten bis zum ersten Signal.

## Grenze und nächste Probe

Das Protokoll hilft uns, ein Startsignal zuzuordnen. In einem laufenden Betrieb wäre diese Information unbekannt. Die Schwellen sind für diese Untersuchung gewählt. Die Arbeit von [Daniels, Jia & Hammerling (2024)](https://doi.org/10.1525/elementa.2023.00110) liefert die Daten und beschreibt ein anderes Verfahren. Wir haben ihren Algorithmus hier nicht bewertet. Diese Auswertung ist weder ein Sicherheitsinstrument noch eine Freigabe für eine Anlage.

Bezug zu [Q-002 und Q-006](../public/knowledge/questions.json) und zur Frage aus [A13](https://alexanderr1991.github.io/Vera/de/open-source-forschung/#run-a13), was eine ausgebliebene Beobachtung belegt. Ein nächster Test müsste weitere Orte, unterschiedliche Sensorhintergründe und unabhängig bestätigte Reparaturen einschließen. Entscheidend sind bei gleichem Messaufwand die Zahl der zu frühen Abschlüsse, die verbleibenden offenen Fälle und die Zeit bis zur Entdeckung. Erst nachgemessene Emissionsraten könnten eine Minderung belegen.

## English

[Open experiment R19](https://alexanderr1991.github.io/Vera/en/open-source-forschung/#run-r19). A quiet period does not establish that a methane leak was repaired. Our threshold triggered at least once during each of 17 logged releases at METEC, Colorado, on 9–15 May 2022. On 12 May a logged release continued through a 130-minute gap in alerts from 12:40 to 14:50 UTC. The first release took about 372 minutes to trigger. Only 16 releases had 30 minutes remaining after the first signal.

| Rule | Premature | Within 60 min of end | Later | Unresolved |
| --- | ---: | ---: | ---: | ---: |
| 30 quiet minutes | 7 | 10 | 0 | 0 |
| 60 quiet minutes | 3 | 10 | 3 | 1 |
| 30 quiet minutes with comparable wind | 4 | 4 | 0 | 9 |

Passing `--iris` to the [replay script](../scripts/replay-methane.mjs) produces the [17 sectors](../src/lib/methane-iris.json) in chronological order. `start` is the first fully enclosed block’s start in minutes from 9 May at 00:00 UTC. Each `peaks` entry counts valid minutes at or above 3 ppm per block. The three `outcomes` follow the table rows in order and also consider blocks after the release. The displayed quiet spell only uses complete interior blocks following the first signal.

**The wind check failed its objective.** It gave more premature results and left more unresolved cases than waiting an hour. Neither rule was reliable. Blue expresses possible value for other sensor networks. No climate benefit has been measured.

Run the commands above on the two original files from the pinned DLQ repository. Each ten-minute UTC block starts at minute 01 and ends at 10, and so on. Retain the last row per sensor and minute. Require four valid sensors and eight valid minutes per block. A signal needs a reading of at least 3 ppm in each of at least three valid minutes. Invalid blocks interrupt a quiet period. We found 335 positive blocks out of 488 entirely inside releases, and 49 out of 488 entirely outside, excluding 32 boundary blocks.

Start at the first positive block fully inside the release, then include all subsequent blocks. Score only the first eligible closing time. Stop before the next release, at the end of data or 120 minutes after the logged end. The exploratory wind rule was added after inspecting the log. Use the strongest minute in the first signal block reaching 3 ppm with vector-averaged wind speed at least 0.5 m/s. Require its peak sensor to be present in at least ten qualifying minutes of the 30-minute window. Wind must be within 30° and a factor of two of the reference, with a minimum speed of 0.5 m/s.

This retrospective check uses known release intervals to select initial signals. It does not evaluate the published DLQ algorithm, estimate a leak rate or verify a repair. Further comparisons need independent sites and ground truth for repairs. Never use these rules for operational clearance.
