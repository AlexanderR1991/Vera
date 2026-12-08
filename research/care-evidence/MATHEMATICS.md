# Gemeinsame Unsicherheit beim Auswählen eines Vorschlags

**Status: `unreviewed_ai_draft` / R0 · 30. November 2026.** KI-generierter Forschungsentwurf; keine unabhängige Begutachtung, keine Daten über Menschen, keine Messung der Leistung von Vera. Die Sätze sind elementare Folgerungen aus ausdrücklich genannten Annahmen. Es wird keine neue statistische Methode behauptet. Zahlen im Begleitskript sind synthetische Rechenbeispiele.

## Anschluss und begrenzte Frage

[M-03](../../docs/philosophischer-motor-mathematik.md) trennt bereits Wirkungen, Wertannahmen, Schutzgrenzen und Einwilligung. Seine Szenariointervalle sind ausdrücklich **keine statistischen Konfidenzintervalle**. Der [care-step-Kern](../../src/lib/care-step.mjs) behandelt das Nein einer Person und ihre Rückmeldung über Folgen getrennt. Beides bleibt unverändert.

Hier geht es um eine zusätzliche Frage: **Was trägt eine Fehlergrenze noch, wenn Vera oder mehrere Agenten viele Vorschläge prüfen und anschließend einen günstig wirkenden auswählen?** Ein einzelner falscher Schluss reicht aus, um eine behauptete allgemeine Garantie zu widerlegen. Die Prüfung aller betroffenen Personen, Freiwilligkeit, Schutz und Entscheidungsbefugnis sind zusätzliche Aufgaben. Die folgenden Rechnungen erfüllen keine davon stellvertretend.

## 1. Satz: Gemeinsame Absicherung übersteht Auswahl im festgelegten Kandidatensatz

Sei `A` eine vorab festgelegte endliche, nichtleere Menge von Kandidaten und `J` eine vorab festgelegte endliche, nichtleere Menge von Messkriterien. Für jeden Kandidaten `a` und jedes Kriterium `j` seien `Δ(a,j)` ein definierter, unbekannter Effekt gegenüber einem benannten Vergleich, `τ(j)` eine vorab begründete Mindestschwelle und `L(a,j)` eine datenabhängige untere Schranke. Ob diese Größen den Menschen tatsächlich gerecht werden und ob Effekte kausal identifiziert sind, wird hier **vorausgesetzt, nicht bewiesen**.

Angenommen, die Schranken gelten **gemeinsam**:

\[
\Pr\{\forall a\in A,\ \forall j\in J:\ L(a,j)\leq\Delta(a,j)\}\geq1-\alpha.
\]

Ein beliebiges, auch datenabhängiges Auswahlverfahren liefert entweder keinen Kandidaten oder einen Kandidaten `â` aus `A`, für den jede untere Schranke die zugehörige Schwelle erreicht. Dann gilt:

\[
\Pr\{\text{ein Kandidat wird ausgewählt und }
  \exists j:\Delta(\widehat a,j)<\tau(j)\}\leq\alpha.
\]

**Beweis.** Auf dem Ereignis gemeinsamer Gültigkeit gilt für jeden ausgewählten Kandidaten und jedes Kriterium `Δ(â,j) ≥ L(â,j) ≥ τ(j)`. Eine Auswahl mit Schwellenverletzung kann also nur außerhalb dieses Ereignisses liegen. Dessen Gegenereignis hat Wahrscheinlichkeit höchstens `α`. Damit ist die Behauptung gezeigt. Der Satz verleiht weder Zustimmung noch eine Erlaubnis zur Anwendung.

**Wie kann man die gemeinsame Voraussetzung erreichen?** Sind für die einzelnen vorab festgelegten Paare gültige Fehlergrenzen `α(a,j)` vorhanden, mit Summe höchstens `α`, folgt die gemeinsame Grenze aus der Vereinigungsabschätzung. Dafür ist keine Unabhängigkeit erforderlich. Eine gleichmäßige Aufteilung ist die Bonferroni-Regel. Sie kann konservativ sein. Sie repariert weder ein falsches Messmodell noch ungültige Einzeltests. Datenabhängig neu erfundene Kandidaten sind durch diese feste Familie nicht automatisch gedeckt.

**Synthetische Gegenrechnung.** Zwanzig tatsächlich ungültige Kandidaten haben im konstruierten Modell je eine falsche positive Entscheidung mit Wahrscheinlichkeit `0,05`. Bei ausdrücklich **unabhängigen** Fehlerereignissen beträgt die Wahrscheinlichkeit mindestens eines Fehlers

\[
1-(1-0{,}05)^{20}\approx0{,}641514.
\]

