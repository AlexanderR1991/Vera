# Wie viele Stellen übersehen wir? · How many passages do we miss?

[English](#english) · [Lean 4](VeraMath/CorrectionReach.lean) · [Anzeige / viewer](../../src/lib/correction-reach.mjs) · [Versuch / experiment](../../scripts/probe-correction-reach.mjs)

Jemand hat eine Ausnahme gezeigt, die eine Regel einschränkt. An welchen Stellen steht noch die alte Regel? In einer **erfundenen** Veröffentlichung kennen wir zehn betroffene Stellen aus einer getrennten Durchsicht. Zwei Suchwege nutzen Titel und Querverweise. Jeder Weg zählt jede gefundene Stelle einmal. Alle gezählten Treffer sind relevant. Die Wege dürfen sich beliebig überschneiden.

**Jede Spalte von 1 bis 10 steht für dieselbe Textstelle in drei möglichen Suchergebnissen.** T steht für Titel, L für Link, TL für beide, – für übersehen.

| Fall / case | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | T | L | Übersehen / missed |
|---|---|---|---|---|---|---|---|---|---|---|---:|---:|---:|
| A | T | T | T | T | T | L | L | L | – | – | 5 | 3 | 2 |
| B | T | T | T | T | T | T | L | L | L | L | 6 | 4 | 0 |
| C | TL | TL | TL | TL | T | T | – | – | – | – | 6 | 4 | 4 |

B und C melden dieselben Trefferzahlen. In C findet sogar jeder Weg mehr als in A, und dennoch entgehen uns zwei Stellen mehr. **Wichtig ist, welche Treffer verschwinden dürfen.** Behält jeder Weg alle früheren Treffer, ist der Wechsel von A nach C unmöglich.

## Was Lean prüft

Die vier Felder der Tabelle zählen nur T, nur L, beide und keine. Die beiden Suchwege melden $a$ und $b$ Treffer aus einem Bestand von $n$ betroffenen Stellen. Davon finden beide Wege $d$ Stellen. Zusammen übersehen sie $m$. Die Gleichung $m+a+b=n+d$ rechnet die Doppelzählung heraus (`balance`).

| Welche Angabe fehlt? | Genau mögliche Werte | Beispiel B und C | Lean |
|---|---|---|---|
| Überschneidung | $\max(0,a+b-n)\le d\le\min(a,b)$ | 0 bis 4 | `overlap_iff` |
| Übersehene Stellen | $\max(0,n-a-b)\le m\le n-\max(a,b)$ | 0 bis 4 | `missed_iff` |

Jede ganze Zahl im jeweiligen Intervall ist erreichbar. Bei festem $d$ hat die Tabelle die vier Einträge $a-d$, $b-d$, $d$, $n+d-a-b$. Für einen gewünschten Wert von $m$ wähle $d=a+b+m-n$. Die Grenzen sorgen dafür, dass alle Einträge nichtnegativ sind. Die Beispiele prüfen `same_totals_different_gaps` und `more_hits_more_missed`.

**Wann können wir eine Verschlechterung ausschließen?** Bei gleichbleibendem Bestand und ausschließlich den beiden Trefferzahlen je Fassung gilt `never_worse_iff`. Das schlechteste neue Ergebnis muss mindestens so viele verschiedene Stellen erfassen wie das beste alte. Beide Extreme sind erreichbar.

| Vergleich | Bisher höchstens | Künftig mindestens | Garantie |
|---|---:|---:|---|
| Allgemein, alt $(a,b)$ und neu $(c,d')$ | $\min(n,a+b)$ | $\max(c,d')$ | genau wenn rechts ≥ links |
| A gegen B oder C | 8 | 6 | nein |
| A gegen zwei Suchen mit 8 und 4 Treffern | 8 | 8 | ja, für die Anzahl |

Die Garantie betrifft die Anzahl. Gerade die entscheidende Stelle kann aus der Liste fallen.

**Wer hat nachgezählt?** Ohne bekannte Bestandsgröße oder Obergrenze ist selbst bei bekannter Überschneidung jede natürliche Zahl übersehener Stellen möglich (`any_gap_without_inventory`). Der Beweis ergänzt beliebig viele leere Felder hinter denselben Treffern.

| T | L | Beide | Bestand | Übersehen |
|---:|---:|---:|---:|---:|
| 6 | 4 | 4 | 6 | 0 |
| 6 | 4 | 4 | 10 | 4 |
| 6 | 4 | 4 | 1 000 | 994 |

Für Vera folgt daraus ein **Vorschlag**. Halte in der [Korrekturwelle](../../docs/gehoer-und-korrekturwelle.md) bekannte Fundstellen, inhaltlich geprüfte Fassungen und die Herkunft der Vergleichsliste getrennt fest. Prüfe alte Treffer nach einer Änderung erneut. Wenn die Bestandsgröße unbekannt ist, bleibt die Vollständigkeit offen. Eine neu entdeckte, ausgelassene Kopie widerlegt die frühere Vollständigkeitsbehauptung. Sie widerlegt keine Rechenregel.

## English

In a fictional publication, a separate review identified ten passages containing a disputed rule. The first table shows three possible search results for these same ten passages. T means title, L means link, TL means both, and – means missed. Each search counts only relevant passages, once each. B and C have identical totals but miss zero and four passages respectively. C beats A on both individual counts while reaching six distinct passages instead of eight. This reversal requires losing earlier hits.

The tables above give the exact bounds. For $n$ affected passages and search totals $a,b$, every integer overlap $d$ in the first interval is possible. The four counts are $a-d$, $b-d$, $d$, and $m=n+d-a-b$. Each integer gap $m$ in the second interval is attained by taking $d=a+b+m-n$. With only the totals, the new searches are guaranteed to cover at least as many distinct passages exactly when their worst case reaches the old best case. This guarantee concerns the count. One crucial passage could still disappear.

Without a known inventory size or upper bound, even the exact overlap permits any number of misses. Keep hit identities, reviewed versions and independent inventory evidence separate. A missing copy defeats a completeness claim. A discovery alone leaves its substantive correction open.

## Nachprüfen · Reproduce

Aus dem Repository mit der festgelegten Lean-Version ausführen. Run from the repository root with the pinned Lean toolchain.

```sh
(cd research/lean && lake build)
python3 scripts/audit-lean.py
node --test tests/correction-reach.test.mjs
node scripts/probe-correction-reach.mjs --lean
```

Der Versuch zählt für zehn Stellen alle 1.048.576 Paare von Treffermengen auf. Sie ergeben 286 unterschiedliche Vierfeldertafeln. Für jede Tafel vergleicht er die Anzeige mit Lean und prüft am lokalen Korrekturgraphen, welche Fundstellen nach dem Wegfall der Titelsuche bleiben. Ohne `--lean` entfällt der direkte Lean-Abgleich. Der Versuch enthält keine Stichprobe realer Veröffentlichungen.

The experiment enumerates all 1,048,576 pairs of subsets of ten passages. It checks all 286 distinct count tables against the viewer and, with `--lean`, the Lean implementation. For each representative arrangement, the local correction graph also checks discovery and withdrawal of the title search. The experiment uses no real publications.

**Einordnung / Context.** Die Schranken sind die endliche Zählform der klassischen Fréchet-Schranken. The bounds are the finite counting form of the classical Fréchet bounds. For $n>0$, divide counts by $n$ to compare with [Erik Quaeghebeur, *Imprecise probability foundations*, SIPTA School 2026, Folie / slide 87](https://cms-cdn.lmu.de/media/16-ifi/kiml/downloads/sipta-school-2026-foundations-slides.pdf#page=87).
