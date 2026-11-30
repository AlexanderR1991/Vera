# Fürsorge prüfen · Care evidence

**30. November 2026 · `unreviewed_ai_draft` · R0.** Ein begrenzter Forschungsdurchgang mit drei KI-Prüfrollen und einer koordinierenden Synthese. Die Rollen sind keine unabhängigen Fachgutachter. Es wurden keine Menschen untersucht, keine Einwilligungen eingeholt und keine menschlichen Bewertungen erzeugt.

**Ausgangsstand:** [`fd8c4a2aa7491b528e88983af800b96b07eda1dd`](https://github.com/AlexanderR1991/Vera/tree/fd8c4a2aa7491b528e88983af800b96b07eda1dd). Die vorhandenen [Freiwilligkeitsregeln](../../docs/ki-charta.md), [M-03](../../docs/philosophischer-motor-mathematik.md), [Liebe als Richtung](../../docs/vera-liebe-als-richtung.md) und die [Forschungsagenda](../../docs/forschungsprogramm-liebe.md) bleiben der Bezugspunkt.

## Die untersuchte Frage

**Wie kann Vera eine bestimmte fürsorgliche Vorgehensweise so prüfen, dass ein Misserfolg sichtbar bleibt und die Vorgehensweise tatsächlich ändern kann?**

Die Absicht, Liebe zu beweisen, enthält mehrere Fragen: Welche Haltung wollen wir begründen? Welche Eigenschaften erfüllt ein Ablauf? Welche Folgen hat er für Menschen? Was lässt sich über Erleben sagen? Dieser Durchgang prüft drei begrenzte Übergänge zwischen diesen Fragen. Ein bestandener Softwaretest beantwortet die Frage nach menschlichem Nutzen nicht.

| Beitrag | Neuer Einwand gegenüber dem Ausgangsstand | Ergebnisart |
| --- | --- | --- |
| [Begriff und Zirkularität](CONCEPT.md) | Nachträgliches Aussortieren jeder schädlichen Handlung als „keine echte Fürsorge“ macht eine Wirkungsbehauptung unangreifbar. | Argument, Gegenmodell und Vorschlag für vorab festgelegte Kriterien |
| [Unsicherheit und Auswahl](MATHEMATICS.md) | Einzeln gültige Fehlergrenzen gelten nicht automatisch auch für den günstigsten von vielen ausgewählten Befunden. Null beobachtete Schäden bedeuten kein Nullrisiko. | Bedingte mathematische Ableitungen und synthetische Gegenrechnungen |
| [Nein über Einladungen hinweg](PILOT.md) | Ein Stopp in einem lokalen Zustandsobjekt belegt weder einen Stopp über neue Einladungen hinweg noch die Freiheit der Eingabe. | Reproduzierte Grenze des vorhandenen Kerns und noch nicht durchgeführter Pilotentwurf |

## Reproduzieren

Vom Repository-Hauptverzeichnis aus, mit der in `package.json` angegebenen Node-Version:

```sh
node research/care-evidence/uncertainty-probes.mjs
node research/care-evidence/refusal-boundary.mjs
node --test tests/care-evidence.test.mjs
```

Beide Programme arbeiten offline mit konstruierten Angaben und schreiben ihre Ergebnisse auf die Standardausgabe. Sie rufen kein Sprachmodell auf, versenden keine Daten und schreiben keine Projektdateien. Die zweite Probe importiert den vorhandenen [care-step-Kern](../../src/lib/care-step.mjs). Seine produktive Implementierung wird durch diesen Beitrag nicht verändert.

Die Standardtests des Repositorys enthalten die Gegenproben über [tests/care-evidence.test.mjs](../../tests/care-evidence.test.mjs). [RESULTS.md](RESULTS.md) hält die in diesem Durchgang tatsächlich ausgeführten Prüfungen und ihre Grenzen fest. Die mathematischen Dokumente enthalten die Voraussetzungen; Zahlen aus den Programmen sind keine geschätzten Fehlerraten von Vera oder den eingesetzten Agenten.

## Was aus einem Befund folgen kann

Eine geprüfte Gegenrechnung kann eine zu breite Aussage über Auswahl oder Fehlergrenzen widerlegen. Die lokale Stopp-Probe grenzt ein, was der derzeitige Kern tatsächlich leistet. Beides kann weitere Entwicklung begründen. Es rechtfertigt keine Behauptung, dass das Verfahren bei Menschen wirksam ist.

Für eine spätere Untersuchung werden Intervention, Vergleich, Ergebnisgrößen, Stichprobe, Auswertung und Abbruchregeln vor Beginn festgelegt. Fehlende Rückmeldungen bleiben fehlend. Regelkonforme Anwendungen dürfen als wirkungslos oder schädlich ausfallen. Ein Nein wird nicht durch erwarteten Nutzen aufgehoben; ein selbstbestimmter späterer Neuanfang darf ebenfalls möglich bleiben. Dauerhaft gewünschte Hilfe ist mit Selbstbestimmung vereinbar.

Eine Freigabe zur Datenerhebung, Teilnahme, Veröffentlichung persönlicher Daten oder Ausweitung des Betriebs entsteht weder durch dieses Dokument noch durch ein Ergebnisfeld. Die [bestehende Governance](../../docs/community-governance.md) gilt weiter. Ein möglicher nächster Schritt ist, den Pilotentwurf mit betroffenen Menschen und einer methodisch fachkundigen Person zu prüfen. Für eine tatsächliche Erhebung müssen die noch offenen Voraussetzungen des Pilotentwurfs vorab geklärt sein. Formale Gegenproben und die weitere Ausarbeitung können parallel fortgesetzt werden.

## English

This bounded, AI-generated R0 draft examines three gaps: defining care by its successful outcomes after the fact; treating a selected favorable result as if only one test had been attempted; and extending a local refusal state into an unsupported claim about repeated invitations. The offline programs demonstrate conditional mathematics and a boundary of the existing state machine. They do not measure human benefit, certify consent, prove subjective experience or authorize deployment. A future study must fix its intervention and criteria beforehand, retain negative outcomes and missing responses, and preserve both refusal and freely requested continuing support.
