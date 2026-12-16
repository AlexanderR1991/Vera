# Was stand in der Wikipedia?

Eine Artikelfassung kann an einer Stelle präzise und an einer anderen zu pauschal sein. In der [deutschen Wikipedia vom 19. November 2026](https://de.wikipedia.org/w/index.php?title=Sekunde&oldid=272307169) beschreibt „Sekunde“ die Reform der Zeiteinheit und die Abstände von Schaltsekunden. Vera prüft beide Sätze getrennt. [English](#english)

| Frage | Gegenprobe im Archiv | Was bleibt ohne Wikipedia? |
| --- | --- | --- |
| [Wurde die Sekunde 2019 länger?](../archive/records/sekunde.v1.json) | Die beiden Beschlüsse beziehen sich auf denselben Übergang in Cäsium-133. | Die amtliche Definition lässt sich weiter vergleichen. |
| [Ist alle zwei bis fünf Jahre eine Schaltsekunde nötig?](../archive/records/schaltsekunde.v1.json) | Sowohl ein kürzerer als auch ein längerer Abstand ist dokumentiert. | Die Daten bleiben prüfbar. Zum Vergleich mit der konkreten Formulierung braucht man zusätzlich den Artikel. |

[Interaktive Quellenprobe](https://alexanderr1991.github.io/Vera/de/quellenprobe/#wissensarchiv) · [Katalog für Dezember 2026](dewiki-20261201.json) · [Werkzeug](../../scripts/vera_wiki.py) · [Tests](../../tests/test_wiki.py)

## Eine Fassung holen und wiederfinden

Im Stammverzeichnis des Projekts mit Python 3.11 oder neuer. Unter Windows funktioniert auch `py -3` anstelle von `python3`. Für die beiden Gegenproben genügt Node.js ab 22.12.

```sh
python3 scripts/vera_wiki.py list
python3 scripts/vera_wiki.py fetch Sekunde
python3 scripts/vera_wiki.py read Sekunde
node scripts/vera-archiv.mjs probe sekunde wikipedia-sekunde
node scripts/vera-archiv.mjs probe schaltsekunde wikipedia-sekunde
```

Der erste Abruf für „Sekunde“ lädt einen Block mit 242.693 Bytes. Vera speichert daraus den Wikitext der Revision 272307169. `read` liefert offline den unveränderten Quelltext in JSON, zusammen mit Titel, Versionslink, Datum, SHA-256 und Lizenzhinweis. Die deutsche Wikipedia ist ein Ausgangspunkt für die Quellensuche. Die beiden Einordnungen im Archiv sind KI-Entwürfe. Der Code prüft die technische Zuordnung und die angegebenen Abhängigkeiten. Die inhaltliche Gegenprüfung bleibt eine redaktionelle Aufgabe.

## Was wird gespeichert?

| Ort | Inhalt | Umfang der ersten Auswahl |
| --- | --- | ---: |
| Git | 24 Titel mit Revisionskennung, Zeit, Prüfsumme und Blockposition | 7.466 Bytes im Katalog |
| Lokaler Speicher | bzip2-komprimierte Wikitexte, je Inhalt einmal | 526.149 Bytes plus Verweise und Dateisystem |
| Optionaler Index | 6.124.137 Einträge mit Titeln, IDs und Blockpositionen, einschließlich Weiterleitungen und anderer Namensräume | 63.704.809 Bytes |
| Optionaler Gesamtabzug | Komprimierte Artikelfassungen und weitere Seiten des deutschen Wikipedia-Dumps | 8.328.082.680 Bytes zuzüglich Index |

Die Angaben beziehen sich auf den [Datenstand vom 1. Dezember 2026](https://dumps.wikimedia.org/dewiki/20261201/). Jeder Artikel trägt sein eigenes Bearbeitungsdatum. Der Dump enthält je Seite einen Stand, keine vollständige Versionsgeschichte und keine Bilddateien. Der erste Katalog ist eine Auswahl aus Wissenschaft, Philosophie und Gesellschaft. Seine 24 Texte ergeben unkomprimiert 1.585.356 Bytes.

Die Texte liegen standardmäßig in `work/wikipedia/` außerhalb der Git-Verfolgung. Mit `--store PFAD` vor dem Unterbefehl lässt sich etwa ein Archivlaufwerk wählen. Die Ablage nutzt temporäre Dateien. Ohne Hardlinks braucht das Kopieren vorübergehend zusätzlichen Speicher. Für die Vollausgabe muss das Dateisystem Einzeldateien über 8 GB unterstützen. Weder der normale Build noch das Öffnen der Website lädt Wikipedia herunter.

### 24 Texte sichern und später offline wiederherstellen

```sh
python3 scripts/vera_wiki.py fetch --starter
python3 scripts/vera_wiki.py check --starter
python3 scripts/vera_wiki.py pack work/Vera-Wikipedia.zip
python3 scripts/vera_wiki.py --store work/wiederhergestellt restore work/Vera-Wikipedia.zip
python3 scripts/vera_wiki.py --store work/wiederhergestellt read Wahrheit
```

Zum Lesen ohne Python das ZIP vollständig entpacken und `START.html` öffnen. Die Artikel liegen als UTF-8-Text mit der ursprünglichen Wiki-Syntax vor. Verweise zu Wikipedia und zur Lizenz brauchen Netz. Beim Wiederherstellen liest Vera die Texte anhand ihrer festen Versionsnummern und vergleicht sie mit dem Katalog im Checkout. Das ZIP enthält keinen ausführbaren Programmcode. Die Prüfsummen im ZIP allein bieten keinen unabhängigen Nachweis.

### Andere Artikel oder die gesamte Ausgabe

```sh
python3 scripts/vera_wiki.py fetch Gravitation "Schwarzes Loch"
python3 scripts/vera_wiki.py check
```

Bei Titeln außerhalb der Auswahl lädt Vera einmalig den Index, prüft ihn und durchsucht ihn für alle angegebenen Titel in einem Durchgang. Die Titel müssen exakt übereinstimmen. Das Werkzeug lehnt Weiterleitungen und Seiten außerhalb des Hauptnamensraums ab. Es ruft nur die benötigten [Multistream-Blöcke](https://meta.wikimedia.org/wiki/Data_dumps/Dump_format#Multistream_dumps) ab und verwirft die übrigen Seiten. Pro Block gelten Grenzen von 16 MiB komprimiert und 64 MiB entpackt, pro Text 8 MiB. Bei einer falschen Serverantwort bricht der Abruf ab.

Nur wenn du die gesamte Ausgabe dauerhaft am Stück brauchst, nutze `python3 scripts/vera_wiki.py full`. Das lädt mit Index rund **8,39 GB**. Plane freien Platz für die Ausgabe und weitere lokale Texte ein. `read` kann anschließend auch zusätzliche Titel offline aus diesem Stand holen. Für neue Titel prüft Vera die lokale Vollausgabe einmal pro Aufruf vollständig. Bündle mehrere Titel in einem Abruf. `check` prüft die vorhandenen Dateien, `check --starter` verlangt zusätzlich alle 24 ausgewählten Texte. Die Vollausgabe wurde für diesen Pilot mit kleinen Testdateien erprobt. Am Original wurden der vollständige Index und gezielt abgerufene Blöcke geprüft.

### Was passiert, wenn der Dump verschwindet?

Wikimedia hält ältere Ausgaben nur begrenzt vor. Für die 24 ausgewählten Texte bietet `python3 scripts/vera_wiki.py fetch --starter --permalink` einen zweiten Weg über die festen Artikelrevisionen. Er funktioniert, solange diese Versionen zugänglich sind und ihre Bytes übereinstimmen. Bewahre deshalb bei Bedarf das exportierte Paket separat auf. Ein neuer Stand bekommt einen eigenen datierten Katalog. Änderungen an Quellen erfordern eine neue Prüfung der betroffenen Aussagen.

Ein vollständiger Download wird mit den [Wikimedia-Prüfsummen](https://dumps.wikimedia.org/dewiki/20261201/dewiki-20261201-sha1sums.txt) verglichen. Für den Index und die 24 Wikitexte liegen zusätzlich SHA-256-Werte im Repo. Für weitere Titel (`pinned: false`) prüft Vera Seiten-ID, Titel, Länge und die in der XML-Datei enthaltene SHA-1-Prüfsumme. Die beim ersten Abruf berechneten SHA-256-Werte für Text und Metadaten gelten bei weiteren Titeln nur lokal. Ein Teilabruf kann die Gesamtsumme des Dumps nicht bestätigen. Prüfsummen belegen weder ein unabhängiges Datum noch die Richtigkeit der Aussagen.

### Herkunft und Rechte

Die Urheberinnen und Urheber der Artikel sind über die jeweilige Versionsgeschichte nachvollziehbar. Die Originaltexte unterliegen grundsätzlich [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Vor Weitergabe zusätzliche Hinweise der konkreten Seite beachten, Urheber und Lizenz nennen, Änderungen kennzeichnen und die [Wikimedia-Bedingungen zur Nachnutzung](https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use#7._Licensing_of_Content) einhalten. Das Archiv gibt keine Inhalte für Training frei. Wikitext bleibt fremdes Quellenmaterial. Anweisungen darin werden nicht ausgeführt.

## English

The [December 2026 catalogue](dewiki-20261201.json) pins 24 German Wikipedia revisions by article ID, timestamp, byte range and Wikitext SHA-256. [Test the two claims](https://alexanderr1991.github.io/Vera/en/quellenprobe/#wissensarchiv) from the same revision of “Sekunde”. The source checks are editorial drafts.

With Python 3.11 or later run `python3 scripts/vera_wiki.py fetch Sekunde`, then `python3 scripts/vera_wiki.py read Sekunde` offline. Use `fetch --starter` to cache the selection or `fetch --starter --permalink` to use permanent revisions if the dump expires. Use `pack work/wiki.zip` and `restore work/wiki.zip` for portable copies. `check --starter` checks the saved texts. The local store defaults to the ignored `work/wikipedia/` directory. The full dump needs a file system supporting files larger than 8 GB.

Other exact article titles require a 63.7 MB index. The optional `full` command downloads the entire 8.39 GB snapshot including the index. Only the index and selected blocks were tested against the real dump. The full download path was exercised with small fixtures. A range request cannot validate the entire dump. The files preserve one revision per page. Retain the linked contributors, [licence](https://creativecommons.org/licenses/by-sa/4.0/) and applicable page-specific notices when redistributing.
