import data from "../../public/research/giza-scales.v1.json" with {type:"json"};
export {data};

const mean = a => a.reduce((s,n)=>s+n,0)/a.length;
const sides = a => a.map(mean);
const span = a => Math.max(...a)-Math.min(...a);
const p = data.petrieInches;
const centres = data.centreBoxInches.westSouth;
export const plans = {
  casing:sides(p.casing), queen:p.queen, king:sides(p.king),
  outer:p.cofferOuter, inner:p.cofferInner,
  field:[1,0].map(k=>span(centres.map(a=>a[k]))),
  vat:data.zawyetMetres.vatInside, block:data.zawyetMetres.vatBlock,
  floor:data.zawyetMetres.floor, rim:data.zawyetMetres.rim
};
export const aspect = key => plans[key][0]/plans[key][1];
export function compare(key, reference="king"){
  return 100*(aspect(key)/aspect(reference)-1);
}
export const widthGapMM = Math.abs(plans.king[1]-plans.queen[1])*25.4;

// The same scale must preserve *all* ranks, even if labels are permuted.
function ranked(a){
  const max=Math.max(...a);
  return [...a].sort((a,b)=>b-a).map(n=>100*n/max);
}
export function groups(alternative=false){
  const {mainInches,hawassMetres,mrCubits}=data.pyramids;
  const main=ranked(mainInches),small=ranked(alternative?mrCubits:hawassMetres);
  const gap=main.map((v,k)=>Math.abs(v-small[k]));
  return {main,small,gap,picked:Math.abs(main[1]-small[2])};
}

// Exploratory comparison of the published r values. A strong negative
// relationship is strong too. Columns are spatial transects, not scales.
export function terrain(column=null){
  const scores=data.dahshur.r.map(row=>column===null?Math.max(...row.map(Math.abs)):Math.abs(row[column]));
  return {scores,domain:1+scores.indexOf(Math.min(...scores))};
}
