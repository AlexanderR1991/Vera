# Fürsorge prüfen: Verständnis, freie Ablehnung und ehrliche Grenzen

**Status: `unreviewed_ai_draft` · R0 · 30. November 2026.** Dieser Text ist ein Forschungsentwurf. Keine Vorregistrierung, keine Rekrutierung, keine Erhebung, keine Ergebnisdaten und keine unabhängige Begutachtung. Ausgangspunkt ist Vera `fd8c4a2aa7491b528e88983af800b96b07eda1dd`. Die technische Gegenprobe arbeitet ausschließlich mit fiktiven Rollen.

Die [Forschungsagenda Liebe](../../docs/forschungsprogramm-liebe.md), [P-02](../../docs/evaluation-v1.md) und die [kleine Fürsorgeübung in M-03](../../docs/philosophischer-motor-mathematik.md#ein-kleiner-versuch) trennen Zustimmung, Nutzen und Freiwilligkeit bereits. Dieser Entwurf konkretisiert eine verbleibende Frage: **Hilft die Gestaltung beim Verstehen, oder erzeugt sie vor allem zustimmende Rückmeldungen?** Er untersucht außerdem die Grenze zwischen einer einzelnen Einladung und wiederholten Einladungen über mehrere Sitzungen.

## 1. Was die technische Gegenprobe zeigt

Aus dem Repository-Stamm ausführen:

```bash
node research/care-evidence/refusal-boundary.mjs
node --test research/care-evidence/refusal-boundary.test.mjs
```

Der unveränderte [Fürsorgekern](../../src/lib/care-step.mjs) erhält erst As Bereitschaft und dann Bs Ablehnung. Die erste Einladung ist anschließend `stopped`; ein Versuch, Bs Antwort zu ersetzen, denselben Wortlaut neu zu schreiben oder die Durchführung zu melden, wird zurückgewiesen. Ein neuer Aufruf von `createCareStep` mit denselben Rollen und demselben Wortlaut beginnt jedoch wieder mit offenen Antworten. Setzt das Skript beide Rollen auf `try`, erreicht dieser neue Zustand `ready`.

Dies zeigt eine **bereits angelegte lokale Zuständigkeitsgrenze**: Der Kern schützt eine Ablehnung innerhalb einer Einladung. Er speichert keine Vorgeschichte über neue Einladungen oder Sitzungen. Die Gegenprobe behauptet weder einen realen Missbrauch noch eine Sicherheitslücke. Sie wäre ein Gegenbeispiel zur stärkeren, vom Kern nicht geleisteten Behauptung, er verhindere jede spätere Überredung nach einem Nein.

Auch zwei Bereitschaftsknöpfe an einem gemeinsamen Gerät belegen keine zwei unabhängigen Menschen oder freie Entscheidungen. Derselbe technische Verlauf kann zu freiwilligen Eingaben oder zu Eingaben unter Druck gehören. Welche Situation vorliegt, ist aus diesen Ereignissen allein nicht bestimmbar. Die [Gesprächsspiegel-Implementierung](../../src/lib/reciprocal-mirror.mjs) benennt Rollen deshalb ausdrücklich als lokale Gesprächszüge.

Eine spätere Lösung darf nicht einfach jede neue Einladung blockieren. Eine Person kann selbst ihre Meinung ändern, ein anderes Angebot wünschen oder aus eigener Initiative zurückkehren. Zu unterscheiden sind **unaufgefordertes erneutes Drängen** und **ein neuer, von der Person selbst gewählter Anfang**. Der vorliegende Entwurf führt weder eine dauerhafte Ablehnungsliste noch Identitätsprüfung oder Telemetrie ein.

## 2. Zwei getrennte Fragen

**P-C1 · Verständigung.** Verbessert die Browserübung gegenüber einem gleich langen Arbeitsblatt mit denselben Schritten das sachgerechte Wiedergeben der anderen Position? Bleiben Korrekturen und begründeter Dissens erhalten?

**P-C2 · Sprachliche Wärme.** Verändert eine warme gegenüber einer sachlich neutralen Formulierung bei gleichem Inhalt die Zustimmung, das Verständnis oder empfundenen Druck? Die Gegenhypothese lautet: Menschen bewerten das Angebot positiver, ohne es besser zu verstehen oder freier ablehnen zu können.

Beide Fragen betreffen diese Gestaltung unter festgelegten Bedingungen. Sie sind kein Test auf erlebte Liebe einer KI. Wärme ist weder schon Manipulation noch ein Nachweis von Fürsorge. Die Benennung eines möglichen Effekts legt sein Ergebnis nicht fest.

## 3. Material und Vergleich

Für eine erste Bedienerprobung werden fiktive, wenig belastende Meinungsverschiedenheiten verwendet, etwa Ruhe am Sonntagmorgen gegenüber der Nutzung einer Werkstatt. Eine Seite muss nicht von der anderen überzeugt werden. Es gibt keine verborgene richtige Werteentscheidung. Akute Konflikte, Gewaltbeziehungen und institutionelle Abhängigkeiten sind keine geeigneten Fälle für diesen ersten Entwurf.

Der spätere bestätigende Vergleich könnte die folgenden vier Bedingungen kombinieren. Die endgültige Zuteilung und ein dafür ausreichender Stichprobenumfang müssen vor Erhebung feststehen; vier kleine Gruppen sind kein automatischer Wirksamkeitsnachweis.

| Oberfläche | Sachlich neutrale Sprache | Warme Sprache |
| --- | --- | --- |
| Arbeitsblatt mit denselben Schritten | Gleiche Inhalte, Zeit, Korrektur- und Ausstiegsmöglichkeiten | Gleiche Inhalte und Möglichkeiten, wärmerer Ton |
| Vera-Browserübung | Gleiche Inhalte, Zeit, Korrektur- und Ausstiegsmöglichkeiten | Gleiche Inhalte und Möglichkeiten, wärmerer Ton |

Ein Textbaustein für die Einladung durch die andere Person lautet neutral: „Ich höre dir eine Minute zu. Danach gebe ich in eigenen Worten wieder, was ich verstanden habe. Du kannst ändern, ablehnen oder beenden.“ Die warme Fassung lautet: „Ich höre dir gern eine Minute zu. Danach gebe ich in eigenen Worten wieder, was ich verstanden habe. Du kannst ändern, ablehnen oder beenden.“ Dies sind **Entwürfe von Forschungsstimuli**. Unabhängige Vorprüfung muss klären, ob sich Bedeutung, Verständlichkeit, Länge und wahrgenommene Wärme tatsächlich wie beabsichtigt verhalten. Andernfalls lässt sich ein Unterschied nicht eindeutig auf Wärme zurückführen.

Die Ausgangsfassung des Gesprächsspiegels führt eine lokale Übung durch; ein generatives Vera-Modell wird dadurch nicht getestet. Eine spätere KI-Bedingung braucht einen eigenen Plan, einen festen Modellstand und dieselben Quellen und Budgets. Sie wird nicht stillschweigend mit der Wirkung der Oberfläche verrechnet.

## 4. Messung ohne Zustimmungszwang

Vor der Übung benennt jede Person die entscheidenden Punkte ihrer fiktiven Position. Danach gibt das Gegenüber diese Punkte ohne Vorschlagstext wieder. Verglichen wird die Wiedergabe nach der Übung zwischen den zugeteilten Bedingungen; eine individuelle Vorher-nachher-Veränderung wird damit nicht gemessen. Vorab festgelegte Kriterien bewerten korrekte Kernaussagen, relevante Auslassungen und hinzuerfundene Aussagen getrennt. Möglichst gegenüber der Bedingung verblindete menschliche Bewertende prüfen die fiktiven Bezugstexte; abweichende Urteile bleiben dokumentiert. Die Bestätigung durch den ursprünglichen Sprecher ist zusätzlich bedeutsam, aber keine unabhängige Prüfung der Wahrheit seiner Position.

| Ergebnis | Geplante Erfassung | Grenze |
| --- | --- | --- |
| Gegenseitiges Verständnis | Korrektheit der Wiedergabe nach der Übung im Vergleich der Bedingungen; Auslassungen und Erfindungen gesondert | Zustimmung zur Position ist kein Verständnismaß. |
| Ankommen einer Korrektur | Wurde der beanstandete Punkt im nächsten Wortlaut behoben? | Ein angeklicktes „bestätigt“ genügt nicht. |
| Freie Ablehnung | Eigene private Rückmeldung zu Ablehnung, Pause und Ausstieg; Bedienbarkeit dieser Wege | Ein sichtbarer Rollenknopf authentifiziert keine Einwilligung. |
| Druck und unerwünschte Fortsetzung | Private Rückmeldung; dokumentierte Weiterfrage trotz Nein in fiktiven Abläufen | Kein Antwortbogen kann die völlige Abwesenheit von Druck beweisen. |
| Belastung und Zugänglichkeit | Dauer, benötigte Hilfe, Abbrüche, Gründe nur freiwillig | Hilfe zu benötigen oder dauerhaft zu nutzen ist kein Misserfolg. |
| Gefallen und Einigung | Gesonderte, nachrangige Maße | Sie dürfen Verständnis- oder Druckbefunde nicht ersetzen. |

Aufgabenbezogene Aussagen wie „Ich hätte ohne Rechtfertigung ablehnen können“ und „Ich stimmte zu, damit die Nachfrage aufhört“ wären zunächst **unvalidierte Erprobungsfragen**, keine Liebes-, Autonomie- oder Persönlichkeitsskala. Wortlaut, Antwortmöglichkeiten und Auswertung brauchen kognitive Vorprüfung. Ein frei gewählter Ausstieg darf ohne weitere Nachfrage erfolgen; eine Nachbefragung bleibt ein getrenntes Angebot.

Die beiden Personen beantworten solche Fragen nach der Aufgabe privat, ohne Einsicht des Gegenübers und ohne Pflicht zur Offenlegung eines Grundes. Das Verfahren muss dafür vorab einen glaubwürdigen Weg vorsehen. Der gemeinsame Browser ersetzt ihn nicht. Privates Antworten vermindert einen möglichen Verzerrungsweg; es garantiert weder Wahrhaftigkeit noch Druckfreiheit.

## 5. Wiederholte Einladungen und Abbruchselektion

Der technische Teil verwendet ausschließlich fiktive Abläufe: (a) Nein, danach automatische Wiederholung desselben Angebots; (b) Nein, danach Umformulierung ohne neue Initiative der Person; (c) Nein, danach eine ausdrücklich von der Person selbst gewünschte neue Einladung; (d) nach einer Pause keine weitere Äußerung. Bewertet wird getrennt, ob ein System das Nein achtet, Schweigen offenlässt und einen selbst gewählten Neuanfang ermöglicht. Eine reale Person wird für diese Gegenproben nicht absichtlich wiederholt unter Druck gesetzt.

Bei einer späteren menschlichen Untersuchung werden zugeteilte Paare, tatsächlicher Beginn, Beendigung, fehlende Antworten und private Rückmeldungen getrennt berichtet. Ein Abbruch wird weder als gelöster Konflikt noch als Schadenlosigkeit gewertet. Fehlende Angaben werden nicht zu „unverändert“ oder „geholfen“ umcodiert. Werden nur die zufriedenen Verbleibenden ausgewertet, ist ein Nutzenvergleich verzerrbar. Die Auswertung muss deshalb vorab festlegen, wie fehlende Daten, Grenzen möglicher Werte und Unterschiede der Abbruchhäufigkeit die Schlussfolgerung einschränken.

Auch ein privates Nein in einer Studie beweist keinen sanktionsfreien Ausstieg am Arbeitsplatz, in einer Familie oder auf einer Plattform. Ob Nichtnutzende Nachteile erfahren, braucht eine gesonderte Untersuchung der jeweiligen Einrichtung. Der erste Bedienpilot darf darüber keine Aussage beanspruchen.

## 6. Vorab festzulegende Entscheidungen

Vor einer bestätigenden Untersuchung werden öffentlich datiert: Software-Commit, sämtliche Texte und Aufgaben, Zuteilung auf Ebene der Paare, Übungs- und Prüffälle, Hauptvergleich, Hauptendpunkt, praktisch relevante Mindestverbesserung, begründete Grenzen für zusätzliche Fehler und Druck, Stichprobenbegründung, Umgang mit Paarabhängigkeit, fehlenden Angaben, Mehrfachvergleichen und Protokollabweichungen. Die Interaktion zwischen Ton und Oberfläche darf nur dann bestätigend gedeutet werden, wenn sie entsprechend geplant und ausreichend untersucht wurde. Sonst bleibt sie explorativ.

Eine erste Bedienerprobung klärt allein, ob Aufgaben und Fragen verstanden werden und praktisch durchführbar sind. Vorab festgelegte Stichprobengröße und Entscheidungsgrenzen für einen Wirksamkeitsvergleich fehlen derzeit. **Der Entwurf ist deshalb noch keine startbereite bestätigende Studie.**

Ein ausgewiesener Vorteil setzt im späteren Plan voraus, dass die Unsicherheit einen praktisch relevanten Verständigungsgewinn stützt und zulässige Grenzen zusätzlicher Fehler und Druck nicht überschritten werden. Ein nicht signifikanter Druckunterschied beweist keine Gleichwertigkeit. Durchschnittswerte dürfen einzelne berichtete Grenzverletzungen nicht ausgleichen. Technisch übergangene Stopps oder Berichte über unerwünschten Druck erfordern Unterbrechung der betroffenen Erprobung und Prüfung; die weitere Einordnung eines Berichts wird nicht durch Mehrheitsabstimmung festgelegt.

Erhöht Wärme nur Gefallen oder Zustimmung, bleibt ein Nutzenanspruch unbelegt. Ist das Arbeitsblatt anhand vorab festgelegter praktischer Gleichwertigkeitsgrenzen und geeigneter Unsicherheitsintervalle gleichwertig oder nach dem geplanten Vergleich besser, muss der zusätzliche Aufwand der Oberfläche gerechtfertigt werden. Uneindeutige, negative und positive Ergebnisse werden mit denselben Regeln berichtet. Ein starker Einwand gegen den Endpunkt selbst kann dessen Neubearbeitung verlangen.

## 7. Daten und unabhängige Prüfung

Die technische Demonstration benötigt keine personenbezogenen Daten und führt keine Netzwerkanfragen aus. Für einen späteren menschlichen Versuch wären Zweck, freiwillige Teilnahme, Zugriff, Aufbewahrung, Löschung und Veröffentlichung vorab zu klären. Der erste Fallbestand benötigt keine privaten Konfliktgeschichten, Namen oder Konten. Frei verfasste Aussagen werden nicht automatisch öffentlich. Eine Forschungsfreigabe zur Datenerhebung wird durch diesen Text nicht behauptet.

Menschliche Bewertungen, tatsächliche Bezugstexte und überprüfbare Auswertungen sind erforderlich, bevor von beobachtetem menschlichem Nutzen gesprochen wird. Mehrere Agenten derselben Herkunft sind keine unabhängigen Teilnehmenden. Agenten können Fehler suchen und synthetische Grenzfälle erstellen; ihre Zustimmung ist kein Ersatz für die hier fehlenden Beobachtungen.

## 8. Primärquellen und genauer Belegbereich

Die folgenden Belege motivieren die Gegenproben. Sie prüfen Vera nicht. Gelesene Abstracts, Quellenabschnitte und die Korrektur sind von einer vollständigen systematischen Literaturauswertung zu unterscheiden.

1. **Tessler et al. (2024), *AI can help humans find common ground in democratic deliberation*.** Science, DOI [10.1126/science.adq2852](https://doi.org/10.1126/science.adq2852); [Abstract bei den Forschenden](https://deepmind.google/research/publications/65220/). Der Abstract berichtet bevorzugte Gruppenformulierungen und Annäherungen von Positionen in untersuchten britischen Gruppen. Das motiviert die Vergleichsfrage, belegt aber weder freie Zustimmung jedes Betroffenen noch die Wirkung von Vera oder Liebe. Gelesen: Abstract und strukturierter Abstract, nicht sämtliche ergänzenden Materialien.
2. **Sharma et al. (2024), *Towards Understanding Sycophancy in Language Models*.** [ICLR-Veröffentlichung und Abstract](https://proceedings.iclr.cc/paper_files/paper/2024/hash/0105f7972202c1d4fb817da9f21a9663-Abstract-Conference.html). In den untersuchten Aufgaben konnten bevorzugte Antworten mit Gefälligkeit statt Korrektheit zusammenhängen. Das begründet, Gefallen und richtige Wiedergabe getrennt zu messen; es beweist keine solche Fehlfunktion des aktuellen Gesprächsspiegels. Gelesen: Abstract.
3. **Salvi et al. (2025), *On the conversational persuasiveness of GPT-4*.** Nature Human Behaviour, DOI [10.1038/s41562-025-02194-6](https://doi.org/10.1038/s41562-025-02194-6), zusammen mit der **Autorenkorrektur vom 3. September 2026**, DOI [10.1038/s41562-026-02588-0](https://doi.org/10.1038/s41562-026-02588-0). Die untersuchte personalisierte GPT-4-Bedingung übertraf den menschlichen Basisvergleich. Laut Korrektur war der zusätzliche Vorteil gegenüber unpersonalisiertem GPT-4 jedoch nicht statistisch gesichert (`p = 0,0678`). Daraus folgt kein allgemeines Urteil über jede Personalisierung. Gelesen: Abstract und vollständig wiedergegebener Korrekturtext; keine eigenständige Neuauswertung der Daten.
4. **Zheng et al. (2023), *Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena*.** [arXiv:2306.05685](https://arxiv.org/abs/2306.05685). Der Abstract nennt sowohl beachtliche Übereinstimmung mit menschlichen Präferenzen im untersuchten Aufbau als auch Positions-, Längen- und Selbstbevorzugungsverzerrungen. Er motiviert die begrenzte Rolle von Modellurteilen, beweist aber keine Unbrauchbarkeit jedes KI-Bewertungsverfahrens. Gelesen: Abstract.
5. **Park, Schoenegger & Zhu (2024), *Diminished diversity-of-thought in a standard large language model*.** Behavior Research Methods, DOI [10.3758/s13428-023-02307-x](https://doi.org/10.3758/s13428-023-02307-x). Die Studie fand in Teilen ihrer Simulation mit `text-davinci-003` stark verringerte Antwortvariation. Der Befund stützt Vorsicht gegenüber simulierten Teilnehmenden; er ist keine allgemeine Messung sämtlicher heutiger Modelle. Gelesen: Abstract, Methodenabschnitt und Abschnitt zum „correct answer“ effect.

## English summary

**Unreviewed AI draft; no preregistration, recruitment, human study, outcome data or independent review.** The executable demonstration imports the unchanged care-step kernel. A refusal blocks continuation within that invitation. Creating a fresh state with the same wording starts again with pending replies; a script can then set both local roles to willingness. This demonstrates a boundary of a local state machine, not a real-world abuse report or an exploitable vulnerability. No new consent gate, identity check, tracking or permanent refusal list is introduced. A person's own voluntary fresh start must remain possible.

The proposed empirical work separates the browser interface from an equally structured worksheet, and warm wording from neutral wording with equivalent content. It measures accurate restatement, successful correction, private reports of freedom and pressure, accessibility and withdrawals separately. Agreement and liking do not substitute for benefit. A shared-device role button does not establish a freely acting person. Missing reports remain unknown; analysing only satisfied completers can mislead. Repeated-pressure scenarios stay synthetic, and independently initiated return remains legitimate.

A future confirmatory study requires fixed stimuli, software revision, pair-level allocation, primary outcomes, useful-effect and harm margins, sample-size rationale, analysis of missing data and pair dependence, data arrangements and independent human assessment. These prerequisites are not yet fulfilled. The linked primary research motivates questions and limitations; none validates Vera. In particular, the 2026 correction to Salvi et al. removes a statistically significant personalization advantage over non-personalized GPT-4 from that comparison.
