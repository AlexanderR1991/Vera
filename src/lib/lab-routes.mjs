import {research, researchSlug} from "./open-research.mjs";
import {anchor, categories} from "./research-lab.mjs";

const experiments = {reserve:"sensorik", shifts:"logik", routes:"mobilitaet",
  books:"kultur", residues:"logik"};
export const experimentTopic = item => experiments[item.experiment] ?? "logik";
export const topicSlug = id => researchSlug + "/" + id.replace(/^lab-/, "");
// Keep the fragment map finite. The URL hash never becomes a redirect destination.
export const labTargets = {
  iris:"klima", "mi-title":"klima", klimaschutz:"klima", hafenstadt:"klima",
  tageslicht:"sensorik", peace:"sensorik",
  "sy-how":"sensorik","sy-colour":"sensorik","sy-spokes":"sensorik",
  entdecken:experimentTopic(research[0]), "gallery-title":experimentTopic(research[0]),
  zusage:"logik","zusage-title":"logik","shift-hours":"logik",
  ...Object.fromEntries(research.flatMap(item=>[item.id,item.id+"-title"].map(k=>[k,experimentTopic(item)]))),
  ...Object.fromEntries(categories.flatMap(g=>g.items.flatMap(r=>{
    const key=anchor(r.id);
    return [key,key+"-title",...(r.chart?.cases ?? []).map((_,i)=>key+"-case-"+i)].map(id=>[id,g.id]);
  })))
};
export const secondChoice=["Wer bekommt die zweite Wahl?","Who gets a second choice?"];
export const followUpTerms=(id,i)=>id==="R18"
  ? secondChoice[i]+" "+(i?"second start time peak load":"zweite Startzeit Lastspitze") : "";
export const labSearchText=(r,i)=>[r.id,...["field","title","use","math","why","result","limit"]
  .map(k=>r[k][i]),r.credit,followUpTerms(r.id,i)].filter(Boolean).join(" ");
