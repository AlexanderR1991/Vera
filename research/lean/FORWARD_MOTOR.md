# Der vorausgerichtete Motor · FWD-01 in Lean

**Erster ausführbarer Forschungsprototyp · 10. Dezember 2026.** Dieser Kern
formalisiert eine begrenzte, anfechtbare Verfahrensregel aus
[FWD-01](../../docs/vorwaertsgerichtete-entitaet.md),
[META-01](../../docs/selbstkorrektur.md) und
[M-03](../../docs/philosophischer-motor-mathematik.md).
Er ist eine lokale Lean-Bibliothek mit einer ausführbaren Demonstration.
Die Eingabedaten der Demonstration sind vollständig erfunden.

> Nimm den gegenwärtigen Zustand ernst. Benenne mögliche Folgen und die gewünschte
> Richtung. Wähle einen zulässigen, ausreichend hilfreichen Schritt mit möglichst
> geringem Eingriff. Prüfe, was tatsächlich beobachtet wurde. Halte inne, wenn
> deine Annahmen nicht tragen. Bewahre die Gründe und bewerte neu.

## 1. Was hier gebaut ist

| Philosophische Idee | Ausführbare Entsprechung |
| --- | --- |
| Vom gegenwärtigen Zustand ausgehen | `State` und `Session.current` |
| Mögliche Zukunft ernst nehmen | `Model.predict` liefert eine endliche Liste möglicher Zukunftsspuren |
| Den betrachteten Zeitraum benennen | `Model.horizon` legt die Anzahl der modellierten Folgezustände fest |
| Regeln und Tatsachen auseinanderhalten | `Rules` und `Model` sind verschiedene Strukturen |
| Freiheit und Schutz nicht verrechnen | `permitted` und `safe` sind eigene notwendige Bedingungen |
| Eine Richtung wählen | `sufficient` benennt das vorab gewählte Zielkriterium |
| Den kleinsten ausreichenden Schritt wählen | `Selection.choose` minimiert vorgegebene Eingriffskosten unter ausreichenden Kandidaten |
| Ein Nichtwissen zulassen | Keine Prognose oder kein geeigneter Kandidat ergibt keine Empfehlung |
| Zielkonflikte erhalten | `Direction.classify` unterscheidet fünf Ausgänge |
| Der Beobachtung Vorrang geben | `observe` speichert die eingegebene Beobachtung auch bei Widerspruch zur Prognose |
| Eine Abweichung früh erkennen | Prognoseabdeckung, Horizont, Schutz und Zielerreichung werden getrennt geprüft |
| Ehrlich korrigieren | Gegenbefunde setzen `needsReview`; `plan` bleibt bis zur ausdrücklichen Neubewertung leer |
| Geschichte behalten | Beobachtungen und Revisionen werden an die Ereignisliste angehängt |

Die Bibliothek generiert selbst keine Handlungen und keine Weltprognosen. Der
Aufrufer liefert Kandidaten, Modell und Regeln. Eine Handlung darf auch eine
weitere Prüfung, Pause oder Rücknahme bezeichnen. Ob sie ausreichend ist, entscheidet
das ausdrücklich eingesetzte Kriterium. `none` beschreibt das Fehlen einer
begründbaren Empfehlung in dieser Liste; es beweist keine Sicherheit des Abwartens.

## 2. Die mathematische Auswahlregel

Sei `s` der gegenwärtige Zustand, `A` eine endliche Kandidatenliste und
`F(s,a)` die prognostizierten Zukunftsspuren einer Handlung. Eine Spur enthält
mindestens einen Folgezustand. Ihre Länge muss dem vereinbarten Horizont `h`
entsprechen. `P` bezeichnet die Berechtigung, `B` die Schutzbedingung, `G` das
Ausreichendheitskriterium und `c` die Eingriffskosten.

Eine Handlung ist im Modell geeignet, genau wenn

\[
E(s,a) = P(s,a)\;\land\;F(s,a)\ne\varnothing\;\land\;
\forall\tau\in F(s,a):
\bigl(|\tau|=h\;\land\;(\forall x\in\tau:B(x))\;\land\;G(s,\tau)\bigr).
\]

Die Empfehlung erfüllt dann

\[
a^*\in A,\qquad E(s,a^*),\qquad
\forall b\in A:\ E(s,b)\Rightarrow c(s,a^*)\le c(s,b).
\]

Existiert kein geeigneter Kandidat, lautet die Ausgabe `none`. Existiert
mindestens einer, findet der endliche Algorithmus einen. Bei gleichen Kosten
entscheidet die vorgegebene Reihenfolge. `alternatives` hält sämtliche geeigneten
Kandidaten mit denselben minimalen Kosten sichtbar; doppelte Listeneinträge bleiben
doppelt. Eine Reihenfolge ist eine offengelegte Verfahrenswahl, kein moralischer
Vorrang der zuerst genannten Handlung.

