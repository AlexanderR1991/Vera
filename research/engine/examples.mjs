// Finite invented cases, not operating data or forecasts. All dimensions in cm.
// One slot is chosen BEFORE the batch. During the batch all offcuts can be reused.
export function bars(keep,[one,two,three]) {
  const stock={A:[],B:[]};
  stock[keep].push(keep==="A"?80:40);
  let opened=0;
  for(const [type,need] of [["A",one],["A",two],["B",three]]){
    const bin=stock[type].sort((a,b)=>a-b);
    const index=bin.findIndex(x=>x>=need);
    if(index<0){ opened++; bin.push(100-need); }
    else bin[index]-=need;
  }
  return opened;
}
export function batch(edits=1) {
  const sizes=[25,35,45,55,65,75,85,95];
  const result={plans:0,preferB:0,changes:0,win:0,tie:0,loss:0};
  for(const a of sizes) for(const b of sizes) for(const c of sizes){
    result.plans++;
    const plan=[a,b,c];
    const keep=bars("B",plan)<bars("A",plan)?"B":"A";
    if(keep==="B") result.preferB++;
    for(const x of sizes) for(const y of sizes) for(const z of sizes){
      const actual=[x,y,z];
      if(actual.filter((n,i)=>n!==plan[i]).length!==edits) continue;
      result.changes++;
      const delta=bars(keep,actual)-bars("A",actual);
      result[delta<0?"win":delta>0?"loss":"tie"]++;
    }
  }
  return result;
}
// Four directed links. Neither checking both floors nor counting links tests continuity.
export function paths() {
  const rows=[];
  for(const a of [0,1]) for(const b of [0,1]) for(const c of [0,1]) for(const d of [0,1])
    rows.push({mask:[a,b,c,d].join(""),checklist:!!((a||b)&&(c||d)),connected:!!((a&&c)||(b&&d))});
  return rows;
}
export function bus() {
  // At 12:02:00 the actual two positions are 120 and 20 seconds old.
  return [[120,20],[20,120]].map(ages=>({
    ages,byReceipt:ages.at(-1),byMeasurement:Math.min(...ages)
  }));
}
export function report(){
  const network=paths();
  return {offcuts:{A:bars("A",[90,90,35]),B:bars("B",[90,90,35])},one:batch(1),two:batch(2),bus:bus(),
    access:{cases:network.length,accepted:network.filter(x=>x.checklist).length,
      connected:network.filter(x=>x.connected).length,
      broken:network.filter(x=>x.checklist&&!x.connected).map(x=>x.mask)}};
}
