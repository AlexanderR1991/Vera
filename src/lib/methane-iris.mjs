// R19. UTC minutes from 9 May 2022. Reproduce the derived values with
// node scripts/replay-methane.mjs ADED_data_clean_SAMPLE.csv leak_data.csv --iris
import releases from "./methane-iris.json" with {type:"json"};
export {releases};
export const rules = [["30 min","30 min"],["60 min","60 min"],["30 min + Wind","30 min + wind"]];
export const verdicts = {
  early: ["Zu früh", "Too early"],
  within60: ["0–60 min danach", "0–60 min after end"],
  later: ["Später", "Later"],
  open: ["Offen", "Open"]
};
export const totals = rules.map((_,j)=>Object.keys(verdicts).map(key=>
  releases.filter(r=>r.outcomes[j]===key).length));
export const pad = n=>String(n).padStart(2,"0");
export const time = t=>pad(Math.floor(t/60)%24)+":"+pad(t%60);
export const date = (t,i)=>i ? (9+Math.floor(t/1440))+" May" : (9+Math.floor(t/1440))+". Mai";
export function interval(start,end,i){
  const nextDay=Math.floor(start/1440)!==Math.floor(end/1440);
  return time(start)+" – "+(nextDay?date(end,i)+" · ":"")+time(end)+" UTC";
}
export const gap = peaks=>{
  let seen=false, n=0, best=0;
  for (const p of peaks) {
    if (p>=3) seen=true;
    n = seen && p!==null && p<3 ? n+10 : 0;
    best = Math.max(n,best);
  }
  return best;
};

// Each sector has the same angle. The white radial strokes divide it into
// equal time blocks within this release. Angular width varies between releases.
export const turn=2*Math.PI;
const span=turn/releases.length;
export const radius = n=>104+10*n;
export const point = (a,r)=>[Math.round(10*Math.sin(a)*r)/10,Math.round(-10*Math.cos(a)*r)/10];
export function sector(k){
  const lo=span*k, hi=lo+span;
  const {peaks}=releases[k];
  const rays=peaks.map((n,j)=>{
    const a=lo+span*(j+.5)/peaks.length;
    return {a, n, line:"M"+point(a,63)+"L"+point(a,radius(n))};
  });
  const arc=(r,cut)=>"M"+point(lo+cut,r)+"A"+r+" "+r+" 0 0 1 "+point(hi-cut,r);
  return {
    rays, label:point(lo+span/2,249), rim:arc(222,.012),
    tick:"M"+point(lo,211)+"L"+point(lo,232),
    hit:arc(265,0)+"L"+point(hi,50)+"A50 50 0 0 0 "+point(lo,50)+"Z"
  };
}
export function tracePath(peaks){
  // Ten minutes per bin. A common x-scale also handles the longest release.
  return peaks.map((n,k)=>"M"+(k*10+5)+" 50v-"+(5*n)).join("");
}
