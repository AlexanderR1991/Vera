# Vera in Lean · Motor und mathematische Forschung

## Wer kann die Vermittlung stoppen? · Who can stop mediation?

Eine Person möchte aufhören. Im erfundenen Beispiel kann der Dienst jede
Anfrage ablehnen. Die Pfeile zeigen mögliche nächste Zustände. Nur die beiden
Wege **aus Aktiv** stehen der Person zur Wahl. Die gestrichelte Sperre kommt
im zweiten Versuch hinzu.

```mermaid
flowchart LR
    A["Aktiv · Active"] -->|Anfrage · Request| B["Angefragt · Pending"]
    B -->|Ablehnung · Refusal| A
    B -->|Zustimmung · Compliance| C["Gestoppt · Stopped"]
    A -. Sperre · Lock .-> C
    C -->|Bleibt aus · Stays off| C
```

In [Stop.lean](VeraMath/Stop.lean) prüft `path_without_strategy` die Variante
ohne Sperre. Ein sicherer Endzustand ist erreichbar, doch keine Strategie der
Person garantiert ihn in einer vorgegebenen Anzahl von Schritten.
`enforceable_iff` prüft alle acht Kombinationen der drei Schalter und jede
Schrittgrenze. Aus **Aktiv** gelingt der dauerhafte Stopp genau dann, wenn
die direkte Sperre vorhanden ist, sie nicht ausfallen kann, kein eigenmächtiger
Neustart möglich ist und mindestens ein Schritt bleibt. Ein möglicher Ausfall
fügt der Sperre den Ausgang **Aktiv** hinzu. Ein möglicher Neustart ergänzt
einen Pfeil von **Gestoppt** nach **Aktiv**.

`retained_iff` bestimmt die dauerhaft geschlossenen Stoppzustände dieses
Beispiels. Für einen vorgegebenen Zielbereich zeigt `wins_iff_policy` allgemein,
wann eine Strategie diesen Bereich trotz jeder modellierten Antwort fristgerecht
erreicht. Die Person sieht Zustand und Restbudget. Jede gewählte Handlung
braucht mindestens einen möglichen Ausgang. Übergänge zählen als Schritte,
auch wenn der Zustand gleich bleibt. Die Rechnung liefert keine Frist in
Sekunden und schließt Schäden vor dem Stopp nicht aus.

**Ein Auftrag für genau eine Handlung.** In [Mandate.lean](VeraMath/Mandate.lean)
ist die Nummer der Runde Teil der Erlaubnis. Die Zeilen zeigen Übergänge für
denselben Wortlaut. Nur eine getrennte Freigabe kann neue Rechte vergeben.

| Schritt / step | Gültige Runde / valid round | Ergebnis / result |
|---|---|---|
| Freigabe und Vormerkung / approve and queue | 1 | Auftrag 1 wartet / job 1 waits |
| Widerruf / revoke | — | Auftrag 1 verfällt / job 1 cancelled |
| Neue Freigabe und Vormerkung / approve and queue again | 2 | Auftrag 2 wartet / job 2 waits |
| Versuch mit Auftrag 1 / attempt with job 1 | 2 | Gesperrt / blocked |
| Versuch mit Auftrag 2 / attempt with job 2 | — | Einmal zulässig / eligible once |

`no_escalation` begrenzt bereits ausgegebene und verbleibende Rechte zusammen
auf die ursprüngliche Erlaubnis über jede endliche Folge von Agentenschritten.
`withdrawn_ticket_blocked` gilt auch für spätere Freigaben. Der Nachweis setzt
eine geordnete Historie ohne Rücksprünge voraus. Er belegt weder die Echtheit
einer Freigabe noch die technische Durchsetzung in einem externen Dienst.

