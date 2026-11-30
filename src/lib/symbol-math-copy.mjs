// Original editorial wording: CC BY-SA 4.0. English is a translation draft.
import {binaryWord, hammingDistance} from './symbol-math.mjs';

export function patternLabel(value, current, reference, t) {
  const labels = [`ID ${value}: ${binaryWord(value)}`];
  if (value === current) labels.push(t.current);
  if (value === reference) labels.push(t.reference);
  if (hammingDistance(value, current) === 1) labels.push(t.neighbour);
  return labels.join('; ');
}

export const copy = {
  de: {
    kicker: 'WERKSTATT 01 · ESOTERIK & MATHEMATIK',
    title: 'Vom Symbol', emphasis: 'zur prüfbaren Frage.',
    lead: 'Welche Struktur steckt in einer alten Idee? Hier kannst du Symbole übersetzen, Zustände vergleichen und Vorhersagen gegen ein Zufallsmodell prüfen.',
    principle: 'Esoterik kann Fragen anregen. Mathematik macht Annahmen präzise. Beobachtungen prüfen, ob das Modell zur Welt passt.',
    horizon: 'Zum Horizontmodell', method: 'Zur Methode',
    nav: ['Symbol → Modell', 'I Ging → Binärraum', 'Vorhersage → Zufallsmodell'],
    kinds: [
      ['Analogie', 'Eine Ähnlichkeit hilft beim Denken. Sie ist noch keine Erklärung.'],
      ['Formale Aussage', 'Eine Folgerung gilt unter benannten Definitionen und Annahmen.'],
      ['Empirische Hypothese', 'Eine Aussage über die Welt braucht geeignete Beobachtungen und Gegenprüfungen.']
    ],
    nojs: 'Die Erklärungen und alle 64 Muster sind ohne JavaScript lesbar. Bearbeiten, Rechnen und Exportieren benötigen JavaScript. Eingaben werden weder übertragen noch automatisch gespeichert; ein Neuladen verwirft sie.',
    privacy: 'Alles rechnet in deinem Browser. Es gibt keine Übertragung und keine automatische Speicherung. Exportiere dein Prüfblatt, bevor du die Seite verlässt.',
    editorTitle: 'Gib der Idee eine Form.',
    editorIntro: 'Beginne mit einem Beispiel und ändere es. Der Editor ordnet deine Angaben; er bewertet weder ihre Wahrheit noch ihre mathematische Gültigkeit. Alle Beispiele sind Arbeitsentwürfe, keine Befunde.',
    example: 'Beispiel auswählen', load: 'Beispiel laden (ersetzt die Felder)',
    type: 'Welche Art von Aussage untersuchst du?',
    typeOptions: [['analogy', 'Analogie / Deutung'], ['formal', 'Formale Aussage'], ['empirical', 'Empirische Hypothese']],
    fields: [
      ['symbol', 'Symbol oder Ausgangsidee'], ['meaning', 'Welche Bedeutung oder Behauptung meinst du genau?'],
      ['variables', 'Größen, Einheiten und Definitionen'], ['rule', 'Beziehung / Formel – zusätzlich in Worten'],
      ['prediction', 'Vorhersage oder formale Folgerung'], ['alternative', 'Gegenmodell oder fehlende Verbindung'],
      ['test', 'Prüfung / Beweisidee und ihre Annahmen'], ['revision', 'Was würde dich zur Korrektur bewegen?'],
      ['source', 'Herkunft / Quellen und offene Lücken']
    ],
    fieldHint: 'Fülle alle Felder aus. Eine offene Lücke darf ausdrücklich „unbekannt“ heißen. Formeln bleiben Text und werden nicht ausgeführt.',
    preview: 'Prüfblatt erstellen', downloadJson: 'JSON herunterladen', downloadText: 'Text herunterladen',
    worksheetTitle: 'Dein Prüfblatt', draft: 'Ungeprüfter Entwurf · keine Vorregistrierung',
    worksheetHint: 'Ein Download und die Uhrzeit deines Geräts belegen keine Vorregistrierung. Für einen bestätigenden Versuch muss der Plan vor Einsicht in die Ergebnisse unabhängig dokumentiert werden.',
    created: 'Erstellt nach Geräteuhr (unbestätigt)', changed: 'Geändert: Prüfblatt neu erstellen, damit der Export deine aktuellen Angaben enthält.',
    missingField: 'Hier fehlt eine Angabe: ',
    ready: 'Prüfblatt erstellt. Inhalt und Zeitstempel bleiben ungeprüft.', invalid: 'Bitte fülle alle Felder aus und prüfe die Eingaben.',
    binaryTitle: 'Sechs Linien. 64 Möglichkeiten.',
    binaryIntro: 'Die durchgezogene und die geteilte Linie lassen sich hier als 1 und 0 codieren. Sechs unabhängige Stellen ergeben 2⁶ = 64 mögliche Muster. „Unabhängig“ meint hier: Jede Stelle kann frei gewählt werden; es ist keine Aussage über reale Ziehungen.',
    convention: 'Unsere Konvention: Linie 1 liegt unten und zählt 2⁰. Das Binärwort liest sich als Linie 6 bis Linie 1. Die IDs 0–63 sind Rechenadressen, keine traditionellen King-Wen-Nummern.',
    line: 'Linie', solid: 'durchgezogen', broken: 'geteilt', toggle: 'umschalten',
    current: 'Aktuelles Muster', reference: 'Vergleichsmuster', distance: 'Linien unterscheiden sich',
    pin: 'Aktuelles Muster als Vergleich merken', invert: 'Alle Linien umkehren', reset: 'Ausgangsbeispiel herstellen',
    address: 'Binäre Adresse', decimal: 'Dezimale ID', neighbours: 'Nachbarn mit genau einem Linienwechsel',
    mapTitle: 'Alle Zustände im Überblick', mapHint: 'Wähle ein Muster. Goldener Rahmen: aktuell (A). Gestrichelter Rahmen: Vergleich (V). Ein Punkt markiert die sechs Nachbarn mit einem Linienwechsel. Die Anordnung in Reihen und Spalten stellt keine Abstände dar.',
    currentShort: 'A', referenceShort: 'V', neighbour: 'ein Linienwechsel entfernt',
    formal: 'Was hier folgt', formalText: 'd(x,y) zählt die verschiedenen Linien. Jedes Muster hat genau sechs Nachbarn im Abstand 1. Das ist die Struktur eines sechsdimensionalen Würfelgraphen – keine räumliche sechste Dimension.',
    boundary: 'Was offen bleibt', boundaryText: 'Diese eindeutige Codierung beweist keine Orakelwirkung. Bedeutung, traditionelle Deutung und die Wahrscheinlichkeit eines realen Ziehverfahrens sind zusätzliche Fragen. Das Werkzeug bildet nur die binären Linienmuster ab.',
    statsTitle: 'Wie überraschend sind die Treffer?',
    statsIntro: 'Untersuche eine vorab präzise festgelegte Vorhersage mit zwei Ausgängen: Treffer oder kein Treffer. Das Werkzeug berechnet einen einseitigen Binomialtest auf mehr Treffer als im angegebenen Grundmodell erwartet.',
    sample: 'Fiktives Rechenbeispiel · 15 Treffer bei 20 Versuchen, Grundchance 0,5.',
    custom: 'Eigene Eingabe · Daten und Annahmen ungeprüft.',
    statLabels: ['Versuche n (1–10.000)', 'Treffer k (0–n)', 'Grundchance p₀ (größer als 0 und kleiner als 1)', 'Geplante Tests m (1–1.000.000)'],
    statHelp: 'p₀ ist die vorher begründete Trefferchance des Grundmodells. m zählt alle Tests derselben geplanten Testfamilie. Wähle die Werte nicht nach dem gewünschten Ergebnis.',
    calculate: 'Zufallsmodell berechnen', expected: 'Erwartete Treffer n × p₀', observed: 'Beobachtete Trefferquote',
    delta: 'Abweichung vom Grundmodell', points: 'Prozentpunkte', rawP: 'Einseitiger p-Wert', adjustedP: 'Mit Bonferroni-Korrektur',
    formulaWords: 'In Worten: Addiere unter dem Grundmodell die Wahrscheinlichkeiten für k Treffer und alle höheren Trefferzahlen bis n. C(n,j) zählt, auf wie viele Arten j Treffer auf n Versuche verteilt sein können.',
    pMeaning: 'Der p-Wert ist die Wahrscheinlichkeit für mindestens so viele Treffer, wenn das Grundmodell samt Annahmen gilt. Er ist keine Wahrscheinlichkeit dafür, dass deine Idee wahr oder falsch ist.',
    correction: 'Bonferroni: pₖₒᵣᵣ = min(1, m × p). Das begrenzt Fehlalarme über die festgelegte Testfamilie. Es repariert weder nachträglich gewählte Hypothesen noch wiederholtes Nachsehen mit flexiblem Abbruch.',
    assumptionsTitle: 'Wann trägt diese Rechnung?',
    assumptions: [
      'Trefferdefinition, Richtung, Stichprobengröße, Abbruchregel und Testfamilie wurden vor Einsicht in die Ergebnisse festgelegt.',
      'Alle Versuche und Fehlschläge sind erfasst. Die Versuche sind unabhängig und haben unter dem Grundmodell dieselbe begründete Trefferchance.',
      'Die Bewertung ist eindeutig; Verblindung und ein geeignetes Kontrollverfahren verhindern Hinweise oder nachträgliche Umdeutung.',
      'Ein auffälliges Ergebnis braucht Fehlersuche, Gegenmodelle und unabhängige Wiederholung. Ein unauffälliges Ergebnis beweist keine Wirkungslosigkeit.'
    ],
    baselineRange: 'Gib für die Grundchance einen Wert größer als 0 und kleiner als 1 ein.',
    statInvalid: 'Ungültige Eingabe: n und m müssen ganze Zahlen in den angegebenen Grenzen sein, k ganzzahlig zwischen 0 und n, p₀ strikt zwischen 0 und 1. Das alte Ergebnis wurde ausgeblendet.',
    statChanged: 'Eingaben geändert. Bitte neu berechnen; das vorherige Ergebnis ist ausgeblendet.',
    modelOnly: 'Modellrechnung · keine Bestätigung einer esoterischen Erklärung',
    sourcesTitle: 'Nachlesen & weiterprüfen',
    sourceIntro: 'Die Quellen erklären die historischen oder mathematischen Grundlagen. Sie belegen keine Wirksamkeit dieser Werkstatt und keine esoterische Kausalität.',
    sources: [
      ['Leibniz, 7. April 1703 · Brief an Fontenelle', 'https://www.leibniz-translations.com/fontenelle-slt', 'Historische Primärquelle in Übersetzung: Leibniz spricht über die Verbindung seiner Binärarithmetik mit den Figuren des Fuxi. Seine Deutung ist kein empirischer Beweis.'],
      ['NIST · Binomialverteilung', 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda366i.htm', 'Verteilungsformel, feste Erfolgswahrscheinlichkeit und Erwartungswert. Hier wird die obere Verteilungssumme numerisch berechnet.'],
      ['NIST · Bonferroni', 'https://www.itl.nist.gov/div898/handbook/prc/section4/prc473.htm', 'Die allgemeine Bonferroni-Ungleichung begründet die hier eingesetzte Korrektur.'],
      ['Center for Open Science · Preregistration', 'https://www.cos.io/initiatives/prereg', 'Forschungspläne vorab dokumentieren und geplante von nachträglich entstandenen Analysen unterscheiden.']
    ],
    templates: [
      {name: 'I Ging: Linien als Bits', claimType: 'formal', symbol: 'Sechs geteilte oder durchgezogene Linien', meaning: 'Die Menge dieser Linienmuster lässt sich bijektiv auf sechsstellige Binärwörter abbilden.', variables: 'b₁,…,b₆ ∈ {0,1}; b₁ ist die unterste Linie. 0 = geteilt, 1 = durchgezogen. Keine physikalischen Einheiten.', rule: 'ID = Σᵢ₌₁⁶ bᵢ · 2ⁱ⁻¹. In Worten: Jede Linie trägt ihren Bitwert mal die passende Zweierpotenz bei.', prediction: 'Es gibt 64 verschiedene Muster. Ein Wechsel genau einer Linie führt zu einem von sechs Nachbarn.', alternative: 'Eine andere Linienreihenfolge ändert die ID, aber nicht die Anzahl der Muster. Orakelbedeutung folgt daraus nicht.', test: 'Jede der sechs Stellen hat zwei Möglichkeiten. Das Produkt 2 · 2 · 2 · 2 · 2 · 2 ist 64. Eindeutigkeit durch die binäre Stellenwertdarstellung.', revision: 'Doppelte oder fehlende Muster würden einen Fehler der Umsetzung zeigen; andere Codierkonventionen müssen ausdrücklich benannt werden.', source: 'Eigene formale Codierung; historischer Bezug: Leibniz an Fontenelle, 7. April 1703. Keine traditionelle King-Wen-Reihenfolge.'},
      {name: 'Resonanz: von der Metapher zur Messfrage', claimType: 'analogy', symbol: '„Wir sind in Resonanz.“', meaning: 'Arbeitsdeutung: Zwei zeitlich erfasste Größen zeigen ähnliche Schwankungen. Welche Erfahrung das Symbol meint, muss zuerst geklärt werden.', variables: 'xₜ und yₜ: zwei festgelegte, nichtkonstante Messreihen; t: gleiche Messzeitpunkte. Einheiten und Messverfahren sind noch offen.', rule: 'r = corr(x,y), −1 ≤ r ≤ 1. In Worten: Eine Korrelation beschreibt linearen Gleichlauf; sie liefert allein keinen Wirkmechanismus.', prediction: 'Eine erst zu präzisierende Hypothese könnte positiven Gleichlauf vorhersagen. Zeitraum und relevante Stärke müssen vor Datenprüfung festgelegt werden.', alternative: 'Gemeinsame äußere Ursache, Messfehler, Zufall oder selektive Erinnerung können Ähnlichkeit erklären. Das Wort „Resonanz“ legt keinen Mechanismus fest.', test: 'Noch kein fertiger Test: Messgrößen, Vergleichsbedingung und Umgang mit zeitlicher Abhängigkeit fehlen. Der Binomialrechner unten ist für solche Messreihen nicht geeignet.', revision: 'Die Deutung ändern, wenn keine klaren Größen entstehen oder das Muster durch das Gegenmodell ebenso gut erklärt wird.', source: 'Neu formulierter Deutungsvorschlag; keine erhobenen Daten, keine bestätigte Wirkung. Die Bedeutung von „Resonanz“ ist hier metaphorisch.'},
      {name: 'Intuition: eine binäre Vorhersage', claimType: 'empirical', symbol: '„Meine Intuition erkennt das verdeckte Ziel.“', meaning: 'Prüffrage: Liegt die vorab abgegebene binäre Vorhersage häufiger richtig als unter dem begründeten Zufallsmodell?', variables: 'n = festgelegte Versuche; k = Treffer; p₀ = Grundchance. Bei unabhängig und fair erzeugten binären Zielen: p₀ = 0,5.', rule: 'X ~ Bin(n,p₀). In Worten: Das Grundmodell zählt Treffer in n unabhängigen Versuchen mit gleicher Trefferchance.', prediction: 'Vorab festlegen: höhere Trefferquote als p₀. Konkretes n und minimal relevante Abweichung sind noch offen.', alternative: 'Zufall, unfaire Zielerzeugung, Informationslecks, selektive Auswertung oder flexible Abbruchregeln.', test: 'Plan vor Ergebniszugriff unabhängig registrieren; Ziel verborgen halten, vollständige Daten speichern, Auswertung und m festlegen. Stichprobengröße und Teststärke müssen noch geplant werden.', revision: 'Bei fehlender Replikation oder erklärenden Informationslecks die Deutung zurücknehmen. Ein unauffälliger kleiner Versuch schließt kleine Effekte nicht aus.', source: 'Hypothetischer Studienentwurf, kein durchgeführter Versuch. Statistik: NIST; Vorregistrierung: Center for Open Science.'}
    ]
  },
  en: {
    kicker: 'WORKSHOP 01 · ESOTERICISM & MATHEMATICS',
    title: 'From a symbol', emphasis: 'to a testable question.',
    lead: 'What structure might an old idea contain? Translate symbols, compare states and examine predictions against a chance model.',
    principle: 'Esoteric ideas can inspire questions. Mathematics makes assumptions precise. Observations test whether a model fits the world.',
    horizon: 'The horizon model', method: 'Our method', nav: ['Symbol → model', 'I Ching → binary space', 'Prediction → chance model'],
    kinds: [
      ['Analogy', 'A resemblance can help us think. It is not yet an explanation.'],
      ['Formal statement', 'A conclusion holds under stated definitions and assumptions.'],
      ['Empirical hypothesis', 'A claim about the world needs appropriate observations and challenges.']
    ],
    nojs: 'The explanations and all 64 patterns are readable without JavaScript. Editing, calculations and exports require JavaScript. Inputs are neither transmitted nor saved automatically; reloading discards them.',
    privacy: 'Everything runs in your browser. Inputs are not transmitted or saved automatically. Export your worksheet before leaving.',
    editorTitle: 'Give the idea a form.',
    editorIntro: 'Start with an example and edit it. The editor organises your entries; it does not assess their truth or mathematical validity. All examples are working drafts, not findings.',
    example: 'Choose an example', load: 'Load example (replaces the fields)',
    type: 'What kind of claim are you examining?',
    typeOptions: [['analogy', 'Analogy / interpretation'], ['formal', 'Formal statement'], ['empirical', 'Empirical hypothesis']],
    fields: [
      ['symbol', 'Symbol or initial idea'], ['meaning', 'What precise meaning or claim do you intend?'],
      ['variables', 'Quantities, units and definitions'], ['rule', 'Relationship / formula – also in words'],
      ['prediction', 'Prediction or formal consequence'], ['alternative', 'Alternative model or missing connection'],
      ['test', 'Test / proof idea and its assumptions'], ['revision', 'What would make you revise the claim?'],
      ['source', 'Origin / sources and open gaps']
    ],
    fieldHint: 'Complete every field. An open gap may explicitly say “unknown”. Formulas remain text and are not executed.',
    preview: 'Create worksheet', downloadJson: 'Download JSON', downloadText: 'Download text',
    worksheetTitle: 'Your worksheet', draft: 'Unreviewed draft · not a preregistration',
    worksheetHint: 'A download and your device time do not establish preregistration. For a confirmatory study, the plan must be independently documented before inspecting outcomes.',
    created: 'Created according to device clock (unverified)', changed: 'Edited: create the worksheet again to include your current entries in the export.',
    missingField: 'Please complete this field: ',
    ready: 'Worksheet created. Its contents and timestamp remain unverified.', invalid: 'Please complete every field and check your entries.',
    binaryTitle: 'Six lines. 64 possibilities.',
    binaryIntro: 'Here a solid and a broken line are encoded as 1 and 0. Six independent positions give 2⁶ = 64 patterns. “Independent” here means each position may be freely chosen; it makes no claim about actual casting procedures.',
    convention: 'Our convention: line 1 is at the bottom and has weight 2⁰. Read the binary word as line 6 through line 1. IDs 0–63 are computational addresses, not traditional King Wen numbers.',
    line: 'Line', solid: 'solid', broken: 'broken', toggle: 'toggle',
    current: 'Current pattern', reference: 'Reference pattern', distance: 'lines differ',
    pin: 'Use current pattern as reference', invert: 'Invert all lines', reset: 'Restore starting example',
    address: 'Binary address', decimal: 'Decimal ID', neighbours: 'Neighbours differing by exactly one line',
    mapTitle: 'All states at a glance', mapHint: 'Choose a pattern. Gold border: current (C). Dashed border: reference (R). A dot marks the six neighbours differing by one line. Row and column positions do not represent distances.',
    currentShort: 'C', referenceShort: 'R', neighbour: 'one line change away',
    formal: 'What follows here', formalText: 'd(x,y) counts differing lines. Each pattern has exactly six neighbours at distance 1. This is the structure of a six-dimensional cube graph, not a sixth physical dimension.',
    boundary: 'What remains open', boundaryText: 'This one-to-one encoding does not demonstrate divination. Meaning, traditional interpretation and probabilities of an actual casting procedure are separate questions. This tool represents only binary line patterns.',
    statsTitle: 'How surprising are the hits?',
    statsIntro: 'Examine a precisely specified prediction with two outcomes: hit or miss. This tool computes a one-sided binomial test for more hits than expected under the stated baseline model.',
    sample: 'Fictional calculation example · 15 hits in 20 trials, baseline probability 0.5.',
    custom: 'User input · data and assumptions unverified.',
    statLabels: ['Trials n (1–10,000)', 'Hits k (0–n)', 'Baseline p₀ (greater than 0 and less than 1)', 'Planned tests m (1–1,000,000)'],
    statHelp: 'p₀ is the justified baseline hit probability specified in advance. m counts all tests in the planned test family. Do not choose values to obtain a desired result.',
    calculate: 'Calculate chance model', expected: 'Expected hits n × p₀', observed: 'Observed hit rate',
    delta: 'Difference from baseline', points: 'percentage points', rawP: 'One-sided p-value', adjustedP: 'With Bonferroni correction',
    formulaWords: 'In words: under the baseline model, add the probabilities of k hits and every higher hit count through n. C(n,j) counts the ways to place j hits among n trials.',
    pMeaning: 'The p-value is the probability of at least this many hits if the baseline model and its assumptions hold. It is not the probability that your idea is true or false.',
    correction: 'Bonferroni: p_adjusted = min(1, m × p). This bounds false alarms across the specified test family. It does not repair post hoc hypotheses or repeated peeking with optional stopping.',
    assumptionsTitle: 'When is this calculation applicable?',
    assumptions: [
      'The hit definition, direction, sample size, stopping rule and test family were specified before inspecting the outcomes.',
      'Every trial and miss is recorded. Trials are independent, with the same justified hit probability under the baseline model.',
      'Scoring is unambiguous; blinding and a suitable control procedure prevent cues and post hoc reinterpretation.',
      'An unusual result requires error checks, alternative models and independent replication. An unremarkable result does not prove the absence of an effect.'
    ],
    baselineRange: 'Enter a baseline probability greater than 0 and less than 1.',
    statInvalid: 'Invalid input: n and m must be integers within the stated limits, k an integer from 0 to n, and p₀ strictly between 0 and 1. The previous result has been hidden.',
    statChanged: 'Inputs changed. Please recalculate; the previous result is hidden.',
    modelOnly: 'Model calculation · not confirmation of an esoteric explanation',
    sourcesTitle: 'Read & examine further',
    sourceIntro: 'These sources explain historical or mathematical foundations. They do not establish the effectiveness of this workshop or any esoteric causation.',
    sources: [
      ['Leibniz, 7 April 1703 · Letter to Fontenelle', 'https://www.leibniz-translations.com/fontenelle-slt', 'Historical primary source in translation: Leibniz discusses his binary arithmetic and the figures of Fuxi. His interpretation is not empirical proof.'],
      ['NIST · Binomial distribution', 'https://www.itl.nist.gov/div898/handbook/eda/section3/eda366i.htm', 'Distribution formula, fixed success probability and expected value. This tool evaluates the upper probability sum numerically.'],
      ['NIST · Bonferroni', 'https://www.itl.nist.gov/div898/handbook/prc/section4/prc473.htm', 'The general Bonferroni inequality underlies the adjustment used here.'],
      ['Center for Open Science · Preregistration', 'https://www.cos.io/initiatives/prereg', 'Document plans in advance and distinguish planned analyses from those developed after seeing data.']
    ],
    templates: [
      {name: 'I Ching: lines as bits', claimType: 'formal', symbol: 'Six broken or solid lines', meaning: 'These line patterns can be mapped bijectively to six-digit binary words.', variables: 'b₁,…,b₆ ∈ {0,1}; b₁ is the bottom line. 0 = broken, 1 = solid. No physical units.', rule: 'ID = Σᵢ₌₁⁶ bᵢ · 2ⁱ⁻¹. In words: each line contributes its bit value multiplied by the corresponding power of two.', prediction: 'There are 64 different patterns. Changing exactly one line leads to one of six neighbours.', alternative: 'A different line convention changes the ID, not the number of patterns. Divinatory meaning does not follow.', test: 'Each of six positions has two choices. The product 2 · 2 · 2 · 2 · 2 · 2 is 64. Uniqueness follows from binary positional notation.', revision: 'Duplicate or missing patterns would reveal an implementation error; alternative encoding conventions must be stated.', source: 'Our formal encoding; historical context: Leibniz to Fontenelle, 7 April 1703. Not traditional King Wen order.'},
      {name: 'Resonance: from metaphor to measurement', claimType: 'analogy', symbol: '“We resonate.”', meaning: 'Working interpretation: two quantities recorded over time fluctuate similarly. First clarify which experience the symbol means.', variables: 'xₜ and yₜ: two specified, nonconstant measurement series; t: matching observation times. Units and measurement methods remain open.', rule: 'r = corr(x,y), −1 ≤ r ≤ 1. In words: correlation describes linear covariation; it supplies no causal mechanism by itself.', prediction: 'A hypothesis still to be specified could predict positive covariation. Time interval and relevant magnitude must be fixed before inspecting data.', alternative: 'A common external cause, measurement error, chance or selective recall can explain similarity. The word “resonance” specifies no mechanism.', test: 'Not yet a complete test: measures, a control condition and a method for temporal dependence are missing. The binomial calculator below is unsuitable for these series.', revision: 'Revise the interpretation if clear quantities cannot be defined or an alternative model explains the pattern equally well.', source: 'New interpretive proposal; no collected data or confirmed effect. “Resonance” is used metaphorically here.'},
      {name: 'Intuition: a binary prediction', claimType: 'empirical', symbol: '“My intuition detects the hidden target.”', meaning: 'Question: is a prediction made in advance correct more often than the justified chance model expects?', variables: 'n = fixed trials; k = hits; p₀ = baseline probability. For independent, fairly generated binary targets: p₀ = 0.5.', rule: 'X ~ Bin(n,p₀). In words: the baseline counts hits in n independent trials with the same hit probability.', prediction: 'Specify in advance: a hit rate above p₀. The actual n and minimum relevant difference remain open.', alternative: 'Chance, unfair target generation, information leaks, selective analysis or flexible stopping.', test: 'Independently register the plan before outcome access; conceal targets, retain complete data, specify the analysis and m. Sample size and power still need planning.', revision: 'Withdraw the interpretation if replication fails or information leaks explain it. An unremarkable small study does not exclude small effects.', source: 'Hypothetical study draft, not a completed experiment. Statistics: NIST; preregistration: Center for Open Science.'}
    ]
  }
};
