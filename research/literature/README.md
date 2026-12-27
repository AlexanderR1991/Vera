# Veras Literaturgraph

**Wo treffen sich ein Sprachmodell und die Aufnahme einer Galaxie?** Bei einer Arbeit über Bilderkennung. Zwei Zitierwege führen dorthin. Die Art des Bezugs unterscheidet sich bei jedem Schritt.

```mermaid
flowchart TD
    B["BERT · Sprache"] -->|"baut auf"| T["Transformer"]
    T -->|"nutzt Restverbindungen aus"| R["ResNet"]
    R -->|"Vergleichsnetz orientiert sich an"| V["VGG · Bilderkennung"]
    N["Noise2Astro · simulierte Galaxien"] -->|"testet"| U["U-Net · Bildsegmentierung"]
    U -->|"nennt als früheres tiefes Netz"| V
```

[BERT, S. 3 und 11](https://aclanthology.org/N19-1423.pdf#page=3) · [Transformer, § 3.1](https://arxiv.org/pdf/1706.03762#page=3) · [ResNet, S. 3](https://arxiv.org/pdf/1512.03385#page=3) · [Noise2Astro, S. 1](https://arxiv.org/pdf/2209.07071#page=1) · [U-Net, S. 1](https://arxiv.org/pdf/1505.04597#page=1)

**Was findet die Suche selbst?** Der Standardlauf folgt von BERT und Noise2Astro aus jeweils höchstens drei Zitaten. Er findet zwölf gemeinsame Zielkennungen. Nur für eine davon liegt im Ausschnitt ein Titel vor, nämlich VGG. Die übrigen elf bleiben in `common_targets` mit beiden Wegen sichtbar. Eine gemeinsame Kennung bedeutet weder einen gemeinsamen Befund noch einen direkten Austausch zwischen den Autoren.

**Gegenprobe.** Blende die Textstellen aus. Dann fehlt im gespeicherten OpenAlex-Datensatz von BERT die Kante zur hier gewählten Transformer-ID. Die Veröffentlichung nennt die Arbeit ausdrücklich. Eine andere Fassung im Index bleibt möglich. Die Zuordnung bezieht sich auf das zitierte Werk, die exakte Fassung bleibt offen. Ebenso wenig sagt der Weg über VGG, dass BERT Galaxien erkennen kann.

## Offline prüfen

Im Projektverzeichnis mit Node.js ab 22.12 ausführen. Die ersten Befehle lesen nur lokale Daten.

```sh
node research/literature/demo.mjs
node research/literature/demo.mjs --index-only
node research/literature/demo.mjs arxiv:2209.07071 arxiv:0908.2062
node research/literature/demo.mjs W2963341956 arxiv:2209.07071
node research/literature/demo.mjs --scan
node --experimental-sqlite --test tests/literature.test.mjs
```

Der dritte Aufruf verbindet Astronomie über [Noise2Self, Abschnitt 3.2](https://proceedings.mlr.press/v97/batson19a/batson19a.pdf#page=5) mit [statistischer Kreuzvalidierung](https://arxiv.org/abs/0908.2062). Die Frage für eine Kamera lautet, ob das rekonstruierte Detail auch in einer zurückgehaltenen Aufnahme erscheint. Ein dauerhaft fehlerhafter Sensorpixel könnte diesen Test bestehen. Ein Versuch mit versetztem Sensor und ausgerichteter Szene würde diesen Einwand prüfen. Das ist eine Versuchsidee.

## Was wurde erfasst?

KI-Entwurf zur Prüfung, 23. Dezember 2026. Am [Ausgangsstand](https://github.com/AlexanderR1991/Vera/tree/c6dda3b627b0e03b15ef4ae66555563d113be625) ergab der Standardlauf folgende Werte.

| Beobachtung | Anzahl |
| --- | ---: |
| Kennungen mit Titel, einschließlich Vorabfassungen und anderer Publikationsformen | 171 |
| Weitere Kennungen ohne geladenen Titel | 2.619 |
| Gerichtete Zitierpaare aus den Indizes | 2.748 |
| Im Volltext nachgeschlagene Paare, davon vier schon im Index | 18 |
| Verschiedene Zitierpaare insgesamt | 2.762 |
| Verlinkungen aus 24 Projektdateien | 66 |
| Verbindungen von arXiv-Fassungen zur Basiskennung | 47 |
| Referenzeinträge ohne verwertbare Zielkennung | 103 |

[Werke](works.jsonl) enthält nur bibliografische Felder und Referenzkennungen. Die Stichprobe umfasst 52 OpenAlex-Einträge aus [Seite 1](https://api.openalex.org/works), [Seite 2](https://api.openalex.org/works?page=2), [Open Access](https://api.openalex.org/works/W2741809807) und [Wortrepräsentationen](https://api.openalex.org/works/W2153579005). Dazu kommen 18 Einträge aus der [Crossref-Liste](https://api.crossref.org/works) ohne zwei Zeitschriftenhefte ohne Titel, die Arbeiten über [M87](https://api.crossref.org/works/10.1051/0004-6361/202347932) und [soziale Beziehungen](https://api.crossref.org/works/10.1371/journal.pmed.1000316) sowie 19 arXiv-Titel. arXiv-Jahre beziehen sich auf die Ersteinreichung. Die Listen ändern sich und bevorzugen hier teils häufig zitierte Arbeiten. Die Stichprobe ist weder repräsentativ noch vollständig.

[Fundstellen](passages.json) enthalten je Zeile Ausgangswerk, Zielwerk, URL mit Seite, Lesart und Rolle. Es sind überprüfbare KI-Zuordnungen. Eine Übereinstimmung mit einem Index zählt nur einmal. Das [Projektmodul](project.mjs) liest zusätzlich Veras [Forschungsstrom](../../public/research/stream.json) mit damals 80 Titeln und die [ausgewählten Texte](project-files.json) im jeweiligen Checkout. Änderungen können die Bilanz verschieben. `--scan` sucht weitere Links in versionierten Projektdateien. Ein Treffer belegt nur, dass der Text auf die Kennung verweist. Bei mehrdeutigen DOI-Klammern verzichtet der einfache Suchlauf auf den Treffer.

## Wie wächst das Netz?

Der [Graph](graph.mjs) unterscheidet Zitat, Fassung und Projektverweis. Eine eindeutige DOI verbindet Anbieterkennungen. Bei konkurrierenden Zuordnungen bleiben die Knoten getrennt. Titelgleichheit reicht nie aus. Eine Breitensuche folgt höchstens sechs Zitaten in ihrer tatsächlichen Richtung. Ein fehlender Weg gilt nur für den geladenen Ausschnitt. Zwei begrenzte Suchen mit anschließendem Vergleich der Zielkennungen finden gemeinsame Vorarbeiten. Die umgekehrte Liste der Zitate findet Arbeiten mit gemeinsamen Referenzen. Diese Vorschläge verändern keine Aussage, keinen Prüfstatus und keine Stimme in Vera.

Der [lokale Index](store.mjs) wächst unabhängig von der Website in `work/literature.sqlite`. Er speichert Anbieterstände, beide Suchrichtungen und eine Warteschlange. Die Projekttexte und Textbelege werden lokal zugelesen. Im Beispiel sind die ersten Befehle offline. Nur der letzte Befehl fragt externe Metadaten ab.

```sh
node --experimental-sqlite research/literature/index.mjs seed --scan
node --experimental-sqlite research/literature/index.mjs stats
node --experimental-sqlite research/literature/index.mjs show W2963341956 W2626778328
node --experimental-sqlite research/literature/index.mjs queue W2741809807 10.1051/0004-6361/202347932
node --experimental-sqlite research/literature/index.mjs grow 10
```

`grow` sendet nur die jeweils nächste offene Kennung an [OpenAlex](https://help.openalex.org/api/authentication/) oder [Crossref](https://www.crossref.org/documentation/retrieve-metadata/rest-api/). Nur öffentliche Kennungen einreihen. Ein Lauf erlaubt 1 bis 100 Anfragen, einzeln mit Pause. Bei HTTP 404 wartet die Kennung sieben Tage. Sonstige Fehler und abweichende IDs stoppen den Lauf. Vor dem Fortsetzen die Anbietergrenzen beachten. Für reine arXiv-Kennungen gibt es hier keinen automatischen Abruf. Keine geplanten Läufe, Konten, kostenpflichtigen Dienste oder automatischen Veröffentlichungen.

`show` zeigt ein lokales Fenster mit bis zu 40 eingehenden Arbeiten pro Kennung und Metadaten für die ersten 40 ausgehenden Ziele pro Startwerk, soweit vorhanden. Es enthält die Referenzen der geladenen Arbeiten. Für Textbelege lädt es zusätzlich die zugehörigen Anbieterkennungen, sofern vorhanden. Die Statistik der Datenbank zählt Anbieterlinks vor der Zusammenführung. Sie hat einen anderen Umfang als die Offline-Demo.

### Große Datenbestände

Statt Einzelabrufen kann der Index lokale [OpenAlex-Works-Partitionen](https://help.openalex.org/access/snapshot/) und Crossref-JSONL einlesen. Pro Zeile wird ein vollständiger Anbieter-Datensatz oder ein Antwortobjekt erwartet. Das Format von `works.jsonl` ist bereits normalisiert und wird über `seed` eingelesen. Für jedes unveränderliche Eingabeteil eine eigene, dauerhaft eindeutige Kennung wählen.

```sh
node --experimental-sqlite research/literature/index.mjs load oa-2026-10-part-0000 work/part_0000.gz
```

Daten und Zeilenstand landen alle 200 Zeilen in derselben Transaktion. Nach Abbruch dieselbe Datei mit derselben Kennung aufrufen. Der Leser überspringt gespeicherte Zeilen. Ältere Revisionen bleiben in der Historie. Widersprüche bei identischem Zeitstempel sperren den Anbieter-Datensatz bis zu einer neueren Fassung. Rückzugs- und Änderungshinweise bleiben als Warnung einsehbar. Fehlende Hinweise sagen nichts über die Gültigkeit.

Die Last eines Weltbestands wurde nicht getestet. Vor einem vollständigen Spiegel fehlen mindestens die Verarbeitung von Lösch- und Zusammenführungslisten, eine Prüfung von Speicherbedarf und Laufzeit, ein Abgleich weiterer Kennungssysteme und eine umfassendere Rückzugskontrolle. Eine fehlerhafte Zuordnung in [den Textbelegen](passages.json) lässt sich einzeln korrigieren und mit der Gegenprobe kontrollieren.

## English

This offline research prototype connects Vera’s public discovery stream to directed OpenAlex and Crossref references and a separate set of source passages. Run `node research/literature/demo.mjs`, then repeat with `--index-only`. The BERT → Transformer link in this sample depends on the text. A shared citation suggests where to read next. It cannot establish independent evidence, endorsement, or transfer to a different domain. The local SQLite importer accepts immutable JSONL or gzip parts with distinct labels. Only the explicit, bounded `grow` command sends queued public identifiers to providers. No scheduler, release, or change to Vera’s claims is included.