Bei perfekt gleichen Fehlerereignissen bleibt sie `0,05`. Ohne Annahme über ihre Abhängigkeit ist die allgemeine Obergrenze `min(1,20×0,05)=1`. Wird ein gültiges Gesamtbudget `0,05` vorher gleichmäßig auf zwanzig Tests verteilt, gilt unabhängig von der Abhängigkeit die Obergrenze `0,05`; im unabhängigen Rechenbeispiel beträgt der Wert ungefähr `0,048830`. **Das sind verschiedene angenommene Fehlerstrukturen, keine gemessenen Eigenschaften eines Agentenschwarms.**

Die verwandte statistische Grundidee, Auswahl durch simultane Inferenz abzusichern, behandeln Berk et al. für Regressionsmodelle [1]. Unser kurzer Satz ist eine eigene elementare Darstellung der Ereignisinklusion, keine Übertragung aller Voraussetzungen oder Resultate dieses Regressionsmodells auf Gespräche.

## 2. Gegenbeweis: Gemeinsame Fehlergrenze ist keine bedingte Sicherheit

Aus `Pr(Auswahl und Schwellenverletzung) ≤ α` folgt **nicht** `Pr(Schwellenverletzung | Auswahl) ≤ α`.

**Konstruktiver Beweis.** Alle verfügbaren Kandidaten verletzen die festgelegte Schwelle. Nur auf einem irreführenden Datenereignis der Wahrscheinlichkeit `α > 0` wird überhaupt ein Kandidat ausgewählt. Dann gilt

\[
\Pr(\text{Auswahl und Verletzung})=\alpha,
\qquad
\Pr(\text{Verletzung}\mid\text{Auswahl})=\frac{\alpha}{\alpha}=1.
\]

Eine seltene Fehlentscheidung kann somit sämtliche erfolgten Entscheidungen ausmachen. Eine frequentistische Fehlerkontrolle darf nicht als Aussage „Dieser konkret ausgewählte Schritt ist mit 95 Prozent Wahrscheinlichkeit ungefährlich“ ausgegeben werden. Zudem kann ein Kriterium einen Mittelwert betreffen; ein günstiger Mittelwert schließt Schäden bei einzelnen Menschen nicht aus. Ein als tolerierbar bezeichneter Effekt macht Einwilligung weiterhin nicht entbehrlich.

## 3. Satz: Null beobachtete Ereignisse beweisen kein Nullrisiko

Im ausdrücklich angenommenen Modell seien `X₁,…,Xₙ` unabhängige, identisch verteilte Bernoulli-Variablen mit einer festen Ereigniswahrscheinlichkeit `p`. Stichprobengröße, Ereignisdefinition und Auswertung stehen vorher fest; alle Ereignisse werden zuverlässig beobachtet. Bei null beobachteten Ereignissen und `n > 0` ergibt die exakte einseitige Binomialinversion zur Fehlergrenze `α ∈ (0,1)`:

\[
U(n,\alpha)=1-\alpha^{1/n}>0.
\]

**Beweis und genaue Bedeutung.** Die Wahrscheinlichkeit von null Ereignissen ist `(1-p)^n`. Lösen von `(1-U)^n=α` ergibt die Formel. Für jeden festen Wert `p > U` ist die Wahrscheinlichkeit des Ereignisses, auf dem diese falsche Obergrenze berichtet würde, kleiner als `α`. Ein vollständiges, hier bewusst konservatives Verfahren, das bei null Ereignissen `[0,U]` und sonst `[0,1]` berichtet, besitzt daher mindestens `1−α` Überdeckung für jedes feste `p`. Das ist eine Aussage über das Verfahren, keine nachträgliche Wahrscheinlichkeit für `p`. Bei `n=0` liefert dieser Entwurf `null`: Es gibt keine Beobachtungen, auf die sich diese Inversion stützen könnte.

Bei `n=100` und `α=0,05` liegt `U` bei ungefähr `0,029513`. Selbst unter allen Modellannahmen lässt sich aus null Ereignissen also kein Nullrisiko ableiten. Diese Zahl ist **kein Risikowert für Vera**. Abhängige Beobachtungen, veränderte Ereignisdefinitionen, unerkannte Schäden, Abbrüche oder Auswahl nur zufriedenstellender Fälle verletzen Voraussetzungen. Auch eine korrekt berechnete Grenze ersetzt keine Entscheidung darüber, welches Risiko akzeptabel wäre.

**Stärkere Grenze absoluter Gewissheit.** Für endlich viele Bernoulli-Beobachtungen besitzt jede mögliche konkrete Folge bei jedem `p ∈ (0,1)` positive Wahrscheinlichkeit. Wenn eine nichttriviale Regel auf wenigstens einer Folge sicher behauptet, `p` liege oberhalb einer Schwelle `p₀ ∈ (0,1)`, kann sie auch bei jedem `p < p₀` irren. Eine endliche Stichprobe mit gemeinsamem Träger kann solche Fehlerwahrscheinlichkeit nicht exakt auf null setzen und gleichzeitig irgendeine Folge als sicheren Beweis akzeptieren. Das verbietet nützliche statistische Schlüsse nicht; es begrenzt ihren Gewissheitsanspruch.