Der Kern arbeitet konservativ: **Jede aufgeführte mögliche Zukunft** muss die
Bedingungen erfüllen. Er optimiert keinen statistischen Erwartungswert und kennt
keine Wahrscheinlichkeiten. Eine solche Abwägung wäre eine andere, ausdrücklich
zu begründende Regel. Unaufgeführte Folgen können die Prognose widerlegen und
die Übertragung der Modellgarantien auf den realen Fall verhindern.

Der wesentliche Satz über den tatsächlich ausgeführten Algorithmus lautet:

```lean
theorem recommend_spec (p : Problem State Action) (s : State) {a : Action}
    (h : recommend p s = some a) :
    a ∈ p.candidates ∧ Eligible p s a ∧
      ∀ b ∈ p.candidates, Eligible p s b →
        p.rules.cost s a ≤ p.rules.cost s b
```

Das ist ein Beweis der Auswahlfunktion. Der Aufrufer muss keine fertige
Optimalitätsbescheinigung eingeben.

## 3. Was aus +1 und −1 wird

Das mitgelieferte Zwei-Kriterien-Beispiel verwendet koordinatenweise Dominanz.
Beide Kriterien sind ausdrücklich so orientiert, dass höhere Werte gewünscht sind.
Andere Ziele oder Skalen benötigen eine entsprechende eigene Interpretation.

| Ausgabe | Präzise Bedeutung bei bekannten Werten |
| --- | --- |
| `toward` · Richtung +1 | Kein Kriterium wird schlechter; mindestens eines wird besser |
| `away` · Richtung −1 | Kein Kriterium wird besser; mindestens eines wird schlechter |
| `unchanged` | Beide Werte bleiben gleich |
| `conflict` | Ein Kriterium gewinnt, das andere verliert |
| `unknown` | Ein erforderliches Wertepaar fehlt |

Die Zahl +1 ist hier ein Richtungsname. Es wird keine universelle moralische
Punktzahl berechnet. `(1,0)` und `(0,1)` bleiben unvergleichbar. Der bereits
vorhandene [Pareto-Beweis](VeraMath/Pareto.lean) zeigt, warum eine totale
Ein-Zahl-Ordnung diese Vergleiche nicht exakt erhalten kann.

Die generische Auswahlbibliothek ist nicht auf zwei Kriterien beschränkt.
`Rules.sufficient` kann ein anderes entscheidbares Kriterium über die gesamte
Zukunftsspur verwenden. Die Wahl der Kriterien und ihrer Schutzgrenzen bleibt
selbst anfechtbar. Personen werden nicht als +1 oder −1 klassifiziert.

## 4. Die Korrekturschleife

`plan` berechnet eine Empfehlung aus dem aktuellen Modell. Bei `needsReview = true`
bleibt die Empfehlung leer. `observe` nimmt eine ausdrücklich eingegebene volle
Beobachtungsspur entgegen und hält fest:

- die damalige Revision, den vorherigen Zustand und die vorgesehene Handlung;
- die damalige Prognose, den Horizont und die eingegebene Beobachtung;
- getrennt, ob die Beobachtung in der Prognose lag, den Horizont erfüllt, die
  Grenzen wahrt und das Zielkriterium erreicht;
- die mitgegebene Begründung.

`observe` benötigt eine vorhandene Empfehlung (`pending = some a`). Ohne sie
liefert die Funktion `none` und übernimmt keine Beobachtung. Sie ist damit ein
Protokoll für eine vorgeschlagene Handlung, kein allgemeines Beobachtungsjournal.

Nach einer erfolgreichen Beobachtungsaufnahme ist die alte Empfehlung gelöscht.
Die Revision steigt, und der letzte beobachtete Zustand wird zum neuen
Ausgangspunkt. Bei fehlender Prognoseabdeckung oder einem anderen Gegenbefund
wird eine ausdrückliche Neubewertung erforderlich. Auch eine unerwartet gute
Entwicklung kann außerhalb des Modells liegen. **Überraschung und Schaden sind
verschiedene Befunde.**

`revise` übernimmt ein ausdrücklich geliefertes neues Problem samt Begründung,
bewahrt vorheriges und neues Problem im lokalen Verlauf, erhöht die Revision und
löscht die alte Empfehlung. Es beendet die lokale Prüfungspause. Danach kann
`plan` wieder rechnen. Eine Revision darf ein begründetes Beibehalten ausdrücken;
die Funktion erzwingt keinen höheren Wert und bestätigt keine bessere Theorie.

