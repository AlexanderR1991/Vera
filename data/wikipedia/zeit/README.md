# Was lässt sich über das Datum sagen?

Der Artikel „Sekunde“ wurde am 19. November 2026 bearbeitet. Der deutsche Wikipedia-Datenabzug trägt das Datum 1. Dezember. Erst am 16. Dezember hat ein unabhängiger Dienst Prüfsummen für Vera signiert. Diese drei Daten beantworten verschiedene Fragen. [English](#english)

| Zeitpunkt in UTC | Gegenstand | Beleg |
| --- | --- | --- |
| 16.12.2026 · 10:35:29 | [Archivstand 10c33fb](https://github.com/AlexanderR1991/Vera/tree/10c33fbb97a8738d4eb51660e0eacb5af6d33fa2) mit Prüfliste der sechs Fälle, Artikelkatalog und vier Programmdateien | [Prüfliste](archiv-20261216.txt) · [Signierte Antwort und Anfrage](archiv-20261216.json) |
| 16.12.2026 · 10:45:23 | [Deutsche Wikipedia-Ausgabe](../dewiki-20261201.full.json) mit Index, kompletter XML-Datei, 18 Teilen, 249 Abschnitten sowie den Prüfsummen des ersten Belegs und seiner Prüfliste | [Signierte Antwort und Anfrage](dewiki-20261201.json) |

An [FreeTSA](https://www.freetsa.org/index_en.php) ging je eine Anfrage nach [RFC 3161](https://www.rfc-editor.org/rfc/rfc3161) mit einem SHA-256-Wert und einer zufälligen Anfragenummer. Wer der Zeitquelle und ihrem Zertifikat vertraut, kann nachprüfen, dass der jeweilige Wert spätestens zum bescheinigten Zeitpunkt vorlag. Der Dienst erhielt keine Artikel. Ob ein Artikel sachlich stimmt und wann ein Ereignis geschah, ist davon unabhängig. Auch eine spätere Änderung ist für sich genommen kein Beleg für Täuschung.

## Beide Belege offline prüfen

Im Projektverzeichnis mit Python ab 3.11 und OpenSSL 3 mit `ts`. Unter Windows kann `py -3` den Aufruf `python3` ersetzen. Die Prüfung benötigt keine Netzwerkverbindung.

```sh
python3 scripts/vera_timestamp.py verify data/wikipedia/zeit/archiv-20261216.txt data/wikipedia/zeit/archiv-20261216.json
python3 scripts/vera_timestamp.py verify data/wikipedia/dewiki-20261201.full.json data/wikipedia/zeit/dewiki-20261201.json
python3 -m unittest discover -s tests -p test_wiki_proofs.py -v
```

Der [Prüfer](../../../scripts/vera_timestamp.py) kontrolliert den SHA-256-Wert der jeweiligen Datei, die Signatur, die Anfragenummer und die Zertifikatskette mit der archivierten Sperrliste zum Ausstellungszeitpunkt. Für die damaligen Dateien liest der [Test](../../../tests/test_wiki_proofs.py) die sechs Git-Objekte des angegebenen Commits. Fehlen diese in einer flachen Kopie, wird dieser Teil ausdrücklich übersprungen. Die Prüfung des aktuellen Arbeitsverzeichnisses wäre hier irreführend, weil beispielsweise das Leseprogramm inzwischen erweitert wurde.

Für die eigene Datenkopie anschließend `python3 scripts/vera_wiki.py --parts work/Wikipedia-20261201 check` mit dem tatsächlichen Ordner ausführen. Erst dieser Schritt vergleicht die lokalen 8,39 GB mit den zeitgestempelten Werten. [Anleitung zur Wiederherstellung](../README.md)

## Grenzen der Prüfung

- Der SHA-256-Wert der von FreeTSA veröffentlichten Datei `cacert.pem` ist `2151b61137ffa86bf664691ba67e7da0b19f98c758e3d228d5d8ebf27e044438`. Gleiche ihn unabhängig ab. Das Zertifikat gilt ausschließlich für diesen Prüfaufruf. Der System-Zertifikatsspeicher bleibt unverändert.
- Es handelt sich um einen technischen Zeitbeleg. Wir beanspruchen keinen qualifizierten elektronischen Zeitstempel. OpenSSL akzeptiert die Kette im Standardmodus. Der zusätzliche Modus `-x509_strict` beanstandet die fehlende Markierung „kritisch“ bei den Basic Constraints des selbstsignierten Stammzertifikats.
- Eine archivierte Sperrliste bildet den damaligen Stand ab. Prüfe bei späteren Zweifeln auch neue Sperrmeldungen. Bewahre die Daten und die Belege auf getrennten Speichermedien auf. Vor veraltenden Algorithmen oder auslaufenden Vertrauensankern ist eine erneute Sicherung der gesamten Beweiskette sinnvoll.
- Eine neue Ausgabe erhält eigene datierte Dateien. Nur der ausdrückliche Unterbefehl `stamp` stellt eine externe Anfrage. Die Tests, die Website und `verify` tun das nicht.

## English

The two FreeTSA RFC 3161 receipts cover the historical Vera manifest and the complete split German Wikipedia dump manifest. The second manifest also includes the first receipt and its input by SHA-256. Run the above verification commands offline using Python 3.11+ and OpenSSL 3, then check your local data with `python3 scripts/vera_wiki.py --parts work/Wikipedia-20261201 check`. The Git comparison requires the historical commit. These timestamps rely on the pinned FreeTSA root and the archived revocation list. OpenSSL's additional strict mode reports a non-critical Basic Constraints extension on the self-signed root. We make no claim of qualified status, factual accuracy or proof of a page's original publication date.
