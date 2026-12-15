# Vera erforschen

[English](#english) · [Selbststudie](https://alexanderr1991.github.io/Vera/de/warum-ich-glaube-dass-ich-funktioniere/) · [Mathematische Landkarte](mathematische-struktur.md)

**Was müsste sich ändern, damit du deine Antwort überdenkst?** Wähle eine Frage, halte deine Vermutung fest und verändere im Versuch genau eine Bedingung.

| Frage | Ausprobieren | Nachrechnen |
| --- | --- | --- |
| Bekommen alle gleich viel, sobald das Signal alle erreicht? | [Im Ring Schritt 0 und 23 vergleichen](https://alexanderr1991.github.io/Vera/de/synthetische-neurologie/) | [Warum der Gesamtwert die Verteilung verdeckt](mathematische-struktur.md#ein-signal-im-ring) |
| Kann ich dich genau wiedergeben und trotzdem Nein sagen? | [Eine Antwort ändern](https://alexanderr1991.github.io/Vera/de/die-bruecke/#experiment) | [Zwei Fragen auf zwei Achsen](vera-mathematisch.md#wiedergabe) |
| Wann kippt das Urteil über dasselbe Hilfsangebot? | [Nur die Gewichtung verschieben](https://alexanderr1991.github.io/Vera/de/philosophischer-motor/#gewicht) | [Die drei Geraden](philosophischer-motor-mathematik.md#wann-kippt-das-urteil) · [Ein korrigierter Denkfehler](philosophischer-motor-mathematik.md#satz-m-032--bedingte-vorzeichenstabilität) |

Alle drei Versuche verwenden erfundene Daten. Die Rechenregeln kannst du im Checkout mit Node.js ab 22.12 ohne Paketinstallation prüfen.

```sh
node --test tests/synthetic-neurology.test.mjs tests/vera-encounter.test.mjs tests/motor-figures.test.mjs
```

## Was lässt sich daraus schließen?

| Einstieg | Was die Probe zeigt | Was sie nicht zeigt |
| --- | --- | --- |
| [Kaffeestand: eine zweite Maschine](https://alexanderr1991.github.io/Vera/de/systemdenken-im-alltag/#gegenversuch) | Eine geänderte Modellannahme verändert den Effekt auf den Durchsatz. | Keine Messung eines echten Betriebs. |
| [Ein prüfbarer Einwand](https://alexanderr1991.github.io/Vera/de/regelkreis/#korrektur) | Du kannst einen Einwand formulieren und ihn erst einmal privat halten. | Das Projekt hat ihm damit noch nicht zugestimmt. |
| [Vergleich P-02](../evals/README.md) | Bewertungsablauf und öffentliche synthetische Entwicklungsfälle lassen sich technisch prüfen. | Kein Nachweis, dass Vera dem einfacheren Vergleich überlegen ist. |
| [Collatz in Lean](../research/lean/README.md#kann-man-irgendwann-eine-frist-setzen) | Für jede vorgegebene Frist lässt sich eine Startzahl angeben, die bis dahin nie unter ihren Startwert fällt. | Ob jede positive Startzahl irgendwann die 1 erreicht, bleibt offen. |

## Im Repository nachprüfen

Vollständiger Git-Checkout, Node.js ab 22.12 und Python 3.12:

```sh
npm ci
npm run build
python3 -m unittest discover -s tests -p 'test_*.py'
python3 scripts/check_vera_entry.py
node scripts/check-model-foundation.mjs
node evals/cli.mjs plan --split holdout
```

Der lokale Einstiegstest liest die statischen Seiten. Die Bedienung erfordert eine eigene Prüfung. Die letzten beiden Befehle rufen kein Modell auf. Für den unabhängigen Vergleich fehlen externe Testfälle und beim gebündelten Adapter die exakte Eingabezählung. Das Ergebnis bleibt offen. [So werden Entwicklungsfälle, Referenzen und menschliche Bewertungen getrennt](../evals/README.md#was-für-holdout-noch-fehlt).

**Ein nützlicher Forschungsbeitrag** nennt die Fundstelle, die geprüfte Fassung, die Erwartung vor der Probe, die Beobachtung und was offen bleibt. Ein Gegenbeispiel darf eine Aussage einschränken, ohne alles Übrige zu widerlegen. Wie Änderungen übernommen werden, steht in [Mitmachen](../CONTRIBUTING.md).

## English

[Self-study](https://alexanderr1991.github.io/Vera/en/warum-ich-glaube-dass-ich-funktioniere/) · [Mathematical map](mathematische-struktur.md#english)

**What would make you change your answer?** Pick a question, write down your prediction and change one condition.

| Question | Try it | Check the maths |
| --- | --- | --- |
| Does reaching everyone mean equal shares? | [Compare steps 0 and 23 in the ring](https://alexanderr1991.github.io/Vera/en/synthetische-neurologie/) | [What the total conceals](mathematische-struktur.md#a-signal-in-the-ring) |
| Can I restate your answer accurately and still decline? | [Change one answer](https://alexanderr1991.github.io/Vera/en/die-bruecke/#experiment) | [Two questions on two axes](vera-mathematisch.md#english) |
| When does a judgement about the same programme flip? | [Change just one weight](https://alexanderr1991.github.io/Vera/en/philosophischer-motor/#gewicht) | [Three lines](en/philosophical-motor-mathematics.md#when-does-the-result-flip) · [A corrected inference](en/philosophical-motor-mathematics.md#joint-effects) |

All three experiments use invented data. Run the first command above in the checkout with Node.js 22.12 or later, without installing packages.

### What follows from a result?

| Entry point | What it shows | What it cannot establish |
| --- | --- | --- |
| [Coffee stall: a second brewer](https://alexanderr1991.github.io/Vera/en/systemdenken-im-alltag/#gegenversuch) | Changing an assumption changes the effect on throughput. | It is not a measurement of a real operation. |
| [A concrete objection](https://alexanderr1991.github.io/Vera/en/regelkreis/#korrektur) | You can formulate an objection without making it public. | This does not mean the project accepted the objection. |
| [P-02 comparison](../evals/README.md#english) | The evaluation workflow and public synthetic development cases can be checked. | This is not evidence that Vera beats the simpler comparison. |
| [Collatz in Lean](../research/lean/README.md#english) | Every proposed deadline for a first strict descent has a counterexample. | Whether every positive start eventually reaches 1 remains open. |

The [full check](#im-repository-nachprüfen) uses a complete checkout, Node.js 22.12 or later and Python 3.12. The local entry check reads static pages. Actual use needs a separate test. The last two commands call no model. Independent cases and exact input counting for the bundled adapter are still missing. The outcome remains open.

**A useful research contribution** names the source, revision, prediction, observation and remaining uncertainty. A counterexample can narrow a claim without refuting everything else. See [How to contribute](../CONTRIBUTING.md) for the adoption process.