Die Datenstruktur enthält Funktionswerte und ist kein dauerhaftes, serialisiertes
oder gegen Manipulation gesichertes Protokoll. Ihre Felder sind öffentlich.
Die Beweise gelten für die implementierten Operationen. Die Beobachtungseingabe
authentifiziert keine Messung und beweist nicht, dass die vorgesehene Handlung
wirklich ausgeführt wurde. Zustimmung und externe Ausführungsrechte benötigen
eine gesonderte vertrauenswürdige Anbindung. Der Prototyp führt keine externen
Handlungen aus.

## 5. Der entscheidende Brückensatz zur Wirklichkeit

Wenn eine Handlung empfohlen wurde **und** die vollständige beobachtete Spur
in ihrer Prognose enthalten ist, gelten die nachgewiesenen Schutz- und
Zieleigenschaften auch für diese Spur. Das ist `observed_guarantee`.

Die zusätzliche Voraussetzung ist entscheidend:

\[
\text{Empfehlung}(a)\land\tau_{\mathrm{beobachtet}}\in F(s,a)
\Rightarrow\text{modellierte Garantien für diese Spur}.
\]

Der Motor beweist die Abdeckung nicht selbst. Eine fehlende Person, ein
übersehener Schaden, ein falscher Messwert oder eine ausgelassene Spätfolge kann
die Eingaben unzureichend machen. Der Horizont zählt Modellschritte; seine reale
Zeitdauer muss der jeweilige Anwendungsfall benennen. Zwischen nicht modellierten
Abtastpunkten und nach dem Horizont besteht keine nachgewiesene Garantie.

Das Regelwerk ist damit als **prüfbares Verfahren** ausgedrückt. Weder ein
universelles Naturgesetz noch unvermeidlicher Fortschritt, Bewusstsein oder eine
allgemein richtige Moral folgen aus diesen Beweisen.

## 6. Ausführen und nachprüfen

Der bestehende Projekt-Pin bleibt bei **Lean 4.19.0**. Es werden nur die
mitgelieferten Bibliotheken benutzt; keine Mathlib-Abhängigkeit wird ergänzt.

```sh
cd research/lean
lake build
lake exe vera_motor
lake exe vera_motor --check
```

Die Defaultziele bauen die Bibliothek und die ausführbare Demo.
`warningAsError = true` bleibt aktiv. Die benannten Gegenproben sind zusätzlich
als Lean-Sätze bewiesen. Der Prüfmodus führt die Rechenfälle aus und liefert bei
einem Fehler einen von null verschiedenen Exitcode. Der Lean-Workflow baut das
Paket und startet diesen Prüfmodus.

Zur Prüfung der logischen Abhängigkeiten:

```sh
lake env lean Audit.lean
```

