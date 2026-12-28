import source from "../../public/research/giza-stars.v1.json" with {type:"json"};

// Local geometric directions. Angles in degrees, epoch in years BCE (1 BCE = 0).
const rad=Math.PI/180, deg=1/rad;
export const latitude=29.98;
export const defaults={bce:2500,limit:2.5,epsilon:.5,upper:45,alternate:false};
export const belt=[26727,26311,25930]; // ζ, ε, δ Orionis
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const unit=v=>{const length=Math.hypot(...v);return v.map(x=>x/length)};
const clamp=x=>Math.max(-1,Math.min(x,1));
const angle=(a,b)=>deg*Math.acos(clamp(dot(a,b)));
const wrap=x=>((x+180)%360+360)%360-180;

// Vondrák, Capitaine & Wallace (2011/2012), equatorial pole X,Y.
// Period in centuries and four amplitudes in arcseconds, checked against ERFA ltpequ.
const terms=[
  [256.75,-819.940624,75004.344875,81491.287984,1558.515853],
  [708.15,-8444.676815,624.033993,787.163481,7774.939698],
  [274.2,2600.009459,1251.136893,1251.296102,-2219.534038],
  [241.45,2755.17563,-1102.212834,-1257.950837,-2523.969396],
  [2309,-167.659835,-2660.66498,-2966.79973,247.850422],
  [492.2,871.855056,699.291817,639.744522,-846.485643],
  [396.1,44.769698,153.16722,131.600209,-1393.124055],
  [288.9,-512.313065,-950.865637,-445.040117,368.526116],
  [231.1,-819.415595,499.754645,584.522874,749.045012],
  [1610,-538.071099,-145.18821,-89.756563,444.704518],
  [620,-189.793622,558.116553,524.42963,235.934465],
  [157.87,-402.922932,-23.923029,-13.549067,374.049623],
  [220.3,179.516345,-165.405086,-210.157124,-171.33018],
  [1200,-9.814756,9.344131,-44.919798,-22.899655]
];
export function northPole(epoch){
  const t=(epoch-2000)/100;
  let x=5453.282155+t*(.4252841-t*(.00037173+t*.000000152));
  let y=-73750.930350+t*(-.7675452+t*(-.00018725+t*.000000231));
  for(const [period,xc,yc,xs,ys] of terms){
    const phase=t*2*Math.PI/period;
    x+=xc*Math.cos(phase)+xs*Math.sin(phase);
    y+=yc*Math.cos(phase)+ys*Math.sin(phase);
  }
  x*=rad/3600;
  y*=rad/3600;
  return [x,y,Math.sqrt(1-x*x-y*y)];
}
export function catalogue(bce,limit){
  const epoch=1-bce, dt=epoch-2000, pole=northPole(epoch);
  const items=source.stars.filter(r=>r[2]<=limit).map(([hip,label,mag,x,y,z,vx,vy,vz])=>{
    const v=unit([x+dt*vx,y+dt*vy,z+dt*vz]);
    const dec=deg*Math.asin(clamp(dot(v,pole)));
    return {hip,label,mag,v,dec,peak:90-Math.abs(latitude-dec)};
  });
  // Use Alnitak's hour angle as the clock. No civil time or calendar date implied.
  const east=unit(cross(pole,items.find(s=>s.hip===belt[0]).v));
  const zero=cross(east,pole);
  return items.map(s=>({...s,phase:deg*Math.atan2(dot(s.v,east),dot(s.v,zero))}))
    .sort((a,b)=>a.dec-b.dec);
}
const cp=Math.cos(latitude*rad),sp=Math.sin(latitude*rad);
export function direction(h,az){
  return deg*Math.asin(clamp(sp*Math.sin(h*rad)+cp*Math.cos(h*rad)*Math.cos(az*rad)));
}
export function horizontal(star,clock,observer=latitude){
  const cp=Math.cos(observer*rad),sp=Math.sin(observer*rad);
  const hour=(clock-star.phase)*rad, d=star.dec*rad;
  const s=Math.sin(d), c=Math.cos(d), meridian=c*Math.cos(hour);
  const east=-c*Math.sin(hour),north=cp*s-sp*meridian,up=sp*s+cp*meridian;
  return {az:deg*Math.atan2(east,north),h:deg*Math.asin(clamp(up))};
}
export function separation(star,dec,clock){
  const a=star.dec*rad,b=dec*rad;
  return deg*Math.acos(clamp(Math.sin(a)*Math.sin(b)+Math.cos(a)*Math.cos(b)*Math.cos((clock-star.phase)*rad)));
}

// At fixed declination the best angular distance over one rotation is |δ1 − δ2|.
// Stars are sorted in declination; empty directions are common.
function nearby(stars,d,e){
  let lo=0, hi=stars.length;
  while(lo<hi){
    const m=(lo+hi)>>1;
    if(stars[m].dec<d-e)lo=m+1; else hi=m;
  }
  const found=[];
  for(let n=lo;n<stars.length&&stars[n].dec<=d+e;n++)found.push(stars[n].hip);
  return found;
}

