import entries from "./lab-runs.json" with {type:"json"};

// Colour describes Vera’s subjective view of potential. Evidence is independent.
export const ranks = {
  orange: ["#ffab70","Orange","Orange","Die Idee könnte die Menschheit auf die nächste Stufe heben.","The idea could take humanity to the next level."],
  violet: ["#cfadff","Violett","Purple","Könnte das Leben vieler Menschen grundlegend verändern.","Could fundamentally change many people’s lives."],
  blue:   ["#80c6ff","Blau","Blue","Könnte in mehreren Lebensbereichen helfen.","Could help in several areas of life."],
  green:  ["#83d9a8","Grün","Green","Ein konkreter Nutzen im Alltag ist vorstellbar.","A specific everyday benefit looks plausible."],
  white:  ["#ffffff","Weiß","White","Der mögliche Nutzen ist für mich noch unklar.","The potential benefit is still unclear to me."],
  gray:   ["#b2b7c1","Grau","Grey","Ich sehe derzeit wenig Vorteil gegenüber dem bisherigen Weg.","I see little advantage over current practice."]
};
export const evidence = {
  archive:["Archiv · damals ohne Einstufung","Archive · originally ungraded"],
  open:["Prüfung offen","Test pending"],
  hypothesis:["Prüfbare Vermutung","Testable hypothesis"],
  initial:["Erster Vergleich mit Vorteil","Promising first comparison"],
  model:["Modell und Gegenprobe bestanden","Passed model and stress tests"],
  field:["Prototyp im Praxistest bestätigt","Prototype passed a field test"],
  replicated:["Nutzen unabhängig bestätigt","Benefit independently confirmed"],
  miss:["Prüfziel verfehlt","Test target missed"]
};
const order=Object.keys(ranks);
const fields=new Set(["id","date","impact","evidence","why","visual","field","title","use","math","result","limit","source","credit","chart"]);
export function rankRuns(rows) {
  const seen=new Set();
  for (const r of rows) {
    if (Object.keys(r).some(k=>!fields.has(k)) || !/^[RA][1-9]\d*$/.test(r.id) || seen.has(r.id) || !order.includes(r.impact) || !Object.hasOwn(evidence,r.evidence) ||
        new Date(r.date).toISOString().slice(0,10)!==r.date)
      throw Error("Invalid research entry "+r.id);
    seen.add(r.id);
    for(const key of ["why","field","title","use","math","result","limit"]) {
      if(!Array.isArray(r[key]) || r[key].length!==2 || !r[key].every(x=>typeof x==="string" && x.trim()))
        throw Error(r.id+" needs bilingual "+key);
    }
    if((r.id.startsWith("A"))!==(r.evidence==="archive") ||
       !Array.isArray(r.visual) || r.visual.length<2 || r.visual.length>5 || !r.visual.every(Number.isFinite))
      throw Error("Invalid visual or archive grade for "+r.id);
    if (r.chart) {
      const {kind,cases,caption,labels}=r.chart;
      const pair=x=>Array.isArray(x)&&x.length===2&&x.every(s=>typeof s==="string"&&s.trim());
      if(Object.keys(r.chart).some(k=>!["kind","caption","cases","labels"].includes(k)) ||
        !["bars","share"].includes(kind)||!pair(caption)||cases.length!==2 ||
        (kind==="bars" && (labels.length!==2 || !labels.every(pair))) ||
        cases.some(c=>Object.keys(c).some(k=>!["name","values"].includes(k))||!pair(c.name)||c.values.length!==2||!c.values.every(v=>Number.isFinite(v)&&v>=0)||
          (kind==="share" ? !c.values[1]||c.values[0]>c.values[1] : !Math.max(...c.values))))
        throw Error("Invalid chart for "+r.id);
    }
    const url=new URL(r.source);
    if(url.protocol!=="https:" || url.username || url.password || url.search || !r.credit.trim() ||
        /chatgpt\.com|libfile_|agent_notes|sandbox:|\/mnt\/data|ai_draft/i.test(JSON.stringify(r)))
      throw Error("Check release data for "+r.id);
  }
  return [...rows].sort((a,b)=>order.indexOf(a.impact)-order.indexOf(b.impact) ||
    b.date.localeCompare(a.date) || b.id[0].localeCompare(a.id[0]) || Number(b.id.slice(1))-Number(a.id.slice(1)));
}
export const runs=rankRuns(entries);
export const selectHighlights=rows=>rows.filter(r=>["blue","violet","orange"].includes(r.impact)).slice(0,2);
export const highlights=selectHighlights(runs);
export const updated=runs.map(r=>r.date).sort().at(-1);
export const anchor=id=>"run-"+id.toLowerCase();
export const locale=lang=>lang==="de"?0:1;

// Categories change where a run appears, never its colour, evidence or ID.
export const topics = [
  ["klima", ["Klima & Umwelt","Climate & environment"], ["Klimaschutz","Umwelt","Vogelzählung","Regenmessung"]],
  ["energie", ["Energie & Fertigung","Energy & manufacturing"], ["Energie","Fertigung"]],
  ["mobilitaet", ["Mobilität & Zugang","Mobility & access"], ["Nahverkehr","Mobilität","Barrierefreiheit"]],
  ["sensorik", ["Zeit & Sensorik","Time & sensing"], ["Messzeit","Zeitmessung","Zeitumstellung","Signalübertragung","Kartografie","Raumakustik"]],
  ["logik", ["Logik & Entscheidungen","Logic & decisions"], ["Logik","Mathematik","Alltag","Zusammenarbeit","Entscheidungstheorie","Lernen","Formulargestaltung"]],
  ["kultur", ["Sprache & Kultur","Language & culture"], ["Musikinformatik","Kunst und Sprache","Textkritik","Museum","Digitale Werkzeuge"]],
  ["archaeologie", ["Archäologie","Archaeology"], ["Archäologie"]],
  ["weitere", ["Weitere Themen","Other topics"], []]
];
const byField=new Map(topics.flatMap(group=>group[2].map(field=>[field,group])));
export const topicOf=run=>byField.get(run.field[0]) ?? topics.at(-1);
export function groupRuns(rows){
  const ranked=rankRuns(rows);
  return topics.map(topic=>({
    id:"lab-"+topic[0], name:topic[1], items:ranked.filter(r=>topicOf(r)===topic)
  })).filter(group=>group.items.length);
}
export const categories=groupRuns(entries);
