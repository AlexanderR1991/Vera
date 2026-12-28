// Distances on a sphere. Coordinates in degrees, azimuth clockwise from true north.
const rad=Math.PI/180;
export const wrap=a=>(a%360+360)%360;
export function baseline(a,b){
  const u=a.lat*rad,v=b.lat*rad,d=(b.lon-a.lon)*rad;
  const h=Math.sin((v-u)/2)**2+Math.cos(u)*Math.cos(v)*Math.sin(d/2)**2;
  const arc=2*Math.asin(Math.sqrt(Math.min(1,h)));
  const az=wrap(Math.atan2(Math.sin(d)*Math.cos(v),
    Math.cos(u)*Math.sin(v)-Math.sin(u)*Math.cos(v)*Math.cos(d))/rad);
  return {km:6371.0088*arc,az:arc<1e-10?null:az};
}

// Δ is the published difference from the local river direction. Its sign
// is irrelevant here. Treat each axis as a line, not as the direction of entry.
export function deviation(delta,target=90){
  const a=wrap(delta-target)%180;
  return Math.min(a,180-a);
}

// One rotation per locality. Merge shared rounded coordinates too, so nearby
// sanctuaries in the same complex cannot count as independent random draws.
export function localities(rows){
  const groups=[];
  for(const row of rows){
    const same=g=>g.some(r=>r.place[1]===row.place[1]||(r.lat===row.lat&&r.lon===row.lon));
    const hits=groups.filter(same);
    if(!hits.length){groups.push([row]);continue}
    hits[0].push(row);
    for(const g of hits.slice(1)){hits[0].push(...g);groups.splice(groups.indexOf(g),1)}
  }
  return groups;
}
export function simulate(rows,tolerance=10,target=90,count=1999){
  const groups=localities(rows);
  const hits=(group,shift)=>group.reduce((n,r)=>n+Number(deviation(r.delta+shift,target)<=tolerance+1e-9),0);
  const observed=hits(rows,0);
  let seed=2005115;
  const draws=Array.from({length:count},()=>groups.reduce((n,g)=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return n+hits(g,180*seed/4294967296);
  },0)).sort((a,b)=>a-b);
  const q=p=>draws[Math.floor(p*(draws.length-1))];
  return {observed,groups:groups.length,count,low:q(.05),median:q(.5),high:q(.95),
    atLeast:draws.filter(n=>n>=observed).length,expected:rows.length*tolerance/90};
}

export const periods=[
  [-Infinity,Infinity,"Alle Zeiten","All periods"],
  [-4000,-2056,"Bis 2056 v. Chr.","Through 2056 BCE"],
  [-2055,-1551,"2055–1551 v. Chr.","2055–1551 BCE"],
  [-1550,-1070,"1550–1070 v. Chr.","1550–1070 BCE"],
  [-1069,Infinity,"Ab 1069 v. Chr.","From 1069 BCE"]
];
export function filterSites(sites,type,period){
  const [start,end]=periods[period];
  return sites.filter(s=>(!type||s.type.includes(type))&&s.start<=end&&s.end>=start);
}

export function rising(lat,dec){
  const x=Math.sin(dec*rad)/Math.cos(lat*rad);
  return Math.abs(x)>1 ? null : Math.acos(x)/rad;
}

// North-up equidistant cylindrical drawing. Never measure distances in pixels.
export function projection(center,zoom){
  // Keep the frame within the clipped coastline, even at delta sites.
  const scale=61*zoom;
  const lat=zoom>1?Math.min(center.lat,32.18-310/scale):26.99;
  const cos=Math.cos(lat*rad);
  const c={lat,lon:zoom>1?Math.min(center.lon,35.98-260/(scale*cos)):31.1};
  const xy=(lon,lat)=>[+(260+(lon-c.lon)*scale*cos).toFixed(2),+(310-(lat-c.lat)*scale).toFixed(2)];
  return {xy,scale,kmPerUnit:111.195/scale};
}