// A star may count for only one direction. Reassign previous matches when needed.
export function distinct(lists){
  const assignment=new Map();
  function pair(k,seen){
    for(const id of lists[k]){
      if(seen.has(id))continue;
      seen.add(id);
      if(!assignment.has(id)||pair(assignment.get(id),seen)){
        assignment.set(id,k);
        return true;
      }
    }
    return false;
  }
  for(let k=0;k<lists.length;k++)if(lists[k].length)pair(k,new Set());
  return assignment.size;
}

function controls(stars,heights,e,score){
  const rotations=[0,0,0,0,0], plans=[0,0,0,0,0];
  const count=(deltas)=>distinct(deltas.map(d=>nearby(stars,d,e)));
  for(let k=0;k<3600;k++){
    const ds=heights.map((h,n)=>direction(h,(n%2?0:180)+k/10));
    rotations[count(ds)]++;
  }
  // Reuse the same 10,000 illustrative plans for all slider settings.
  let seed=2500;
  const draw=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  for(let k=0;k<10000;k++){
    const ds=heights.map((_,n)=>direction(30+20*draw(),n%2?0:180));
    plans[count(ds)]++;
  }
  return [rotations,plans].map(bins=>({
    bins,total:bins.reduce((a,b)=>a+b),tail:bins.slice(score).reduce((a,b)=>a+b)
  }));
}

// With cardinal azimuths and all elevations above local latitude, every target
// transits on the upper meridian. Test every boundary of the closed time arcs.
function simultaneous(axes,e){
  const phases=[0];
  for(const axis of axes)for(const s of axis.hits){
    const a=axis.dec*rad,b=s.dec*rad;
    const span=deg*Math.acos(clamp((Math.cos(e*rad)-Math.sin(a)*Math.sin(b))/(Math.cos(a)*Math.cos(b))));
    phases.push(s.phase,s.phase-span,s.phase+span);
  }
  let best={score:0,clock:0};
  for(const phase of phases){
    const score=distinct(axes.map(axis=>axis.hits.filter(s=>separation(s,axis.dec,phase)<=e+1e-8).map(s=>s.hip)));
    if(score>best.score)best={score,clock:wrap(phase)};
  }
  return best;
}

export function evidence(options={}){
  const params={...defaults,...options};
  const {bce,limit,epsilon,upper,alternate}=params;
  if(![2.5,4].includes(limit)||!(bce>=2300&&bce<=2700&&epsilon>0&&epsilon<=1&&upper>=44&&upper<=46))
    throw new RangeError("Outside sky model");
  const stars=catalogue(bce,limit);
  const orion=belt.map(hip=>stars.find(s=>s.hip===hip));
  const heights=alternate?[upper,31.2,38+28/60,37+28/60]:[upper,32.6,39.6078,39.12];
  function target(h,az){
    const dec=direction(h,az);
    const sorted=stars.slice().sort((a,b)=>Math.abs(a.dec-dec)-Math.abs(b.dec-dec));
    return {h,az,dec,nearest:sorted[0],hits:sorted.filter(s=>Math.abs(s.dec-dec)<=epsilon)};
  }
  const axes=heights.map((h,n)=>target(h,n%2?0:180));
  const score=distinct(axes.map(a=>a.hits.map(s=>s.hip)));
  return {params,stars,orion,axes,zenith:target(90,0),score,together:simultaneous(axes,epsilon),
    comparisons:controls(stars,heights,epsilon,score),zenithKm:6371*rad*angle(orion[0].v,orion[2].v)};
}

// Compare shapes after aligning the longest side. Free endpoint swap and reflection
// for every triangle. Chord lengths avoid choosing an arbitrary map centre.
function shape(u,v,w){
  const [a,b,c]=[u,v,w].sort((x,y)=>x-y);
  const x=(1+(a*a-b*b)/(c*c))/2;
  return {x,y:Math.sqrt(Math.max(0,(a/c)**2-x*x)),c};
}
export function plans(stars,extent=10){
  // West / south coordinates in Petrie's own slightly rotated frame, §92.
  const length=Math.hypot(22616,29102);
  const site=shape(Math.hypot(13165.8,13931.6),Math.hypot(9450.2,15170.4),length);
  const span=length*.0254;
  const maxChord=2*Math.sin(extent*rad/2);
  const visible=stars.filter(s=>s.peak>0);
  const edges=visible.map((a,i)=>visible.map((b,j)=>j>i?Math.sqrt(Math.max(0,2-2*dot(a.v,b.v))):0));
  const triangles=[];
  for(let i=0;i<visible.length;i++){
    for(let j=i+1;j<visible.length;j++){
      if(edges[i][j]>maxChord)continue;
      for(let k=j+1;k<visible.length;k++){
        if(edges[i][k]>maxChord||edges[j][k]>maxChord)continue;
        const triangle=shape(edges[i][j],edges[i][k],edges[j][k]);
        const error=span*Math.hypot(triangle.x-site.x,triangle.y-site.y);
        triangles.push({triangle,error,stars:[visible[i],visible[j],visible[k]]});
      }
    }
  }
  triangles.sort((a,b)=>a.error-b.error);
  const orion=triangles.find(t=>t.stars.every(s=>belt.includes(s.hip)));
  return {site,span,extent,orion,best:triangles[0],count:triangles.length,
    closer:triangles.filter(t=>t.error<orion.error).length};
}
