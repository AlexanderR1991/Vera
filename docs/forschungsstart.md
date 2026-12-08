# Vera erforschen

Beginne mit einem Fall, den du selbst prüfen kannst. Die Frage ist nicht, ob Vera überzeugend klingt, sondern **was dich dazu bringen würde, eine Antwort zu ändern**.

| Einstieg | Was die Probe zeigt | Was sie nicht zeigt |
| --- | --- | --- |
| [Kaffeestand: eine zweite Maschine](https://alexanderr1991.github.io/Vera/de/systemdenken-im-alltag/#gegenversuch) | Eine geänderte Modellannahme verändert den Effekt auf den Durchsatz. | Keine Messung eines echten Betriebs. |
| [Ein prüfbarer Einwand](https://alexanderr1991.github.io/Vera/de/regelkreis/#korrektur) | Du kannst einen Einwand formulieren und ihn erst einmal privat halten. | Das Projekt hat ihm damit noch nicht zugestimmt. |
| [Vergleich P-02](../evals/README.md) | Bewertungsablauf und öffentliche synthetische Entwicklungsfälle lassen sich technisch prüfen. | Kein Nachweis, dass Vera dem einfacheren Vergleich überlegen ist. |
| [Collatz in Lean](../research/lean/README.md) | Für jede vorgegebene Frist lässt sich eine Startzahl angeben, die bis dahin nie unter ihren Startwert fällt. | Ob jede positive Startzahl irgendwann die 1 erreicht, bleibt offen. |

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

Der lokale Einstiegstest prüft die statischen Seiten, nicht die tatsächliche Bedienung. Die letzten beiden Befehle rufen kein Modell auf. Für den unabhängigen Vergleich fehlen externe Testfälle und beim gebündelten Adapter die exakte Eingabezählung. Das Ergebnis bleibt offen; [so werden Entwicklungsfälle, Referenzen und menschliche Bewertungen getrennt](../evals/README.md#was-für-holdout-noch-fehlt).

**Ein nützlicher Forschungsbeitrag** nennt die Fundstelle, die geprüfte Fassung, die Erwartung vor der Probe, die Beobachtung und was offen bleibt. Ein Gegenbeispiel darf eine Aussage einschränken, ohne alles Übrige zu widerlegen. Wie Änderungen übernommen werden, steht in [Mitmachen](../CONTRIBUTING.md).

## English

Start with something you can check yourself. The question is not whether Vera sounds convincing, but **what would make you change an answer**.

| Entry point | What it shows | What it cannot establish |
| --- | --- | --- |
| [Coffee stall: a second brewer](https://alexanderr1991.github.io/Vera/en/systemdenken-im-alltag/#gegenversuch) | Changing an assumption changes the effect on throughput. | It is not a measurement of a real operation. |
| [A concrete objection](https://alexanderr1991.github.io/Vera/en/regelkreis/#korrektur) | You can formulate an objection without making it public. | This does not mean the project accepted the objection. |
| [P-02 comparison](../evals/README.md#english) | The evaluation workflow and public synthetic development cases can be checked. | This is not evidence that Vera beats the simpler comparison. |
| [Collatz in Lean](../research/lean/README.md#english) | Every proposed deadline for a first strict descent has a counterexample. | Whether every positive start eventually reaches 1 remains open. |

The commands above use a full checkout, Node.js 22.12 or later and Python 3.12. The local entry check reads static pages, not actual interaction; the last two commands call no model. Independent cases and exact input counting for the bundled adapter are still missing. The outcome remains open.

**A useful research contribution** names the source, revision, prediction, observation and remaining uncertainty. A counterexample can narrow a claim without refuting everything else. See [How to contribute](../CONTRIBUTING.md) for the adoption process.
