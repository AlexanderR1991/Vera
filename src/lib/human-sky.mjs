import {catalogue, direction, separation} from "./giza-sky.mjs";

// A fixed hypothesis, one epoch per comparison. Use the same sidereal
// phase for all stars in the last column. Do not select the closest stars.
export function compareSky(bce, north=32.6) {
  const stars=catalogue(bce,4);
  return [[26727,45,180],[68756,north,0],[32349,39.6078,180],[72607,39.12,0]]
    .map(([hip,slope,azimuth])=>{
      const star=stars.find(s=>s.hip===hip);
      const dec=direction(slope,azimuth);
      return {star:star.label,v:star.v,slope,peak:star.peak,minimum:Math.abs(star.dec-dec),
        whenAlnitak:separation(star,dec,0)};
    });
}

// Scan a deliberately wide comparison window, in integer BCE years.
// Each star is allowed its own time. An angular separation is independent
// of the observer's clock, so the southern pair also bounds every joint fit.
export function scanSky(north=32.6){
  const best = Array.from({length:4},()=>({error:Infinity,year:0}));
  let joint={error:Infinity,year:0}, minimumPair=Infinity, maximumPair=0;
  let withinHalf=0;
  for(let year=2000;year<=3000;year++){
    const rows=compareSky(year,north);
    rows.forEach(({minimum},j)=>{
      if(minimum<best[j].error)best[j]={year,error:minimum};
    });
    const error=Math.max(...rows.map(x=>x.minimum));
    if(error<joint.error)joint={year,error};
    if(error<=.5)withinHalf++;
    const [a,,s]=rows;
    const dot=a.v.reduce((total,x,j)=>total+x*s.v[j],0);
    const pair=180/Math.PI*Math.acos(Math.max(-1,Math.min(1,dot)));
    minimumPair=Math.min(minimumPair,pair);
    maximumPair=Math.max(maximumPair,pair);
  }
  return {best,joint,withinHalf,minimumPair,maximumPair,shaftPair:45-39.6078};
}
