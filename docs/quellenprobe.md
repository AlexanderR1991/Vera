# Was bleibt, wenn eine Quelle wegfällt?

**Entwicklungsstand vom 14. Dezember 2026 · KI-Entwurf · [English](#english)**

Vier Gutachten schreiben eine Zeichnung der erfundenen Künstlerin Mira zu. A ist ein Skizzenbuch, B ein Brief, C eine Pigmentanalyse und D ein Inventarbuch. Für jedes Gutachten steht fest, welche Unterlagen es zwingend braucht. Lege in beiden Fassungen das Skizzenbuch zur Seite.

| Gutachten | I | II | Was bleibt ohne A? |
| --- | --- | --- | --- |
| 1 | ABCD | ABCD | In beiden fehlt ein Beleg. |
| 2 | AB | AB | In beiden fehlt ein Beleg. |
| 3 | AC | AC | In beiden fehlt ein Beleg. |
| 4 | BC | AD | Nur links bleibt das Gutachten verwendbar. |

Die Zahl der Gutachten, die Zahl der Quellen, die Zahl der Belege je Zeile und sogar die Zahl der gemeinsamen Quellen für jedes Paar stimmen überein. Wer nur diese Zahlen kennt, kann die beiden Fälle nicht unterscheiden. Viel einfacher geht es mit den einzelnen Ursprüngen.

| Von vier Gutachten brauchen … | A | B | C | D |
| --- | --- | --- | --- | --- |
| Fassung I | 3 | 3 | 3 | 1 |
| Fassung II | **4** | 2 | 2 | 2 |

In II genügt der Ausfall von A, um jede Stütze zu verlieren. Die Urheberschaft bleibt dann offen. In I können zwei Ausfälle dasselbe bewirken. Ein gemeinsamer Messfehler kann sogar alle vier Unterlagen betreffen. Die [Lean-Rechnung](../research/lean/ORIGIN_LOSS.md) kennt nur eingetragene Abhängigkeiten und behandelt den Ausfall jeweils eines Ursprungs.

## Selbst versuchen

In einer vollständigen Arbeitskopie nach `npm ci` mit `npm run dev` starten. Unter `/Vera/de/quellenprobe/` ein Original wegnehmen, die letzte Zeile ändern oder ein Gutachten als Gegenbeleg lesen. Der Export enthält die Zuordnung mit Beispielnamen. Er enthält weder das Ergebnis noch die simulierte Entfernung. Der lokale Aufruf kann dieselbe Datei prüfen. Die folgenden Beispiele benötigen nur Node.js ab 22.12 im Projektordner.

```sh
node scripts/quellenprobe.mjs left A
node scripts/quellenprobe.mjs right A
node scripts/quellenprobe.mjs right --input | node scripts/quellenprobe.mjs - A
node scripts/quellenprobe.mjs bus
node scripts/quellenprobe.mjs bus notice
node scripts/quellenprobe.mjs revision
```

Der letzte Bus ist ein zweites erfundenes Beispiel. Für die Abfahrt nach der Lesung am Mittwoch zählen zunächst Aushang, Zeitung und Foyerausschnitt gegen die Aussage des Fahrers. Die Zeitung beruft sich auf den Aushang, der Ausschnitt auf die Zeitung. Ein Fahrplan für Dienstag gehört nicht dazu.

| Eingabe | Verwertbare Zusagen | Gegenbelege | Zustand |
| --- | --- | --- | --- |
| `bus` | 3 | 1 | Widerspruch |
| `bus notice` | 0 | 1 | Gegenbeleg |
| `revision` | 0 | 2 | Gegenbelege, darunter eine ausdrückliche Korrektur |

**Die gefährlichste Annahme.** Wenn beide Abschriften als eigene Beobachtungen eingetragen sind, versagt die Prüfung. Wer eine Quelle einträgt, sollte deshalb angeben können, **welcher Satz** von **welcher Beobachtung** abhängt. Bei einer einzigen Publikation kann die Antwort je nach Satz wechseln. [Beispiel mit M87* und Originalarbeiten](quellenfall.md).

## Eingaben und Grenzen

- Das [Programm](../src/lib/source-trace.mjs) erwartet `version: 1`, ein Ziel `target` mit `subject`, `predicate` und `slot`, bis zu 128 Knoten und 128 Meldungen. In `nodes` ist `id` eindeutig. `needs: []` erklärt ausdrücklich einen Ursprung, `null` bedeutet ungeklärt, eine Liste fordert **alle** genannten Knoten. Schleifen und fehlende Verweise sind Fehler. Für austauschbare Wege sind getrennte Meldungen nötig.
- In `notes` hat jede Meldung ihre eigene Knoten-ID, dieselben drei Felder wie das Ziel, `issuer` sowie `polarity` mit `supports` oder `challenges`. Eine Korrektur nennt unter `corrects` eine noch gültige frühere Meldung desselben Ausstellers zum selben Gegenstand, Merkmal und Zeitpunkt. Die Reihenfolge der Meldungen zählt. Eine zurückgezogene Meldung und alle zwingend davon abhängigen Kopien bleiben auch bei simuliertem Ausfall der Korrektur ausgeschlossen.
- `scope` zeigt den bisherigen Vergleich vor Prüfung der Abhängigkeiten, `rows` die Herkunft je übrig gebliebener Meldung. Bei ungeklärter Herkunft bleibt `status` auf `unresolved`. `tracedStatus` gilt allein für nachverfolgte Meldungen. Prüfe `supports` und `challenges` getrennt. Ihre kritischen Ursprünge beziehen sich auf die im jeweiligen Aufruf verbliebenen geklärten Zeilen. Ohne Beleg gibt es keine Ausfallsicherheit. Der Editor hält zusätzlich die Ausgangstabelle sichtbar.
- Die Zuordnung stammt von Menschen. Das Werkzeug kennt keine Wahrscheinlichkeiten, belegt keine Unabhängigkeit und entscheidet weder über Wahrheit noch über eine Veröffentlichung. Ein möglicher Einwand gegen das Modell wäre ein Verfahren, das trotz unvollständiger Daten noch eine schwächere, überprüfbare Aussage liefert. Diese Aussage müsste mit ihren eigenen Voraussetzungen aufgenommen werden.

## English

Four fictional reports attribute a drawing to Mira. Each row above requires **every** listed source. Remove sketchbook A. Report 4 survives in version I. Nothing survives in II. Even the six pairwise overlap counts coincide. Counting how many reports require each individual source is sufficient for the single-loss question. See the [worked Lean proof](../research/lean/ORIGIN_LOSS.md#english) and [M87* case study](quellenfall.md#english).

Run the commands above from the project root or use `/Vera/en/quellenprobe/` on the local dev server. The editor exports anonymised choices with fictional labels. Pipe the file into `node scripts/quellenprobe.mjs - A` to replay the loss of A. The bus example demonstrates why a withdrawal also affects copies of a copy. The Tuesday schedule is outside Wednesday’s scope.

[Input examples](../src/lib/source-examples.mjs) use version 1. Each node ID is unique. An empty dependency list declares a root, null leaves provenance unresolved, a list requires all its entries. Cycles, missing IDs and more than 128 nodes or notes are rejected. Each note has its own node, issuer, polarity, subject, predicate and time slot. An explicit correction can only replace an earlier current note from that issuer with the same scope. Losing the correction never revives a withdrawn note. In the output, inspect both sides and their requirements. A missing origin can leave the overall status unresolved even if the subset with traceable provenance supports the claim. An incorrectly labelled copy can still create an illusion of resilience. No independence, empirical truth or authority to publish follows from this calculation.