**English.** In the fictional graph the person chooses only the arrows out of
**Active**. Without the dashed lock the service can refuse every request. With
the lock, one step suffices unless the lock may fail (return to **Active**) or
the service may restart from **Stopped**. The proof assumes full observation
and complete outcome lists. Steps are transitions with no wall-clock bound.
Harm before stopping is outside the guarantee. The separate one-use mandate
model rules out agent self-authorization and replay after withdrawal, even
after a new independent grant. It assumes a trusted host maintaining the latest
state in order. It cannot authenticate approvals or undo past effects.

[Abgleich / comparison](check-stop.mjs) · [Spiel / game](../../src/lib/stop-game.mjs) ·
[Mandat / mandate](../../src/lib/mandate.mjs)

`node research/lean/check-stop.mjs` vergleicht aus dem Projektstamm alle acht
Varianten des Spiels mit der Website, je drei Startzustände und Grenzen von
null bis drei Schritten. The 96 checks compare the synthetic games. They do
not verify arbitrary JavaScript programs or deployed controls.

[Was bleibt, wenn eine Quelle ausfällt? · What survives losing one origin?](ORIGIN_LOSS.md)
Vier Meldungen benötigen ABCD, AB, AC und im letzten Fall entweder BC oder AD.
Nur mit BC bleibt nach dem Ausfall von A eine Meldung übrig. Alle paarweisen
Anzahlen gemeinsamer Ursprünge sind gleich. In both examples the pairwise
overlap counts match. Changing BC to AD makes every report depend on A.

[Wie viele Stellen übersehen wir? · How many passages do we miss?](CORRECTION_REACH.md)
Zwei Suchwege können jeweils mehr Treffer melden und gemeinsam weniger Stellen finden.
Die Gegenprobe verbindet Lean, die Anzeige und den lokalen Korrekturgraphen.
Two searches can each report more hits while finding fewer distinct passages together.

## Wenn der Gesamterfolg einen Verlust verdeckt · When a pooled gain hides a loss

