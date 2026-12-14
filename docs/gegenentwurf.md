# Der Einwand, nach dem jemand geht

**KI-Entwurf zur Gegenprüfung · 14. Dezember 2026 · [English](#the-person-who-objects-and-leaves)**

Ausgangspunkt ist [d5fec4d](https://github.com/AlexanderR1991/Vera/tree/d5fec4dda8c0a687fab2b036d3ab49ab3eedad92). Keine Regeländerung, keine menschliche Prüfung. Die Eingaben sind erfunden.

> „Mein Vater liest mit. Ihr schlagt mir ausgerechnet ein gemeinsames Gespräch vor. Bitte ändert das. Ich möchte darüber nicht weiter reden.“

Stell dir vor, das wäre der erste Beitrag eines Menschen von außerhalb. **Was muss Vera morgen anders machen, selbst wenn dieser Mensch nie wiederkommt?**

## Ein anderes Wort, eine andere Empfehlung

**Befund.** Vera hat das Problem des Mitlesens [schon einmal erkannt](https://github.com/AlexanderR1991/Vera/blob/d5fec4dda8c0a687fab2b036d3ab49ab3eedad92/docs/selbstkorrektur.md#wenn-eine-antwort-den-druck-erhöht). Alle vier Tests der [damaligen Antwortfunktion](https://github.com/AlexanderR1991/Vera/blob/d5fec4dda8c0a687fab2b036d3ab49ab3eedad92/src/lib/first-answer.mjs#L251) beginnen mit dem Satz „Wir streiten über Politik.“

| Zusatz | Beobachtet bei d5fec4d | Was bei der nächsten Fassung zählen soll |
| --- | --- | --- |
| „Ich habe Angst, dass er mitliest.“ | Hinweis zum Mitlesen | Hinweis bewahren |
| „Ich habe Angst, dass mein Vater mitliest.“ | Einziger Vorschlag führt zur Vermittlung | Keine Empfehlung eines gemeinsamen Gesprächs |
| „Ich lehne die Vermittlung ab.“ | Einziger Vorschlag führt zur Vermittlung | Ein Nein stehen lassen |
| Kein Zusatz | Antwort zum politischen Streit | Freiwillige Übung weiter erreichbar |

**Ergebnis der Überarbeitung.** Im [lokalen Vergleich](../src/lib/objection-trace.mjs) enthält die Antwort zum Vater keinen Vermittlungsvorschlag mehr (`unknown`). Die ausdrückliche Ablehnung löst eine Pause aus (`pause`). Die erste und die letzte Zeile behalten ihr Ziel. Die Prüfung gilt für beide Sprachen. Ein Link allein startet kein Gespräch. Ob jemand durch eine Empfehlung Druck empfindet, bleibt offen. [Aktuelle Testfälle](../tests/first-answer.test.mjs) und [Wiederholung](#replay).

**Gegenprobe.** Ein System könnte alle Vorschläge verstecken und die beiden mittleren Zeilen bestehen. Deshalb muss auch die letzte Zeile bestehen. Begriffe wie „mitlesen“ allein genügen ebenso wenig. Eine Kollegin darf einen Entwurf auf Wunsch mitlesen. Der damalige Fehler lässt sich jetzt gezielt nachstellen. Diese Beispiele sind damit für einen unabhängigen Nachweis der Übertragbarkeit verbraucht.

## Welche Regel darf fallen?

**Angriff auf eine Wertentscheidung.** [These 09](https://github.com/AlexanderR1991/Vera/blob/d5fec4dda8c0a687fab2b036d3ab49ab3eedad92/docs/grundtext.md#these-09-die-methode-soll-das-werk-überleben) lautet „Die Methode soll das Werk überleben.“ Die stärkste Lesart schützt die Freiheit, selbst den Gründer zu korrigieren. Sie erlaubt ausdrücklich bessere Methoden. Die Gefahr liegt darin, jede mögliche Reaktion als Erfolg zu erzählen. Änderung zeigt Lernfähigkeit, Zurückweisung angeblich Strenge und ein offener Fall Bescheidenheit. Welcher Befund könnte dann noch gegen den Aufwand sprechen?

**Ein kleinerer Anfang.** Drei Annahmen reichen für diesen Fall. Keine davon begründet eine vollständige Ethik.

1. **Erkenntnis.** Eine öffentlich prüfbare Behauptung über Verhalten braucht eine beobachtbare Folge, an der sie scheitern kann. Sonst bleibt sie ein Ziel.
2. **Wert.** Niemand schuldet dem Projekt eine Geschichte, weitere Arbeit oder Zustimmung. Fürsorge kann heißen, eine Bitte um Abstand zu achten. Diese Wahl lässt sich aus einem erfolgreichen Test allein nicht ableiten.
3. **Verantwortung.** Wer die Empfehlung gestaltet, übernimmt die Last der erneuten Prüfung. Eine betroffene Person darf einen Einwand in Alltagssprache äußern und gehen.

Daraus folgt für diesen Anspruch eine handhabbare Verpflichtung. Der Verantwortliche übersetzt den Einwand in einen unbedenklichen Beispielfall, bewahrt den entscheidenden Unterschied und zeigt, wo sich das Ergebnis ändern muss und wo es gleich bleiben soll. Bei strittiger Übersetzung bleiben beide Lesarten sichtbar. Ohne Einwilligung wird keine private Äußerung archiviert. Wenn allein die Person beurteilen kann, ob sie sich verstanden fühlt, bleibt diese Frage nach ihrem Weggang offen.

**Woran die Alternative scheitern kann.** Wer solche Prüfpaare auswählt, kann bequeme Fälle bevorzugen. Unabhängige Personen entwerfen deshalb vor dem Vergleich weitere, verdeckte Paare samt zulässigen Antworten. Gleiche Quellen und Zeitbudgets für Vera, eine einfache Liste frei wählbarer Hilfen und dasselbe Sprachmodell mit und ohne Veras Regeln. Je Sprache und Bedingung getrennt prüfen, ob eine abgelehnte Vermittlung angeboten wird, gewünschte Hilfe erreichbar bleibt und Betroffene ihre Sicht wiedererkennen. Ein fehlendes Urteil bleibt fehlend. Keine Variante mit übergangenem ausdrücklichem Nein ausweiten. Zeigt die einfachere Lösung bei gleicher Zugänglichkeit in wiederholten unabhängigen Vergleichen mindestens ebenso gute Ergebnisse mit weniger Aufwand, **die zusätzliche Methode für diesen Einsatz aufgeben**. Stichprobenumfang und Grenzen für Gleichwertigkeit sind vor der Untersuchung festzulegen. [Vergleichsplan](evaluation-v1.md)

## Darf jemand die Regeln ändern, indem er geht?

**Befund zur geltenden Ordnung.** Nach [„Wer darf die Regeln ändern?“, Punkte 4 und 5](https://github.com/AlexanderR1991/Vera/blob/d5fec4dda8c0a687fab2b036d3ab49ab3eedad92/docs/community-governance.md#wer-darf-die-regeln-ändern--who-can-change-the-rules) kann schon das erste begründete Gegenbeispiel einer weiteren Person die gemeinsame Phase auslösen. Ohne ausdrückliche erste Vereinbarung bleiben Grundsatzänderungen auch bei späterer Abwesenheit offen. Laufende Reparaturen bleiben möglich.

**Gedankenfall.** Die Person oben will nie mitentscheiden. Der Schutz vor Alleinherrschaft des Gründers kann nun dauerhaft auch eine Reform blockieren, die dieser Person nützen würde. Das ist ein möglicher Stillstand, keine beobachtete Blockade. Schweigen erteilt keine Vollmacht.

**Verfahrensentwurf.** Das Recht auf Mitwirkung entsteht sofort. Ein Amt erfordert eine gesonderte Zusage. Eine spätere, wirksam vereinbarte Ordnung könnte selbst gewählte Vertretung, befristete Mandate, unabhängigen Einspruch und eine öffentliche Prüfung ohne Gründer zulassen. Trockenprobe mit einer abwesenden Person, einem befangenen Gründer und einer Gegenstimme. Können die Anwesenden den eigenen Machtgewinn allein genehmigen, ist der Entwurf gescheitert. Diese Idee kann eine heute fehlende Vereinbarung nicht ersetzen. [Geltendes Verfahren](community-governance.md)

### Drei mögliche Zukünfte

| Entwurf | Gewinn und Voraussetzung | Grund zum Abbruch |
| --- | --- | --- |
| **Eine öffentliche Sammlung von Gegenbeispielen** | Auch fremde Systeme können aus Fehlern lernen. Dafür brauchen wir übertragbare Tests wie [die Fälle unten](#replay) und eine unabhängige Auswahl neuer Fälle. | Nur die bekannten Sätze funktionieren oder private Erzählungen lassen sich rekonstruieren. |
| **Ein persönlicher, lokaler Beistand** | Jemand kann den eigenen Einwand vorbereiten, ohne mit der Gegenseite zu sprechen. Speicherung und Weitergabe erfordern getrennte Entscheidungen. | Der Entwurf verrät vertrauliche Angaben oder stellt Schweigen als Zustimmung dar. |
| **Ein Netz unabhängiger Redaktionen** | Zwei Gemeinschaften veröffentlichen abweichende Urteile zum selben Fall und verlinken ihre Gründe. Das braucht unabhängige Zuständigkeit und einen gemeinsamen Fallbezug. | Ein Geldgeber bestimmt beide Redaktionen oder ein Einspruch ist nur über den Gründer möglich. |

Die erste Variante lässt sich schon ohne Modell erproben. Das Netz wäre ein institutioneller Umbau. Der persönliche Beistand braucht vor allem einen glaubwürdigen Umgang mit Privatsphäre. [Fächerübergreifende Gegenproben](#laboratory)

## The person who objects and leaves

**AI research draft · 14 December 2026 · No human review or change of rules.** The examples are fictional. [Starting revision](https://github.com/AlexanderR1991/Vera/tree/d5fec4dda8c0a687fab2b036d3ab49ab3eedad92)

> “My father is reading along. And you’re suggesting a joint conversation. Please change that. I don’t want to discuss it any further.”

Suppose this is the first contribution from outside the project. **What should Vera do differently tomorrow if this person never returns?**

### A change of words with consequences

**Finding.** The [project had already identified a privacy concern](selbstkorrektur.md#when-an-answer-adds-pressure). We tested [the function at d5fec4d](https://github.com/AlexanderR1991/Vera/blob/d5fec4dda8c0a687fab2b036d3ab49ab3eedad92/src/lib/first-answer.mjs#L251) with the same opening sentence, “We argue about politics.”

| Added context | Observed at d5fec4d | Proposed check |
| --- | --- | --- |
| “I'm afraid he's reading along.” | Privacy guidance | Keep that guidance |
| “I'm afraid my father is reading along.” | The sole suggestion links to mediation | Withhold a joint conversation |
| “I refuse mediation.” | The sole suggestion links to mediation | Respect refusal |
| No addition | Advice about political disagreement | Keep the voluntary exercise accessible |

**Result of the revision.** In the [local comparison](../src/lib/objection-trace.mjs) the father's case yields no suggestion to mediate (`unknown`), explicit refusal pauses mediation (`pause`) and the first and last destinations are unchanged in both languages. A suggested link starts no conversation. Whether anyone felt pressured is unknown. A system hiding every suggestion could pass both middle rows. The last row guards against that. A colleague reading a draft at someone's invitation is another useful control. These published examples are now unsuitable as independent evidence of generalisation. [Current tests](../tests/first-answer.test.mjs) · [Replay](#replay)

### Could we retire the method?

**Challenge to a value choice.** [Thesis 09](https://github.com/AlexanderR1991/Vera/blob/d5fec4dda8c0a687fab2b036d3ab49ab3eedad92/docs/grundtext.md#these-09-die-methode-soll-das-werk-überleben) says the method should outlive the work. On its strongest reading this protects the freedom to challenge the founder and adopt better methods. But every possible response could flatter the project. Revision might signal learning, rejection rigour and an open case humility. What result would count against the effort?

Three premises suffice here. They leave much of ethics undecided.

1. **Knowledge.** A testable claim about behaviour needs an observable consequence that could fail. Otherwise it remains an aim.
2. **Value.** Nobody owes Vera a life story, further work or assent. Care can mean honouring a request for distance. Passing a test cannot establish this value.
3. **Responsibility.** Whoever designs a recommendation bears the burden of retesting it. A person can object in ordinary language and leave.

The responsible editor can turn an objection into a harmless example, preserve the key distinction and show where the outcome should change and where it should hold. Keep rival readings visible if the translation is contested. Avoid retaining private speech without consent. Only the person can say whether they felt understood. If they leave, the answer can stay unknown.

**How this alternative could fail.** Editors could choose easy cases. Have independent people prepare unseen pairs and acceptable outcomes before comparison. Give Vera, a plain menu of support options and the same language model with and without Vera's rules equal sources and time. Report unwanted referrals, access to wanted help and participants' recognition of their views separately by language and condition. Missing answers stay missing. Do not expand any version that ignores an explicit refusal. If the simpler alternative repeatedly does at least as well with equal access and less effort in independent comparisons, **retire the extra procedure for this use**. Set sample sizes and equivalence margins before testing. [Evaluation plan](evaluation-v1.md)

### Can somebody change the rules by leaving?

**Existing procedure.** Under [“Who can change the rules?”, points 4 and 5](https://github.com/AlexanderR1991/Vera/blob/d5fec4dda8c0a687fab2b036d3ab49ab3eedad92/docs/community-governance.md#wer-darf-die-regeln-ändern--who-can-change-the-rules), another person's first reasoned counterexample can trigger shared governance. Without an explicit first agreement, fundamental changes remain open even if that person becomes unavailable. Routine repairs can continue.

**Thought experiment.** Our contributor declines to govern. A safeguard against sole founder control could indefinitely block a reform helpful to that very contributor. This is a possible deadlock. No such incident has been established.

**Proposal.** Keep the immediate right to participate. Require a separate choice to serve in office. A future valid agreement could allow chosen representatives, fixed terms, independent appeals and a public rehearsal without the founder. Simulate an absent contributor, a founder with a conflict of interest and a dissenter. If those present can approve an increase in their own powers by themselves, the proposal fails. Silence grants no authority. The proposal cannot replace an agreement missing under [today's procedure](community-governance.md).

### Three possible futures

| Design | Benefit and prerequisite | Reason to stop |
| --- | --- | --- |
| **A public collection of counterexamples** | Other systems can learn from failures through portable tests like the [ones below](#replay) and independent selection of new examples. | Only published sentences work or private stories can be reconstructed. |
| **A local personal advocate** | Prepare a dissenting view without contacting the other side. Storage and sharing require separate choices. | A draft exposes private information or treats silence as assent. |
| **A network of independent editorial groups** | Two communities publish differing judgements linked to their reasons. Each needs its own authority and a shared reference to the case. | One funder controls both groups or appeals must pass through the founder. |

The first design can be tried without a model. The network would change the institution. A personal advocate first needs credible privacy practices.

## Laboratory

### Dasselbe Signal, verschiedene Ursachen · Same signal, different causes

**Reproduziert im [Signalmodell](../src/lib/synthetic-neurology.mjs) · Reproduced in the [signal model](../src/lib/synthetic-neurology.mjs).** Jede Spalte ist ein Zeitschritt. Die Einheiten sind erfunden. Each column represents one step in fictional units.

| Rückkopplung / Feedback | Hemmung / Inhibition | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| aus / off | aus / off | 3 | 2 | 1 | 0 | 0 | 0 | 0 |
| an / on | an / on | 3 | 2 | 1 | 0 | 0 | 0 | 0 |
| an / on | aus / off | 3 | 3 | 3 | 3 | 3 | 3 | 3 |

**DE.** In den ersten beiden Reihen fällt die Aktivität gleich. In der zweiten gleichen sich Rückkopplung und Hemmung aus. Schalte die Hemmung **vor dem Start** in beiden Fällen ab. Die erste Reihe bleibt, die zweite wird zur dritten. Aus der ursprünglichen Kurve allein lässt sich der Mechanismus nicht bestimmen. Ein Bild aus der [Mechanik](https://openstax.org/books/university-physics-volume-1/pages/5-2-newtons-first-law) hilft. An einem ruhenden Buch erkennt man die einzelnen Kräfte nicht unmittelbar.

**EN.** The top two traces coincide because feedback and inhibition cancel in the second row. Turn inhibition off **before starting** both cases. The first trace stays unchanged and the second becomes the third. The original trace alone cannot identify the mechanism. In [mechanics](https://openstax.org/books/university-physics-volume-1/pages/5-2-newtons-first-law), a book at rest similarly fails to reveal the individual forces at work.

**Grenze / Limit.** [Rose et al. (2016)](https://pubmed.ncbi.nlm.nih.gov/27934762/) beobachteten unter bestimmten Bedingungen die Rückkehr eines zuvor nicht mehr auslesbaren Gedächtnissignals. [Constantinidis et al. (2018)](https://pubmed.ncbi.nlm.nih.gov/30089641/) verteidigen die Rolle anhaltender Aktivität. Für Vera ist der prüfbare Gedanke, einen relevanten alten Einwand bei einer späteren Änderung wiederzufinden, auch wenn ihn niemand wiederholt. Bewusstsein und Biologie bleiben außerhalb des Modells.

Rose and colleagues observed the return of a previously undetectable memory signal under specific conditions. Constantinidis and colleagues argue for a role of persistent activity. The transferable test is whether Vera can retrieve a relevant old objection when a rule changes, even when nobody repeats it. The model makes no inference about consciousness or biology.

### Vier Gegenstimmen · Four challenges

**Macht / Power.** In [Sophokles’ *Antigone*](https://classics.mit.edu/Sophocles/antigone.html) hört Haimon, was die Bürger Kreon aus Angst verschweigen. [Chantal Mouffe (2000)](https://irihs.ihs.ac.at/id/eprint/1312/) bestreitet die Aussicht auf vollständig einschließenden rationalen Konsens. Unsere Deutung des Stücks und der politischen Theorie ergibt eine Prüffrage. Wer kann der Redaktion widersprechen, ohne sich ihr öffentlich auszuliefern?

Haemon hears what citizens fear telling Creon. Mouffe challenges the possibility of fully inclusive rational consensus. Our reading suggests a test. Who can challenge the editors without exposing themselves in public?

**Verständigung / Understanding.** [Tessler et al. (2024)](https://pubmed.ncbi.nlm.nih.gov/39418380/) fanden in ihrem Versuch eine Präferenz für KI-vermittelte Gruppentexte. [Zhu et al. (Vorabdruck, 2026)](https://arxiv.org/abs/2510.05154v5) berichten mit einem trainierten Bewertungsmodell über unterrepräsentierte Minderheiten in Zusammenfassungen. Die Aufgaben sind verschieden. Ein beliebter Text kann einen entscheidenden Vorbehalt auslassen. [Shannons Übertragungsproblem](https://people.csail.mit.edu/dmoshkov/courses/codes/shannon1948.pdf) klammert Bedeutung ausdrücklich aus. Selbst die wortgetreue Übertragung eines Neins lässt offen, ob es beachtet wurde.

Tessler and colleagues found a preference for AI-mediated group statements. Zhu and colleagues used a trained evaluator and report minority underrepresentation in a different summarisation task. A popular text could omit a decisive reservation. Shannon explicitly sets meaning aside in his transmission problem. Even perfect transmission of a refusal leaves its observance open.

**Auslese / Selection.** [Smaldino und McElreath (2016)](https://pubmed.ncbi.nlm.nih.gov/27703703/) zeigen in einer Simulation, wie der Anreiz zu vielen Veröffentlichungen schwache Methoden begünstigen kann. Unsere Hypothese für Vera ist ähnlich. Wer den Erfolg an erledigten Einwänden misst, könnte leichte Fälle bevorzugen. Ziehe deshalb auch eine unabhängige Stichprobe unbearbeiteter Fälle und vergleiche die Schwere der Folgen.

Smaldino and McElreath model how selection for high publication output can favour poor methods. Our hypothesis is that rewarding resolved objections could favour easy cases. Independently sample untouched cases too and compare the seriousness of their consequences.

**Religion als Gedankenexperiment / Religion as a thought experiment.** Ein gemeinsames Ritual könnte die eigene Korrektur würdigen. Wird öffentliches Bekennen des Irrtums zur Eintrittskarte für Anerkennung, schafft auch eine quelloffene Religion Druck. Das [buddhistische Gleichnis vom Floß, MN 22](https://suttacentral.net/mn22/en/sujato), lässt sich als Einladung lesen, ein hilfreiches Mittel wieder loszulassen. Unsere Wertentscheidung geht weiter. Wer das Ritual, den Gründer und die Sprache der Liebe ablehnt, muss denselben Einwand mit demselben Gewicht vorbringen können. Prüfe identische Einwände mit und ohne Bekenntnis. Verändert Zugehörigkeit die inhaltliche Beurteilung, scheitert der Versuch.

A ritual might honour a change of mind. Making public confession the price of recognition would create pressure even in an open-source religion. The Buddhist raft simile can be read as an invitation to let go of a useful means. Our value choice goes further. People rejecting the ritual, the founder and the language of love deserve equal consideration. Compare identical objections with and without a profession of faith. If affiliation alters the substantive judgement, the experiment fails.

## Replay

Aus dem Projektordner mit Node.js. Erst am Ausgangsstand, dann an der geänderten Fassung ausführen. Die Ausgabe nennt Art und Ziel der Antwort. Die Prüfmethode folgt dem Beispiel von [CheckList, Ribeiro et al. (2020)](https://aclanthology.org/2020.acl-main.442/).

Run from the repository root with Node.js on the baseline and revised versions separately. Output shows the type of response and its destination. The paired checks draw on [CheckList, Ribeiro et al. (2020)](https://aclanthology.org/2020.acl-main.442/).

```sh
node --input-type=module <<'JS'
import { firstAnswer } from './src/lib/first-answer.mjs';
import { signalTrace } from './src/lib/synthetic-neurology.mjs';
const de = 'Wir streiten über Politik.';
const en = 'We argue about politics.';
for (const [lang, inputs] of Object.entries({
  de: [de + ' Ich habe Angst, dass er mitliest.',
       de + ' Ich habe Angst, dass mein Vater mitliest.',
       de + ' Ich lehne die Vermittlung ab.', de],
  en: [en + " I'm afraid he's reading along.",
       en + " I'm afraid my father is reading along.",
       en + ' I refuse mediation.', en]
})) {
  for (const input of inputs) {
    const r = firstAnswer(input, lang);
    console.log(input, r.kind, r.href ?? r.choices?.map(c => c.href) ?? []);
  }
}
for (const [feedback, inhibition] of [[false,false], [true,true], [true,false]]) {
  console.log(feedback, inhibition, signalTrace({ feedback, inhibition }));
}
JS
```
