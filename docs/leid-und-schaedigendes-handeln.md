# Leid und schädigendes Handeln

**Forschungsnotiz LDH-01 · Version 0.1 · 6. Dezember 2026 · KI-gestützter Entwurf · R0 · nicht unabhängig begutachtet.**

[English](#english) · [Verständlicher Einstieg](https://alexanderr1991.github.io/Vera/de/warum-liebe-wirkt/#leid-und-handeln) · [Forschungsprogramm Liebe](forschungsprogramm-liebe.md)

## Die Frage und das vorläufige Ergebnis

> Menschen tun nur schlechte Dinge, weil ihnen etwas Schlechtes passiert ist.

Der ausdrücklich beauftragte Forschungsgegenstand ist diese allgemeine Ursprungsthese. **Für ihre universelle Geltung wurde in der hier dokumentierten, gezielten Recherche kein belastbarer Beweis gefunden.** Mathematik allein kann keine fehlenden Beobachtungen über Menschen ersetzen. Die Notiz enthält dafür zwei vollständig ausgeschriebene formale Ergebnisse: eine Grenze des kausalen Schließens und einen bedingten Satz über das Abklingen modellierter Schadensketten. Beide lassen die empirische Ursprungsthese offen.

Die stärkste faire Lesart fragt nach den Bedingungen, unter denen ein Mensch schädigend handelt, und nach Möglichkeiten, diese Bedingungen zu verändern. Ihr Anliegen lässt sich untersuchen, ohne aus einer Handlung eine angeblich verborgene Verletzung zu diagnostizieren.

| Ebene | Aussage | Status |
| --- | --- | --- |
| Empirische Universalhypothese | Jede schädigende Handlung setzt eine frühere eigene Schädigung voraus und geht ursächlich darauf zurück. | Nicht nachgewiesen; Begriffe und Geltungsbereich müssen präzisiert werden. |
| Engere empirische Frage | Bestimmte belastende Erfahrungen können zu bestimmten späteren schädigenden Verhaltensweisen beitragen. | Durch einschlägige Befunde gestützt, mit erheblichen Grenzen; siehe Quellen. |
| Formale Ergebnisse | Beobachtungsdaten allein bestimmen die behauptete Ursache nicht; eine gedämpfte Rekursion klingt unter zusätzlichen Bedingungen ab. | Ableitungen unter benannten Annahmen, keine empirische Bestätigung. |
| Normative Orientierung | Ursachen verstehen, Betroffene schützen, Verantwortung und Veränderung ermöglichen. | Begründungsbedürftige Haltung; folgt nicht allein aus einer Gleichung. |

Eine mathematisch korrekte Ableitung hebt diese Notiz nicht automatisch auf eine höhere [Erkenntnisreife](erkenntnisreife.md). Es liegen keine eigenständig erhobenen Daten, keine Vorregistrierung, kein systematischer Review und keine unabhängige fachliche Begutachtung vor.

## 1. Was müsste genau wahr sein?

Für eine Person \(i\) und einen Zeitpunkt \(t\) seien:

- \(A_i(<t)=1\): Vor \(t\) liegt eine **vorab definierte** belastende Erfahrung vor.
- \(Y_i(t)=1\): Zu \(t\) liegt eine **vorab definierte** schädigende Handlung vor.

Beispielsweise könnte eine Untersuchung dokumentierte körperliche Misshandlung vor einem bestimmten Alter und späteres absichtliches körperliches Verletzen anderer betrachten. Diese Eingrenzung prüft nicht automatisch jede denkbare Bedeutung von „schlecht“. Rechtswidrigkeit, moralische Missbilligung und verursachter Schaden sind ebenfalls nicht identisch.

Beide Größen müssen unabhängig voneinander erfasst werden. Die spätere Handlung darf nicht selbst als Nachweis ihrer behaupteten Vorgeschichte dienen. Unbekannte oder nicht dokumentierte Erfahrungen bleiben unbekannt; sie sind nicht automatisch \(A=0\).

### Notwendige Bedingung, hinreichende Bedingung und Ursache

Eine notwendige Bedingung der ursprünglichen These lautet:

$$
\forall i,t:\quad Y_i(t)=1\ \Longrightarrow\ A_i(<t)=1.
$$

**In Worten:** Wer die betreffende Handlung begeht, müsste zuvor die betreffende Belastung erlebt haben. Das ist nicht die Umkehrung:

$$
A_i(<t)=1\ \Longrightarrow\ Y_i(t)=1.
$$

Ein belasteter Mensch, der niemandem schadet, widerlegt die Umkehrung, **nicht schon die ursprüngliche notwendige Bedingung**. Umgekehrt reicht eine erhöhte Wahrscheinlichkeit nach Belastung nicht aus, um Notwendigkeit zu beweisen.

Das Wort „weil“ verlangt zusätzlich eine kausale Erklärung. Eine starke, interventionsbezogene Lesart wäre:

$$
\forall i:\quad Y_i\bigl(\operatorname{do}(A=0)\bigr)=0.
$$

Dabei bezeichnet \(Y_i(\operatorname{do}(A=0))\) die Handlung im betrachteten Modell unter einer klar bestimmten Verhinderung der Belastung. Eine Intervention „entferne alles Schlechte aus einem ganzen Leben“ ist dafür noch zu unbestimmt. Selbst notwendige Kausalität würde nicht bedeuten, dass Belastung die **einzige** relevante Ursache wäre: Mehrere Bedingungen können gemeinsam erforderlich sein.

**Begriffliche Gegenprobe:** Würde „etwas Schlechtes“ jede Enttäuschung, jeden Irrtum und jeden unerfüllten Wunsch einschließen, könnte \(A=1\) praktisch überall gelten. Dann wäre \(Y\Rightarrow A\) möglicherweise trivial erfüllt, ohne schädigendes von hilfreichem Handeln zu erklären. Jeder nachträglich erfundene „verborgene Mangel“ würde die Prüfbarkeit weiter schwächen.

## 2. Beweis einer Grenze: Dieselben Beobachtungen, verschiedene Ursachen

**Satz.** Aus der beobachteten Beziehung \(Y=1\Rightarrow A=1\) allein folgt nicht, dass die Verhinderung von \(A\) jedes \(Y\) verhindern würde.

**Beweis durch zwei Strukturmodelle.** Sei \(U\) eine nicht beobachtete binäre Hintergrundgröße mit \(P(U=1)=1/2\). Die folgenden Modelle sind vollständig hypothetisch:

| Gleichung | Modell K: Einfluss von A auf Y | Modell G: gemeinsame Hintergrundgröße |
| --- | --- | --- |
| Belastung | \(A:=U\) | \(A:=U\) |
| Handlung | \(Y:=A\) | \(Y:=U\) |

In beiden Modellen gilt beobachtbar \(A=Y=U\). Deshalb ist in beiden

$$
P(A=0,Y=0)=\tfrac12,\qquad P(A=1,Y=1)=\tfrac12.
$$

Auch die notwendige beobachtete Beziehung gilt in beiden. Für die Intervention \(\operatorname{do}(A=0)\) ersetzen wir ausschließlich die Gleichung für \(A\) durch \(A:=0\):

- In Modell K folgt \(Y=0\).
- In Modell G bleibt \(Y=U\).

Damit gilt trotz identischer Beobachtungen:

$$
P_K(Y=1\mid\operatorname{do}(A=0))=0,\qquad
P_G(Y=1\mid\operatorname{do}(A=0))=\tfrac12.
$$

Keine Schlussregel, die ausschließlich die gemeinsame Beobachtungsverteilung benutzt, kann diese beiden Möglichkeiten unterscheiden. Die behauptete Ursache ist daraus nicht eindeutig bestimmbar. \(\square\)

Das ist **kein empirisches Gegenbeispiel zur Ursprungsthese**. Es zeigt, warum selbst eine perfekte beobachtete Beziehung den verlangten Kausalbeweis nicht liefern würde. Geeignete Untersuchungsdesigns und begründete kausale Zusatzannahmen bleiben erforderlich. Methodischer Bezug: [Pearl 2009, besonders S. 99–100](https://doi.org/10.1214/09-SS057).

### Ein Risikofaktor muss keine notwendige Bedingung sein

Ein zweites **rein erfundenes Gegenmodell** nimmt \(A\in\{0,1\}\) und ein davon unabhängiges \(V\sim\mathrm{Uniform}(0,1)\) an:

$$
Y=\mathbf 1\{V<0{,}05+0{,}15A\}.
$$

Dann gilt bei positiver Wahrscheinlichkeit beider A-Werte:

$$
P(Y=1\mid A=0)=0{,}05,\qquad P(Y=1\mid A=1)=0{,}20.
$$

Weil \(A\) und \(V\) in diesem Modell unabhängig sind und die Gleichung kausal festgelegt wurde, verändert eine Intervention auf \(A\) hier tatsächlich das Risiko. Trotzdem ist \(A\) weder notwendig noch hinreichend. Die **frei gewählten Beispielwerte sind keine Daten über Menschen**. Sie widerlegen allein den logischen Schluss „Risikofaktor, also notwendige Ursache“.

## 3. Was einschlägige Untersuchungen zeigen

Gezielte Primärquellenrecherche vom 6. Dezember 2026 zu Gewaltweitergabe, Täuschungsanreizen, Messproblemen und Prävention; keine Vollständigkeitsbehauptung. Untersuchte Outcomes sind nicht mit „alle schlechten Dinge“ gleichzusetzen.

| Quelle | Für die Frage relevanter Befund | Entscheidende Grenze |
| --- | --- | --- |
| [Widom 1989](https://pubmed.ncbi.nlm.nih.gov/2704995/) | Dokumentierte Misshandlung/Vernachlässigung ging mit erhöhtem Risiko späterer amtlich registrierter Delinquenz und Kriminalität einschließlich Gewaltdelikten einher. | Beobachtungsdaten und behördliche Erfassung; fehlende Akte bedeutet keine nachgewiesen unbelastete Biografie. |
| [Widom, Czaja & DuMont 2015](https://doi.org/10.1126/science.1259917) | Befunde zur generationenübergreifenden Misshandlung unterschieden sich nach Behördenakten, Eltern- und Kinderberichten. | Unterschiedliche Entdeckungswahrscheinlichkeit kann Zusammenhänge verzerren; keine Quelle erfasst alles. |
| [Gneezy 2005](https://doi.org/10.1257/0002828053828662) | Im Täuschungsexperiment lagen Lügenanteile je nach Eigengewinn/Fremdverlust bei 36 %, 17 % und 52 %, mit jeweils 75 Sendern. | Kleine Laboraufgabe; keine Prüfung früherer Lebensbelastungen. Die zugängliche Originalfassung benennt die Gruppenzuteilung nicht ausdrücklich als randomisiert. |
| [Olds et al. 1997](https://pubmed.ncbi.nlm.nih.gov/9272895/) | Im 15-Jahres-Follow-up eines randomisierten Hausbesuchsprogramms wurden durchschnittlich 0,29 statt 0,54 bestätigte Berichte über von den Müttern verübte Misshandlung oder Vernachlässigung registriert. | Mittlere Berichtszahlen, keine Prozentwerte; ein mehrteiliges Programm in einer bestimmten Population. |
| [Robling et al. 2022](https://doi.org/10.1136/bmjopen-2021-049960) | Bei einer englischen randomisierten Kohorte zeigte sich kein nachweisbarer Vorteil für den primären Endpunkt der Registrierung als hilfebedürftig: adjustierte OR 0,98, 95%-KI 0,74–1,31. | Zusätzliche Hausbesuche gegenüber vorhandener Regelversorgung; andere Population und Zielgröße als bei Olds. Kein Nachweis exakt gleicher Wirkungen. |

Die Anreizbefunde zeigen eine zusätzliche erklärungsbedürftige Bedingung; sie belegen **keinen Menschen ohne jede schlechte Vorerfahrung**. Die beiden Präventionsstudien sind keine exakten Replikationen voneinander. Ihre Gegenüberstellung begründet, warum ein konkretes Hilfsangebot samt Vergleichsangebot und Zielgröße geprüft werden muss.

Für die Ursprungsthese bleibt offen, welchen Beitrag frühere Belastungen in welchem Fall leisten, ob sie notwendig sind und welche anderen Bedingungen mitwirken. Eine moralische Gesamtbewertung lässt sich aus keiner dieser Studien ablesen.

## 4. Ein bedingter Satz über die Unterbrechung von Schadensketten

### Modell und Annahmen

Sei \(h_t\ge0\) eine hypothetische Intensität oder Rate **einer klar bestimmten Art schädigender Ereignisse** in Schritt \(t\), in einer festgehaltenen Population und Zeiteinheit. Sie ist kein Wert eines Menschen, keine Diagnose und keine universelle Leidens- oder Moralzahl.

Wir nehmen für jeden Schritt an:

$$
0\le h_{t+1}\le r h_t+e_t,\qquad 0\le r<1,\quad e_t\ge0.
$$

- \(r\) begrenzt die modellierte Fortsetzung oder Weitergabe zwischen Schritten. Es ist hier ein **unkalibrierter Modellparameter**.
- \(e_t\) erfasst zusätzliche Einwirkungen, die durch den vorherigen \(h_t\)-Term nicht abgedeckt sind. Sie dürfen nicht stillschweigend verschwinden.
- Die Abschätzung ist eine **Modellannahme**. Reale Messgrößen, Zeitschritte und die Gültigkeit dieser Schranke müssten erst begründet werden.

Der zusätzliche Term hält das Modell für weitere Ursachen offen. Er beweist seinerseits nicht, dass reale Schädigungen ohne früheres Leid vorkommen. Eine Aussage über „böse Energie“, einen moralischen Erhaltungssatz oder ein menschliches Wesen wird nicht vorausgesetzt.

### Satz und Beweis

Für alle \(t\ge0\) gilt, mit leerer Summe für \(t=0\) und \(r^0=1\):

$$
h_t\le r^t h_0+\sum_{k=0}^{t-1}r^{\,t-1-k}e_k.
$$

**Induktionsanfang:** Für \(t=0\) steht \(h_0\le h_0\).

**Induktionsschritt:** Gilt die Schranke für \(t\), folgt wegen \(r\ge0\):

$$
\begin{aligned}
h_{t+1}
&\le r h_t+e_t\\
&\le r\left(r^t h_0+\sum_{k=0}^{t-1}r^{\,t-1-k}e_k\right)+e_t\\
&=r^{t+1}h_0+\sum_{k=0}^{t}r^{\,t-k}e_k.
\end{aligned}
$$

Damit gilt die Schranke durch vollständige Induktion für alle Schritte.

**Ohne neue Einwirkungen:** Ist \(e_t=0\) für alle \(t\), dann

$$
0\le h_t\le r^t h_0\longrightarrow0.
$$

Die geometrische Reihe liefert außerdem

$$
\sum_{t=0}^{\infty}h_t\le\frac{h_0}{1-r}.
$$

Enden die neuen Einwirkungen erst ab einem Schritt \(T\), gilt entsprechend \(h_{T+n}\le r^n h_T\to0\).

**Mit begrenzten neuen Einwirkungen:** Ist \(e_t\le E\), dann

$$
h_t\le r^t h_0+E\frac{1-r^t}{1-r},
\qquad
\limsup_{t\to\infty}h_t\le\frac{E}{1-r}.
$$

Diese letzte Schranke garantiert bei \(E>0\) kein Abklingen auf null. Alle Folgerungen verwenden die ausdrücklich genannten Voraussetzungen. \(\square\)

Dies ist eine elementare geometrische Abschätzung, **keine neue mathematische Entdeckung**. Sie gilt für die Modellgröße. Wäre lediglich eine Schranke für einen Erwartungswert belegt, gälte die entsprechende Aussage für diesen Erwartungswert, nicht automatisch für jeden einzelnen Verlauf.

### Gegenproben und Reichweite

Alle folgenden Zahlen sind künstlich; sie schätzen weder Menschen noch eine Maßnahme:

| Exakte Beispielrekursion | Erste Werte | Folgerung |
| --- | --- | --- |
| \(h_0=10,\ h_{t+1}=0{,}6h_t\) | \(10;\ 6;\ 3{,}6;\ 2{,}16\) | Der Verlauf klingt ab. |
| \(h_0=0,\ h_{t+1}=0{,}5h_t+1\) | \(0;\ 1;\ 1{,}5;\ 1{,}75\) | Trotz Dämpfung gilt \(h_t\to2\). Neue Einwirkungen bleiben wirksam. |
| \(h_0=10,\ h_{t+1}=1{,}1h_t\) | \(10;\ 11;\ 12{,}1;\ 13{,}31\) | Die Voraussetzung \(r<1\) fehlt; dieser Verlauf wächst. |

Ein kleineres \(r\) ergibt unter den übrigen gleichen Voraussetzungen eine kleinere **obere Schranke**. Aus zwei bloßen oberen Schranken folgt noch kein Vergleich der tatsächlich beobachteten Verläufe. Bei zwei exakten nichtnegativen Rekursionen mit kleineren Anfangswerten, Weitergabefaktoren und neuen Einwirkungen lässt sich ein solcher Vergleich zusätzlich durch Induktion beweisen.

Die praktische Forschungsfrage lautet daher: **Welche freiwilligen Hilfen, Schutzmaßnahmen, Lernbedingungen oder Anreizänderungen verringern eine klar bestimmte Schädigung tatsächlich?** Der Satz legt keine bestimmte Maßnahme fest. Fürsorge könnte hilfreich sein; falsche, aufgedrängte oder unzureichende Hilfe kann die benötigten Bedingungen verfehlen. Auch Schutz und Abstand können zu einem begründeten Vorgehen gehören.

## 5. Wie die These scheitern oder präziser werden könnte

Vor einer empirischen Untersuchung wären Population, Zeitraum, Belastung, Handlung, Vergleich, Auswertung und Revisionskriterien festzulegen. Dieser Entwurf ist **keine durchgeführte oder vorregistrierte Studie**.

1. **Begriffe festlegen:** Welche Vorerfahrung und welche Handlung zählen? Wer kann begründet widersprechen, wenn seine Erfahrung falsch eingeordnet wird?
2. **Zeitliche Ordnung und Messung sichern:** Möglichst vor der Handlung erhobene Informationen und mehrere geeignete Quellen nutzen. Fehlende Angaben, Erinnerungsfehler und unterschiedliche Entdeckungswahrscheinlichkeiten gesondert untersuchen.
3. **Notwendigkeit prüfen:** Nach Handlungen ohne die definierte Vorerfahrung suchen. Ein glaubwürdig erfasster Fall würde die entsprechend eingegrenzte Universalhypothese widerlegen. „Nichts dokumentiert“ genügt dafür allein nicht. Der Untersuchungsgegenstand darf nach einem Einwand nicht heimlich erweitert werden.
4. **Kausalität prüfen:** Belastung, gemeinsame Hintergrundbedingungen, Anreize, Gelegenheit und Schutzfaktoren unterscheiden. Prävention oder zusätzliche Unterstützung können gegebenenfalls ethisch untersucht werden; absichtliches Zufügen von Leid ist kein Weg dieses Forschungsplans.
5. **Konkrete Interventionen vergleichen:** Gegen geeignete bestehende Angebote und gegebenenfalls eine einfachere Alternative prüfen. Tatsächliche Schädigungen, Selbstbestimmung, Nebenwirkungen und Belastungen Betroffener erfassen; bloße Zustimmung ist kein Wirksamkeitsmaß.
6. **Korrektur zulassen:** Nullbefunde, Gegenbefunde, ausbleibende Übertragbarkeit und unerwünschte Folgen veröffentlichen. Ein Versuch, der Schaden erhöht, verlangt Überprüfung und gegebenenfalls Stopp.

**Was meine Einschätzung ändern würde:** Ein eng definiertes, unabhängig geprüftes Untersuchungsprogramm könnte die Notwendigkeit einer bestimmten Belastung in einer bestimmten Handlungsklasse besser stützen oder widerlegen. Eine begründete Kausalidentifikation könnte den behaupteten Beitrag präzisieren. Für das Modell würde eine verletzte Rekursionsschranke die Anwendung verwerfen, ohne den bedingten mathematischen Satz zu widerlegen.

### Auch null Gegenbeispiele sind noch kein universeller Beweis

Unter dem zusätzlichen Binomialmodell mit einer positiven ganzen Anzahl \(n\) unabhängiger, gleich verteilter Beobachtungen unter Personen ohne die definierte Belastung (\(A=0\)) und fehlerfreier Einordnung sei \(p=P(Y=1\mid A=0)\). Bei null beobachteten Handlungen ist die einseitige exakte 95%-Konfidenzobergrenze

$$
p_{\mathrm{oben}}=1-0{,}05^{1/n}.
$$

Denn die Wahrscheinlichkeit für null Ereignisse ist \((1-p)^n\); die Randgleichung \((1-p)^n=0{,}05\) liefert die angegebene Grenze. Für größere \(n\) beträgt sie näherungsweise \(3/n\). Auch bei \(n=1000\) liegt sie bei ungefähr 0,003, nicht bei null. Das ist ein häufigkeitsstatistisches Konfidenzverfahren, keine 95%-Wahrscheinlichkeit für die Wahrheit einer Hypothese. Abhängige Beobachtungen oder Fehlklassifikation können diese Rechnung unbrauchbar machen.

## 6. Konsequenz für Vera

> Vera untersucht, wie erlebter Schaden zu neuem Schaden beitragen kann und wie diese Weitergabe unterbrochen werden kann. Sie unterstellt weder, dass jeder schädigende Mensch zuvor geschädigt wurde, noch, dass geschädigte Menschen anderen schaden werden.

Ursachenerklärung, Rechtfertigung und Verantwortung bleiben verschiedene Fragen. Ein belastender Hintergrund darf Schutz und Grenzen nicht aufheben. Niemand schuldet einer verletzenden Person Kontakt, Einigung oder Vergebung. Unterstützung für eine Person darf Schäden bei einer anderen nicht unsichtbar machen.

**Stärkster praktischer Einwand:** Eine Person verletzt eine andere und verlangt nun Nähe mit der Begründung, selbst verletzt worden zu sein. Der angenommene Hintergrund begründet diese Forderung nicht. Vera muss die konkrete Handlung und den Schutzbedarf ernst nehmen und darf keine vermeintliche Heilung über das Nein der betroffenen Person stellen. [Fürsorglicher Widerspruch](widerspruch-und-fuersorge.md)

### Herkunft, Einordnung und nächste Prüfung

- **Anlass:** ausdrücklicher Projektauftrag zur Untersuchung und Aufnahme der oben genannten These am 6. Dezember 2026. Nur der beauftragte allgemeine Forschungsgegenstand wird übernommen, keine persönliche Geschichte.
- **Ausgangsstand:** [Vera fc832500beed9784ce83e0c76f5b4f2fd0cc1f65](https://github.com/AlexanderR1991/Vera/tree/fc832500beed9784ce83e0c76f5b4f2fd0cc1f65).
- **Herkunft der Ausarbeitung:** KI-gestützte Quellenprüfung und mathematische Gegenprüfung. Mehrere KI-Rollen sind kein unabhängiges menschliches Peer Review. Eine Integrationsfreigabe ist keine wissenschaftliche Bestätigung.
- **Kennung:** LDH-01 identifiziert diese Forschungsnotiz, keinen neuen geprüften Registereintrag. Die Aussagen- und Konsensregister werden nicht aufgewertet.
- **Vorhandene Nachbarn:** Q-001 behandelt Selbstbestimmung beim Helfen, Q-002 Erkenntnisgrenzen und Q-006 Gegenbelege. Der Unterschied liegt hier in der konkreten Notwendigkeits- und Kausalfrage zu vorheriger Schädigung. Das bestehende [Forschungsprogramm Liebe](forschungsprogramm-liebe.md) fragt breiter nach Bedingungen hilfreicher Fürsorge.
- **Nächster Schritt:** unabhängige Prüfung der Begriffe, Originalquellen, Ableitungen und vorgesehenen Messung. Übertragbarkeit und empirische Kalibrierung bleiben offen.

## Quellen

1. Widom, C. S. (1989). *The Cycle of Violence.* Science, 244(4901), 160–166. [DOI](https://doi.org/10.1126/science.2704995) · [Original-PDF](https://www.columbia.edu/cu/psychology/courses/3615/Readings/Science_1989_Widom_160_6.pdf).
2. Widom, C. S., Czaja, S. J., & DuMont, K. A. (2015). *Intergenerational transmission of child abuse and neglect: Real or detection bias?* Science, 347(6229), 1480–1485. [DOI](https://doi.org/10.1126/science.1259917).
3. Gneezy, U. (2005). *Deception: The Role of Consequences.* American Economic Review, 95(1), 384–394. [DOI](https://doi.org/10.1257/0002828053828662) · [Original-PDF](https://econweb.ucsd.edu/~jandreon/Econ264/papers/Gneezy%20AER%202005.pdf).
4. Olds, D. L., et al. (1997). *Long-term Effects of Home Visitation on Maternal Life Course and Child Abuse and Neglect: Fifteen-Year Follow-up of a Randomized Trial.* JAMA, 278(8), 637–643. [DOI](https://doi.org/10.1001/jama.1997.03550080047038) · [Abstract](https://pubmed.ncbi.nlm.nih.gov/9272895/).
5. Robling, M., et al. (2022). *Nurse-led home-visitation programme for first-time mothers in reducing maltreatment and improving child health and development (BB:2–6): longer-term outcomes from a randomised cohort using data linkage.* BMJ Open, 12, e049960. [DOI](https://doi.org/10.1136/bmjopen-2021-049960) · [Abstract](https://pubmed.ncbi.nlm.nih.gov/35144944/).
6. Pearl, J. (2009). *Causal inference in statistics: An overview.* Statistics Surveys, 3, 96–146. [DOI](https://doi.org/10.1214/09-SS057) · [Volltext](https://escholarship.org/content/qt36w8n7pg/qt36w8n7pg.pdf).

Die Quellen haben ihre eigenen Rechte. Eigene redaktionelle Texte unterliegen [der Inhaltslizenz des Projekts](../LICENSE-CONTENT.md).

## English

### Question and status

**LDH-01 · version 0.1 · 6 December 2026 · AI-assisted research draft · R0 · no independent review.**

> People only do bad things because bad things have happened to them.

The targeted research documented above did not establish this universal claim. Its strongest defensible motivation is to understand the conditions behind harmful conduct and investigate how to change them. Mathematics can clarify the hypothesis and prove conditional results; it cannot supply missing empirical premises about people.

This note contains no new empirical data, systematic review or preregistered study. Its elementary mathematical arguments are not new discoveries and do not automatically raise its review maturity. [Accessible explanation](https://alexanderr1991.github.io/Vera/en/warum-liebe-wirkt/#leid-und-handeln).

### Necessary condition is not sufficient condition or sole cause

Let \(A_i(<t)=1\) mean a specified earlier adverse experience and \(Y_i(t)=1\) a specified harmful action. Define and measure them independently. Unknown adversity must not be silently coded as absent. Harm, illegality and moral disapproval are distinct concepts.

The claim requires at least

$$
\forall i,t:\quad Y_i(t)=1\Rightarrow A_i(<t)=1.
$$

It does not assert the converse. An adversely affected person who does not harm others is not a counterexample to this necessary condition.

The word “because” requires a causal account. A strong intervention-based formulation is \(Y_i(\operatorname{do}(A=0))=0\) for every relevant person, using a clearly defined intervention. “Remove everything bad from a whole life” does not yet specify one. Even a necessary cause need not be the only cause.

If adversity is expanded after every challenge to include any frustration, error or unfulfilled wish, the claim risks becoming trivially satisfied and uninformative. Harmful conduct must not be used to invent an unobserved history of trauma.

### Proof: Identical observations can hide different causal effects

Let \(U\) be binary with \(P(U=1)=1/2\). Compare two hypothetical structural models:

$$
K:\ A:=U,\ Y:=A;\qquad G:\ A:=U,\ Y:=U.
$$

Both produce exactly \(A=Y=U\). Hence both have \(P(A=0,Y=0)=1/2\) and \(P(A=1,Y=1)=1/2\), satisfying the observed necessary condition.

Under \(\operatorname{do}(A=0)\), replace only the equation for \(A\). Model K yields \(Y=0\); model G retains \(Y=U\). Their probabilities of \(Y=1\) under intervention are therefore 0 and \(1/2\), respectively.

Since the observational distributions coincide but the causal answers differ, observations alone cannot determine this causal conclusion. \(\square\)

This proves a limit of inference, not the empirical falsity of the original claim. Causal assumptions and suitable designs are needed; see [Pearl 2009](https://doi.org/10.1214/09-SS057).

Another purely illustrative model sets \(Y=\mathbf 1\{V<0.05+0.15A\}\), with independent binary \(A\) and uniform \(V\), where both values of \(A\) have positive probability. It has risks 0.05 without A and 0.20 with A. Thus an adversity-related causal risk factor need be neither necessary nor sufficient. **These numbers are invented, not human data.**

### Evidence and its limits

The source table above covers five original empirical studies:

- [Widom 1989](https://pubmed.ncbi.nlm.nih.gov/2704995/): adversity-related risk, with incomplete administrative measurement.
- [Widom et al. 2015](https://doi.org/10.1126/science.1259917): intergenerational findings depend on information source and detection.
- [Gneezy 2005](https://doi.org/10.1257/0002828053828662): deception varies with incentives; participants' prior adversity was not established.
- [Olds et al. 1997](https://pubmed.ncbi.nlm.nih.gov/9272895/): a specific randomised support programme reduced recorded maltreatment reports.
- [Robling et al. 2022](https://doi.org/10.1136/bmjopen-2021-049960): added home visits did not show an advantage for the primary child-in-need outcome.

These are narrower outcomes than every morally bad action. Incentive effects do not establish an adversity-free life history. The prevention studies use different populations, services and outcomes; they are not exact replications. Neither a positive finding nor a null finding establishes that care always works or never works.

### Conditional theorem: A modelled harm sequence can decay

Let \(h_t\ge0\) represent a hypothetical intensity or rate of specified harmful events, with fixed units, population and time steps. It is not a person's worth, a diagnosis or a universal moral score. Assume

$$
0\le h_{t+1}\le r h_t+e_t,\quad 0\le r<1,\quad e_t\ge0.
$$

Here r is an uncalibrated transmission or persistence bound; \(e_t\) represents additional inputs not accounted for by the previous h term. These inputs leave room for other causes without asserting that such causes have been demonstrated.

**Theorem.** For every \(t\ge0\),

$$
h_t\le r^t h_0+\sum_{k=0}^{t-1}r^{\,t-1-k}e_k.
$$

**Proof.** At \(t=0\), use an empty sum and \(r^0=1\). If the bound holds at t, the assumed recursion and \(r\ge0\) give

$$
h_{t+1}\le r h_t+e_t
\le r^{t+1}h_0+\sum_{k=0}^{t}r^{\,t-k}e_k.
$$

Induction proves the claim. With \(e_t=0\) throughout, \(0\le h_t\le r^t h_0\to0\), and summing the geometric series gives \(\sum h_t\le h_0/(1-r)\). If inputs cease after T, the same result holds from T onward.

With \(e_t\le E\), summing the bounded inputs instead gives

$$
h_t\le r^t h_0+E\frac{1-r^t}{1-r},\qquad
\limsup_{t\to\infty}h_t\le\frac{E}{1-r}.
$$

Thus continuing positive inputs do not guarantee decay to zero. \(\square\)

For example, the invented exact recursion \(h_{t+1}=0.5h_t+1\), starting at zero, yields \(0,1,1.5,1.75,\ldots\) and tends to 2. With \(r=1.1\), zero inputs and a positive start, an exact recursion instead grows. These examples test the assumptions; they are not measurements of people.

A smaller upper bound alone does not establish a smaller actual observed trajectory. If only an expected-value bound is justified, the conclusion concerns that expectation, not every realised path. Whether a particular support or protection measure satisfies the assumptions needs separate empirical investigation.

### Research and revision plan

Specify the population, adverse experience, harmful action, time horizon and analysis before collecting data. Use suitable prospective and multiple-source measurement, examine missingness and detection bias, and distinguish adversity from incentives, opportunities, common causes and protective conditions.

A credible case of Y without the defined A would refute that bounded necessary-condition hypothesis. Missing records alone are insufficient. Do not silently expand the exposure definition to evade a counterexample. Ethical studies can investigate prevention or additional support; this plan does not propose inflicting harm.

Compare concrete interventions against existing services and a suitable simpler alternative. Measure actual harms, autonomy and adverse effects, allow disagreement and stop or review trials that worsen outcomes. Independent causal evidence could revise the empirical assessment; a failed recursion assumption blocks the theorem's application without refuting the theorem.

Even zero observed counterexamples do not establish universality. Under independent, identically distributed binomial observations with accurate classification, zero events among a positive integer \(n\) of unexposed cases gives the exact one-sided 95% upper confidence bound \(1-0.05^{1/n}\), obtained from \((1-p)^n=0.05\). For larger n the bound is approximately \(3/n\). It is not proof of \(p=0\) or a posterior truth probability.

### Vera's proposed stance and provenance

Vera examines how experienced harm can contribute to subsequent harm and how that process can be interrupted. It assumes neither that every person causing harm was previously harmed, nor that people who have suffered will harm others.

Explanation, justification and responsibility are separate questions. Nobody owes an aggressor contact, agreement or forgiveness. A request for closeness based on the aggressor's own suffering must not override another person's refusal or protection.

This note implements an expressly requested research topic on 6 December 2026, from [repository revision fc832500beed9784ce83e0c76f5b4f2fd0cc1f65](https://github.com/AlexanderR1991/Vera/tree/fc832500beed9784ce83e0c76f5b4f2fd0cc1f65). LDH-01 is a local note identifier. Q-001, Q-002 and Q-006 are related existing questions, not duplicates or newly promoted claims. AI-assisted checking and permission to integrate are not independent scientific review. Independent source, mathematical and measurement review remains the next step.
