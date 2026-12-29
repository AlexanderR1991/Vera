# IV · Wie eine Maschine mit zwei Zeichen auskommt

[Encyclopedia Universalis](README.md) · [Weiter zum Zusammenleben](gemeinschaft.md) · KI-Entwurf

## Binärzahlen

**Wie schreibt man dreizehn mit nur zwei Zeichen?** Ein Bit hat zwei mögliche Werte, 0 und 1. Im binären Stellenwertsystem zählt jede Stelle doppelt so viel wie ihre rechte Nachbarin.

**Probe.** Schreibe 8, 4, 2 und 1 auf vier Karten. Sichtbar bedeutet 1, umgedreht bedeutet 0. Lege jede Karte zunächst offen hin. Drehe die 2 um. Übrig bleiben 8 + 4 + 1.

| Wert der Stelle | 8 | 4 | 2 | 1 | Summe |
| --- | ---: | ---: | ---: | ---: | ---: |
| Alle sichtbar | 1 | 1 | 1 | 1 | 15 |
| Die 2 fehlt | 1 | 1 | 0 | 1 | 13 |
| Muster rückwärts | 1 | 0 | 1 | 1 | 11 |

**Gegenprobe.** Drehe die Leserichtung um und behalte die Stellenwerte auf dem Tisch bei. Die gleichen vier Zeichen ergeben jetzt elf.

**Grenze.** Vier Stellen reichen hier von 0 bis 15. Für 16 braucht dieses System eine fünfte Stelle. Was gezählt wurde, steht noch nirgends.

