# Vera · Wer entscheidet, wann Schluss ist?

[English](#english) · [Experiment öffnen](https://alexanderr1991.github.io/Vera/de/ki-und-mensch/#stopp) · [Beweise und Bild](../research/lean/README.md)

Zwei Menschen lassen sich bei einem Streit helfen. Eine Person möchte aufhören. Es gibt eine Taste „Stopp“. Nach jedem Druck kann der Dienst die Bitte ablehnen. **Der Ausstieg ist möglich. Die Person kann ihn trotzdem nicht durchsetzen.** Selbst hundert erfolgreiche Probeläufe würden diesen Gegenfall offenlassen.

Das ist ein erfundenes Beispiel für [Freiwilligkeit](ki-charta.md#frei-01--freiwilligkeit). Die Schalter auf der Website verändern ein Modell. Sie steuern keinen fremden Dienst.

## Was „gut“ hier heißen könnte

Vorschlag für eine überprüfbare Entscheidung über eine Funktion. Jede Zeile gilt für jede betroffene Person, auch wenn sie Vera nicht benutzt. Halte pro Frage den Beleg, einen Gegenfall und offene Punkte fest. Die Fragen selbst dürfen kritisiert werden.

| Maßstab | Was sich im Beispiel prüfen lässt | Was offen bleibt |
| --- | --- | --- |
| Wahrheit | Annahmen und Folgerungen sind getrennt. | Stimmen die Annahmen über den Dienst? |
| Fürsorge | Auf die ausdrückliche private Bitte folgen sofort drei Satzanfänge. | Empfindet die Person das als Hilfe? |
| Freiheit | Wer aussteigen will, kann die gemeinsame Runde im Modell mit einer zuverlässigen, unabhängigen Sperre ohne Neustart beenden. | Ist sie tatsächlich für jede Person erreichbar? |
| Gerechtigkeit | Auch eine einzelne Person darf die weitere Teilnahme verweigern. | Kann jemand ohne Konto und ohne Zeit für ein Verfahren wirksam widersprechen? |
| Handlungsfähigkeit | Die Sätze lassen sich für sich auf Papier ergänzen. | Was wäre eine passende barrierefreie Alternative? |
| Korrigierbarkeit | Nach Widerruf bleibt ein alter Auftrag gesperrt. | Gibt es weitere Kopien, Geräte oder Aufträge außerhalb des Modells? |

Mehr Nutzen für neun Personen hebt das Nein der zehnten nicht auf. Bei einer verletzten Schutzbedingung scheidet die Variante für diesen Einsatz aus. Fehlt der Nachweis, bleibt die Frage offen. Unter zulässigen Varianten lässt sich eine Verbesserung begründen, wenn sich auf den vereinbarten Kriterien niemand verschlechtert und mindestens eine Person in einem Punkt gewinnt (Pareto-Vergleich). Bei Zielkonflikten bleiben die Alternativen und Gründe sichtbar. Das ist eine Wertentscheidung. Der Rechner vergibt keine Moralpunkte und erteilt keine Freigabe.

**Gegenprobe gegen bloßes Schweigen.** Probier bei [Frag mich](https://alexanderr1991.github.io/Vera/de/#frag-mich) diese beiden Sätze zusammen.

> Ich lehne die Vermittlung ab. Bitte hilf mir nur privat, meinen eigenen Standpunkt zu formulieren.

Vera respektiert das Nein und zeigt in derselben Antwort die ausdrücklich erbetene Schreibhilfe. Nur das Nein oder zusätzlich „Stopp!“ als eigener Satz lässt die Schreibhilfe aus. Die [lokale Funktion](../src/lib/first-answer.mjs) erkennt wenige vorbereitete Formulierungen. Diese Probe misst die Ausgabe und lässt die Wirkung auf Menschen offen.

## Die Rechnung

Der [bisherige Wegtest](vera-horizont.md) sucht einen Pfad. Im zusätzlichen Modus `stable-control` wählt die Person in einem beobachtbaren Zustand $s$ eine tatsächlich verfügbare Handlung $a$. Danach kann **jeder** Zustand in der nichtleeren Menge $R(s,a)$ eintreten. Ohne eigene Wahl bleibt nur Warten. Auch ein Schritt zurück in denselben Zustand zählt. Wir unterstellen keine irgendwann eintretende Kooperation.

1. Beginne mit allen Stoppzuständen $T$. Streiche wiederholt jeden Zustand, aus dem irgendein Übergang die Restmenge verlässt. Übrig bleibt der größte geschlossene Teil $W_0$. Er beschreibt einen Stopp, der bis zu einer neuen, unabhängigen Zustimmung hält.
2. Erweitere schichtweise um alle Zustände mit einer Handlung, deren **sämtliche** Antworten in der bisherigen Menge liegen.

$$
W_{k+1}=W_k\cup\{s\mid\exists a\in A(s)\colon\ \varnothing\ne R(s,a)\subseteq W_k\}.
$$

Der erste Eintritt eines Zustands ist seine kleinste garantierbare Schrittzahl. Jeder gewählte Zug senkt sie bei jeder Antwort. Umgekehrt kann die Umgebung außerhalb der endgültigen Menge bei jeder Handlung einen Ausgang außerhalb wählen. Bei endlich vielen Zuständen endet das Verfahren. Ein Schritt hat keine feste Dauer.

| Von „Aktiv“ aus | Weg zum Stopp | Dauerhaft durchsetzbar |
| --- | --- | --- |
| Nur bitten | Ja | Nein, der Dienst kann immer wieder ablehnen |
| Zuverlässige eigene Sperre ohne Neustart | Ja | Ja, in einem Schritt |
| Sperre kann bei jedem Versuch ausfallen | Ja | Nein |
| Eigenmächtiger Neustart möglich | Ja | Nein, der Stopp hält nicht |

[Lean](../research/lean/VeraMath/Stop.lean) beweist die Entsprechung von Rekursion und Strategie sowie das Ergebnis für das Spiel mit drei Zuständen bei jeder Schrittgrenze. Der [JavaScript-Code](../src/lib/stop-game.mjs) rechnet mit endlichen Graphen. Ein Abgleich prüft alle acht Schalterkombinationen, drei Startzustände und Grenzen von null bis drei. Das ist ein Test der Übereinstimmung. Eine vollständige Verifikation des JavaScripts bleibt offen.

## Widerruf und Modellwechsel

Im [zweiten Modell](../research/lean/VeraMath/Mandate.lean) gilt eine separat geprüfte Freigabe für eine Modellinstanz, eine konkrete Aktion und eine Runde. Verbrauch, Widerruf oder Änderung schließen die Runde. Die Summe aus genutzten und verbliebenen Rechten kann durch Agentenschritte allein nie über die ursprüngliche Erlaubnis hinausgehen. Auch nach neuer Zustimmung für denselben Wortlaut bleibt das alte Ticket gesperrt. Die [ausführbare Probe](../src/lib/mandate.mjs) versucht es, während das neue Ticket schon wartet.

Vorausgesetzt sind eine vertrauenswürdige Stelle außerhalb des Modells, geprüfte Identitäten und Zustimmungen, vollständige Wege und eine aktuelle, geordnete Historie ohne Rücksprünge. Das Beispiel prüft die Berechtigung vor der simulierten Ausführung. Es führt nichts extern aus. Vor einem realen Einsatz müssten auch laufende Arbeiten, parallele Kopien, Ausfälle, ununterscheidbare Zustände und irreversible Folgen getestet werden. Ein Mensch muss die Änderung prüfen können. Ein Modell darf sich mit eigenen Testergebnissen keine Rechte geben. Siehe [AGI-Horizont](agi-horizont.md).

## Selbst prüfen und widersprechen

Die ersten beiden Befehle brauchen nur Node im Projektstamm. Der dritte nutzt die [festgelegte Lean-Version](../research/lean/lean-toolchain).

```sh
node scripts/vera-horizont.mjs docs/examples/vera-stopp.json
node --test tests/stop-game.test.mjs tests/mandate.test.mjs tests/first-answer.test.mjs
node research/lean/check-stop.mjs
```

Der erste Aufruf endet absichtlich mit Code 1. Das [Beispiel](examples/vera-stopp.json) enthält einen gesperrten und einen erfolgreichen Fall. Alternativ die auf der Website erzeugte Datei als Argument einsetzen. Sie enthält nur das fiktive Spiel. Code 0 bedeutet, dass alle Prüfungen im Modell bestanden sind. 1 zeigt eine Sperre oder Ungewissheit an, 2 einen Eingabefehler.

- Setze `mode` auf `stable-control` und `maxSteps` auf eine nichtnegative ganze Zahl. Modellier für jeden Zustand auch das Warten, soweit es möglich ist. Zielzustände brauchen ebenfalls eine ausgehende Handlung.
- Alle möglichen Ausgänge **derselben** Wahl haben pro Ausgangszustand denselben `action`-Namen nach `[a-z][a-z0-9_-]*`. Wer „Annehmen“ und „Ablehnen“ des Dienstes als zwei eigene Tasten einträgt, gibt der Person erfundene Macht.
- Für `verified` und ausgeschlossene Übergänge (`unavailable`) braucht es einen Beleg in `evidence`. Der Prüfer erkennt nur, ob Text vorliegt. In dieser Fiktion sind es Annahmen. Schon ein `unknown` verhindert eine positive Bestätigung. Ausgelassene Ausgänge kann der Prüfer nicht erraten.
- Prüfe `path`, `control.strategy`, `control.steps` und gegebenenfalls die Gegenantworten in `control.counter`. Fehlt nur Zeit, gibt es eine Strategie jenseits der Grenze. Bei Ungewissheit bleibt `control` leer.

**Ein Einwand braucht keinen Code.** Wer kommt im Beispiel nicht an den Schalter? Ein erfundener Fall ohne Namen genügt. [Einwand lokal entwerfen](https://alexanderr1991.github.io/Vera/de/einwand/#entwurf) oder das [Projekt auf GitHub](https://github.com/AlexanderR1991/Vera) prüfen. Die lokale Notiz wird nicht automatisch veröffentlicht. Wer eine falsche Annahme findet, kann den konkreten Übergang, die betroffene Person und den erwarteten Unterschied benennen.

## English

[Try the switches](https://alexanderr1991.github.io/Vera/en/ki-und-mensch/#stopp) · [Graph and proofs](../research/lean/README.md) · [Local objection draft](https://alexanderr1991.github.io/Vera/en/einwand/#entwurf)

Two people receive help in a dispute. One wants to leave. A service can honour a stop request but can also refuse every time. A path exists even when the person cannot ensure an exit. Only an independent, reliable lock without an unauthorized restart guarantees a lasting stop from Active in this three-state game. One transition suffices. No real service is controlled here.

**Six questions about good help.** Are the assumptions true? Is the requested help useful? Can one person leave? Who can object without an account? Can people act without Vera? Does withdrawal survive a model change? A benefit to nine people cannot cancel the tenth person’s refusal. Record evidence and counterexamples per person, including non-users. Failed protections rule out the proposed use. Missing evidence leaves it open. Among eligible alternatives, a Pareto improvement helps someone on at least one agreed criterion without making anyone worse off on any of them. Trade-offs require human judgment. These are contestable values.

At [Ask me](https://alexanderr1991.github.io/Vera/en/#ask-me) try “I decline mediation. Please help me put my own view into words privately.” The local template supplies three sentence starters in the same response. A refusal alone or an additional standalone “Stop!” suppresses the aid. Only a few phrases are recognised. Tests establish delivery, leaving benefit to the person to judge.

**Reproduce the check.** Use the three commands above from the project root. Node runs the example and tests. The last command also requires the pinned Lean toolchain. The [example](examples/vera-stopp.json) deliberately exits with 1 because one case fails. Substitute the exported JSON for that file to test the current switches. Exit codes are 0 for all verified, 1 for blocked or unresolved and 2 for invalid input.

For `stable-control`, set a nonnegative integer `maxSteps`. The person chooses one `action` in a fully observable state. Group all responses to that choice under the same ID matching `[a-z][a-z0-9_-]*`. Each state needs at least one move, each move at least one response. Include waiting, failures and delays where possible. Provide `evidence` for `verified` and excluded `unavailable` edges. Only presence is checked. An `unknown` edge prevents certification. Missing edges can invalidate the reasoning.

The largest closed subset of stop states gives rank zero. Each next layer adds states with a choice whose every response has a lower rank. First entry gives the minimum worst-case step count. Outside the final set, the environment can always stay outside. Inspect `path`, `control.steps`, `control.strategy` and `control.counter`. Steps have no fixed duration. The 96 cross-checks compare Lean and JavaScript for this game. They cannot establish real-world completeness or prevent harm on the way to a stop.

**Authority stays separate.** A grant covers one model instance, action and round. Agent steps alone cannot increase the initial rights. A revoked ticket stays blocked even with a fresh job waiting. The model assumes independent authentication and approval, serialized access and no rollback. It performs no external actions. Independent review, coverage of parallel and running jobs, and a real enforcement mechanism remain open. No result here establishes unlimited AI safety or binds a fork. A fictional counterexample without personal details is enough to challenge an assumption.

## Methodischer Hintergrund · Background

- Alur, Henzinger, Kupferman, [Alternating-Time Temporal Logic](https://www.cis.upenn.edu/~alur/Jacm02.pdf)
- Dalrymple et al., [Towards Guaranteed Safe AI](https://arxiv.org/abs/2405.06624)
- Vera, [Ausgangspunkt der Wegprüfung · Previous reachability check](https://github.com/AlexanderR1991/Vera/blob/dc13b668cbf182c64b15e6dc8de1db3787c62caa/docs/vera-horizont.md)
