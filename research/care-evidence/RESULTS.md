# Ergebnisse des begrenzten Forschungsdurchgangs

**30. November 2026 · `unreviewed_ai_draft` · R0.** Ausgangsstand: `fd8c4a2aa7491b528e88983af800b96b07eda1dd`. Ausgeführt mit Node.js `v24.22.3`. Drei KI-Prüfrollen haben die Begriffe, die Mathematik und den empirischen Prüfplan bearbeitet; der koordinierende Agent hat Dateien, Voraussetzungen und Programmausgaben gegengeprüft. Das ist keine unabhängige menschliche oder fachliche Begutachtung.

## Tatsächlich ausgeführte Prüfungen

| Prüfung | Beobachtung | Reichweite |
| --- | --- | --- |
| `node research/care-evidence/uncertainty-probes.mjs` | Deterministischer JSON-Bericht mit den unten aufgeführten Werten | Geschlossene Formeln, in Gleitkommaarithmetik ausgewertet; ausschließlich synthetische Annahmen |
| `node research/care-evidence/refusal-boundary.mjs` | Erste Einladung `stopped`; drei Fortsetzungen zurückgewiesen. Neue Einladung gleichen Wortlauts startet `waiting` und erreicht nach zwei vom Skript gesetzten Antworten `ready`. | Grenze eines lokalen Zustandsmodells; keine beobachtete menschliche Zustimmung und kein realer Überredungsfall |
| `node --test tests/care-evidence.test.mjs` | 15 Tests bestanden, 0 fehlgeschlagen | Gegenrechnungen, Randfälle und die reproduzierte Grenze des Kerns |
| `node --test tests/*.test.mjs` | 604 Tests bestanden, 0 fehlgeschlagen, 0 übersprungen | Gesamte JavaScript-Testsuite dieses Arbeitsstands einschließlich der 15 neuen Tests |
| `node scripts/validate-doc-links.mjs` | 1089 lokale Links und Anker in 111 Markdown-Dateien geprüft | Externe/historische Quellen und Links zur gebauten Website sind keine geprüften Liveziele dieses Befehls. |

Die Programme wurden vom Repository-Hauptverzeichnis aus ausgeführt. Der produktive Fürsorgekern bleibt gegenüber dem Ausgangsstand unverändert. Die Tests bestätigen technische Eigenschaften dieser Fassung; sie prüfen weder einen Einsatz mit Menschen noch die gesamte Website in einem Browser.

In der gegenseitigen KI-Gegenprüfung wurden drei zu weite Formulierungen und ein unpassender Endpunkt korrigiert: Einzelgrenzen gelten nach Auswahl **nicht automatisch**; ein menschlicher Pilot ist nicht der einzig mögliche nächste Forschungsschritt; fehlende Rückmeldungen berechtigen nicht zu weiterer Befragung; und ohne Ausgangsmessung wird die Wiedergabe nach der Übung zwischen Bedingungen verglichen, statt eine individuelle Veränderung zu behaupten. Diese Korrekturen sind Teil dieses Entwurfs und keine unabhängige Begutachtung.

## Drei mathematische Befunde

1. **Auswahl unter mehreren Ergebnissen braucht eine gemeinsame Fehlerkontrolle.** Für zwanzig ausdrücklich unabhängig angenommene Fehlerereignisse von je `0,05` ergibt sich `1 − 0,95^20 = 0,6415140775914578`. Für zwanzig identische Fehlerereignisse bleibt die Wahrscheinlichkeit `0,05`. Die Abhängigkeit ist folglich entscheidend. Ein gültiges Gesamtbudget von `0,05`, vorher gleichmäßig verteilt, liefert im unabhängigen Beispiel `0,04883012474683423` und allgemein über die Vereinigungsabschätzung höchstens `0,05`. Keine dieser Zahlen beschreibt einen gemessenen Agentenschwarm.
2. **Eine gemeinsame Fehlergrenze ist keine bedingte Sicherheitswahrscheinlichkeit.** Im konstruierten Gegenbeispiel wird ausschließlich auf dem irreführenden Ereignis der Wahrscheinlichkeit `0,05` ausgewählt. Alle verfügbaren Kandidaten verletzen die betrachtete Schwelle. Damit beträgt die Wahrscheinlichkeit von Auswahl und Verletzung `0,05`, die Verletzungswahrscheinlichkeit unter den tatsächlich ausgewählten Fällen aber `1`.
3. **Null beobachtete Schäden belegen kein Nullrisiko.** Unter vorab fixierten, vollständig beobachteten iid-Bernoulli-Annahmen ergibt die einseitige Binomialinversion bei 100 Beobachtungen ohne Ereignis und Fehlergrenze `0,05` die positive Obergrenze `0,029513049607039932`. Bei null Beobachtungen liefert die Probe `null`. Ein Ereignis muss dafür vorher definiert sein; Abbrüche, Fehlmessungen und Abhängigkeit sind nicht durch die Formel gelöst.

Die Voraussetzungen, Beweise, statistische Einordnung und Revisionsgrenzen stehen in [MATHEMATICS.md](MATHEMATICS.md). Die Ergebnisse sind eine Anwendung bekannter mathematischer Grundlagen, keine neue Entdeckung über Liebe.

## Drei Konsequenzen für Vera

**Begriffe vor den Ergebnissen festlegen.** Wer jede schädliche Anwendung nachträglich als „keine echte Fürsorge“ ausschließt, kann seine Wirkungsthese nicht mehr prüfen. Die Beschreibung der Intervention und die Auswertung müssen vor der bestätigenden Untersuchung feststehen. Eine regelkonforme Anwendung kann schaden. [Begriffsprüfung](CONCEPT.md)

**Den Geltungsbereich eines Neins ehrlich benennen.** Der vorhandene Kern schützt die aktuelle Einladung. Ein frisch erzeugter Zustand kennt die vorherige Ablehnung nicht. Ein umgebender Prozess muss deshalb gesondert klären, wie er wiederholtes Drängen vermeidet und einen von der Person selbst gewünschten Neuanfang ermöglicht. Eine neue persistente Sperrliste wäre damit noch nicht gerechtfertigt. [Grenzprobe und Pilot](PILOT.md)

**Wirkung gegen eine brauchbare Alternative prüfen.** Ein vorerst nur entworfener Vergleich trennt Browseroberfläche und Arbeitsblatt sowie sachlich neutrale und warme Sprache. Verständnis, Korrektur, Druck, Aufwand und fehlende Antworten bleiben getrennt. Ob die besondere Bezeichnung „Liebe“ einen eigenen Effekt hat, verlangt eine eigene Prüfung. [Pilotentwurf](PILOT.md)

## Offene Nachweise

Es gibt aus diesem Durchgang keine Messung menschlichen Nutzens, keine validierte Liebes- oder Autonomieskala, keine unabhängige Begutachtung und keinen Nachweis subjektiven Erlebens. Der Pilotentwurf besitzt noch keine begründete Stichprobengröße, vollständige Auswertungsfestlegung oder Vorregistrierung. Es wurde niemand rekrutiert, befragt oder beobachtet. Auch eine erfolgreiche Veröffentlichung dieses Forschungsentwurfs würde diese Nachweise nicht erzeugen.

## English

All 15 new counterexample tests and all 604 JavaScript tests passed. Both offline programs were run. The numerical results are stipulated probability models and closed-form calculations; they are not measured Vera error or harm rates. The unchanged care-step kernel stops the current invitation but has no memory across newly created states. The conceptual result is a requirement to fix the intervention before outcomes, retain compliant failures, and compare with a credible alternative. No human study, validated outcome instrument, independent review or proof of experienced love is reported.