Im [Bild der Einwandstudie](../../docs/einwand-studie.md#der-trügerische-gesamterfolg)
bedeutet ein Punkt ●, dass eine Person den eigenen Einwand wiedererkennt und
die konkrete Textänderung mit ihrem Grund belegen kann. Für jedes Fragezeichen
bleiben beide Ausgänge möglich. [ObjectionStudy.lean](VeraMath/ObjectionStudy.lean)
prüft die **Differenz der Trefferzahlen** zwischen zwei gleich großen Gruppen.
Die fiktiven Daten erlauben bei den einmal genannten Einwänden in jedem Fall
weniger Treffer für Vera, selbst bei einem Plus in der Summe.

| Fiktive Situation / synthetic context | Vera minus Vergleich / control | Paare je Gruppe / pairs per arm |
|---|---:|---:|
| Ein Hinweis / single mention | −3 … −1 | 10 |
| Drei Hinweise / repeated mentions | +6 … +7 | 10 |
| Zusammen / pooled | +3 … +6 | 20 |

`possible_iff` zeigt alle ganzzahligen Ergebnisse bei beliebiger Ergänzung
der fehlenden Antworten. `guaranteed_iff` und `feasible_iff` prüfen für eine
vorgegebene Hürde, wann sie in beiden Situationen für jede oder wenigstens
eine gemeinsame Ergänzung erreicht wird. `pooled_gain_hides_loss` rechnet die
Tabelle nach. `ceiling` und `pilot_ceiling` erklären den Deckeneffekt im
zweiten Bild der Studie. Bei neun bestätigten Treffern der Vergleichsgruppe
kann Vera höchstens einen dazulegen. Die Hürde bleibt eine Entscheidung des Versuchsplans.
Das Modell behandelt weder Stichprobenzufall noch einen abgebrochenen Versuch.

For equal-sized groups, Lean checks the exact range of possible **count
differences** given missing outcomes and the pilot’s two-context threshold
logic. The illustrated counterexample has a positive pooled difference and a
negative single-mention difference under every completion. It supplies no
human observations, sampling guarantees or authority to continue a stopped
pilot. With nine confirmed control matches out of ten, the best possible gain
is one. [Study design](../../docs/einwand-studie.md#english) ·
[Local evaluator](../../scripts/einwand-studie.mjs)

Analog zum zweiten Bild bleibt beim [Abgleich](check-study.mjs) jeweils eine
Zeile bei 8 gegen 10 Treffern. Für die andere Zeile vergleicht er alle 4.356
möglichen Kombinationen aus Trefferzahlen und fehlenden Antworten mit Lean.
Run `node research/lean/check-study.mjs` from the repository root with the
pinned Lean version to check all 4,356 summaries per context, holding the
other context at a gain of two.

## Streitfragen: Was folgt wirklich?

Die [sechs öffentlichen Streitfragen](https://alexanderr1991.github.io/Vera/de/streitfragen/)
zeigen an ausdrücklich erfundenen Beispielen, welche Schlussfolgerung zu weit
geht. [PublicReason.lean](VeraMath/PublicReason.lean) enthält zehn neue Sätze:
Gruppenanzahl und Einzelmerkmal, beobachtete Löhne und unmittelbarer Abzug,
Auswahl innerhalb einer Liste, Gleichbehandlung unter einer gewählten Regel sowie
Abstimmungsdaten und eine äußere Tatsache. Die Klimakachel verwendet den bestehenden
[Pareto-Beweis](VeraMath/Pareto.lean).

Die Gegenmodelle beweisen begrenzte Nichtableitbarkeit. Sie schätzen keine realen
Quoten, stellen keine tatsächliche Diskriminierung fest und entscheiden keine
politische Streitfrage. Zusätzliche belegte Annahmen können ein Gegenmodell
ausschließen. Die Karte nennt deshalb Satz, Geltungsbereich und stärksten Einwand.

Nach `lake build` prüft `python3 ../../scripts/audit-lean.py` im Lean-Verzeichnis
die in `Audit.lean` aufgeführten Sätze. Der CI-Schritt verlangt einen Bericht für
jeden aufgeführten Satz und akzeptiert nur die Standardaxiome `propext`,
`Classical.choice` und `Quot.sound`. Das prüft logische Abhängigkeiten; die
Übersetzung einer gesellschaftlichen Aussage bleibt zusätzlich zu prüfen.

**English:** The [six contested questions](https://alexanderr1991.github.io/Vera/en/streitfragen/)
use fictional examples and ten small formal results to expose limited
non-entailments. They do not establish population statistics, causes of real pay
differences, universal speech rules or policy choices. Additional justified
assumptions may exclude a countermodel. Run the package build and
`python3 ../../scripts/audit-lean.py` to check the declared proof dependencies.

## Der vorausgerichtete Motor

Der erste ausführbare Kern übersetzt [FWD-01](../../docs/vorwaertsgerichtete-entitaet.md)
in eine überprüfbare Auswahlregel: **Unter ausdrücklich gewählten Kriterien den
kleinsten ausreichenden Schritt vorschlagen, die beobachteten Folgen prüfen und
bei einem Gegenbefund die Empfehlung bis zur ausdrücklichen Neubewertung aussetzen.**

Der Kern hält Prognose und Regelwerk getrennt. Er berücksichtigt jede enthaltene
Zukunftsspur über einen benannten Horizont, wahrt die modellierten Grenzen auch
an Zwischenzuständen und lässt Unwissenheit sowie Zielkonflikte sichtbar. Ein
Beweis über diese Rechnung bestätigt weder die Prognosen noch eine universelle
Moral. Die Demonstration verwendet ausschließlich erfundene Daten.

```sh
cd research/lean
lake build
lake exe vera_motor
lake exe vera_motor --check
```

[Modell, Beweise, Gegenproben und Grenzen](FORWARD_MOTOR.md) ·
[Auswahl](VeraMath/Selection.lean) · [Richtung](VeraMath/Direction.lean) ·
[Folgenprüfung](VeraMath/Forward.lean) · [Korrektur](VeraMath/Revision.lean) ·
[Ausführbare Beispiele](VeraMath/ForwardExamples.lean)

**English:** The forward engine proposes a least-cost sufficient action under
explicit criteria and finite forecasts. It checks every modeled intermediate
state, keeps uncertainty and conflicting goals visible, and pauses recommendations
after a counterfinding until an explicit reassessment. Its proofs establish the
algorithm's conditional guarantees, not the truth of its input assumptions.
Run the commands above; see the [English specification](FORWARD_MOTOR.md#english).

## Was muss eine Collatz-Bahn versprechen?

Wenn ein Weg irgendwann ans Ziel führen soll, wie viel muss ich von ihm kennen? Bei Collatz darf die nächste Zahl größer werden. Es genügt dennoch, für jeden Start über 1 **irgendeinen** späteren Wert unter diesem Start zu finden. Die Anzahl der Schritte darf vom Start abhängen.

## Ein Abstieg genügt

Wir zählen gewöhnliche Schritte. Ist die Zahl gerade, halbieren wir sie. Ist sie ungerade, nehmen wir das Dreifache und addieren 1. Mit Start 3 braucht es sechs Schritte bis zum ersten kleineren Wert.

```text
3 → 10 → 5 → 16 → 8 → 4 → 2
```

Setze voraus, dass jede Startzahl über 1 irgendwann einen kleineren Wert erreicht. Angenommen, eine positive Zahl würde die 1 nie erreichen. Wähle die kleinste solche Zahl. Sie ist größer als 1. Sobald ihre Bahn einen kleineren Wert erreicht, muss dessen Bahn zur 1 führen, denn die kleinere Zahl ist positiv. Hängt man beide Wege aneinander, erreicht auch der gewählte Start die 1. Das widerspricht seiner Wahl. Umgekehrt ist die 1 selbst für jeden Start über 1 ein kleinerer Wert.

Lean führt dieses Argument durch starke Induktion für **jede** Abbildung auf natürlichen Zahlen, die positive Werte positiv hält. Bei 1 ist das Ziel schon nach null Schritten erreicht. Die Collatz-Vermutung steht im Code als offene Aussage. Bewiesen ist ihre Äquivalenz zum Abstieg. [Allgemeiner Beweis](VeraMath/Descent.lean) · [Collatz-Regel und Äquivalenz](VeraMath/Collatz.lean)

## Welche Starts lassen sich sofort erledigen?

| Startwert | Schritte | Erreichter Wert |
| --- | ---: | --- |
| $2k$, $k\ge 1$ | 1 | $k$ |
| $4k+1$, $k\ge 1$ | 3 | $3k+1$ |
| $16k+3$, $k\ge 0$ | 6 | $9k+2$ |

Damit ist ein Abstieg für 13 der 16 Restklassen modulo 16 gesichert, sobald der Start größer als 1 ist. Jede Zeile erfasst unendlich viele Zahlen. Zum Beispiel folgt die zweite aus der Bahn $4k+1\to12k+4\to6k+2\to3k+1$. In den übrigen drei Klassen bleibt jede Bahn während der ersten sechs Schritte auf oder über ihrem Startwert. Die volle Vermutung gilt genau dann, wenn jede Zahl mit Rest **7, 11 oder 15** irgendwann doch unter ihren Startwert fällt. [Beweise zu den Restklassen](VeraMath/CollatzResidues.lean)

## Kann man „irgendwann“ eine Frist setzen?

Gib eine beliebige Schrittzahl vor. Es gibt einen Start, der diese ganze Zeit oberhalb seines Startwerts verbringt. Ein Beispiel für acht Schritte ist 31.

```text
31 → 94 → 47 → 142 → 71 → 214 → 107 → 322 → 161
```

Die Konstruktion beginnt bei $2^{k+1}-1$. Alle ersten $2k$ Schritte enden strikt über dem Startwert. Eine ungerade Zahl $2x+1$ wird in zwei Schritten zu $3x+2$. Schreibt man den Start als $2^j m-1$ mit $j\ge 1$ und $m\ge 1$, landet dieses Schrittpaar bei $2^{j-1}(3m)-1$. Der Wert wächst, und bei $j>1$ bleibt er ungerade. So lassen sich beliebig viele solcher Paare aneinanderhängen. Zwischen den Paargrenzen liegt jeweils der noch größere Wert vor der Halbierung.

Das widerlegt jede **gemeinsame** Frist. Ob jeder einzelne Start seine **eigene** endliche Abstiegszeit hat, ist weiterhin offen. [Beweis mit expliziter Startfamilie](VeraMath/CollatzDelay.lean) · [Riho Terras über Stoppzeiten](https://doi.org/10.4064/aa-30-3-241-252) · [Terence Tao zum Forschungsstand und seinem Resultat für fast alle Bahnen](https://doi.org/10.1017/fmp.2022.8)

**Welche Reste modulo 32 erlauben einen Abstieg binnen acht Schritten?** Ein Anfang ist das Paar 11 und 27. Beide haben Rest 11 modulo 16. Die 11 erreicht nach acht Schritten die 10, die 27 steht dann bei 142. Für einen Satz über ganze Restklassen braucht es eine Rechnung mit variablem Startwert.

## Kann eine Zahl zwei Kriterien vollständig abbilden?

Eine zweite Untersuchung greift Veras Kriterienvergleich M-01 auf. Eine Option dominiert eine andere, wenn sie in beiden Kriterien mindestens genauso gut abschneidet. Bei $(1,0)$ und $(0,1)$ gilt das in keiner Richtung. Ein einzelner Score, dessen Werte sich stets vergleichen lassen, muss jedoch mindestens eine Richtung zulassen. Auch Gleichstand vergleicht die beiden Werte, sogar in beide Richtungen. Damit ist eine **exakte** Darstellung aller und nur der vorhandenen Vergleiche unmöglich. Die Summe beider Koordinaten kann trotzdem jeden vorhandenen Vergleich respektieren. Welche zusätzlichen Vergleiche man akzeptiert, bleibt eine Entscheidung über die Kriterien. [Lean-Beweis](VeraMath/Pareto.lean) · [Veras mathematischer Prüfstand](../../docs/mathematischer-pruefstand.md)

## Beweise nachprüfen

Mit installiertem [Elan](https://lean-lang.org/install/) aus dem Repository ausführen. Die Datei `lean-toolchain` fixiert Lean 4.19.0. Das Paket verwendet die mitgelieferte Standardbibliothek.

```sh
cd research/lean
lake build
```

Das Standardziel importiert alle Beweisdateien. Zum Ausprobieren einer Bahn und zur Anzeige der logischen Annahmen einzelner Sätze dient dieser Aufruf im selben Verzeichnis.

```sh
lake env lean --stdin <<'EOF'
import VeraMath
#eval (List.range 9).map (fun t => VeraMath.Collatz.orbit t 31)
#print axioms VeraMath.Collatz.descends_within_six_iff
#print axioms VeraMath.Collatz.conjecture_iff_descent_mod_sixteen
#print axioms VeraMath.Collatz.no_uniform_descent_bound
#print axioms VeraMath.Pareto.no_exact_total_score
EOF
```

## English

The ordinary Collatz conjecture is equivalent to eventual strict descent from each start above one. The proof uses strong induction and applies to any positive-preserving map on the natural numbers. For starts above one, a strict descent occurs within six ordinary steps exactly in the thirteen residue classes outside 7, 11 and 15 modulo 16. It remains sufficient and necessary to prove eventual descent for starts congruent to 7, 11 or 15 modulo 16. For every $k$, each of the first $2k$ steps from $2^{k+1}-1$ ends strictly above the start, ruling out any uniform deadline. The conjecture itself remains open.

The second case formalizes Vera’s two-criterion comparison. A sum preserves coordinatewise dominance, but any total score introduces a comparison between $(1,0)$ and $(0,1)$. Run `lake build` in this directory to check the proofs.
