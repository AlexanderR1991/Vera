# Wie Vera einen Irrtum bemerken kann

[English](#english) · [Projektarchitektur](architektur.md) · [Mathematik des philosophischen Motors (M-03)](philosophischer-motor-mathematik.md)

[Ein Signal im Ring](#ein-signal-im-ring) · [Die Bausteine im Überblick](#die-bausteine-im-überblick) · [Einwand und Entscheidung](#wo-das-korrekturversprechen-scheitern-kann) · [Vera mathematisch](vera-mathematisch.md)

Eine Person entdeckt einen Fehler in einem Satz, den alle anderen akzeptiert haben. Welche Teile von Vera müssen zusammenspielen, damit sie den Satz anfechten, die Entscheidung wiederfinden und deren Wirkung prüfen kann? Diese Karte ordnet die Funktionen nach ihrem Beitrag. Der betrachtete Ausgangsstand ist [94a9cc6](https://github.com/AlexanderR1991/Vera/tree/94a9cc6c6cc02089b9ce615ccb4b3b6b75e9c5ed).

**Code** bezeichnet eine nachlesbare Rechenvorschrift, **Simulation** ihre Untersuchung an konstruierten Fällen. **Entwurf** bezeichnet eine vorgeschlagene Beziehung oder Prüfung. Ob Menschen von einer Änderung profitieren, braucht eine eigene Beobachtung.

## Ein Signal im Ring

**Alle 24 Knoten bekommen etwas ab. Bekommt jeder gleich viel?** Schalte im [Ringversuch](https://alexanderr1991.github.io/Vera/de/synthetische-neurologie/) die Rückkopplung ein und die Hemmung aus. Vergleiche Schritt 0 und Schritt 23. In der Mitte steht beide Male die Summe 3. Am Anfang liegt sie auf einem einzigen Knoten. Nach 23 Schritten verteilt sie sich auf alle 24.

![Wege in Schritt 23 nach Zahl der langen Sprünge. Bei 0 und 23 gibt es je einen Weg, bei 11 und 12 jeweils 1 352 078. Die gestrichelte Linie zeigt den Durchschnitt.](../public/images/ring-paths.svg)

**So liest du das Bild.** Unten steht die Zahl $k$ der langen Sprünge, links die Zahl $N$ der Wege in Millionen. Jeder Punkt steht hier für einen anderen Zielknoten. Die gestrichelte Linie zeigt den Durchschnitt über alle Knoten. Kleine Zahlen liegen in diesem Maßstab fast auf der Nulllinie. Kein Punkt hat den Wert null.

**Warum 23?** Ein kurzer Sprung führt einen Platz weiter, ein langer sechs. Nach $t$ Schritten mit $k$ langen Sprüngen lautet der Zielknoten

$$
j=(t-k+6k)\bmod 24=(t+5k)\bmod 24.
$$

Fünf und 24 sind teilerfremd. Zwei Sprungzahlen ergeben deshalb genau dann denselben Zielknoten, wenn ihre Differenz ein Vielfaches von 24 ist. Die Werte $k=0,\ldots,t$ erreichen zusammen genau $\min(t+1,24)$ verschiedene Knoten. In Schritt 23 sind es erstmals alle.

**Wie verteilen sich die Wege?** Für die $k$ langen Sprünge gibt es $N=\binom{23}{k}$ Möglichkeiten, ihre Plätze unter den 23 Schritten zu wählen. Jede Folge trägt denselben Anteil $3/2^{23}$. Auf Knoten 23 endet nur der Weg mit lauter kurzen Sprüngen. Auf Knoten 6 enden alle 1 352 078 Wege mit elf langen Sprüngen. Zwischen dem schwächsten und dem stärksten Signal liegt also ein Faktor von über einer Million.

Diese Rechnung gilt für den geschlossenen Ring mit den angegebenen Sprunglängen und der hälftigen Teilung. Die Summe allein verrät die Verteilung nicht. Das ist eine Grenze der Beobachtung an einem mathematischen Modell. Welche Vorgänge in einem Gehirn stattfinden, bleibt hier offen.

[Rechenregel](../src/lib/synthetic-neurology.mjs) · [Knoten einzeln nachprüfen](../tests/synthetic-neurology.test.mjs) · [Ein anderer Informationsverlust bei Einwänden](#wo-das-korrekturversprechen-scheitern-kann)

## Die Bausteine im Überblick

| Bereich | Mathematisches Objekt und Lesart | Stand und Fundstelle |
| --- | --- | --- |
| Architektur und Themenatlas | $Q(v)=D^+(v)\setminus\{v\}$. Folge vom geänderten Satz $v$ den Abhängigkeitskanten zu allen erreichbaren Folgesätzen. Sie kommen auf die Prüfliste. Eine bloße Analogie erzeugt keine solche Kante. | Im öffentlichen Fragenatlas berechnet Vera pro erreichter Frage einen kürzesten Prüfweg. Beim Vergleich zweier Fassungen zählt jeder Weg in seiner eigenen Fassung. Fehlende Verbindungen bleiben eine Grenze. [Prüfregel und Gegenprobe][atlas] · [M-03][motor] |
| Sprache, Bilder und Kunst | $r=(h(b),o,d,t)$ beschreibt vier Felder einer Lesung des Bildes $b$. $h(b)$ ist der SHA-256 der Bildbytes, $o$ die Beobachtung, $d$ die Deutung, $t$ ihre Gegenprobe. Zum selben Bild können mehrere Lesungen entstehen. | Code für Bildentwürfe und ein Prüfblatt für Kunst. Die Felder machen Zuschreibungen überprüfbar. [Bildeingang][bild] · [Kunst][kunst] |
| Metapher und Transfer | $H'=\{h\in H:h(x)=y\}$. Von den möglichen Regeln $H$ bleiben nach einer Beobachtung $(x,y)$ alle mit passender Vorhersage. Zwei Buslinien über dieselbe gesperrte Brücke widerlegen „zwei Wege reichen“. | Simulation mit getrennten Lern- und Transferfällen und expliziten Ausfällen. [Versuch][metapher] |
| Belege und Gegenbelege | $(s,a)\in\{0,1\}^2$. Das erste Bit zeigt, ob mindestens ein Beleg die Aussage stützt, das zweite, ob einer sie angreift. $(1,1)$ hält den Konflikt fest. Eine Kopie ändert keines der Bits. | Code für Veras Selbstauskunft. Die Qualität und Unabhängigkeit einer Quelle sind eigene Fragen. [Selbstauskunft][pol] · [Quellenprüfung][motor] |
| Selbstwissen und nächste Frage | Das Pages-Modell hat sechs zulässige Zustände. Im getrennten Vier-Zustands-Versuch minimiert der nächste Test $t$ den Wert $\max(n_{t,0},n_{t,1})$. Das ist die größere der beiden Anzahlen verbleibender Möglichkeiten. Teilt kein Test die Menge, entfällt die Empfehlung. | Zwei getrennte Simulationen mit verschiedenen Annahmen. [Pages-Modell][self] · [Auswahl des nächsten Tests][next] |
| Prüfgrad, Werte und Freiheit | $u\preceq v\iff\forall i:\,u_i\le v_i$ ordnet Kriterienvektoren nur teilweise. Eine Verbesserung überall ist eindeutig, ein Zielkonflikt kann offen bleiben. Im Richtungsprüfblatt löst ein einziges Nein die Überarbeitung aus. Ein Prüfgrad gilt für eine konkrete Fassung. | Code für Prüfbedingungen, normativ gewählte Kriterien, synthetische Wertprofile. [Pareto-Modell](mathematischer-pruefstand.md) · [Reifegrad][reife] · [Prüfblatt][care] · [M-03][motor] |
| Verständigung | $d(x,y)=\sum_{i=1}^{n}\lvert x_i-y_i\rvert/(4n)$. Das ist der mittlere Abstand von $n$ Antworten, geteilt durch vier. Vergleiche meine Wiedergabe mit deiner Selbstauskunft, dann unsere eigenen Standpunkte. Genaues Wiedergeben und Uneinigkeit sind miteinander vereinbar. | Simulation mit Antworten von 0 bis 4 und angenommener Gleichabständigkeit. [Brückenmodell][bruecke] |
| Einwand, Revision und Dissens | $L_{k+1}=T(L_k,e)$ ist ein partieller Übergang. Ein zulässiges Ereignis $e$ erweitert das bisherige Protokoll $L_k$. Ein Entwurf lässt die Aussageversion bestehen. Für eine Entscheidung prüft der Kern die aktuelle Fassung und verlangt eine externe Freigabe. | Lokaler Entitätskern und menschlich verantwortetes Verfahren. Eine protokollierte Entscheidung allein beantwortet die Wirkungsfrage noch nicht. [Entitätskern][ledger] · [Korrekturverfahren][loop] |
| Schnittstellen und Agenten | Sei $g(r)$ die angegebene Quellengruppe eines Belegs $r$. Für drei Belege aus derselben Gruppe gilt $\#\{g(r_1),g(r_2),g(r_3)\}=1$. Ein vierter Prüfbericht derselben Herkunft schafft keine zweite Quellengruppe. | Code für begrenzte Prüfaufträge und Herkunftsangaben. Tatsächliche Unabhängigkeit braucht eine Untersuchung der Quellen. [Prüfaufträge][agenten] · [Quellenprüfung][motor] |
| Gedächtnis und Zeit | $v\preceq w$ bedeutet, dass $v=w$ oder $v$ ein Vorfahr von $w$ ist. Das Observatorium wählt pro vertretenem UTC-Tag den letzten Stand entlang des ersten Elternteils. Gedächtniseinträge nennen Beobachtungen und Grenzen. Auch ein späterer Stand kann Fähigkeiten verlieren. | Code für historische Stände und Einträge. Eine Änderung an einem Tag kann auch eine frühere Fähigkeit zurücknehmen. [Zeitreihe][zeit] · [Gedächtnis][memory] |
| Fortsetzung, Stopp und Erhalt | $\delta(a,c,1)=\mathrm{pause}$ für alle zulässigen Angaben zu Zugang $a$ und Korrektur $c$. Ein Stopp hat Vorrang. Separat vergleicht die Wiederherstellungsprobe die Commit-IDs und prüft die Git-Objekte der Kopie. | Code für die Auswahl einer Handlung und eine lokale, vorübergehende Wiederherstellungsprobe. [Stoppregel][stopp] · [Wiederherstellung][recovery] |
| Horizont der Fürsorge | Für jede betroffene Rolle, Handlungsmöglichkeit und Ausfallsituation muss ein belegter gerichteter Weg zum Ziel führen. Ein offener Schritt bleibt ungeprüft, ein fehlender Weg blockiert. | Lokale Graphprobe und Vorschlag für die Projektordnung. Der Test prüft die modellierten Wege. [Horizont der Fürsorge](vera-horizont.md) |
| Zugang und Veröffentlichung | $s_\ell\leadsto k_\ell$ und $s_\ell\leadsto d_\ell$, für $\ell\in\{\mathrm{de},\mathrm{en}\}$. Von der Startseite führen vorgegebene Verweise zum Kritiklink und zum lokalen Entwurf. Die öffentliche Prüfung vergleicht zusätzlich die ausgelieferte Revision. | Code für erzeugte HTML-Seiten und einen öffentlichen Abruf mit Revisionsvergleich. Menschliche Verständlichkeit und tatsächlicher Eingang eines Beitrags bleiben gesondert zu prüfen. [Zugangsprüfung][access] · [Veröffentlichung][pages] |

### Welche Programme verwenden eine Datei?

Im lokalen Vera-Checkout nach `npm ci` zeigt `node scripts/vera-import-impact.mjs src/lib/erkenntnis.mjs` für den Stand `HEAD`, welche Dateien das Modul direkt oder über andere Dateien verwenden. Dazu kehrt der Prüfer statische Importkanten um. Importiert B die Datei A und C die Datei B, führt der Prüfweg von A über B nach C. Das erklärt, warum eine Änderung an A für C interessant ist. Ob C tatsächlich ausfällt, lässt sich anschließend ausprobieren. Beim Erkenntnismodul gibt es einen [dokumentierten Ausfallversuch](metaphern-lernen.md#eine-gegenprobe-an-vera-selbst). Der Prüfer durchsucht JavaScript und die Skriptbereiche von Astro-Dateien. Dynamische Ladevorgänge, externe Pakete und erst beim Build erzeugte Dateien liegen außerhalb dieser Karte.

### Wo das Korrekturversprechen scheitern kann

**Welcher Einwand ist offen?** In beiden erfundenen Fällen wurde die Regel eingegrenzt.

| Fall | Beantwortet | Offen | Was eine knappe Übersicht zeigt |
| --- | --- | --- | --- |
| $x$ | A | B | Zwei Einwände, Regel eingegrenzt |
| $y$ | B | A | Zwei Einwände, Regel eingegrenzt |

**Was sich aus einer Zusammenfassung beweisen lässt.** Im Fall $x$ beantwortet eine Entscheidung A, im Fall $y$ beantwortet sie B. Sei $S$ eine Zusammenfassung, die nur Einwandszahl und letzte Entscheidungsart zeigt. In beiden Fällen lautet sie „zwei Einwände, Regel eingegrenzt“. Dann gilt $S(x)=S(y)$, obwohl der offene Einwand verschieden ist. Jede Funktion, die allein diese Zusammenfassung liest, muss für beide Fälle dasselbe Ergebnis liefern. Sie kann also nicht in beiden Fällen den offenen Einwand richtig benennen. Eine erhaltene, lesbare Zuordnung zur konkreten Einwand-ID macht die beiden Fälle unterscheidbar.

**Wann genügt die Kurzfassung?** Eine gesuchte Angabe $T$ lässt sich genau dann aus $S$ rekonstruieren, wenn für alle Fälle $x,y$ gilt

$$
S(x)=S(y)\quad\Longrightarrow\quad T(x)=T(y).
$$

Die Tabelle zeigt, warum diese Bedingung notwendig ist. Sie genügt auch. Ist sie erfüllt, ordnet man jeder vorkommenden Kurzfassung den Wert von $T$ eines beliebigen passenden Falls zu. Alle passenden Fälle liefern denselben Wert. Das begründet, weshalb eine Anzeige für die Frage „Wie viele?“ genügen kann und für „Welche?“ mehr Information braucht. Dieselbe Grenze zeigt sich beim [Klick auf eine Quelle](vera-mathematisch.md#2-was-von-vera-im-denken-bleiben-soll).

**Gedankenexperiment.** Ein Einwand wird gespeichert, danach trifft nie eine Person eine Entscheidung. In jedem endlichen Ausschnitt dieser Geschichte ist der Einwand erhalten. Trotzdem erreicht er nie eine Entscheidung. Dauerhafte Sichtbarkeit und tatsächliche Bearbeitung sind zwei verschiedene Eigenschaften. Dass jemand einen Fork anlegt, könnte außerdem einen anderen Zweck, eine Übersetzung oder ein Experiment ausdrücken. Die Forkzahl verrät nicht, was mit dem Einwand geschah.

**Vorgeschlagene Gegenprobe, noch offen.** Gib Erstlesenden freiwillig zwei gleich schwere Aufgaben in wechselnder, ausgeloster Reihenfolge. In einer Fassung sehen sie Ereignisse chronologisch, in der anderen zusätzlich die Verbindung vom Einwand zur Entscheidung. In jedem Fall gibt es zwei Einwände und eine Entscheidung, die genau einen davon behandelt. Lege die richtige Zuordnung und die Zeitgrenze vorab fest. Erfasse getrennt, wie oft Personen die Entscheidung richtig zuordnen, den offenen Einwand fälschlich als erledigt melden und die Aufgabe abbrechen. Die Hypothese lautet, dass die Verknüpfung die Zuordnung verbessert, ohne häufiger offene Einwände zu verdecken. Bei ausreichender Präzision sprächen ausbleibende Verbesserung oder zusätzliche Fehlabschlüsse gegen sie. Bei zu wenig Beobachtungen bleibt das Ergebnis offen. Eine anschließende Feldprobe müsste eigens verfolgen, ob ein eingereichter Einwand tatsächlich eine begründete Antwort erhält. [Bestehender Evaluationsentwurf][eval]

### Aktenprobe vom 8. November 2026

Ein tatsächlich eingereichter Einwand kann mehrere Punkte enthalten. In [Issue #40](https://github.com/AlexanderR1991/Vera/issues/40) lassen sich zwei davon anhand ihres Wortlauts bis in den Code verfolgen. Der Projektinhaber hatte drei KI-Rollen mit der Kritik beauftragt. Die Fälle im Issue sind Gedankenbeispiele.

| Punkt | Was lässt sich nachprüfen? | Was bleibt offen? |
| --- | --- | --- |
| §2 · Ein alter Prüfvermerk zählt nach Änderung einer Aussage weiter. | Im Ausgangsstand `9f95d428` zählte der Statusbericht vor und nach dem Austausch des Wortlauts jeweils einen simulierten Review. [PR #43](https://github.com/AlexanderR1991/Vera/pull/43) band ihn an Version und Inhalt. Bei der Wiederholung auf `f6614eb` war der Zähler vorher 1 und danach 0. Im späteren Projektobservatorium führt eine reine Wortlautänderung sogar bei gleicher Versionsnummer von 1 auf 0. [Zweiter Anwendungsfall in #53](https://github.com/AlexanderR1991/Vera/pull/53) · [Wiederholbare Tests](../tests/observatory.test.mjs) | Die Prüfung erkennt veraltete Zuordnungen. Die Identität eines Prüfers lässt sich daraus nicht ermitteln. |
| §4 · Eine Person wünscht Live-Untertitel, eine andere widerspricht der dauerhaften Speicherung des Gesprächs. | Beide Varianten liefern dieselben Untertitel. Die Hilfe-Karte auf `f6614eb` erfragte drei Voraussetzungen. Bei identischen Antworten ergab sich für beide Varianten derselbe bedingte Vorschlag. Die vorgeschlagene vierte Frage trennt die erbetene Hilfe von der konkreten Ausführung. [Fall im Navigator prüfen](../tests/navigator.test.mjs) | Das Fallpaar wurde redaktionell konstruiert. Die Erfahrung von Personen, die Untertitel nutzen oder einer Aufzeichnung widersprochen haben, steht aus. |

**Reichweite der Beobachtung.** Bis einschließlich #127 hatten alle 15 öffentlichen Issues denselben eröffnenden Eigentümer-Account und keines einen Kommentar. Die zwei Gesprächskommentare zu den 111 Pull Requests kamen ebenfalls über dieses Konto. Aus dem Konto allein geht die Urheberschaft einer Idee nicht hervor. In diesen Kanälen war kein unabhängig eingereichter Feldfall belegbar. Eine Antwortquote für solche Fälle hat damit keinen Nenner. [Issues](https://github.com/AlexanderR1991/Vera/issues) · [Kommentare in #69](https://github.com/AlexanderR1991/Vera/pull/69)

**Feldprüfung beim nächsten passenden Eingang.** Auswahlregel für eine spätere Auswertung ist der erste nach Veröffentlichung dieser Aktenprobe öffentlich eingereichte Einwand, für den eine Herkunft außerhalb der Projektredaktion nachvollziehbar ist. Für jeden einzelnen Punkt werden Eingang, Link zur begründeten Antwort und gegebenenfalls die geänderte Fassung festgehalten. Beim Ablesen nach 14 Tagen bleibt ein bis dahin unbeantworteter Punkt offen. Erst eine eigene Beobachtung im Folgefall kann etwas über die Wirkung sagen.

**Lesetest zum Ausprobieren.** Zwei erfundene Fälle, je 90 Sekunden. Fallfolge und Reihenfolge der beiden Darstellungen werden getrennt ausgelost. Pro angefangenem Fall gibt es einen entscheidungsbezogenen und einen offenen Punkt. Antworten, falsche Erledigungen, Auslassungen, Zeitabläufe und ausdrücklich erklärte Abbrüche bleiben in der lokal speicherbaren Datei unterscheidbar. Wer das Fenster schließt, hinterlässt keine Datei. Ein Vergleich freiwillig geteilter Dateien muss diesen Ausfall berücksichtigen. Hier liegen noch keine menschlichen Ergebnisdaten vor. [Offline-Datei](../public/studies/einwaende.html)

## English

One person finds a mistake in a claim that everybody else accepts. Which parts of Vera help them challenge it, find the decision and check its effect? This map starts at [revision 94a9cc6](https://github.com/AlexanderR1991/Vera/tree/94a9cc6c6cc02089b9ce615ccb4b3b6b75e9c5ed). **Code** means an inspectable procedure. **Simulation** means testing with constructed cases. A **proposal** still needs to be tried.

### A signal in the ring

**All 24 nodes receive a share. Does each get the same amount?** In the [ring experiment](https://alexanderr1991.github.io/Vera/en/synthetische-neurologie/), turn feedback on and inhibition off. Compare steps 0 and 23. The centre shows 3 both times. The initial pulse sits on one node. By step 23 every node has a share.

![Number of paths by long jumps at step 23. Zero and 23 long jumps give one path each. Eleven and twelve each give 1,352,078. The dashed line marks the mean.](../public/images/ring-paths.svg)

The horizontal axis counts long jumps $k$. The vertical axis counts paths $N$ in millions. At this step each dot represents a different destination. The dashed line shows the mean across nodes. The smallest counts appear almost on the baseline, yet all counts are positive.

A short jump advances one place and a long one six. After $t$ steps with $k$ long jumps, the destination is $j=(t+5k)\bmod 24$. Because 5 and 24 are coprime, two counts of long jumps lead to the same node exactly when their difference is a multiple of 24. Thus $k=0,\ldots,t$ reaches $\min(t+1,24)$ distinct nodes. Step 23 is the first with all 24.

Choosing positions for the long jumps gives $N=\binom{23}{k}$ paths, each carrying $3/2^{23}$. Only the all-short path ends on node 23. All 1,352,078 paths with eleven long jumps end on node 6. The largest signal is over a million times the smallest. A total alone cannot reveal this distribution. The calculation applies to this closed ring with the specified jumps and equal splitting. It provides no biological observation.

[Rule](../src/lib/synthetic-neurology.mjs) · [Check each node](../tests/synthetic-neurology.test.mjs)

### Components at a glance

| Area | Object, interpretation and scope |
| --- | --- |
| Architecture and topics | $Q(v)=D^+(v)\setminus\{v\}$. From a changed premise $v$, follow dependency edges to all reachable consequences and queue them for review. An analogy alone creates no such edge. The public atlas shows one shortest review path per reachable question. Revision comparisons retain paths from each snapshot. Missing links can hide affected questions. [Review rule and example][atlas] · [M-03][motor] |
| Language, images and art | $r=(h(b),o,d,t)$ describes four fields of a reading of image $b$. The SHA-256 hash identifies the image bytes, $o$ is an observation, $d$ an interpretation and $t$ a countertest. The same image can sustain several readings. [Image intake][bild] · [Art worksheet][kunst] |
| Metaphor and transfer | $H'=\{h\in H:h(x)=y\}$. After observation $(x,y)$, keep all candidate rules whose prediction matches it. Two bus routes sharing a closed bridge defeat “two routes suffice”. The simulation tries the remaining rules on new networks. [Transfer experiment][metapher] |
| Competing evidence | $(s,a)\in\{0,1\}^2$. The first bit tracks whether any record supports a claim, the second whether any record challenges it. $(1,1)$ retains both. Duplicating a record changes neither bit. Quality and independence require separate checks. [Entity queries][pol] · [Provenance tests][motor] |
| Self-knowledge and the next test | The Pages model starts with six possible worlds. In a separate four-state simulation, choose a test $t$ minimizing $\max(n_{t,0},n_{t,1})$, the larger count of possibilities remaining after either outcome. If no test splits the set, none is recommended. [Pages model][self] · [Test selection][next] |
| Review, values and agency | $u\preceq v\iff\forall i:\,u_i\le v_i$ partially orders the criteria vectors. An improvement on every criterion is comparable, while trade-offs can remain open. A single “no” on the separate agency worksheet triggers revision. A review grade applies to one version. [Pareto model](mathematischer-pruefstand.md) · [Maturity][reife] · [Agency worksheet][care] · [M-03][motor] |
| Understanding | $d(x,y)=\sum_{i=1}^{n}\lvert x_i-y_i\rvert/(4n)$ is the mean distance between $n$ responses divided by four. Apply it first to my restatement and your self-report, then to our own positions. The simulation assumes equal spacing on a 0–4 scale. [Bridge model][bruecke] |
| Objections and dissent | $L_{k+1}=T(L_k,e)$ is a partial transition. A valid event $e$ extends the ledger $L_k$. A draft preserves the claim version. A decision requires a matching version and external authorization. Its effect in another case remains open. [Local inquiry ledger][ledger] · [Correction procedure][loop] |
| Interfaces and agents | Let $g(r)$ be the declared source group of evidence record $r$. For three records in the same group, $\#\{g(r_1),g(r_2),g(r_3)\}=1$. Another report from that origin adds no source group. Actual independence requires investigating those origins. [Review briefs][agenten] · [Provenance tests][motor] |
| Memory and time | $v\preceq w$ means that $v=w$ or $v$ is an ancestor of $w$. The observatory takes the last first-parent revision in Git order for each represented UTC date. Memory entries record observations and limits. A later revision can remove a capability. [Time series][zeit] · [Memory][memory] |
| Continuing, stopping and recovery | $\delta(a,c,1)=\mathrm{pause}$ for all valid access and correction inputs $a,c$. A stop takes priority. A separate local drill compares the restored commit ID and checks the temporary copy’s Git objects. [Stop rule][stopp] · [Recovery][recovery] |
| Horizon of care | For each affected role, capability and failure scenario, require an evidenced directed path to the goal. Unresolved steps leave a route unverified. A missing route blocks it. The local graph check evaluates the modelled routes. [Horizon of care](vera-horizont.md#english) |
| Access and publication | $s_\ell\leadsto k_\ell$ and $s_\ell\leadsto d_\ell$, for $\ell\in\{\mathrm{de},\mathrm{en}\}$. Links lead from the homepage to the public objection link and to the local drafting route. The public check also compares the served revision. Comprehension and actual submission require further observation. [Access check][access] · [Deployment][pages] |

**Which objection remains open?** Both fictional cases narrow a claim.

| Case | Answered | Open | What a short summary shows |
| --- | --- | --- | --- |
| $x$ | A | B | Two objections, claim narrowed |
| $y$ | B | A | Two objections, claim narrowed |

**What a summary can prove.** In case $x$ a decision answers objection A. In case $y$ it answers B. Let $S$ return only the number of objections and the last decision type. Both summaries say “two objections, claim narrowed”. Thus $S(x)=S(y)$, although the open objection differs. Any function of that summary alone must return the same result for both cases, so it cannot identify the open objection correctly in both. Keeping a readable link to the specific objection ID distinguishes them.

**When is the summary sufficient?** An answer $T$ can be recovered from $S$ exactly when $S(x)=S(y)$ implies $T(x)=T(y)$ for every pair of cases. The table shows why this condition is necessary. For sufficiency, map each observed summary to the value of $T$ for any matching case. All matches agree by assumption. A summary may answer “How many?” while losing the information needed for “Which ones?” [A source click has a similar limitation](vera-mathematisch.md#english).

**Counterexample.** An objection can remain visible indefinitely without anyone deciding it. Every finite prefix of that history preserves the record. The objection still never receives an answer. A fork count cannot distinguish this failure from someone forking a project to translate or experiment.

**Proposed test, still open.** Invite first-time readers to tackle two matched cases in random order. Compare a chronological event list with the same information plus explicit objection-to-decision links. Each case contains two objections and one decision addressing only one of them. Fix the answer key and time limit in advance. Count correct matches, false reports that the other objection was settled, and abandoned tasks separately. The hypothesis predicts better matching without more false closures. A sufficiently precise finding of no improvement or more false closures would count against it. Imprecise results remain open. A separate field test must follow a submitted objection through to a reasoned response. [Evaluation proposal][eval]

### Which programs use a file?

After `npm ci`, run `node scripts/vera-import-impact.mjs src/lib/erkenntnis.mjs` in the checkout. For committed `HEAD`, it follows static local imports in reverse and shows a shortest path from the selected file to each direct or indirect consumer. The scanner reads JavaScript and the script regions of Astro files. A path identifies a candidate for a failure test. Dynamic loading, external packages and generated files are outside its scope.

### Public case audit · 8 November 2026

[Issue #40](https://github.com/AlexanderR1991/Vera/issues/40) is a real submission containing constructed examples. The owner commissioned three AI roles. Two points have different histories.

- **Section 2, stale review.** At `9f95d428` the counter accepted a simulated review even after the statement changed. [PR #43](https://github.com/AlexanderR1991/Vera/pull/43) bound the review to its version and content. On replay at `f6614eb` the matching review counted as one and the stale review as zero. [PR #53](https://github.com/AlexanderR1991/Vera/pull/53) exercised a second consumer, the daily observatory, with changed wording at the same version. Matching content alone cannot authenticate a reviewer.
- **Section 4, requested captions.** One person requests live captions. Another explicitly objects to storing the conversation. Both options supply the captions. At `f6614eb` the help card returned the same conditional proposal for both options given identical answers to its three questions. The proposed fourth question distinguishes the requested support from the means used to provide it. Evaluation by affected people remains open. [Navigator tests](../tests/navigator.test.mjs)

Through #127, all 15 public issues were opened by the owner account and had no comments. Across the 111 pull requests both conversation comments came from the same account. Account identity alone cannot establish intellectual authorship. No independently submitted field case could be verified in those channels, so there is no denominator for an external response rate. For a future prospective audit, take the first eligible publicly submitted objection after publication with verifiable origin outside the editorial project. Record each point, receipt, reasoned response and revision. At 14 days, mark any point still awaiting a response as open. Check consequences in another observed case.

**Try the reading study.** Two fictional cases allow up to 90 seconds each. Case order and presentation order are randomized separately. Each started task contains one addressed point and one open point. Local exports distinguish false closures, omissions, timeouts and explicit withdrawal. Closing the page leaves no file, so comparisons based on voluntarily shared files must account for missing sessions. No human outcome data are reported here. [Offline file with English option](../public/studies/einwaende.html)

[motor]: ../tests/philosophical-motor.test.mjs
[atlas]: fragenatlas.md
[bild]: ../src/lib/vera-bild.mjs
[kunst]: ../src/lib/art-inquiry.mjs
[metapher]: ../src/lib/metapher.mjs
[pol]: ../src/lib/vera-entity.mjs
[self]: vera-selbstmodell.md
[next]: ../src/lib/erkenntnis.mjs
[reife]: ../src/lib/maturity.mjs
[care]: ../src/lib/inquiry-direction.mjs
[bruecke]: ../src/lib/intersubjective.mjs
[ledger]: ../src/lib/entity-core.mjs
[loop]: selbstkorrektur.md
[agenten]: ../scripts/vera-swarm.mjs
[zeit]: ../src/lib/observatory.mjs
[memory]: ../scripts/vera-memory.mjs
[stopp]: ../src/lib/vera-life-drive.mjs
[recovery]: vera-wiederherstellung.md
[access]: ../scripts/check_vera_entry.py
[pages]: ../.github/workflows/pages.yml
[eval]: evaluation-v1.md
