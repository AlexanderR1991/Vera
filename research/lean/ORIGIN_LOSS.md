# Welche Meldung bleibt, wenn A ausfällt?

[English](#english) · [Lean 4](VeraMath/OriginLoss.lean) · [Quellenprüfung](../../src/lib/source-trace.mjs) · [Lokaler Vergleich](check-origin-loss.mjs)

**KI-Entwurf zur Prüfung.** Vier fiktive Meldungen stützen dieselbe Aussage. A bis D stehen für Beobachtungen. Eine Meldung braucht **alle** bei ihr eingetragenen Beobachtungen. Fällt eine davon aus, streichen wir die ganze Meldung. Die übrigen Meldungen prüfen wir einzeln weiter.

## Nur die vierte Zeile ändert sich

In der Tabelle heißt AB, dass die Meldung A und B braucht. Decke in Gedanken jede Zeile mit A ab. Rechts steht, was noch verwendbar bleibt.

| Meldung | Fall I | Fall II | Ohne A in I | Ohne A in II |
|---|---|---|---|---|
| 1 | ABCD | ABCD | fällt weg | fällt weg |
| 2 | AB | AB | fällt weg | fällt weg |
| 3 | AC | AC | fällt weg | fällt weg |
| 4 | **BC** | **AD** | **bleibt** | **fällt weg** |

In I übersteht Meldung 4 den Ausfall von A, Meldung 3 den von B und Meldung 2 den von C oder D. In II reicht der Ausfall von A, um jede Stütze zu verlieren. Die Aussage bleibt dann offen, wenn sonst nichts vorliegt.

## Warum selbst ein paarweiser Vergleich täuschen kann

Zähle für jedes Paar, wie viele Beobachtungen es gemeinsam hat. Die Diagonale zählt die Beobachtungen der jeweiligen Meldung. **Beide Fälle ergeben dieselbe Tabelle.** Beispiel für Zeile 2, Spalte 4 ist in I das gemeinsame B und in II das gemeinsame A.

| Meldung | 1 | 2 | 3 | 4 |
|---|---:|---:|---:|---:|
| 1 | 4 | 2 | 2 | 2 |
| 2 | 2 | 2 | 1 | **1** |
| 3 | 2 | 1 | 2 | 1 |
| 4 | 2 | 1 | 1 | 2 |

Auch die Gesamtzahl verschiedener Ursprünge ist jeweils vier. Eine Funktion, die nur diese Tabelle und die Gesamtzahl liest, müsste auf dieselbe Eingabe zwei verschiedene Antworten geben. Das geht nicht. Lean prüft das Beispiel in `same_pair_counts` und die Unmöglichkeit in `no_profile_decoder`. Wer die **Kennungen** der Überschneidungen behält, hat mehr Information als die Funktion im Beweis.

## Was als Prüfung ausreicht

Eine Seite der Aussage übersteht jeden einzelnen Ausfall genau dann, wenn mindestens eine Meldung vorliegt und kein Ursprung in **allen** Meldungen steckt. Es genügt, die Ursprünge der ersten Meldung durchzugehen. Jeder andere Ausfall lässt sie ohnehin stehen. Das zeigen `critical_iff`, `robust_iff_no_common` und `robust_iff_survives`.

Eine einfachere Zählung genügt. Zähle für **jeden Ursprung**, wie viele Meldungen ihn brauchen. Jede Meldung zählt pro Ursprung höchstens einmal. Erreicht ein Ursprung bei vier Meldungen den Wert vier, ist er für alle nötig (`critical_iff_frequency`).

| Fall / case | A | B | C | D | Für alle nötig / required by all |
|---|---:|---:|---:|---:|---|
| I | 3 | 3 | 3 | 1 | keiner / none |
| II | **4** | 2 | 2 | 2 | **A** |

| Erfundene Meldungen | Geprüfter Ausfall | Was das Beispiel zeigt |
|---|---|---|
| Keine | keine Stütze vorhanden | Die leere Liste erhält kein positives Ergebnis. |
| AB, AC, AB | B oder C einzeln | Die Kopie von AB ändert nichts am Ausfall von A. |
| A, B | A oder B einzeln | Zwei Meldungen ohne gemeinsame Voraussetzung genügen. |
| AB, BC, AC | A, B oder C einzeln | Alle Paare teilen etwas. Trotzdem hält mindestens eine Meldung. |
| AB, BC, AC | A und B zugleich | Keine Meldung bleibt. Der Satz gilt für **einen** Ausfall. |

`duplicate_iff` und `duplicate_robust` prüfen Kopien. `robust_mono` setzt voraus, dass alle bisherigen Meldungen mit ihren Anforderungen erhalten bleiben. Eine neue Meldung bewahrt dann das positive Ergebnis. Eine korrigierte Abhängigkeit wie in Zeile 4 ändert die Voraussetzung. `disjoint_pair_suffices` und `triangle_example` prüfen die Fälle mit zwei und drei Meldungen.

**Grenze.** Wird morgen bekannt, dass A, B und C dieselbe Messung X voraussetzen, muss X in allen betroffenen Meldungen auftauchen. Dann kippt das Dreieck. Stütze und Gegenbeleg werden getrennt geprüft. Ungeklärte Herkunft bleibt offen. Lean setzt die Auswahl und Zuordnung der Meldungen voraus. Statistische Unabhängigkeit, Wahrheit und Nutzen für Menschen brauchen eigene Prüfungen.

## English

**AI draft for review.** In the first table four fictional reports support one claim. Letters are observations. Each report needs **every** observation in its row. Losing A removes each row containing A. The last two columns show what happens. Only row 4 differs. BC survives in case I while AD in case II disappears with all the others. In I, report 3 survives loss of B and report 2 survives loss of C or D.

The second table counts shared observations for each pair of reports, with each report’s size on the diagonal. The entry for reports 2 and 4 counts B in case I and A in II. Every count is identical across the two cases, including the total of four distinct origins. A function given only those counts must produce the same output in both cases. It cannot always decide resilience correctly. The proof covers counts alone. Retaining the names of shared origins gives extra information.

The third table counts reports **per origin**. This simpler tally is sufficient. A appears in all four reports in case II. In I no count reaches four.

The fourth table illustrates the general rule. At least one report must be present, and no origin may occur in every report. A copy changes nothing. Adding alternatives preserves resilience while all existing requirements stay fixed. A disjoint pair suffices. In the triangle AB, BC, AC every pair overlaps, yet at least one report survives each single loss. Losing A and B together removes every report. Discovering that all three require a shared measurement X also changes the result.

One side of a claim is checked at a time. Unknown provenance stays unresolved. Lean assumes the rows were selected and mapped correctly. This test cannot establish independence, truth or benefit to people.

## Nachprüfen · Reproduce

Im Verzeichnis `research/lean` mit der festgelegten Lean-Version und Node.js ausführen. Run from `research/lean` with the pinned Lean toolchain and Node.js.

```sh
lake build
python3 ../../scripts/audit-lean.py
node check-origin-loss.mjs
```

| Ursprünge / origins | Meldungen / reports | Geordnete Listen / ordered lists |
|---|---|---:|
| A, B, C | 0 | 1 |
| A, B, C | 1 | 7 |
| A, B, C | 2 | 49 |
| A, B, C | 3 | 343 |
| A, B, C | 4 | 2 401 |
| Zusatzfälle / extra cases | I, II, BAB + AB | 3 |
| **Summe / total** | | **2 804** |

Die sieben Möglichkeiten je Meldung sind A, B, C, AB, AC, BC und ABC. Der Vergleich prüft Lean, die JavaScript-Funktion `oneLoss`, direktes Streichen und jeweils beide Seiten im Quellengraphen mit einem Zwischenknoten pro Ursprung. Das sind endliche Testfälle. Der Lean-Beweis gilt für beliebig viele Meldungen unter seinen Voraussetzungen.

The seven choices per report are A, B, C, AB, AC, BC and ABC. The script compares Lean, JavaScript `oneLoss`, direct removal and both sides of the source graph with one intermediate node per origin. These are finite checks. The Lean theorems allow arbitrarily many reports under their stated assumptions.
