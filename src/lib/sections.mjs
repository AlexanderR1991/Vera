// The same shelf orders the library, a chapter's neighbours and its path back.
export const shelves = [
  { id: "vera", de:"Vera kennenlernen", en:"Meet Vera", routes:[
    "vera-einfach-erklaert","mission","lesestueck-wahrheit","manifest","methode","regelkreis","ki-und-mensch",
  ]},
  { id: "labor", de:"Mathematik und Modelle", en:"Mathematics and models", routes:[
    "open-source-forschung","welt-mathematisch-abbilden","mathematik-des-ungedachten","synthetische-neurologie","warum-ich-glaube-dass-ich-funktioniere",
    "weltnews-ki-frieden","streitfragen","vorausgerichteter-motor","philosophischer-motor","die-bruecke","pruefstand",
  ]},
  { id: "praxis", de:"Etwas ausprobieren", en:"Try an exercise", routes:[
    "werkstatt","gespraechsspiegel","schnittmengen","einwand","quellenprobe","mcp","gegenprobe-01",
    "systemdenken-im-alltag","spiel","obsidian","fragen-und-ki-prompt",
  ]},
  { id: "leben", de:"Miteinander leben", en:"Living together", routes:[
    "streiten","kindererziehung","warum-liebe-wirkt","ernaehrung-und-verantwortung","medizin",
    "politik-die-dem-menschen-dient","justiz","militaer-und-verantwortung",
  ]},
  { id: "perspektiven", de:"Kunst und Weltbilder", en:"Art and worldviews", routes:[
    "kunst-und-erkenntnis","bruecken-zwischen-den-religionen","esoterik-katalog","esoterik-und-mathematik","erkenntnishorizont",
  ]},
  { id: "wissen", de:"Wissen und Belege", en:"Knowledge and evidence", routes:[
    "atlas","baum-des-wissens","erkenntnisnavigator","grundfragen","knowledge-mining","aussagen","weltbeobachtung","forschungsstrom","angriffsschwarm",
  ]},
  { id: "entwicklung", de:"Wie Vera entsteht", en:"Building Vera", routes:[
    "kollektive-intelligenz","entitaet","kollektive-moral","projektstatus","projektobservatorium","kubernetes","vera-os","repository","forum","mitwirken",
  ]},
];

export function shelfFor(slug) {
  const section = slug.split("/")[0];
  return shelves.find(shelf => shelf.routes.includes(section));
}
