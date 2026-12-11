/**
 * Editorial applications of small, explicitly scoped formal results.
 * All numerical examples below are invented; none are population estimates.
 * Proof status is supplied by the checked Lean build, not by this content file.
 * Sources explain real-world context; they do not prove the Lean statements.
 */
export const publicReasonCards = [
  {
    id: 'migration',
    number: '01',
    topic: { de: 'Migration & Kriminalität', en: 'Migration & crime' },
    title: {
      de: 'Diese Quote sagt nicht, wer die Tat begangen hat.',
      en: 'This rate does not tell you who committed the act.',
    },
    lead: {
      de: 'Wenn manche aus einer Gruppe eine Tat begangen haben und andere nicht, verrät dir die Quote allein nicht, wer dazugehört. Dafür brauchst du Informationen über die Person.',
      en: 'When some people in a group committed an act and others did not, the rate alone does not tell you who did it. That requires information about the individual.',
    },
    example: {
      de: 'Reines Gedankenbeispiel, keine Bevölkerungsdaten: Zwei Personen gehören derselben Gruppe an. In Fall A hat Person 1 eine Tat begangen, Person 2 nicht. In Fall B ist es umgekehrt. Beide Male lautet die Quote: eine von zwei Personen. Über Person 1 ist trotzdem etwas anderes wahr.',
      en: 'A thought experiment, not population data: Two people belong to the same group. In case A, person 1 committed an act and person 2 did not. In case B, the roles are reversed. Both cases have the same rate: one out of two people. Yet something different is true about person 1.',
    },
    formal: {
      de: 'Im Zwei-Personen-Modell gibt es dieselbe Gesamtzahl bei unterschiedlichem Eintrag für Person 1. Deshalb kann eine Funktion, die nur diese Gesamtzahl kennt, ihren Eintrag nicht in jedem Fall richtig bestimmen.',
      en: 'In the two-person model, the same total occurs with different entries for person 1. Therefore, a function given only that total cannot determine this entry correctly in every case.',
    },
    boundary: {
      de: 'Der Beweis widerlegt keine gemessenen Gruppenunterschiede. Er entscheidet auch nicht über geeignete Prävention. Zusätzlich gilt beim Lesen der PKS: Sie erfasst Tatverdächtige; sie ist keine Verurteiltenstatistik.',
      en: 'The proof does not disprove measured differences between groups or decide which prevention measures are appropriate. Also, Germany’s police crime statistics record suspects; they are not a record of convictions.',
    },
    objection: {
      de: 'Aber Gruppenunterschiede können doch für Risiken und Vorbeugung wichtig sein?',
      en: 'But differences between groups can matter for risk and prevention, can’t they?',
    },
    answer: {
      de: 'Ja. Eine begründete Risikoeinschätzung und ein gesicherter Befund über eine bestimmte Person sind verschiedene Aussagen. Das Beispiel prüft nur den Sprung von der Gruppenquote zum sicheren Einzelurteil.',
      en: 'Yes. A justified risk estimate and an established finding about a particular person are different claims. The example only tests the jump from a group rate to a certain individual judgment.',
    },
    revision: {
      de: 'Zusätzliche Belege über die Person können das Einzelurteil ändern. Wenn unser Text so klingt, als seien Gruppenstatistiken grundsätzlich nutzlos, müssen wir ihn korrigieren.',
      en: 'Additional evidence about the person can change the individual finding. If our wording implies that group statistics are generally useless, we must correct it.',
    },
    theorem: { module: 'PublicReason', names: ['aggregate_does_not_determine_individual', 'no_individual_decoder'] },
    sources: [
      {
        title: {
          de: 'Deutscher Bundestag: PKS und die Grenzen einer Tatverdächtigenstatistik',
          en: 'German Bundestag: police statistics and the limits of suspect counts',
        },
        url: 'https://www.bundestag.de/presse/hib/kurzmeldungen-1103418',
      },
    ],
    keywords: 'Migration Kriminalität Gruppenquote Schuld Tatverdacht Statistik Einzelfall migration crime statistics individual guilt',
  },
  {
    id: 'pay-gap',
    number: '02',
    topic: { de: 'Gender Pay Gap', en: 'Gender pay gap' },
    title: {
      de: 'Der Lohnabstand allein verrät dir seine Ursache nicht.',
      en: 'A pay gap alone does not tell you what caused it.',
    },
    lead: {
      de: 'Gleiche sichtbare Löhne können aus unterschiedlichen Regeln entstehen. Wer aus dem Abstand allein schon die Ursache liest, überspringt einen Beweisschritt.',
      en: 'The same observed wages can result from different rules. Inferring the cause from the gap alone skips a step that needs evidence.',
    },
    example: {
      de: 'Erfundenes Lohnmodell: Ein Mann erhält 20, eine Frau 16 Geldeinheiten. In Modell A sind für beide 20 vorgesehen; bei der Frau werden 4 abgezogen. In Modell B sind von Anfang an 20 und 16 vorgesehen, ohne zusätzlichen Abzug. Sichtbar sind beide Male dieselben Löhne.',
      en: 'An invented pay model: A man receives 20 units and a woman receives 16. In model A, both start at 20, but 4 is deducted from the woman’s pay. In model B, the starting amounts are 20 and 16, with no additional deduction. Both models show exactly the same final wages.',
    },
    formal: {
      de: 'Zwei modellierte Lohnregeln ergeben dieselben Auszahlungen 20 und 16. Der direkte Abzug bei der zweiten Person beträgt dabei einmal 4 und einmal 0. Die Auszahlungen allein bestimmen diesen Mechanismus also nicht eindeutig.',
      en: 'Two modelled pay rules produce the same payments of 20 and 16. The direct deduction from the second person is 4 in one model and 0 in the other. The payments alone therefore do not uniquely identify this mechanism.',
    },
    boundary: {
      de: 'Damit ist keine reale Lohnlücke erklärt und keine Diskriminierung widerlegt. Auch unterschiedliche Ausgangslöhne können durch Benachteiligung entstanden sein. Der Beweis untersucht nur den direkten Abzug im kleinen Modell.',
      en: 'This explains no real pay gap and disproves no discrimination. Different starting wages may themselves result from disadvantage. The proof examines only the direct deduction in this small model.',
    },
    objection: {
      de: 'Aber schon die unterschiedlichen Ausgangslöhne können unfair sein. Wird das hier wegdefiniert?',
      en: 'But the different starting wages could already be unfair. Aren’t you defining that problem away?',
    },
    answer: {
      de: 'Dieser Einwand trifft eine echte Grenze. Das zweite Modell ist kein Freispruch. Für die Ursachen brauchen wir weitere Informationen. Destatis unterscheidet deshalb verschiedene Lohnindikatoren und warnt vor ihrer Gleichsetzung mit direkter Verdienstdiskriminierung.',
      en: 'That objection identifies a real limit. The second model is no acquittal. Identifying causes requires more information. Germany’s statistical office therefore distinguishes different pay indicators and cautions against equating them with direct pay discrimination.',
    },
    revision: {
      de: 'Zusätzliche Daten oder ein überzeugendes Ursachenmodell können eine Erklärung stützen. Wir korrigieren diese Kachel, sobald sie Benachteiligung verharmlost oder aus bloßer Unklarheit Entwarnung macht.',
      en: 'Additional data or a convincing causal model can support an explanation. We must correct this card if it minimises disadvantage or presents uncertainty as reassurance.',
    },
    theorem: { module: 'PublicReason', names: ['same_pay_different_direct_deduction', 'no_pay_only_deduction_decoder'] },
    sources: [
      {
        title: {
          de: 'Destatis: Was der Gender Pay Gap aussagt und was er nicht erklärt',
          en: 'Destatis: what the gender pay gap measures and leaves unexplained',
        },
        url: 'https://www.destatis.de/DE/Themen/Arbeit/Verdienste/Verdienste-GenderPayGap/FAQ/_faq-gender-pay-gap.html',
      },
    ],
    keywords: 'Gender Pay Gap Lohnlücke Lohnabstand Frauen Männer Diskriminierung Ursache Kausalität wages discrimination cause',
  },
  {
    id: 'climate',
    number: '03',
    topic: { de: 'Klima & bezahlbares Leben', en: 'Climate & affordability' },
    title: {
      de: 'Wer Klima und Kosten verrechnet, trifft eine Wertentscheidung.',
      en: 'Weighing climate against costs makes a value choice.',
    },
    lead: {
      de: 'Wenn ein Gesamtscore Klimaschutz und Bezahlbarkeit gegeneinander abwägt, muss sichtbar bleiben, welche Priorität er setzt.',
      en: 'When an overall score weighs climate protection against affordability, the priority it chooses must remain visible.',
    },
    example: {
      de: 'Erfundene Modellpunkte, keine Messdaten: Plan A erhält 9 für Klimawirkung und 4 für Bezahlbarkeit. Plan B erhält 4 und 9. Höher heißt in beiden Spalten besser. A gewinnt in einem Punkt, B im anderen. Eine Rangzahl muss die beiden trotzdem ordnen oder gleichsetzen.',
      en: 'Invented model points, not measurements: Plan A scores 9 for climate benefit and 4 for affordability. Plan B scores 4 and 9. Higher is better in both columns. A leads on one criterion and B on the other. A single rank must nevertheless order them or give them a tie.',
    },
    formal: {
      de: 'Im Modell mit zwei Kriterien kann kein Gesamtrang zugleich alle vorhandenen Vergleiche erhalten und jeden zusätzlichen Vergleich vermeiden. Zwei Möglichkeiten können in entgegengesetzten Kriterien besser sein; der Gesamtrang muss sie trotzdem vergleichen.',
      en: 'In the two-criterion model, no total ranking can both retain all existing comparisons and avoid every additional comparison. Two options can lead on opposite criteria, yet the overall rank must still compare them.',
    },
    boundary: {
      de: 'Das beweist weder, dass Klimaschutz immer teurer ist, noch dass jede Maßnahme Verlierer braucht. Die Punkte sind erfunden. Der Satz entscheidet nicht, welche Klimapolitik richtig ist.',
      en: 'This proves neither that climate protection always costs more nor that every policy needs losers. The points are invented. The theorem does not decide which climate policy is right.',
    },
    objection: {
      de: 'Aber wir müssen am Ende entscheiden. Dafür sind Gewichtungen doch sinnvoll?',
      en: 'But we eventually have to decide. Isn’t that what weights are for?',
    },
    answer: {
      de: 'Ja. Eine begründete Gewichtung kann helfen. Sie sollte als Entscheidung erkennbar bleiben. Wer Klimawirkung doppelt zählt, hat dafür einen Grund zu nennen. Derselbe Maßstab gilt für Veras eigene Scores.',
      en: 'Yes. Justified weights can help. They should remain recognisable as a choice. Counting climate benefit twice requires a reason. The same standard applies to Vera’s own scores.',
    },
    revision: {
      de: 'Wenn eine Möglichkeit die andere in beiden Kriterien erreicht oder übertrifft, liegt zwischen diesen beiden kein solcher Zielkonflikt vor. Eine dritte Möglichkeit, die A und B übertrifft, kann die Wahl erleichtern; der ursprüngliche Vergleich A gegen B bleibt unvergleichbar.',
      en: 'If one option matches or exceeds the other on both criteria, there is no such conflict between those two. A third option that exceeds both A and B may make the choice easier; the original comparison between A and B remains incomparable.',
    },
    theorem: { module: 'Pareto', names: ['no_exact_total_score', 'sum_preserves_dominance'] },
    comparison: {
      headers: {
        de: ['Plan', 'Klimawirkung · Modellpunkte', 'Bezahlbarkeit · Modellpunkte'],
        en: ['Plan', 'Climate benefit · model points', 'Affordability · model points'],
      },
      rows: [['A', 9, 4], ['B', 4, 9]],
    },
    sources: [],
    keywords: 'Klima Klimaschutz Bezahlbarkeit Heizen Wohnen Kosten Pareto Zielkonflikt Gewichtung climate affordability trade-off score',
  },
  {
    id: 'speech',
    number: '04',
    topic: { de: 'Meinungsfreiheit & Doppelmoral', en: 'Free speech & double standards' },
    title: {
      de: 'Meinungsfreiheit nur für dein Lager ist eine Sonderregel.',
      en: 'Free speech only for your side is a special privilege.',
    },
    lead: {
      de: 'Wer dieselbe Regel für alle verspricht, muss erklären können, warum ein Lagerwechsel das Ergebnis verändert. Bloße Abneigung ist noch kein anderer Sachverhalt.',
      en: 'Anyone promising the same rule for everyone must explain why switching sides changes the outcome. Dislike alone is not a different set of facts.',
    },
    example: {
      de: 'Erfundenes Forum: Zwei Menschen äußern dieselbe Kritik unter sonst gleichen Umständen. Nach der gewählten Regel zählen Inhalt und Verhalten, nicht das politische Lager. Tauschen wir nur die Lagerzugehörigkeit, darf diese Regel nicht plötzlich anders entscheiden.',
      en: 'An invented forum: Two people express the same criticism under otherwise identical circumstances. The chosen rule considers content and conduct, not political allegiance. Swapping only the allegiance must not suddenly change the decision made by this rule.',
    },
    formal: {
      de: 'Wenn dieselbe Entscheidungsfunktion ausschließlich die zuvor festgelegten relevanten Fakten verwendet und diese Fakten gleich sind, ist auch das Ergebnis gleich. Die Lagerneutralität ist hier eine gewählte Voraussetzung.',
      en: 'If the same decision function uses only the previously specified relevant facts, and those facts are equal, its result is equal too. Independence from political allegiance is a chosen premise here.',
    },
    boundary: {
      de: 'Lean beweist hier keine allgemeine Rechtsauslegung. Drohung, Reichweite, Vorgeschichte oder konkrete Gefährdung können relevante Unterschiede sein. Artikel 5 des Grundgesetzes schützt Meinungsfreiheit und benennt zugleich Schranken.',
      en: 'Lean is not proving a general interpretation of the law. Threats, reach, prior conduct or concrete danger may be relevant differences. Article 5 of Germany’s Basic Law protects freedom of expression and also states limits.',
    },
    objection: {
      de: 'Der gleiche Satz kann in anderem Zusammenhang etwas anderes bewirken. Ist der Lagertausch nicht zu simpel?',
      en: 'The same sentence can have different effects in another context. Isn’t switching sides too simplistic?',
    },
    answer: {
      de: 'Dann gehört dieser Unterschied offen in die relevanten Fakten. Der Test greift nur, wenn alles sonst Relevante gleich bleibt. Wer den Kontext nennt, liefert einen prüfbaren Grund statt einer bloßen Ausnahme für das eigene Lager.',
      en: 'Then that difference belongs explicitly among the relevant facts. The test applies only when everything else that matters stays equal. Naming the context provides a reason others can examine, rather than a bare exception for one’s own side.',
    },
    revision: {
      de: 'Ein übersehener relevanter Unterschied kann eine andere Entscheidung rechtfertigen. Wir ergänzen dann den Maßstab ausdrücklich und prüfen beide Fälle erneut.',
      en: 'An overlooked relevant difference can justify a different decision. We then amend the criterion explicitly and reassess both cases.',
    },
    theorem: { module: 'PublicReason', names: ['same_rule_same_relevant_facts', 'camp_swap_preserves_rule', 'camp_only_rule_changes_answer'] },
    sources: [
      {
        title: { de: 'Grundgesetz, Artikel 5: Meinungsfreiheit und ihre Schranken', en: 'German Basic Law, Article 5: freedom of expression and its limits' },
        url: 'https://www.gesetze-im-internet.de/gg/art_5.html',
      },
    ],
    keywords: 'Meinungsfreiheit Redefreiheit Zensur Moderation Doppelmoral Lager Regeln Freiheit speech censorship moderation double standards',
  },
  {
    id: 'majority',
    number: '05',
    topic: { de: 'Mehrheit & Wahrheit', en: 'Majority & truth' },
    title: {
      de: 'Auch 90 Prozent Zustimmung sind kein Tatsachenbeweis.',
      en: 'Even 90 percent agreement is not proof of a fact.',
    },
    lead: {
      de: 'Eine Abstimmung zeigt, was Menschen wählen oder glauben. Ob eine überprüfbare Behauptung stimmt, braucht eine Verbindung zu Belegen.',
      en: 'A vote shows what people choose or believe. Establishing whether a factual claim is true requires a connection to evidence.',
    },
    example: {
      de: 'Erfundene Umfrage: 90 von 100 Personen sagen, eine neue Buslinie fahre sonntags. Genau dieses Abstimmungsergebnis ist sowohl mit einem Sonntagsfahrplan als auch mit einem Irrtum der Mehrheit vereinbar. Die Stimmen allein zeigen dir den Fahrplan nicht.',
      en: 'An invented poll: 90 out of 100 people say a new bus route runs on Sundays. That exact result is compatible both with a Sunday service and with a mistaken majority. The votes alone do not show you the timetable.',
    },
    formal: {
      de: 'Im Modell kann jede identische Stimmenliste zusammen mit einer wahren oder einer falschen Tatsachenbehauptung auftreten, solange keine zusätzliche Verknüpfung angenommen wird. Deshalb bestimmt die Stimmenliste allein den Wahrheitswert nicht.',
      en: 'In the model, any identical list of votes can occur with a true or a false factual claim, unless an additional connection is assumed. The votes alone therefore do not determine the truth value.',
    },
    boundary: {
      de: 'Das entwertet keine demokratische Entscheidung. Beschlüsse können gemeinsame Regeln schaffen. Auch ein Fachkonsens kann durch unabhängige Belege gut begründet sein. Der Satz richtet sich gegen Zustimmung als alleinigen Wahrheitsbeweis.',
      en: 'This does not invalidate democratic decisions. Decisions can establish shared rules. Expert consensus can also be well supported by independent evidence. The theorem challenges agreement as the sole proof of a fact.',
    },
    objection: {
      de: 'Viele gut informierte Menschen können gemeinsam doch zuverlässiger urteilen als ein Einzelner?',
      en: 'Can’t many well-informed people together judge more reliably than one person?',
    },
    answer: {
      de: 'Ja, unter passenden Annahmen über Wissen, Verlässlichkeit und Abhängigkeiten. Genau diese Annahmen fehlen einer bloßen Stimmenzahl. Hundert Wiederholungen derselben Quelle sind nicht automatisch hundert unabhängige Prüfungen.',
      en: 'Yes, under suitable assumptions about knowledge, reliability and dependence. A vote count alone supplies none of those assumptions. A hundred repetitions of one source are not automatically a hundred independent checks.',
    },
    revision: {
      de: 'Wenn eine überprüfbare Verbindung zwischen den Stimmen und unabhängigen Belegen hinzukommt, berücksichtigen wir sie. Wir korrigieren den Text, falls er begründeten Fachkonsens mit beliebiger Zustimmung gleichsetzt.',
      en: 'If a verifiable connection between the votes and independent evidence is supplied, we take it into account. We must correct the text if it equates well-supported expert consensus with arbitrary agreement.',
    },
    theorem: { module: 'PublicReason', names: ['votes_do_not_determine_truth', 'no_vote_only_truth_decoder'] },
    sources: [],
    keywords: 'Mehrheit Demokratie Abstimmung Wahrheit Konsens Umfrage Experten Belege majority democracy truth consensus votes evidence',
  },
  {
    id: 'ai-choice',
    number: '06',
    topic: { de: 'KI & angebliche Alternativlosigkeit', en: 'AI & claims of no alternative' },
    title: {
      de: '„Optimal“ heißt noch nicht „alternativlos“.',
      en: '“Optimal” does not mean “no alternative”.',
    },
    lead: {
      de: 'Bevor du einer berechneten Entscheidung vertraust: Welche Möglichkeiten durfte das System überhaupt vergleichen? Die beste Auswahl kann auf einer unvollständigen Liste beruhen.',
      en: 'Before trusting a calculated decision, ask which options the system was allowed to compare. The best selection can still come from an incomplete list.',
    },
    example: {
      de: 'Erfundene Kostenwerte: Alle Möglichkeiten erfüllen dasselbe vorgegebene Ziel. Auf der Liste stehen nur 10 und 20. Der echte Auswahlalgorithmus wählt korrekt 10. Ergänzen wir die bisher fehlende Möglichkeit mit Kosten 1, wählt derselbe Algorithmus 1.',
      en: 'Invented costs: Every option meets the same specified goal. The list contains only 10 and 20. The actual selection algorithm correctly chooses 10. Add the previously omitted option costing 1, and the same algorithm chooses 1.',
    },
    formal: {
      de: 'Die vorhandene Auswahlfunktion liefert für die Liste [10, 20] den Wert 10 und für [10, 20, 1] den Wert 1, wenn alle Kandidaten zulässig sind und ihr Wert die Kosten angibt. Das Optimum der ersten Liste ist damit kein Optimum der erweiterten Liste.',
      en: 'The existing selection function returns 10 for [10, 20] and 1 for [10, 20, 1], when every candidate is eligible and its value is its cost. The optimum of the first list is therefore not the optimum of the expanded list.',
    },
    boundary: {
      de: 'Das zeigt eine mögliche Grenze, keinen nachgewiesenen Fehler einer bestimmten KI oder politischen Entscheidung. Manche Verfahren durchsuchen ihren gesamten definierten Lösungsraum. Auch dessen Definition muss zum Problem passen.',
      en: 'This demonstrates a possible limit, not a proven failure of a particular AI or political decision. Some methods search their entire defined solution space. That definition must still fit the problem.',
    },
    objection: {
      de: 'Niemand kann jede denkbare Alternative prüfen. Muss man dann jede Entscheidung aufschieben?',
      en: 'Nobody can examine every imaginable alternative. Does every decision have to be postponed?',
    },
    answer: {
      de: 'Nein. Man kann innerhalb klarer Grenzen entscheiden. Dann lautet die begründete Aussage: die beste der geprüften geeigneten Möglichkeiten nach diesem Maßstab. So bleibt eine später gefundene bessere Alternative zulässig.',
      en: 'No. Decisions can be made within clear limits. The justified claim is then: the best eligible option examined under this criterion. A better option discovered later remains open for consideration.',
    },
    revision: {
      de: 'Eine bessere geeignete Alternative muss die Auswahl ändern dürfen. Ein belegter vollständiger Suchraum kann dagegen einen stärkeren Optimalitätsanspruch rechtfertigen.',
      en: 'A better eligible alternative must be allowed to change the selection. A demonstrably complete search space can, conversely, justify a stronger claim of optimality.',
    },
    theorem: { module: 'PublicReason', names: ['restricted_optimum_misses_better'] },
    sources: [],
    keywords: 'KI Algorithmus alternativlos Optimum Optimierung Alternativen Entscheidung Suchraum AI optimal alternatives search',
  },
];
