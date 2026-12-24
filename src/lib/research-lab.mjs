import entries from "./lab-runs.json" with {type:"json"};

// Ordered by evidence, not popularity. Archive entries predate this rubric.
export const ranks = {
  orange:  ["#ffab70", "Orange", "Orange", "Dritte bestätigen den Nutzen im Alltag ohne Anleitung vor Ort.", "Independent users confirm everyday benefits without coaching."],
  violet:  ["#cfadff", "Violett", "Purple", "Dokumentierter Prototyp besteht den Praxistest.", "Documented prototype passed a field test."],
  blue:    ["#80c6ff", "Blau", "Blue", "Unveränderte Regel besteht neue Fälle und eine weitere Störung.", "Unchanged rule passed fresh cases and a new stress test."],
  green:   ["#83d9a8", "Grün", "Green", "Erster Vergleich mit Vorteil", "Promising first comparison"],
  white:   ["#ffffff", "Weiß", "White", "Prüfbare Vermutung", "Testable hypothesis"],
  gray:    ["#b2b7c1", "Grau", "Grey", "Gegenbeispiel gefunden oder Prüfziel verfehlt.", "Counterexample found or target missed."],
  open:    ["#b9bec5", "Offen", "Open", "Prüfung steht aus", "Test pending"],
  archive: ["#a0a9b5", "Ohne Rang", "Unrated", "Vor Einführung der Ränge", "Before grading began"]
};
const order=Object.keys(ranks);
const fields=new Set(["id","date","rank","visual","field","title","use","math","result","limit","source","credit","chart"]);
export function rankRuns(rows) {
  const seen=new Set();
  for (const r of rows) {
    if (Object.keys(r).some(k=>!fields.has(k)) || !/^[RA][1-9]\d*$/.test(r.id) || seen.has(r.id) || !order.includes(r.rank) ||
        new Date(r.date).toISOString().slice(0,10)!==r.date)
      throw Error("Invalid research entry "+r.id);
    seen.add(r.id);
    for(const key of ["field","title","use","math","result","limit"]) {
      if(!Array.isArray(r[key]) || r[key].length!==2 || !r[key].every(x=>typeof x==="string" && x.trim()))
        throw Error(r.id+" needs bilingual "+key);
    }
    if((r.id.startsWith("A"))!==(r.rank==="archive") ||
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
  return [...rows].sort((a,b)=>order.indexOf(a.rank)-order.indexOf(b.rank) ||
    b.date.localeCompare(a.date) || Number(b.id.slice(1))-Number(a.id.slice(1)));
}
export const runs=rankRuns(entries);
export const selectHighlights=rows=>rows.filter(r=>["blue","violet","orange"].includes(r.rank)).slice(0,2);
export const highlights=selectHighlights(runs);
export const updated=runs.map(r=>r.date).sort().at(-1);
export const anchor=id=>"run-"+id.toLowerCase();
export const locale=lang=>lang==="de"?0:1;
