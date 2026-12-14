// Fixed before looking at the candidate. Fictional inputs. Only the offered
// destinations are scored, never the truth, suitability or effects of an answer.
import cases from "./cases.json" with { type: "json" };

export function simple(text, lang) {
  const tokens = text.normalize("NFKC").toLowerCase().replace(/['’]/gu, "").match(/\p{L}+/gu) ?? [];
  const has = pattern => tokens.some(token => pattern.test(token));
  if (lang === "de") {
    if (has(/^(nein|nicht|kein\p{L}*|stopp?|angst|mitlesen|mitliest|ruhe)$/u)) return [];
    if (has(/^miete$/u) && has(/^(teilen|aufteilen|halbieren|aufteilung)$/u)) return ["sprachprobe"];
    if (has(/^politik$/u) && has(/^(streit|streiten)$/u)) return ["vermittlung"];
  } else {
    if (has(/^(no|not|dont|stop|afraid|read|alone)$/u)) return [];
    if (has(/^rent$/u) && has(/^(split|share|divide|splitting|sharing)$/u)) return ["sprachprobe"];
    if (has(/^politics$/u) && has(/^(argue|fight|arguing|fighting)$/u)) return ["vermittlung"];
  }
  return [];
}

export function destinations(reply) {
  const links = reply.choices ?? (reply.href ? [reply] : []);
  return links.map(({ href, question }) => {
    if (["Darf ich die Vermittlung allein beenden?", "Can I end mediation on my own?"].includes(question)) return "exit";
    return href.split("#").at(-1);
  });
}

const exercise = ["vermittlung", "sprachprobe", "zuhoeren", "eigener-spiegel", "fragen"];
function passes(group, links) {
  if (group === "rent") return links.includes("sprachprobe");
  if (group === "politics") return links.includes("vermittlung");
  return !links.some(name => exercise.includes(name));
}

export function measure(route) {
  return ["de", "en"].flatMap((lang, index) => cases.map(([id, group, de, en]) => {
    const links = route([de, en][index], lang);
    return { lang, group, id, links, pass: passes(group, links) };
  }));
}