Der Audit nennt die verwendeten Standardaxiome. Es werden keine eigenen
philosophischen oder empirischen Axiome eingeführt, keine Beweise mit `sorry`
offengelassen und keine Beweise durch `native_decide` ersetzt. Dass Lean ein
Programm und seine Sätze akzeptiert, sagt nichts über die Güte der eingegebenen
Weltannahmen. Siehe die offiziellen Beschreibungen zu
[Propositionen und Beweisen](https://lean-lang.org/theorem_proving_in_lean4/Propositions-and-Proofs/),
[Axiomen](https://lean-lang.org/theorem_proving_in_lean4/Axioms-and-Computation/)
und [Lake 4.19](https://lean-lang.org/doc/reference/4.19.0/Build-Tools-and-Distribution/Lake/).

## 7. Gegenproben und Forschungsgrenze

Die Demo vergleicht eine kleine Untersuchung mit einem größeren Umbau. Beide
erreichen das festgelegte Ziel. Obwohl der Umbau einen größeren angenommenen
Fortschritt bringt, gewinnt die kleinere ausreichende Untersuchung. Daneben
stehen absichtlich fehlerhafte Optionen.

| Gegenfall | Erwartetes Verhalten |
| --- | --- |
| Nutzen ohne Berechtigung | Keine Empfehlung dieser Handlung |
| Leere Prognose | Keine Empfehlung, kein Schluss aus einer leeren Menge |
| Falscher oder null langer Horizont | Keine Empfehlung |
| Schädlicher Zwischenzustand, guter Endzustand | Handlung bleibt ausgeschlossen |
| Sofortgewinn, späterer Rückschritt | Spätfolge verhindert die Empfehlung |
| Eine gute und eine unzureichende mögliche Zukunft | Keine robuste Empfehlung |
| Ein Ziel steigt, ein anderes sinkt | Zielkonflikt bleibt sichtbar |
| Abwarten ohne ausreichende Wirkung | Kein automatisch privilegiertes Nichtstun |
| Gleich gute Eingriffskosten | Reihenfolge entscheidet; Alternative bleibt sichtbar |
| Keine ausreichende Handlung oder Stopp | Keine Empfehlung |
| Unerwartete schädliche Beobachtung | Prognoselücke und Schaden getrennt; Neubewertung erforderlich |
| Unerwartete harmlose Beobachtung | Prognoselücke bleibt sichtbar; Neubewertung erforderlich |
| Neuer Plan vor Neubewertung | Bleibt leer |
| Explizite korrigierte Prognose | Alte Empfehlung gelöscht, Auswahl wird neu berechnet |

**Stärkster Einwand:** Wenn die Prognosen und Kriterien schlecht sind, kann die
Auswahl fehlerfrei rechnen und dennoch schlechte Vorschläge liefern. Deshalb
bleiben die Eingaben, Gegenbeispiele und empirische Prüfung das nächste reale
Arbeitsfeld. Die kleine Vergleichsalternative ist eine gewöhnliche schriftliche
Prüfliste mit denselben Informationen. Ob der Motor Menschen gegenüber dieser
einfachen Alternative hilft, wurde nicht untersucht.

Ein nächster Versuch sollte einen klar begrenzten, ungefährlichen Fall mit
bekannten Zuständen verwenden, etwa die Prüfung eines fiktiven Zeichnungsstands.
Er muss Quelle, Geltungsbereich, Kandidaten, Kosten, Horizont, Schutz und
Gegenbefunde vorab festhalten. Stimmen externe Beobachtungen nicht mit der
Prognose überein, bleibt die reale Anwendung ausgesetzt, bis die Annahmen geprüft
sind. Der jetzige Kern ist als Baustein importierbar, aber noch nicht an die
Website, Sensoren, LLM-Ausgaben oder einen Ausführungsdienst angeschlossen.

## English

This executable research prototype formalizes a limited reading of FWD-01:
**choose a least-cost sufficient step under explicit assumptions, check observed
consequences, suspend recommendations after a counterfinding, and reassess.**
It is a local Lean library with a synthetic command-line demonstration.

`Model` contains a finite forecast and an explicit horizon. `Rules` contains
permission, state boundaries, a sufficiency criterion over a whole trajectory,
and intervention cost. These are supplied assumptions, not facts proved by the
selector. `Trace` is nonempty by construction. Eligibility requires at least one
forecast, matching trajectory lengths, permission, safe modeled intermediate
states and sufficient outcomes in every supplied scenario.

`recommend_spec` proves that the actual recursive algorithm returns a supplied
eligible action with minimal cost among all supplied eligible actions. An
eligible candidate exists exactly when the selector can return one. Otherwise
the result is `none`. Ties follow candidate order; `alternatives` exposes every
eligible tied candidate. Neither the list nor the horizon claims to be exhaustive
of reality. Cost measures the chosen notion of intervention, not moral worth.

The two-criterion direction example distinguishes `toward`, `away`, `unchanged`,
`conflict` and `unknown`. A strict coordinatewise improvement is positive; crossed
goals remain incomparable, and missing values remain unknown. No universal moral
score or ranking of people is created. The generic engine accepts other explicit
sufficiency predicates.

`plan` computes a proposal only when `needsReview` is false. `observe` records a
caller-supplied trajectory alongside the original forecast, state, action,
revision, horizon and separate checks for coverage, boundaries and sufficiency.
It requires a pending proposal; without one it returns `none` and records nothing.
It is a proposal-linked operation, not a general observation journal.
It clears the old proposal, increments the revision and adopts the supplied final
state. A counterfinding requires explicit reassessment. Unexpected but harmless
observations are distinct from harm and also expose a gap in the forecast.
`revise` records the old and new problems and the reason, clears the proposal and
ends this local review pause. It does not certify that the revised model is better.
History preservation is proved for these operations; public record fields and
function-valued problems do not provide tamper resistance, serialization,
measurement authentication or authority to act.

The bridge to an observation is conditional: if the observed full trajectory is
included in the forecast of a recommended action, it inherits the modeled
guarantees. The code cannot prove that all real effects were forecast. Omitted
people, later harms, inaccurate data and events between modeled sample points
remain outside the guarantee. The horizon counts model steps, not an automatically
known real duration. No theorem establishes universal ethics, inevitable progress,
consciousness or empirical superiority.

Run `lake build`, `lake exe vera_motor`, `lake exe vera_motor --check` and
`lake env lean Audit.lean` in this directory. The pinned Lean version is 4.19.0;
only bundled libraries are used. Examples cover missing forecasts, mismatched
horizons, refusal despite high benefit, harmful intermediate states, delayed
losses, conflicting criteria, adverse scenarios, tied choices and revision after
unexpected observations. The standard Lean workflow also executes the checks.

The strongest challenge is incorrect input assumptions: a correct selector can
still produce a bad real-world proposal. A practical evaluation should compare it
with an ordinary written checklist using the same information. No such human
benefit evaluation has been performed. The module is not connected to the website,
an LLM, sensors or an external action executor.
