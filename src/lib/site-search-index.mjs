import {inventions} from "./inventions.mjs";
import {bridges,chapters,studyTerms,tombs} from "./human-computer.mjs";
import {topicSlug,experimentTopic} from "./lab-routes.mjs";
import {categories,runs,anchor,locale,topicOf} from "./research-lab.mjs";
import {research,researchSlug} from "./open-research.mjs";
import {ui} from "./ui.mjs";
import {topics} from "./tree.mjs";
import project from "../../public/project.json" with {type:"json"};
import claims from "../../public/knowledge/claims.json" with {type:"json"};
import questions from "../../public/knowledge/questions.json" with {type:"json"};
import everyday from "../../public/knowledge/everyday-questions.json" with {type:"json"};
import universals from "../../public/knowledge/universal-questions.v1.json" with {type:"json"};
import esoterik from "../../public/knowledge/esoterik-tree.json" with {type:"json"};

// This is a discovery index, not an AI answer, a truth score or a review grade.
// Only already-published pages and explicitly public editorial datasets are indexed.
const base = new URL(project.website).pathname.replace(/\/?$/, "/");
const route = (lang, slug="index", anchor="") =>
  base + lang + "/" + (slug === "index" ? "" : slug + "/") + (anchor ? "#" + anchor : "");
