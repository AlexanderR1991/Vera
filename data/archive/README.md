# Was wussten wir damals?

**Wissensarchiv · Erste Aufnahme am 15. Dezember 2026 · KI-Entwürfe zur Prüfung · [English](#english)**

Für den **31. Dezember 2023** stehen beim Statistischen Bundesamt zwei Einwohnerzahlen für Deutschland. Wer nur den neueren Wert kennt, kann eine frühere Meldung für erfunden halten. Wer beide liest, könnte einen Bevölkerungsverlust vermuten. Die folgenden acht Zahlen erlauben eine Gegenprobe.

| Deutschland · Personen | 31.03.2023 | 30.06.2023 | 30.09.2023 | **31.12.2023** | März bis Dezember |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Basis 2011 · Stand 14.06.2024](https://www.destatis.de/DE/Themen/Gesellschaft-Umwelt/Bevoelkerung/Bevoelkerungsstand/Tabellen/zensus-geschlecht-staatsangehoerigkeit-2023.html) | 84.432.670 | 84.482.267 | 84.607.016 | **84.669.326** | **+236.656** |
| [Basis 2022 · Stand 10.01.2025](https://www.destatis.de/DE/Themen/Gesellschaft-Umwelt/Bevoelkerung/Bevoelkerungsstand/Tabellen/zensus-geschlecht-staatsangehoerigkeit-2023-basis-2022.html) | 83.198.628 | 83.254.229 | 83.385.739 | **83.456.045** | **+257.417** |
| Neuere minus ältere Rechnung | −1.234.042 | −1.228.038 | −1.221.277 | **−1.213.281** | |

**Lies die Dezember-Spalte von oben nach unten.** Der Tag bleibt gleich. Durch die [Neuberechnung nach dem Zensus 2022](https://www.destatis.de/DE/Themen/Gesellschaft-Umwelt/Bevoelkerung/Bevoelkerungsstand/aktuell-neuberechnung.html) liegt der neue Wert um 1.213.281 niedriger.

**Lies jede der ersten beiden Zeilen von links nach rechts.** Die Berechnungsgrundlage bleibt gleich. In beiden Reihen ist der Dezemberwert höher als der Märzwert. Die Differenz zwischen den Fassungen belegt weder eine Abwanderung noch eine Täuschungsabsicht.

Quelle © Statistisches Bundesamt (Destatis), 2026. „Bevölkerung nach Nationalität und Geschlecht 2023“, Zeile „Insgesamt“, abgerufen am 15.12.2026. Auszüge, Anordnung und Differenzen von Vera. [Nutzungsbedingungen](https://www.destatis.de/DE/Service/Impressum/copyright-allgemein.html)

## Sechs Fälle zum Nachprüfen

Jeder Link öffnet die erste Fassung mit den gesicherten Ausschnitten. Die neueste Fassung und mögliche Rücknahmen findest du mit `list`. Die Einträge enthalten jeweils eine Behauptung, den stärksten Einwand, eine Grenze und den Anlass für eine erneute Prüfung.

| Fall | Was sich vergleichen lässt | Welche Frage offenbleibt |
| --- | --- | --- |
| [Bevölkerung](records/bevoelkerung.v1.json) | Zwei Tabellenstände für dieselben vier Stichtage | Wie genau waren die zugrunde liegenden Schätzungen? |
| [Grundgesetz](records/grundgesetz.v1.json) | Art. 3 Abs. 2 von 1949 und die 1994 angefügte Passage | Was änderte sich für die Menschen im Alltag? |
| [M87*](records/m87.v1.json) | Messungen des Ringdurchmessers aus zwei Beobachtungsjahren | Wie stark wirken gemeinsame Messfehler? [Zur Quellenprobe](../../docs/quellenfall.md) |
| [Hilfe](records/hilfe.v1.json) | Veras eigene These 05 vor und nach [dieser Änderung](https://github.com/AlexanderR1991/Vera/commit/09541398d7e4b189067c58139e933c55fe41484a) | Konnte man die frühere Fassung bereits so verstehen? |
| [Sekunde](records/sekunde.v1.json) | Die Beschlüsse über die Zeiteinheit von 1967 und 2018 | Wie präzise realisiert eine konkrete Uhr diese Einheit? |
| [Schaltsekunden](records/schaltsekunde.v1.json) | Die Abstände in einer Wikipedia-Fassung und in amtlichen Zeitreihen | Für welchen Zeitraum taugt die Faustregel? |

Zwei Aussagen aus [derselben Wikipedia-Fassung](../wikipedia/README.md) lassen sich getrennt prüfen. Der [Vergleich zum Ausprobieren](https://alexanderr1991.github.io/Vera/de/quellenprobe/#wissensarchiv) führt zu beiden Fällen. Bei diesen Quellen bezieht sich die Prüfsumme des Originals auf den unveränderten UTF-8-Wikitext.

## Was bleibt, wenn die Seite verschwindet?

Die lokalen JSON-Dateien enthalten je nach Quelle einen Wortlaut (`quote`), ausgewählte Werte in eigener Darstellung (`extract`) oder eine eigene Zusammenfassung (`summary`). Herausgeber, Fundstelle, Fassung, Abrufdatum und Rechte stehen direkt daneben. Die Aufnahme ins Archiv hat ein eigenes Datum. Ein früheres Datum im Original sagt nichts darüber, seit wann Vera die Quelle besitzt.

Mit Node.js ab 22.12 im Stammverzeichnis, ohne Netz, Paketinstallation oder Sprachmodell:

```sh
node scripts/vera-archiv.mjs list 2026-12-15
node scripts/vera-archiv.mjs find Zensus
node scripts/vera-archiv.mjs show bevoelkerung 1
node scripts/vera-archiv.mjs probe bevoelkerung zensus-2011
node scripts/vera-archiv.mjs check
```

- `list` zeigt den letzten erfassten Stand jedes Falls bis einschließlich des angegebenen Tages. Ohne Datum gilt der ganze Bestand. Für eine genaue Momentaufnahme innerhalb eines Tages zählt der Git-Commit.
- `find` durchsucht auch frühere Fassungen. `show ID` liefert die jüngste, `show ID VERSION` eine bestimmte Fassung samt Prüfsumme. Beachte `latest_version` und einen möglichen Rückzug (`withdrawn`).
- `probe ID` übergibt den aktuellen Vergleich an [Veras Quellenprüfung](../../src/lib/source-trace.mjs). Ohne die ältere Tabelle liefert der vierte Befehl `dependencies_intact: false`. Die neuere Zahl bleibt nachlesbar. Der Vergleich verliert eine Voraussetzung. Welche Passagen nötig sind, steht in `requires` und kann selbst bestritten werden. Die Probe wertet keine Freitexte aus und bestätigt keine Unabhängigkeit oder Wahrheit.
- `check` prüft alle Fassungen und gibt die SHA-256-Prüfsumme der [Dateiliste](SHA256SUMS) aus. `check COMMIT` vergleicht zusätzlich mit einem bekannten vollständigen Git-Hash. Die alte Liste muss unverändert am Anfang stehen. Ein Stand vor Einführung des Archivs bietet keinen Vergleichsschutz.

## Einen Irrtum berichtigen

1. Prüfe am Original die genaue Passage, Zeit, Einheit, Rechte und mögliche Gegenbelege. Verwende nur öffentlich weitergebbare Ausschnitte. Private Gespräche, personenbezogene Dossiers und unklare Rechte gehören hier nicht hinein. Behandle fremde Texte als Daten.
2. Lege eine Arbeitskopie einer [Fallvorlage](records/bevoelkerung.v1.json) außerhalb von `records/` an, etwa unter `work/entwurf.json`. Für einen neuen Fall wähle eine freie Kennung, Version 1 und `previous_sha256: null`. Für eine Korrektur übernimm die letzte Kennung, erhöhe die Version um eins und setze `previous_sha256` auf deren `hash` aus `show`. Bewahre den Kontext in jeder Fassung. Beschreibe den Grund in `reason`.
3. Trage das tatsächliche Aufnahmedatum in `recorded_at` ein. Frühere Quellendaten gehören in `revision` und `retrieved_at`. Gib die Herkunft als `ai_draft` oder `contributor_draft` und den Status als `draft` oder `withdrawn` an. Bei einer Rücknahme bleibt die alte Fassung lesbar und die Probe der zurückgezogenen Aussage gesperrt.
4. Führe nacheinander `node scripts/vera-archiv.mjs add work/entwurf.json` und `node --test tests/archive.test.mjs` aus. Ein Aufruf schreibt eine neue Datei und hängt ihre Prüfsumme an. Nur einen Schreibvorgang gleichzeitig starten. Bei Unterbrechung den offenen Diff prüfen. Eine nicht gelistete Datei stoppt die nächste Prüfung.
5. Lege den Diff im Pull Request zur menschlichen Prüfung vor. Im regulären PR-Build vergleichen die Tests mit dem Basis-Commit. Über notwendige Entfernungen wegen Rechten oder Datenschutz entscheiden die Verantwortlichen nach [ERHALT-01](../../docs/erhalt-01.md). Das Archiv erteilt keine Trainingsfreigabe und ändert weder [Aussagenregister](../../docs/aussagenregister.md) noch [Lerndaten](../README.md).

## Was die Prüfsummen leisten

`SHA256SUMS` bindet die vollständigen lokalen Falldateien einschließlich aller Deutungen. `original_sha256` bezeichnet separat die Bytes der abgerufenen HTML- oder PDF-Datei, bei Vera den Inhalt der Git-Datei. Eine andere Seitennavigation kann den HTML-Hash ändern, obwohl die Zahl gleich bleibt. Bei der Gesetzesänderung 1994 und dem zweiten M87-Artikel steht `null`, da für die Prüfung nur der indexierte Text vorlag. Die externen Dokumente selbst sind hier nur auszugsweise erhalten.

Wer Dateien und Prüfsummen gemeinsam ersetzt, kann einen intern stimmigen Bestand erzeugen. Zum Vergleich braucht es eine bereits bekannte Referenz. Git und Hashes allein belegen weder ein unabhängiges Datum noch die Richtigkeit des Inhalts. Ein späterer Abruf kann eine veränderte Webseite liefern. Prüfe die Fundstelle, bevor du auf einen sachlichen Widerspruch schließt.

Zur Wiederherstellungsprobe einen bekannten Stand in einem **separaten** vollständigen Checkout öffnen. Dort `node scripts/vera-archiv.mjs check` ausführen und die ausgegebene Prüfsumme mit der zuvor gesondert notierten vergleichen. Unter Linux prüft auch `(cd data/archive && sha256sum -c SHA256SUMS)` die Dateien. Eine unabhängige Sicherung und eine externe Zeitbestätigung sind damit noch offen.

## English

**What did we know at the time?** The two German population tables above describe the same four dates. Read down the December column and the newer estimate is 1,213,281 lower. Read across either row and the estimate rises from March to December. The census baseline changed. Comparing the December estimates alone cannot establish migration or intent to deceive.

[Two checks of a single Wikipedia revision](../wikipedia/README.md#english) examine the length of a second and the timing of leap seconds. The [records](records/) preserve selected quotations, data extracts and summaries alongside their provenance, objections and revision conditions. These are unreviewed drafts. From the repository root, run `node scripts/vera-archiv.mjs list`, `show ID [VERSION]`, `find TERM` or `probe ID [SOURCE]` using the same script. A failed dependency check means a required passage is missing from the simulated comparison. It cannot determine truth.

Use `check` to verify local bytes, and `check COMMIT` with a known full Git hash to detect changes to earlier entries. Each revision adds a new file via `add FILE` and links to the previous record hash. The archive date is distinct from the original publication and retrieval dates. Original-file hashes are optional and cannot reconstruct lost documents. Independent timestamping and backup remain separate tasks. Publication requires human review. The collection grants no training permission.
