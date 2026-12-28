// Re-render the geography for this edition. Run with Node 22 + sharp from the site lockfile.
// Display images only. Numerical analysis uses the raw, georeferenced FMAP strips.
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const revision="f3ddab73b7b563f23cc33cea6e6ed0f74f096619";
const root="https://raw.githubusercontent.com/AlexanderR1991/VENUS/"+revision+"/";
const out="public/images/venus";
await mkdir(out,{recursive:true});
async function fetchFile(file){
  const res=await fetch(root+file,{signal:AbortSignal.timeout(60000)});
  if(!res.ok)throw Error(file+" "+res.status);
  return Buffer.from(await res.arrayBuffer());
}
async function pixels(path){
  return sharp(await fetchFile(path)).greyscale().raw().toBuffer({resolveWithObject:true});
}
async function store(name,pipeline,q=85){
  const buf=await pipeline.webp({quality:q,effort:5}).toBuffer();
  await writeFile(out+"/"+name+".webp",buf);
  console.log("image",name,buf.length);
}
const records=JSON.parse(await fetchFile("atlas/registered.json"));
const hold=JSON.parse(await fetchFile("research/holdout.json"));
const extension=JSON.parse(await fetchFile("research/east-west/results.json"));
function verify({data,info},t){
  if(info.width!==t.window[2]||info.height!==t.window[3]||
      createHash("sha256").update(data).digest("hex")!==t.sha256)throw Error("Changed grid");
}
function grey(im){
  // Use one display transfer for all FMAP panels, including the controls.
  const data=im.data.map(n=>n===0?0:Math.min(255,Math.max(12,(n-125)*1.55+136)));
  return sharp(data,{raw:im.info});
}
for(const [target,key] of [["PIA00149-A3","maxwell"],["PIA00147-B3","alpha"]]){
  const t=records.find(s=>s.id===target.slice(0,8)).tile;
  const full=await pixels("atlas/tiles/"+t.stem+".png");
  verify(full,t);
  const x=Math.floor(t.window[2]/2),w=Math.floor(3*t.window[2]/4)-x;
  await store(key,grey(full).extract({left:x,top:target.endsWith("A3")?0:384,width:w,height:384})
    .resize(384,384,{fit:"fill"}),92);
  const test=hold.find(s=>s.target===target);
  const img=await pixels("research/"+target+"-external.png");
  verify(img,test);
  await store(key+"-outer",grey(img).resize(960,240,{fit:"fill"}),83);
  for(const s of extension.strips.filter(s=>s.target===target)){
    const source=await pixels("research/east-west/"+s.file);
    verify(source,s);
    await store(key+"-"+s.direction.toLowerCase(),grey(source).resize(800,400,{fit:"fill"}),78);
  }
}
// Orthographic projection, north up. Center 26 N, 10 E. C3 voids remain dark blue.
const grid=await pixels("atlas/radar.jpg"),mask=await pixels("atlas/radar-valid.png");
const w=grid.info.width,h=grid.info.height;
if(w!==8192||h!==4096||mask.data.length!==w*h)throw Error("C3 bounds");
const N=1200,r=N/2,rgba=Buffer.alloc(N*N*4);
const phi=26*Math.PI/180,lon=10*Math.PI/180,sp=Math.sin(phi),cp=Math.cos(phi);
const palette=[[19,11,11],[60,26,13],[156,76,34],[231,154,84],[255,235,197]];
for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const x=(i+.5-r)/r,y=(r-j-.5)/r,z2=1-x*x-y*y;
  if(z2<0)continue;
  const z=Math.sqrt(z2);
  const a=Math.asin(y*cp+z*sp);
  const b=lon+Math.atan2(x,z*cp-y*sp);
  const t=Math.floor(h*(.5-a/Math.PI))*w+Math.floor(w*(1.5+b/(2*Math.PI)))%w;
  const idx=4*(j*N+i);
  const intensity=Math.min(3.9999,grid.data[t]*4/255),u=Math.floor(intensity);
  const lighting=.125+1.02*Math.pow(Math.max(0,.71*z-.57*x+.40*y),.64);
  for(let k=0;k<3;k++){
    const value=palette[u][k]+(palette[u+1][k]-palette[u][k])*(intensity-u);
    rgba[idx+k]=Math.min(255,mask.data[t]===0?[12,24,34][k]:
        value*lighting+[54,38,25][k]*(1-z)**5);
  }
  rgba[idx+3]=255;
}
await store("globe",sharp(rgba,{raw:{width:N,height:N,channels:4}}).resize(1050),86);
