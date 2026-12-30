import {readHistory} from "./timeline-git.mjs";

function object(raw) {
  try { return JSON.parse(raw) ?? {}; } catch { return {}; }
}

// Only carry opening text across the archive boundary. Never import an old
// component, inject archived markup, or publish a complete historical README.
function legacy(files, lang) {
  const html = files["index.html"] || "";
  const translations = lang === "en" ? object(files["src/i18n/home.en.json"]) : {};
  const plain = value => (value || "").split(/<[^>]*>/)
    .map(part => part.trim()).filter(Boolean).map(part => translations[part] || part)
    .join(" ").replace(/\s+([?.!])/g, "$1").replaceAll("&amp;", "&");
  const heading = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1];
  if (!heading) {
    const [title, lead] = (files["README.md"] || "").trim().split(/\n+/);
    return {kind:"origin", name:"README.md", title:title.replace(/^#\s*/, ""), lead};
  }
  const [title, accent] = heading.split("<em>");
  return {
    kind:html.includes("orb-panel") ? "orb" : "atlas",
    name:"Grundtext des Wirklichen", title:plain(title), accent:plain(accent),
    lead:plain(html.match(/<p class="(?:hero__)?lead">([\s\S]*?)<\/p>/)?.[1]),
    note:plain(html.match(/<p class="hero__premise">([\s\S]*?)<\/p>/)?.[1])
  };
}

function opening(files, lang) {
  const copy = object(files["src/lib/mission-copy.json"]);
  const t = copy[lang] || copy.de;
  if (!t) return legacy(files, lang);
  const component = (files["src/components/MissionHome.astro"] || "").split("</section>")[0];
  const style = files["src/styles/industrial.css"] || "";
  const project = object(files["public/project.json"]);
  const name = (lang === "en" && project.english_name) || project.name || "Grundtext des Wirklichen";
  const o = t.opening;
  if (!o) {
    if (component.includes("home-opening__mark")) return {kind:"mark", name};
    const pair = component.includes('class="container home-pair"');
    const ship = component.includes("mission-hero");
    const welcome = component.match(/home-welcome">\s*<p>\{de\?"([^"]+)":"([^"]+)"/);
    return {
      kind:ship ? "mission" : pair ? "pair" : style ? "industrial" : "question",
      name, title:t.headline, accent:t.headlineAccent, note:welcome ? undefined : t.invitation || t.kicker,
      lead:welcome ? welcome[lang === "de" ? 1 : 2] : pair || ship ? t.lead : t.motto || t.lead,
      aside:pair ? t.exampleTitle : ship ? t.shipTitle : undefined,
      excerpt:pair ? t.exampleText : ship ? t.shipText : undefined,
      label:pair ? t.exampleLabel : ship ? t.shipLabel : undefined
    };
  }
  const english = /fixedGreetingLanguage\s*=\s*["']en["']/.test(files["src/lib/home-greetings.mjs"]);
  const greeting = (english && copy.en?.opening) || o;
  const title = greeting.greeting || greeting.greetingLead + " " + name + ".";
  const line = component.match(/home-opening__lead">\{de\s*\?\s*"([^"]+)"\s*:\s*"([^"]+)"/);
  const paper = /\.home-opening__title\s*\{[^}]*Georgia/.test(style);
  const iris = component.includes("<Aperture");
  const kind = iris ? (o.request ? "iris" : "ascii") : paper ? "paper" : "ring";
  const issue = files["src/lib/open-research.mjs"]?.match(/title:\s*both\("([^"]+)",\s*"([^"]+)"\)/);
  const language = lang === "de" ? 1 : 2;
  const paperLink = component.match(/home-paper__title">\{local\("([^"]+)","([^"]+)"/);
  return {
    kind, name, title, tint:paper && !!o.greetingLead,
    lead:line?.[language] || o.request || o.ambition,
    note:component.match(/<p class="home-algorithm"[^>]*>([^<]+)<\/p>/)?.[1] || o.motto,
    caption:component.includes("Lean = <i>Love") ? "Lean = Love" : o.rules,
    issue:issue?.[language], paperTitle:paperLink?.[language]
  };
}

// A run of merges often has exactly the same cover. Keep the revision and its
// provenance selectable, but transmit and paint the cover only once.
export function makeTimeline(history, lang) {
  const covers = [], ids = new Map();
  const rows = history.map(({sources, sha, seconds, title, files, pr, merge}) => {
    const cover = opening(sources, lang);
    for (const [k,v] of Object.entries(cover)) {
      if (typeof v === "string" && /wirklich\.org|die[ _-]richtung/i.test(v)) delete cover[k];
    }
    const key = JSON.stringify(cover);
    if (!ids.has(key)) ids.set(key, covers.push(cover) - 1);
    // Describe the Linux move without advertising its retired project name.
    // The original merge title remains available via the unchanged commit link.
    if (sha === "2b0609465968398b3d13414da7a067dc35ab3df8") {
      title = lang === "de" ? "Linux-Spielplatz aus Vera auslagern und alte Links bewahren"
        : "Move the Linux playground out of Vera and preserve existing links";
    }
    return {sha, seconds, title, files, pr, merge, cover:ids.get(key)};
  });
  return {rows, covers};
}

let editions;
export function timeline(lang) {
  if (!editions) {
    const history = readHistory();
    editions = {de:makeTimeline(history, "de"), en:makeTimeline(history, "en")};
  }
  return editions[lang];
}
