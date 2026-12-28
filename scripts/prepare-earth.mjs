// Run with the geojson folder of nvkelso/natural-earth-vector as argument.
// Natural Earth, public domain. No service or network at runtime.
import {readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
const read=name=>JSON.parse(readFileSync(join(process.argv[2],name+".geojson"))).features;
const coast=read("ne_50m_land");
const lakes=read("ne_50m_lakes");
const streams=read("ne_110m_rivers_lake_centerlines");

// Douglas–Peucker in geographic degrees. Preserve extra detail around Egypt.
function compact(line,tol=.105) {
  const values=[];
  function keep(a,b){
    const [x,y]=line[a],dx=line[b][0]-x,dy=line[b][1]-y;
    const length=dx*dx+dy*dy||1;
    let score=1,mid;
    for(let k=a+1;k<b;k++){
      const [u,v]=line[k],t=Math.min(1,Math.max(0,((u-x)*dx+(v-y)*dy)/length));
      const tolerance=(u>25&&u<37&&v>19&&v<34) ? .014 : tol;
      const d=((u-x-t*dx)**2+(v-y-t*dy)**2)/(tolerance*tolerance);
      if(d>score){mid=k;score=d}
    }
    if(mid){keep(a,mid);keep(mid,b)}
    else values.push(line[a]);
  }
  keep(0,line.length-1);
  values.push(line.at(-1));
  let x=0,y=0;
  return values.flatMap(([u,v])=>{
    const a=Math.round(u*100),b=Math.round(v*100),pair=[a-x,b-y];
    x=a;y=b;return pair;
  });
}
const rings=features=>features.flatMap(({geometry:{type,coordinates}})=>
  (type==="Polygon"?coordinates:coordinates.flat())).map(line=>{
    const outline=compact(line);
    // Retain small islands such as Rapa Nui and Pohnpei.
    return outline.length<8?compact(line,.014):outline;
  }).filter(a=>a.length>=8);
const data={land:rings(coast),lakes:rings(lakes),rivers:streams.map(({properties,geometry})=>{
  // The detailed local river takes over at the northern end.
  const path=geometry.coordinates;
  if(properties.name!=="Nile")return compact(path);
  const pts=path.filter(([,lat])=>lat<21.7),join=[31.1854,21.7];
  return compact(pts[0][1]>pts.at(-1)[1]?[join,...pts]:[...pts,join]);
})};
writeFileSync("src/lib/earth-coast.json",JSON.stringify(data).replaceAll("],[","],\n[")+"\n");
