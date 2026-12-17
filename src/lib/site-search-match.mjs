// Deterministic lexical ranking. Matches indicate word overlap, not semantic
// agreement, truth, quality of evidence or human endorsement.
const wordSet = words => new Set(words.split(/\s+/).map(normalizeSearch));
const germanStop = wordSet("der die das den dem des ein eine einer einem eines einen und oder aber " +
  "mit für auf im in am von vom zu zum zur bei als so ist sind war werden wird " +
  "ich du wir ihr sie er es was wie wer wo wenn warum welche welcher welches " +
  "kann können sollte soll muss man mir mich uns sich meine dein ihre");
const englishStop = wordSet("the a an and or but with for to of in on at by is are was were it its " +
  "i you he she we they what why where which who when how should would could");
// Keep the bilingual filter for callers without an index language.
const bilingualStop = new Set([...germanStop, ...englishStop]);
const stopByLanguage = new Map([["de", germanStop], ["en", englishStop]]);

export function normalizeSearch(value) {
  return String(value ?? "").toLowerCase().normalize("NFC")
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .normalize("NFD").replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim().replace(/\s+/g, " ");
}

export function prepareSearchEntries(entries) {
  return entries.map(entry => ({
    ...entry,
    _title: normalizeSearch(entry.title),
    _description: normalizeSearch(entry.description),
    _search: normalizeSearch(entry.search)
  }));
}

export function searchEntries(entries, query, limit=8, language) {
  const stop = stopByLanguage.get(language) ?? bilingualStop;
  const input = String(query ?? "").slice(0, 120).trim();
  const phrase = normalizeSearch(input);
  // Preserve both parts of a standalone editorial ID, including one-letter prefixes.
  const identifier = /^[a-z]+-[0-9]{3}$/i.test(input)
    ? new RegExp(`(?:^|[^\\p{L}\\p{M}\\p{N}_-])${input}(?![\\p{L}\\p{M}\\p{N}_-])`, "iu")
    : null;
  if (phrase.length < 2) return [];
  const tokens = [...new Set(phrase.split(" ").filter(token => token.length >= 2 && !stop.has(token)))];
  // An authored name can consist entirely of stop words, e.g. ICH und WIR.
  if (!tokens.length) return entries.filter(entry =>
    entry.aliases?.some(alias => normalizeSearch(alias) === phrase)
  ).slice(0, Math.max(0,limit));
  const targetId = identifier ? input.toLowerCase() : "";
  return entries.map((entry, index) => {
    if (identifier && ![entry.title, entry.description, entry.search].some(field => identifier.test(field ?? ""))) {
      return null;
    }
    const title = entry._title ?? normalizeSearch(entry.title);
    const desc = entry._description ?? normalizeSearch(entry.description);
    const content = entry._search ?? normalizeSearch(entry.search);
    let score = 0;
    for (const token of tokens) {
      if (title.includes(token)) score += title.split(" ").includes(token) ? 24 : 16;
      else if (desc.includes(token)) score += 8;
      else if (content.includes(token)) score += 3;
      else return null;
    }
    if (title === phrase) score += 65;
    else if (title.startsWith(phrase)) score += 30;
    else if (title.includes(phrase)) score += 14;
    if (entry.type === "page") score += 2;
    // These fragment formats are assigned by buildSiteSearchIndex to the owning entries.
    let target = false;
    if (targetId && typeof entry.href === "string") {
      const href = entry.href.toLowerCase();
      if (entry.type === "question") target = href.endsWith("#frage-" + targetId);
      else if (entry.type === "claim" || entry.type === "universal") target = href.endsWith("#" + targetId);
    }
    return {entry, index, score, target};
  }).filter(Boolean)
    .sort((a, b) => Number(b.target) - Number(a.target) || b.score - a.score || a.index - b.index)
    .slice(0, Math.max(0, limit)).map(hit => hit.entry);
}