**Davor** [Zählen](anfang.md#zählen)

**Quelle** [Harvard CS50x 2025 · Lecture 0, Binary und ASCII](https://cs50.harvard.edu/x/2025/notes/0/)

## Addition

**Wie addieren zwei Schalter?** Gib der Einerstelle eine 1, wenn genau einer der beiden Eingänge eine 1 trägt. Gib der Zweierstelle eine 1, wenn beide eine 1 tragen. Diese Kombination heißt Halbaddierer.

**Probe.** Lege für jede 1 am Eingang einen Stein auf den Tisch. Tausche zwei einzelne Steine gegen einen Stein auf dem Feld „Zweier“. Lies zuerst die Zweier, dann die Einer.

| A | B | Zweier · Übertrag | Einer · genau einer | Ergebnis binär |
| ---: | ---: | ---: | ---: | --- |
| 0 | 0 | 0 | 0 | 00 |
| 0 | 1 | 0 | 1 | 01 |
| 1 | 0 | 0 | 1 | 01 |
| 1 | 1 | 1 | 0 | 10 |

**Gegenprobe.** Ersetze „genau einer“ durch ODER. Die letzte Zeile liefert dann 11, also drei, obwohl nur zwei Steine da sind.

**Grenze.** Bei längeren Zahlen kann noch ein Übertrag von rechts eintreffen. Der Halbaddierer hat dafür keinen dritten Eingang.

**Davor** [Binärzahlen](rechner.md#binärzahlen) · [Schalten](werkstatt.md#schalten)

**Quelle** [University of Maryland, Baltimore County · CMPE 212, Lab 5, Half Adder](https://courses.cs.umbc.edu/undergraduate/CMPE212/labs/lab5/)

## Nachricht

**Wie bemerkt die andere Werkstatt einen Abschreibfehler?** Hänge an die vier Ziffern für die Länge in K ein Prüfbit an. Wähle es so, dass alle fünf Stellen zusammen eine gerade Anzahl Einsen haben. Das heißt gerade Parität.

**Probe.** Vereinbart die Reihenfolge 8, 4, 2, 1, Prüfbit und gebt die fünf Zeichen auf Papier weiter. Zählt beim Empfang die Einsen. Bei ungerader Anzahl bittet ihr um Wiederholung.

| Erhaltener Zettel | Längenbits | Prüfbit | Einsen insgesamt | Ergebnis |
| --- | --- | ---: | ---: | --- |
| Original | 1101 | 1 | 4 | 13 K, unauffällig |
| Erste Stelle gekippt | 0101 | 1 | 3 | Fehler erkannt |
| Erste und zweite gekippt | 0001 | 1 | 2 | 1 K, unauffällig |

**Gegenprobe.** Ändere zwei Stellen gleichzeitig. Die Zahl der Einsen ändert sich um zwei oder bleibt gleich. Der Fehler kann unbemerkt bleiben.

**Grenze.** Das Prüfbit findet jede einzelne Kippung in diesem Fünferblock. Es verrät weder die falsche Stelle noch, ob beide Werkstätten dasselbe Maß benutzen. Prüft den Faden am Muster.

**Davor** [Messen](anfang.md#messen) · [Binärzahlen](rechner.md#binärzahlen)

**Quelle** [Hunter College, CUNY · Parity check codes, § 2.1, Single parity check](https://www.cs.hunter.cuny.edu/~saad/courses/networks/notes/note4.pdf#page=2)

## Sortieren

**Wie wird aus „bring Ordnung hinein“ ein ausführbares Verfahren?** Lege fest, welcher Schritt wiederholt wird und woran man das Ende erkennt.

**Probe.** Schreibe vier Längen in K auf Zettel. Suche im unsortierten Rest jedes Mal den kleinsten Wert. Nimm genau einen solchen Zettel heraus und lege ihn rechts an das Ende der geordneten Reihe. Höre auf, wenn der Rest leer ist.

| Schritt | Geordnet | Rest |
| --- | --- | --- |
| Start | leer | 13, 5, 5, 8 |
| 1 | 5 | 13, 5, 8 |
| 2 | 5, 5 | 13, 8 |
| 3 | 5, 5, 8 | 13 |
| 4 | 5, 5, 8, 13 | leer |

**Gegenprobe.** Streiche beim ersten Schritt alle gleichen Werte, aber übernimm nur einen. Das Ergebnis ist weiterhin geordnet. Ein Zettel fehlt. Prüfe deshalb auch, ob jeder Wert genauso oft vorkommt wie zuvor.

**Grenze.** Das Verfahren endet, weil der endliche Rest jedes Mal schrumpft. Die wiederholte Suche kann für lange Listen aufwendig werden.

**Davor** [Messen](anfang.md#messen)

**Quelle** [NIST · Dictionary of Algorithms and Data Structures, Selection sort, Definition](https://xlinux.nist.gov/dads/HTML/selectionSort.html)

## Lernen

**Was hat eine Maschine aus Beispielen gelernt?** Lege die Regel anhand von Beispielen fest und prüfe sie an getrennten Fällen. Vergleiche sie mit einer einfachen Antwort, die immer dasselbe sagt.

**Probe.** Eine Werkstatt markiert im erfundenen Lernheft Stücke mit 6 und 8 K als kurz, 10 und 13 K als passend. Als erste Regel wählst du die Mitte zwischen 8 und 10. Unter 9 K meldest du „kurz“. Öffne erst dann das zweite Heft.

| Zweites Heft | Wirklich kurz | Wirklich passend | Insgesamt richtig | Kurze gefunden |
| --- | --- | --- | ---: | ---: |
| Prüffälle | 7 K | 9, 11, 12, 14 K | – | – |
| Immer „passt“ | übersehen | alle erkannt | 4 von 5 | 0 von 1 |
| Grenze bei 9 K | erkannt | alle erkannt | 5 von 5 | 1 von 1 |

**Gegenprobe.** Auch eine Grenze bei 10 K erklärt das Lernheft vollständig. Im zweiten Heft verwirft sie das passende Stück mit 9 K. Mehrere Regeln passen zu derselben Vergangenheit.

**Grenze.** Die erfundene Stichprobe ist winzig. Wer die Regel nach Einsicht ins zweite Heft ändert, braucht für eine neue unabhängige Prüfung weitere Fälle. Welche Fehler mehr schaden, entscheiden die Betroffenen.

**Davor** [Sortieren](rechner.md#sortieren) · [Vergleichen](anfang.md#vergleichen)

**Quelle** [Google · Machine Learning Crash Course, Dividing datasets](https://developers.google.com/machine-learning/crash-course/overfitting/dividing-datasets) · [Accuracy und Recall](https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall)

## Fehlalarme

**Wie oft stimmt die Warnung „kurz“?** Mit der Regel „unter 10 K“ aus der Gegenprobe zu „Lernen“ meldest du 7 und 9 K. Du findest das einzige kurze Stück, doch nur eine von zwei Warnungen stimmt.

**Probe.** Zeichne für ein neues Papiermodell zehn Reihen mit je zehn Kästchen. Jedes steht für ein Stück. Schreibe neben fünf Reihen „kurz“, neben fünf „passt“. Kreise bei „kurz“ je neun Kästchen ein, bei „passt“ je eins. Jeder Kreis ist eine Warnung. Zähle erst alle Kreise, dann die bei „kurz“.

| Wirklich kurz | Wirklich passend | Kurze gefunden | Fehlalarme | Richtige unter allen Warnungen |
| ---: | ---: | ---: | ---: | ---: |
| 50 | 50 | 45 | 5 | 45 von 50 |
| 10 | 90 | 9 | 9 | 9 von 18 |

**Gegenprobe.** Wiederhole die Probe mit einer Reihe „kurz“ und neun Reihen „passt“. In beiden Fällen sind neun Urteile pro Reihe richtig, also 90 von 100. Jetzt kommt zu jedem der neun Treffer ein Fehlalarm. Nur die Hälfte der Warnungen stimmt.

**Grenze.** Im Modell ist vorgegeben, welche Stücke kurz sind. Wie viele kurze Stücke die Regel übersieht, lässt sich an den Warnungen allein nicht ablesen. Miss auch dort nach, wo die Warnung ausblieb.

**Davor** [Lernen](rechner.md#lernen)

**Quelle** [Saito und Rehmsmeier (2015) · Abb. 1C und Tabelle 2, unterschiedlich häufige Fälle](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0118432#pone.0118432.t002) · [Google · Machine Learning Crash Course, Precision](https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall#precision)
