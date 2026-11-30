# WIRKLICH 1.0.0 · Die offene Erkenntniswerkstatt

**5. November 2026 · Erste zusammenhängende Werkzeugfassung**

**Historischer Releasebericht.** Die Namensgebung und Bestandszahlen beziehen sich auf diese erste Fassung. Das Projekt heißt inzwischen **Vera**. [Aktuelle Vorstellung](../README.md) · [Namensgeschichte](versionsgeschichte.md#2026-11-07--vera) · [Aktueller Projektstatus](https://alexanderr1991.github.io/Vera/de/projektstatus/)

WIRKLICH hilft Menschen, aus einer Frage einen nachvollziehbaren Prüfweg und einen begrenzten nächsten Schritt zu machen. Wissenschaft, Philosophie, Kunst, persönliche Erfahrung und KI können beitragen. Welchen Anspruch eine Aussage erhebt, wie sie begründet ist und wer sie geprüft hat, bleibt unterscheidbar.

## Name und Kontinuität

Die Werkstatt heißt auf Deutsch **WIRKLICH**, auf Englisch **REALLY?**. Das Fragezeichen ist Teil des englischen Namens. Die Leitfrage lautet „Was ist wirklich?“ bzw. „What is real?“. Unter dem Namen stehen je nach Sprache **Die offene Erkenntniswerkstatt** und **The open inquiry workshop**.

**Grundtext des Wirklichen** bezeichnet das philosophische Fundament. Das öffentliche Projektprofil führt WIRKLICH als gemeinsamen Bezeichner und REALLY? als englischen Namen.

## Das Versprechen von 1.0

Eine Person kann ohne Anmeldung ein Prüfblatt beginnen, die Aussageart wählen, Gründe und Einwände festhalten, Revisionsbedingungen nennen und einen nächsten Schritt begrenzen. Text und JSON lassen sich exportieren; JSON kann wieder eingelesen werden. Browserspeicherung erfolgt auf ausdrücklichen Klick. Eine öffentliche Einreichung bleibt ein eigener bewusster Schritt.

Der Ablauf ist absichtlich bescheiden: Ein Feld kann offen bleiben. Ein Gegenargument darf die Ausgangsposition ändern. Ein Wertkonflikt darf ungelöst bleiben. Der Umfang einer Prüfung wird nicht in eine universelle Gütezahl übersetzt. Das Werkzeug strukturiert Eingaben und macht keine eigene KI-Analyse.

## Zusammenhängende Räume

| Raum | Benutzbarer Einstieg | Grenze |
| --- | --- | --- |
| Fragen und Arbeiten | Prüfblatt, öffentlicher Erkenntnisprompt, Beitragswege | Vollständigkeit ist keine fachliche Freigabe. |
| Wissen und Begründungen | Aussagenregister, Quellenrollen, Gegenargumente, Revisionsbedingungen | Die drei bisherigen Registereinträge bleiben ungeprüft. |
| Forschung und Ausdruck | Themenbaum, Kapitel, Mathematikwerkstatt, Kunst, Recherche- und Kritikdaten | Ein Entwurf, Metadatum oder Modellkonsens ist kein Ergebnisnachweis. |
| Handeln und Verantwortung | Werte, Betroffene, Grenzen, Abbruch und Korrektur | Die Verantwortung bleibt bei Menschen; Zustimmung wird nicht vorausgesetzt. |

## Öffentlicher Status und technische Verträge

- `public/project.json` ist das öffentliche Projektprofil mit Name, Version, Datum und Reichweite der Fassung.
- Paketversion und Projektprofil werden beim Build auf Übereinstimmung geprüft. Der sichtbare globale Versionsstand kommt aus dem Projektprofil.
- Die zweisprachige Statusseite leitet Bestandszahlen aus Register und Themenkarte ab. Sie zeigt ausschließlich dokumentierte Datenstände der Automatik.
- Die Erstfassung des persönlichen Prüfblatts verwendete das Dateiformat `inquiry_note` in Version 1. Version 2 ergänzte ein Feld für Zustimmung, Dissens und fehlende Perspektiven. Mit Version 3 kam eine optionale Einschätzung zum nächsten Schritt hinzu. Die Werkstatt mit Formatversion 3 öffnet gültige Blätter der Versionen 1 und 2 und exportiert sie als Version 3. Bei Blättern aus Version 1 bleibt das Feld für Perspektiven zunächst leer. Beim Öffnen älterer Blätter wird keine Einschätzung zum nächsten Schritt ergänzt.
- Die statische Werkstatt sendet keine Eingaben. Der gespeicherte Browserentwurf wird weder automatisch angelegt noch automatisch geladen. Ein Dateiexport ist für dauerhafte Weiterarbeit vorgesehen.
- Bestehende Seiten und Sprachwechsel bleiben verfügbar. Übersetzungen bleiben als unabhängig ungeprüfte Entwürfe gekennzeichnet.

## Woran die weitere Entwicklung hängt

1. **P-01 · Kleiner geprüfter Bestand:** Zehn begrenzte Aussagen mit tatsächlicher fachkundiger menschlicher Prüfung. Eine fehlende Prüfung wird nicht durch KI-Rollen ersetzt.
2. **P-02 · Nutzen der Methode:** Der [Vergleichsentwurf](evaluation-v1.md) wird vor einer Datenerhebung vervollständigt und mit unabhängigen Beteiligten geprüft. Negative und unklare Ergebnisse werden dokumentiert.
3. **P-03 · Tragfähige Verantwortung:** Unabhängige Einsprüche, Übersetzungsprüfung, zugängliche Nutzung und [transparente Finanzierung](finanzierung.md) müssen mit tatsächlich verfügbaren Personen und Mitteln aufgebaut werden.

1.0 ist kein Beleg dafür, dass diese Ziele schon erreicht sind. Das ist die erste benutzbare gemeinsame Arbeitsfassung; ihre Qualität soll an nachvollziehbarem Nutzen wachsen.

## English

**Historical release report.** Names and record counts below describe the first release. The project is now called **Vera**. [Current introduction](en/README.md) · [Current project status](https://alexanderr1991.github.io/Vera/en/projektstatus/)

The English name of the open inquiry workshop is **REALLY?**. Version 1.0 is its first integrated tool release. The former project name remains the title of its philosophical foundation. A local worksheet supports five claim types, explicit objections, revision conditions, optional browser storage and portable text/JSON files. The first release used worksheet format version 1. Version 2 added a field for agreement, disagreement and missing perspectives. Version 3 added an optional assessment of the next step. The workshop using format version 3 opens valid version 1 and 2 files and exports them as version 3. For version 1 files, the perspectives field starts empty. Opening an older file leaves the next step unassessed. The project status derives its counts from published data. The three claim records remain unreviewed; method evaluation, independent appeals and sustainable funding remain work to be done.
