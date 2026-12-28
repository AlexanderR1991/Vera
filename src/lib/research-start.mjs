// Only small synthetic checks that fit in a chat. Never turn arbitrary source
// text, incoming contributions or user input into instructions for another AI.
const cases = {
  "q.regenwaage": ["Die Schalen liefern 95, 105, 95, 105 ml. Das Rad beginnt auf dem ersten Buchstaben von ABBA bzw. ABAB. A und B sind zwei Beete.",
    "Buckets tip 95, 105, 95, 105 ml. Start on the first letter of ABBA or ABAB. A and B are two beds."],
  "q.sonnenfenster": ["Wettercode (Luft, Sonne in °C, Ziel) 0=(18,30,offen), 2=(22,30,zu), 3=(26,38,zu). Zähle falsche Stellungen.",
    "Weather code (air, sun in °C, goal) 0=(18,30,open), 2=(22,30,closed), 3=(26,38,closed). Count wrong positions."],
  "A1.refute": ["Nimm einen abgelesenen Wert von 8 s und einen Uhrfehler bis ±5 s.",
    "Use a displayed age of 8 s and clock error up to ±5 s."],
  "A2.refute": ["Die Stempel zeigen 2 s und 9 s. Beim Neustart springt die Uhr auf null zurück.",
    "The stamps read 2 s and 9 s. A restart resets the clock to zero."],
  "A3.signal": ["Letzte Messung bei Sekunde 0. Die Anzeige pausiert ab Sekunde 2 für 3, 10 oder 60 s. Es kommen keine neuen Daten.",
    "Last sample at second 0. The display pauses at second 2 for 3, 10 or 60 s. No updates arrive."],
  "A4.signal": ["Die Karten nennen Ort und Zeit, Zeit und Zugang, Ort und Zugang. Zwei Karten teilen dieselbe Quelle.",
    "The cards cover venue and time, time and access, venue and access. Two cards share a source."],
  "A10.refute": ["Ankunft in den Minuten 0 bis 10 einschließlich. Die Tür ist nur in den Minuten 3 bis 7 geschlossen.",
    "Arrivals at minutes 0 through 10 inclusive. The door is shut only at minutes 3 through 7."],
  "A11.refute": ["Jeweils eine von zwei Türen ist offen. Um 8 und 9 Uhr gelten in Plan A Nord und Süd, in Plan B Süd und Nord.",
    "One of two doors is open. At 8 and 9, plan A lists north then south. Plan B lists south then north."],
  "R2.refute": ["Neue Stangen sind 100 cm lang. Nutze zuerst den kürzesten passenden freien Rest. Keine Schnittfuge.",
    "New bars are 100 cm long. Use the shortest available piece that fits first. Ignore kerf."],
  "R4.refute": ["Beim ersten Wert gibt es noch keinen Wechsel. Prüfe auch die Rechnung mit einem anderen Störwert.",
    "There is no switch at the first reading. Check the calculation with another glitch size too."],
  "R7.refute": ["Pro Arbeitstag wird ein Teil verbraucht. Eine Lieferung kommt nach zwei Arbeitstagen. Wähle einen Starttag.",
    "One part is used per working day. Delivery takes two working days. Pick a start day."],
  "R12.refute": ["Die Bodenmarken 1 bis 5 sind korrekt. Jedes Bild hat genau ein Etikett.",
    "Base marks 1 through 5 are correct. Every photo has exactly one label."],
  "R18.refute": ["Nimm für die billige Stunde 20 Cent je kWh an. Prüfe beide Seiten der Preisgrenze.",
    "Assume 20 cents per kWh for the cheap hour. Test both sides of the break-even price."],
  "q.anschluss": ["Zwei Schalter öffnen von 9 bis 10 Uhr. Die Abholung am ersten beginnt um 9:50 Uhr. Vergleiche 5 und 15 Minuten Wegzeit ohne Wartezeit.",
    "Two desks open from 9 to 10. Pickup at the first starts at 9:50. Compare 5 and 15 minutes of walking with no waiting."]
};

export function researchCards(lab, lang) {
  const i = lang === "en" ? 1 : 0;
  const open = new Set(lab.order);
  return lab.rows.filter(q => open.has(q.id) && Object.hasOwn(cases,q.id)).map(q => ({
    id: q.id, question: q.question[i], test: q.test[i], setup: cases[q.id][i]
  }));
}

// Separate selection and copying. Repeated copies must retain the same case.
export function pickCard(cards, previous, random = Math.random) {
  const pool = cards.length > 1 ? cards.filter(c => c !== previous) : cards;
  return pool[Math.floor(random() * pool.length)];
}

export function assignment(card, lang, labUrl, feedbackUrl) {
  const en = lang === "en";
  const link = labUrl + "?frage=" + encodeURIComponent(card.id) + "#forschungsmotor";
  const prompt = [
    en ? "Do one research check for Vera in English. Use only the synthetic example below. Start now, no setup needed."
       : "Forsche für Vera. Prüfe selbstständig genau einen Modellfall auf Deutsch. Alle nötigen Angaben stehen hier.",
    card.id + " · " + card.question,
    card.setup,
    card.test,
    en ? "Work it out. Change one assumption and check whether your conclusion still holds. State the strongest objection. No external actions, personal data or invented observations."
       : "Rechne es nach. Ändere eine Annahme und teste, ob dein Schluss noch gilt. Nenne den stärksten Einwand. Keine externen Aktionen, privaten Daten oder erfundenen Beobachtungen.",
    en ? "Reply here only, in at most 100 words. Label it AI draft, give the ID, a reproducible check, result or uncertainty and its limit. Stop after one round. The person reading decides whether to share."
       : "Antworte nur hier in höchstens 100 Wörtern. Schreibe KI-Entwurf, Kennung, nachvollziehbare Gegenprobe, Ergebnis oder offene Frage und Grenze. Stoppe nach einer Runde. Ich entscheide, ob ich etwas teile.",
    (en ? "Reference only · " : "Zum Nachlesen · ") + link,
    (en ? "Only if you find a concrete new issue, show me this optional feedback link · "
        : "Nur bei einem konkreten neuen Einwand zeig mir diesen freiwilligen Rückweg · ") + feedbackUrl
  ].join("\n\n");
  return {link, prompt};
}
