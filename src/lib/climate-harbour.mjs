// A turn represents a fictional planning period. All quantities are game
// points, not tonnes, grid forecasts or operating recommendations.
export const weather = [
  {wind:4, sun:2, load:7}, {wind:2, sun:4, load:8},
  {wind:5, sun:1, load:8}, {wind:1, sun:1, load:9},
  {wind:2, sun:4, load:9}, {wind:3, sun:2, load:10}
];
export const costs={wind:3,sun:2,store:2,heat:3,check:1,seal:2,wait:0};
export const target=14;
export const initial=()=>({turn:0,credits:14,wind:1,sun:1,store:0,heat:0,check:0,seal:0,
  charge:0,emissions:0,unserved:0});
export function allowed(s,key){
  if(!Object.hasOwn(costs,key)||s.turn>=weather.length||s.credits<costs[key])return false;
  if(key==="wait")return true;
  if(key==="seal"&&!s.check)return false;
  return s[key]<(key==="wind"||key==="sun"?3:1);
}
export function step(state,key){
  if(!allowed(state,key))throw new RangeError("Unavailable project");
  const next={...state,turn:state.turn+1,credits:state.credits-costs[key]};
  if(key!=="wait")next[key]++;
  const day=weather[state.turn];
  const demand=day.load-2*next.heat;
  const clean=day.wind*next.wind+day.sun*next.sun;
  const discharge=Math.min(state.charge,Math.max(0,demand-clean));
  const surplus=Math.max(0,clean-demand);
  next.charge=Math.min(5*next.store,state.charge-discharge+surplus);
  const spill=surplus-(next.charge-state.charge+discharge);
  const gas=Math.min(4,Math.max(0,demand-clean-discharge));
  const shortage=Math.max(0,demand-clean-discharge-gas);
  const leak=next.seal?0:2;
  const pollution=2*gas+leak;
  next.emissions+=pollution;
  next.unserved+=shortage;
  return {next,clean,discharge,demand,gas,shortage,spill,leak,pollution};
}
export function won(s){
  return s.turn===weather.length&&s.emissions<=target&&!s.unserved&&!!s.seal;
}

// Finite game tree. A path is one ordered plan, not a probability.
export function continuations(prefix){
  const s=prefix.reduce((state,key)=>step(state,key).next, initial());
  let total=0;
  const plans=[];
  function walk(state,path){
    if(state.turn===weather.length){
      total++;
      if(won(state))plans.push(path);
      return;
    }
    for(const key of Object.keys(costs)){
      if(allowed(state,key))walk(step(state,key).next,[...path,key]);
    }
  }
  walk(s,prefix);
  return {total,plans};
}

export const projectRow=key=>Object.keys(costs).indexOf(key);
export function planLine(plan,index){
  // Separate coincident traces by at most 18% of the row pitch.
  const y=k=>projectRow(plan[k])*100+(index<0?0:((index*17+k*23)%37)-18);
  let d="M0 "+y(0);
  for(let k=1;k<plan.length;k++){
    const mid=100*k-50;
    d+="C"+mid+" "+y(k-1)+" "+mid+" "+y(k)+" "+k*100+" "+y(k);
  }
  return d;
}