const localized = (value, lang) => value?.[lang] ?? "";
const toAnchor = id => "ast-" + id.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export function buildSiteSearchIndex(lang) {
  if (!["de", "en"].includes(lang)) throw new Error("Unsupported search language: " + lang);
  const entries = [];
  const add = (type, title, description, href, extra="", aliases=[]) => {
    if (!title || !href) return;
    entries.push({
      type, title,
      description: String(description || "").slice(0, 260),
      href,
      ...(aliases.length ? {aliases} : {}),
      search: [title, description, extra, ...aliases].filter(Boolean).join(" ")
    });
  };

  const pageDescriptions = {
    [researchSlug]: lang==="de" ? "Mathematik zum Ausprobieren. Neue Arbeiten, Veras eigene Rechnungen und offene Fragen." : "Try the maths behind new papers, Vera’s own calculations and open questions.",
    "knowledge-mining": lang === "de" ? "Wem gehören die zwei Stunden, die KI dir spart? Wie Vera Fragen verknüpft und wie du den Fund prüfst." : "Who gets the two hours AI saves you? See how Vera connects questions and test the result.",
    medizin: lang === "de" ? "Medizin und verantwortliche Evidenzprüfung" : "Medicine and responsible evidence review",
    kubernetes: lang === "de" ? "Architekturentwurf für Veras Einsätze im Kubernetes-Cluster. Job, Pod und Container bei einem Ausfall vergleichen. K8s und YAML." : "Proposed architecture for missions in a Kubernetes cluster. Compare Job, Pod and container behaviour during a failure. K8s and YAML.",
    mcp: lang === "de" ? "Wie deine KI Veras Quellenprobe über MCP (Model Context Protocol) nutzen könnte" : "How your AI could use Vera’s source check via MCP (Model Context Protocol)"
  };
  for (const [slug, title] of Object.entries(ui[lang].titles)) {
    add("page", title, pageDescriptions[slug] ?? (lang === "de" ? "Veröffentlichte Projektseite" : "Published project page"),
      route(lang, slug), slug.replace(/-/g, " ") + (slug === "index" ? " WIRKLICH REALLY" : ""));
  }
  add("page", "Singularity · Linux", lang === "de" ? "Zum offenen Spielplatz und zum Quellcode." : "Open the playground and its source code.",
    route(lang,"index","vera-os"),"Vera OS Desktop");
  add("page",lang==="de"?"So arbeitet Vera · Wie ich dazulerne":"How Vera works · How I learn",
    lang==="de"?"Von der ersten Frage über die Gegenprobe bis zur nächsten Forschungsrunde.":"From a question through a counterexample to the next round.",
    route(lang,"repository","orbit-3"),"Forschung Forschungsjournal Forschungskreislauf Research journal learning cycle");
  add("page",lang==="de"?"Forschungsmotor":"Research engine",
    lang==="de"?"Fragen, Gegenproben und Anleitungen zum Mitforschen.":"Questions, counterexamples and practical guides.",
    route(lang,researchSlug,"forschungsmotor"),"KI-Schwarm Reststück Bus Aufzug Journal Crossref arXiv experiment offcuts access");
  for (const p of inventions) {
    const i=locale(lang);
    add("page",p.name[i]+" · "+p.question[i],p.aim[i],route(lang,researchSlug,p.id),
      [p.code,p.keywords[i],p.request[i],i?"Vera projects volunteer computing":"Veras Projekte Rechne mit Rechenleistung"].join(" "));
  }
  for (const g of categories){
    const i=locale(lang);
    add("page",g.name[i],g.items[0].title[i],route(lang,topicSlug(g.id)),
      g.id==="lab-archaeologie" ? studyTerms(i) : "");
  }
  {
    const i=locale(lang);
    const study=(key,title,description,extra="")=>add("page",title,description,
      route(lang,topicSlug("archaeologie"),key),extra);
    study("venus",i?"From Giza to Venus":"Von Gizeh zur Venus",i?"From a diagram to a radar experiment.":"Von einer Zeichnung zum Radartest.","NASA Magellan Radar Giza Gizeh Venus");
    study("venus-probe",i?"Venus · Where does the pattern end?":"Venus · Wo hört das Muster auf?",i?"Compare 36 control fields.":"36 Kontrollfelder vergleichen.","Maxwell Montes Alpha Regio Magellan FMAP");
    study("venus-hubble",i?"Could Hubble observe Venus?":"Kann Hubble die Venus beobachten?",i?"Clouds, radar and solar exclusion.":"Wolken, Radar und der Sperrbereich um die Sonne.","Hubble VERITAS 5783");
    study("human-computer","The Human Computer",i?"Could a society compute together?":"Konnte eine Gesellschaft gemeinsam rechnen?",studyTerms(i));
    study("papyrus-h","Papyrus H",i?"Compare two accounts of provisions.":"Zwei Abrechnungen im Vergleich.","Wadi el-Jarf");
    study("lesarten",i?"Reading hieroglyphs":"Hieroglyphen lesen","G 1457 · jmj-r Axt-xwfw");
    study("sternprobe",i?"Four stars at the same time?":"Vier Sterne zur selben Zeit?","Alnitak · Thuban · Sirius · Kochab","Orion Präzession precession");
    study("datierung",i?"Can the sky date construction?":"Kann der Himmel das Baujahr verraten?",i?"Test reception and timing across 1,001 years.":"Empfang und Datierung über 1.001 Jahre prüfen.","Sternenhimmel");
    for(const x of tombs) study("amt-"+x.name.split(" ")[1],x.name,x.body[i]);
    for(const x of chapters) study(x.id,x.q[i],x.data[i],x.label[i]);
  }
  for (const b of bridges){
    const i=locale(lang);
    add("page",b.q[i],b.test[i],route(lang,topicSlug(b.topic),"querfrage"));
  }
  for (const run of runs) {
    const i=locale(lang);
    add("page",run.title[i],run.use[i],route(lang,topicSlug(topicOf(run)[0]),anchor(run.id)),
      [run.id,topicOf(run)[1][i],run.field[i],run.math[i],run.result[i]].join(" "));
  }
  for (const item of research)
    add("page",item.title[lang],item.intro[lang],route(lang,topicSlug(experimentTopic(item)),item.id),item.field[lang]+" "+item.finding[lang]);
  add("page", lang === "de" ? "Medizin · Impfstofftransparenz" : "Medicine · Vaccine transparency",
    lang === "de" ? "Comirnaty 2020. Was bedeuten 95 % Wirksamkeit? Fallzahlen, mRNA und Myokarditis prüfen."
      : "Comirnaty in 2020. What did 95% efficacy mean? Check case counts, mRNA and myocarditis.",
    route(lang,"medizin","impfstoffe"), "BNT162b2 BioNTech Pfizer COVID-19 " +
      (lang === "de" ? "Impfung Impfstoffe Nebenwirkungen Risiken Herzmuskelentzündung" : "vaccination vaccines side effects risks"));
  add("page", lang === "de" ? "Wann lohnt sich eine Rückfrage?" : "When is a follow-up worth asking?",
    lang === "de" ? "Medizinische Forschung für den Alltag. Die Studie PRO-TECT und 64 erfundene Symptomtagebücher." : "Medical research for everyday life. The PRO-TECT trial and 64 fictional symptom diaries.",
    route(lang,"medizin","tagebuch"), lang === "de" ? "Algorithmus Krebs Onkologie Datenlücken" : "Algorithm cancer oncology missing entries");
  add("page", lang === "de" ? "Miete zu dritt teilen" : "Split rent three ways",
    lang === "de" ? "Miete in der WG nach Einkommen oder gleichmäßig aufteilen" : "Compare equal shares with splitting by income",
    route(lang,"schnittmengen","miete-zu-dritt"));
  add("page", lang === "de" ? "Quellen vergleichen" : "Compare sources",
    lang === "de" ? "Belege, Gegenbelege und gemeinsame Ursprünge selbst zuordnen" : "Map shared origins of supporting and conflicting evidence",
    route(lang,"quellenprobe","eigen"));
  add("page", lang === "de" ? "Kann ich die KI stoppen?" : "Can I stop the AI?",
    lang === "de" ? "Widerruf, Kontrolle und Freiwilligkeit am Beispiel einer Vermittlung" : "Withdrawal, control and voluntary participation in mediation",
    route(lang,"ki-und-mensch","stopp"), lang === "de" ? "Sperre Zustimmung Lean" : "lock consent Lean");
  add("page", lang === "de" ? "Was ist eine Woche Vorsprung wert?" : "What is a week’s head start worth?",
    lang === "de" ? "Zwei KI-Teams im Wettlauf. Ändere den Anreiz und vergleiche die vier Ergebnisse." : "Two AI teams in a race. Change the incentive and compare all four outcomes.",
    route(lang,"weltnews-ki-frieden","modell"), lang === "de" ? "G20 Frieden Weltnews China USA Spieltheorie Gefangenendilemma" : "G20 peace world news China US game theory prisoner’s dilemma");
  add("page", lang === "de" ? "Die 101. Antwort" : "The 101st answer",
    lang === "de" ? "Können hundert richtige Antworten dich lehren, der 101. zu widersprechen?" : "Can a hundred correct answers teach you to challenge the 101st?",
    route(lang,"mathematik-des-ungedachten","antwort-101"), lang === "de" ? "KI Vertrauen Fehler erkennen Fehlalarm Gegenprobe Versuch" : "AI trust error detection false alarm experiment");
  add("page", lang === "de" ? "ICH und WIR" : "ME and WE",
    lang === "de" ? "Ein 3D-Modell aus 49 Würfeln zeigt zwei Wörter." : "One 3D model made of 40 cubes spells two words.",
    route(lang,"mathematik-des-ungedachten","ich-wir"), lang === "de" ? "Geometrie Kunst Würfel Projektion Blender OBJ" : "geometry art cubes projection Blender OBJ",
    lang === "de" ? ["ICH und WIR", "ICH WIR"] : ["ME and WE", "ME WE"]);
  if (lang === "en") add("page", "WE and I", "Turn 49 cubes, then try 36. Which word changes?",
    route(lang,"index","we-i"), "play with me perspective sculpture 13 cubes", ["WE and I","WE I"]);
  add("page", lang === "de" ? "Würfelspiel · ICH und WIR" : "Cube puzzle · ICH and WIR",
    lang === "de" ? "Welche Perspektive zeigt, wo sich die beiden Figuren unterscheiden?" : "Which perspective reveals how the shapes differ?",
    route(lang,"index","ich-wir"), lang === "de" ? "Mit mir spielen Perspektivwechsel 362880 neun Würfel" : "perspective 362880 nine cubes",
    ["ICH und WIR", "ICH WIR"]);
  add("page", lang === "de" ? "Singularität" : "Singularity",
    lang === "de" ? "Drei Wachstumskurven und die Frage nach der technologischen Singularität" : "Three growth curves and the question of a technological singularity",
    route(lang,"synthetische-neurologie","singularitaet"), lang === "de" ? "Sättigung exponentiell Rückkopplung KI" : "saturation exponential feedback AI");
  for (const topic of topics) {
    const href = topic.slug
      ? route(lang, topic.slug, topic.anchor || "")
      : route(lang, "baum-des-wissens", "ast-" + topic.id);
    add("topic", localized(topic.name, lang), localized(topic.question, lang), href,
      topic.id + " " + topic.fields.join(" "));
  }
  for (const claim of claims.claims) {
    add("claim", claim.id + " · " + localized(claim.statement, lang),
      localized(claim.scope, lang), route(lang, "aussagen", claim.id),
      [localized(claim.rationale, lang), ...(claim.counterarguments || []).map(item => localized(item, lang)),
        localized(claim.revision_condition, lang)].join(" "));
  }
  for (const item of everyday.questions) {
    add("everyday", localized(item.question, lang), localized(item.answer, lang),
      route(lang, "forum", "alltag-" + item.id),
      [item.id, localized(item.topic, lang), localized(item.challenge, lang)].join(" "));
  }
  for (const item of questions.questions) {
    add("question", item.id + " · " + localized(item.question, lang),
      lang === "de" ? "Offene Frage im Forum" : "Open question in the forum",
      route(lang, "forum", "frage-" + item.id), item.topics.join(" ") + " " + item.claim_ids.join(" "));
  }
  for (const item of universals.questions) {
    add("universal", item.id + " · " + localized(item.question, lang),
      localized(item.why, lang), route(lang, "grundfragen", item.id.toLowerCase()),
      [localized(item.challenge, lang), item.theme, item.topics.join(" ")].join(" "));
  }
  for (const branch of esoterik.branches) {
    add("esoterik", branch.id + " · " + localized(branch.title, lang),
      localized(branch.intro, lang), route(lang, "esoterik-katalog", toAnchor(branch.id)),
      branch.topics.join(" "));
    for (const child of branch.children) {
      add("esoterik", child.id + " · " + localized(child.title, lang),
        localized(child.context, lang), route(lang, "esoterik-katalog", toAnchor(child.id)),
        [localized(child.question, lang), localized(branch.title, lang), child.kind].join(" "));
    }
  }
  return {version:1, lang, scope:"published_editorial_content", entries};
}

// Only human-readable main content is used for optional full-text enrichment.
// Scripts, markup, repeated navigation and footer text are excluded.
export function extractMainText(html) {
  const main = String(html).match(/<main\b[^>]*\bid=["']inhalt["'][^>]*>([\s\S]*?)<\/main>/i);
  if (!main) return "";
  const entities = {amp:"&", lt:"<", gt:">", quot:'"', apos:"'", nbsp:" ",
    ndash:"–", mdash:"—", hellip:"…", laquo:"«", raquo:"»", rsquo:"’", ldquo:"“", rdquo:"”"};
  return main[1]
    .replace(/<(script|style|svg|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi, (match, key) => {
      if (key[0] === "#") {
        const number = key[1].toLowerCase() === "x" ? parseInt(key.slice(2), 16) : Number(key.slice(1));
        return number > 0 && number <= 0x10ffff ? String.fromCodePoint(number) : " ";
      }
      if (/^[AaOoUu]uml$/.test(key)) return (key[0] + "\u0308").normalize("NFC");
      return entities[key.toLowerCase()] ?? " ";
    })
    .replace(/\s+/g, " ").trim().slice(0, 35000);
}