## Konsequenz für die Forschungsarbeit

Vor einer bestätigenden Untersuchung werden Kandidaten, Vergleich, Kriterien, Einheiten, Schwellen, Stichprobengröße und Fehlerbudget festgelegt. Explorativ entstandene Vorschläge benötigen eine neue geeignete Prüfung. Ein fortlaufend beobachteter Versuch erfordert eine dafür begründete zeituniforme Methode; gewöhnliche Intervalle für einen festen Auswertungszeitpunkt dürfen nicht beliebig oft bis zum gewünschten Ergebnis abgefragt werden. Konfidenzsequenzen sind ein methodischer Ansatz für zeituniforme Überdeckung, jeweils unter ihren eigenen Voraussetzungen [2]. Das Begleitskript implementiert sie **nicht**.

Ein dokumentiertes Nein bleibt unabhängig vom Ergebnis dieser Rechnungen wirksam. Ausstieg bleibt eine reale Option und darf nicht bloß ein Feld im Datensatz sein. Ob eine nicht gewählte Alternative verfügbar und weniger belastend ist, ist gesondert zu prüfen. Agenten können Gegenbeispiele und Fehler finden; ihre Rollenbezeichnungen machen sie nicht zu unabhängigen Messungen oder menschlichen Gutachtern. Ein wichtiger nächster Vergleich untersucht den Vorschlag gegenüber einer einfachen Alternative. Abbrüche und fehlende Antworten bleiben dabei sichtbar; Sensitivitätsanalysen sollen ihre Bedeutung für die Schlussfolgerung prüfen. Die individuelle Wirkung bei Personen ohne freiwillige Rückmeldung bleibt unbekannt.

## Reproduzieren

```bash
node research/care-evidence/uncertainty-probes.mjs
node --test research/care-evidence/uncertainty-probes.test.mjs
```

Der erste Befehl schreibt einen deterministischen JSON-Bericht nach stdout. Er benötigt keine externen Pakete oder Netzwerkzugriffe. Der zweite prüft die Gegenrechnungen, Randfälle und die Kennzeichnung als synthetischen Entwurf. Die Formeln sind geschlossen; ihre JavaScript-Auswertung verwendet Gleitkommazahlen und ist keine maschinengeprüfte symbolische Beweisführung. Eine bestandene Prüfung validiert weder die Annahmen noch Veras Nutzen.

## Quellen

1. Richard Berk, Lawrence Brown, Andreas Buja, Kai Zhang, Linda Zhao (2013): *Valid post-selection inference*. Annals of Statistics 41(2), 802–837. [Primärpublikation](https://doi.org/10.1214/12-AOS1077), [Autorenversion](https://arxiv.org/abs/1306.1059). Methodischer Bezug: simultane Absicherung nach datenabhängiger Modellauswahl; keine Studie über Vera oder Fürsorge.
2. Steven R. Howard, Aaditya Ramdas, Jon McAuliffe, Jasjeet Sekhon (2021): *Time-uniform, nonparametric, nonasymptotic confidence sequences*. Annals of Statistics 49(2), 1055–1080. [Primärpublikation](https://doi.org/10.1214/20-AOS1991), [Autorenversion](https://arxiv.org/abs/1810.08240). Methodischer Bezug: Überdeckung über die Zeit; keine pauschale Lösung für Fehlmessungen oder Modellfehler.

## English summary

**Unreviewed AI draft / R0. All numerical examples are synthetic.** M-03 already separates evidence, values, protective constraints and consent. This note adds a narrow question about selecting among many candidate proposals. Simultaneous lower bounds over a prespecified candidate family and criteria control the joint probability of selecting a threshold-violating candidate, even under data-dependent selection. Marginal bounds alone need not do so. The union bound needs valid marginal error guarantees but no independence; Bonferroni cannot repair invalid tests.

Twenty independent false-positive events of probability 0.05 yield a probability of at least one error of about 0.641514. Perfectly dependent copies remain at 0.05. These are stipulated probability models, not measured error rates of agents. A joint error guarantee is not a conditional probability that a selected action is safe: if selection happens only on the misleading event and all candidates violate the threshold, every selected candidate is wrong.

For a fixed, fully observed iid Bernoulli sample with zero events, exact one-sided inversion gives `1−α^(1/n)`, positive for every finite positive `n`. At `n=100, α=0.05` the bound is about 0.029513; no data gives `null` here. The guarantee describes repeated-sampling coverage, not posterior certainty. Missing observations, dependence, changing definitions and optional stopping require separate treatment. The code evaluates closed-form formulas, with no external packages, product integration, actual observations, consent certification or moral score.
