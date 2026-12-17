# Weltbeobachtung · Zwei Gründe, eine Tat

[Ausprobieren](https://alexanderr1991.github.io/Vera/de/weltbeobachtung/) · [Deutsch abonnieren](https://alexanderr1991.github.io/Vera/weltbeobachtung/de.atom) · [Try in English](https://alexanderr1991.github.io/Vera/en/weltbeobachtung/) · [English feed](https://alexanderr1991.github.io/Vera/weltbeobachtung/en.atom)

Eine Person will Zeit sparen. Eine andere will, dass niemand an einem Antrag scheitert. Können beide denselben Satz verbessern? Ein gemeinsames Weltbild braucht es dafür nicht. Ob der Satz hilft, müssen die Betroffenen selbst beurteilen können.

## Was wird beobachtet?

| Quelle | Frage | Grenze |
| --- | --- | --- |
| [13 sächsische Seiten zum Wohngeld](../scripts/weltbeobachtung/wohngeld.py) und [Mitteilung des Landes](https://www.medienservice.sachsen.de/medien/news/1097161) | Welches Konto nennt die Anleitung ausdrücklich für den Onlineantrag? | Portal und Konto sind verschiedene Dinge. Der Lauf meldet niemanden an. Er prüft weder Anspruch noch tatsächlichen Zugang. |
| [Sechs feste Forschungsarbeiten](../scripts/weltbeobachtung/forschung.py) zu Teilhabe, Verständigung, KI, Warnungen und Community Notes | Passt der Crossref-Eintrag zu DOI, Erstautor und Titel? Gibt es Hinweise auf Änderungen? | Metadaten können lückenhaft sein. Eine Offenlegung kann sich ändern, während Ergebnisse gleich bleiben. Immer den Verlagshinweis lesen. |
| [Offene Vera-Issues](../scripts/weltbeobachtung/fragen.py) | Passt ein Titelpräfix oder ein Label zu einer Vorlage? | Die 25 zuletzt aktualisierten offenen Einträge können Pull Requests enthalten. Diese und gesperrte Einträge fallen heraus. Maximal fünf Antwortentwürfe pro Lauf. Keine Vollerhebung, keine Auswertung von Diskussionen. |

Der Abruf benutzt öffentliche, fest eingetragene Adressen ohne Zugangsdaten. Die GitHub-API liefert auch Freitext. Der Bericht übernimmt weder Texte der Fragenden noch Nutzernamen. Er enthält öffentliche Links und gegebenenfalls Issue-Nummern. Die zweisprachigen Antwortvorschläge sind Vorlagen. Prüfe am Original, ob eine Antwort erwünscht ist und inhaltlich passt.

## Selbst prüfen

Python 3.12 genügt. Die folgenden Befehle laufen vom Stammverzeichnis einer lokalen Kopie aus. Der erste testet mit erfundenen Daten. Erst der zweite fragt öffentliche Quellen ab.

```sh
python -B -m unittest discover -s tests -p 'test_weltbeobachtung.py'
python -B scripts/weltbeobachtung/watch.py --online
```

Der erste Lauf schreibt `report.md` und `report.json` nach `work/weltbeobachtung/`. Weitere lokale Läufe schreiben in neue Unterordner mit UTC-Zeitstempel. Die Dateien bleiben außerhalb der Website und sind von Git ausgeschlossen. Für den Vergleich mit dem ersten Stand dient dieser Aufruf.

```sh
python -B scripts/weltbeobachtung/watch.py --online --previous work/weltbeobachtung/report.json
```

Zwei Gruppen können unabhängig dieselbe Programmversion starten und ihre JSON-Dateien freiwillig austauschen. Speichert die zwei Berichte als `a.json` und `b.json`. Der Vergleich liest nur lokale Dateien und ruft keine Links ab.

```sh
python -B scripts/weltbeobachtung/watch.py --compare a.json b.json
```

Der Fingerabdruck erfasst Kennung, Status, Grund und gegebenenfalls die Version eines Forschungshinweises. Gleiche Codes belegen weder wortgleiche Webseiten noch die Echtheit des Berichts. Unterschiedliche Abrufzeiten oder regionale Sperren können verschiedene Ergebnisse erklären. Eine verschwundene Frage bleibt offen. Der Lauf spiegelt sich nicht selbst auf andere Rechner.

| Code | Was folgt daraus? |
| --- | --- |
| `review` | Im Original nachlesen und eine Gegenhypothese prüfen. |
| `aligned` | Im engen Prüfumfang unauffällig. Die Frage nach der Wirkung bleibt offen. |
| `unclear` | Einordnung offen oder Stichprobe begrenzt. |
| `unavailable` | Quelle nicht verlässlich auswertbar. |
| `blocked` | Vergleich ausgesetzt, etwa bei einer geänderten Referenz. |

## Vom Hinweis zur Hilfe

1. Schreibe auf, welche zwei Aussagen sich im gleichen Zeitraum, im gleichen Verfahren und für welche Person widersprechen könnten. Ein Portalname allein sagt wenig über das Konto.
2. Suche die stärkste harmlose Erklärung. Öffne beide Originale und den aktuell verlinkten Dienst. Bei unklarer Lage bleibt eine Rückfrage ein Entwurf. Keine privaten Daten eingeben.
3. Testet freiwillig zwei Fassungen mit denselben Quellen. Lasst die eine Person mit dem Original und die andere mit der neuen Fassung beginnen. Kann jede den nächsten Schritt und die offene Frage korrekt benennen? Tauscht die Reihenfolge bei einem zweiten Beispiel. Haltet Fehler und Mehraufwand für beide getrennt fest.
4. Bei Druck, einem Nein oder einer Verschlechterung endet der Versuch. Fragt nach sieben Tagen, was leichter oder schwerer wurde. Nach 28 Tagen zählt, ob beide aus eigenem Antrieb wieder zusammengearbeitet haben. Keine Rückmeldung bedeutet unbekannte Wirkung. Zwei Personen ergeben keinen allgemeinen Wirksamkeitsnachweis.
5. Für eine Meldung braucht es Originalquelle, Datum, Gegenargument, konkrete Folge, Grenze und Korrekturmöglichkeit. Ein Mensch entscheidet über die Freigabe im Pull Request nach [ERHALT-01](erhalt-01.md). Bei einer Berichtigung bleiben die Atom-ID und der ursprüngliche Bezug erhalten. Ändere Text und Änderungsdatum in beiden Sprachen. Begründe, welcher Satz sich geändert hat.

**Beispiel aus der Forschung.** Zur [Studie über Community Notes](https://doi.org/10.1073/pnas.2503413122) ergänzt der [Hinweis von PNAS](https://pmc.ncbi.nlm.nih.gov/articles/PMC12867620/) eine Offenlegung. Der Hinweis ändert keine berichteten Ergebnisse. Wer die Studie zitiert, kann die Zusammenarbeit kenntlich machen und die Methode separat bewerten.

**Anderen Projekten helfen.** Der [lokale Entwurf](../scripts/weltbeobachtung/beitrag.py) formatiert eine Meldung über einen bereits von dir geprüften relativen Markdown-Link. Öffne zuerst an derselben Revision den fehlerhaften Verweis und den vorgeschlagenen Ersatz. Prüfe die Beitragsregeln des Projekts. Das Werkzeug selbst prüft keine fremden Repositories und sendet nichts.

```sh
python -B scripts/weltbeobachtung/beitrag.py --demo
python -B scripts/weltbeobachtung/beitrag.py --example
python -B scripts/weltbeobachtung/beitrag.py --lang en beispiel.json
```

Der letzte Befehl erwartet eine eigene Datei im Format der Beispielausgabe. Verwende ausschließlich öffentliche Dateinamen und eine vollständige Commit-ID.

## Betrieb und Stopp

Der [GitHub-Lauf](../.github/workflows/weltbeobachtung.yml) ist im Originalprojekt auf `main` täglich um 05:37 UTC vorgesehen, außerdem manuell und bei Änderungen des Prüfcodes oder des Workflows auf `main`. Er darf nur lesen. Die beiden Berichte sind **öffentlich zugängliche Entwürfe** im Actions-Artefakt für sieben Tage. Jeder Lauf startet ohne vorherigen Bericht. Der Vergleich zweier Stände ist separat möglich. Ein grüner Lauf belegt die Erstellung des Berichts. Prüflücken stehen im Bericht selbst.

Zum Pausieren die GitHub-Variable `VERA_WORLD_WATCH_PAUSED` auf `true` setzen oder den Workflow deaktivieren. Laufende Prüfungen können direkt in Actions abgebrochen werden. Der Lauf schreibt weder Kommentare noch Commits, verschickt keine Nachrichten und ändert keinen Feed. Der Atom-Feed enthält nur redaktionell ausgewählte Einträge im Repository. Zum Abbestellen genügt es, ihn im eigenen Feedreader zu entfernen.

## English quick start

Use Python 3.12 from the repository root. Run the offline tests above, then use `--online` for the fixed set of public sources. Compare two reports locally with `--compare a.json b.json`. The output contains English findings and draft replies. A missing record does not establish a resolution. Review original sources, look for a counterexample and ask participants for consent. Stop if anyone declines or reports harm. Revisit outcomes after seven and 28 days only if both agree.

GitHub Actions retains public drafts for seven days. The workflow never posts replies or changes the curated feeds. Set `VERA_WORLD_WATCH_PAUSED` to `true` to pause future checks. The local contribution helper formats a reported documentation fix without contacting another project.
