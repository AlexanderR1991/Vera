// Optical study of Vera's open circle. Optional offline artwork tool.
// Run "node scripts/render-aperture.mjs" using sharp from Astro's image stack.
// The site uses the finished WebP. No shader or canvas runs on a reader's device.
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const dir = fileURLToPath(new URL("../public/images/objekte/",import.meta.url));
await mkdir(dir,{recursive:true});
const {sin,cos,PI,exp,pow}=Math;
const turn = PI*2;
let seed=20261214;
function random() {
  seed = (1664525*seed+1013904223)>>>0;
  return seed / 4294967296;
}

const size=1600, pixels=new Float32Array(size*size*3);
function deposit(x,y,r,g,b) {
  const xi=Math.floor(x), yi=Math.floor(y);
  if(xi<0||yi<0||xi>=size-1||yi>=size-1) return;
  const dx=x-xi, dy=y-yi;
  for(let i=0;i<2;i++) for(let j=0;j<2;j++) {
    const k=3*((yi+j)*size+xi+i);
    const a=(i?dx:1-dx)*(j?dy:1-dy);
    pixels[k]+=a*r;
    pixels[k+1]+=a*g;
    pixels[k+2]+=a*b;
  }
}

// Trace poloidal loops. A small twist turns the bundle's cross-section as
// it orbits the aperture. The innermost edge stays circular and in focus.
for(let i=0;i<4400;i++) {
  const u=random()*turn;
  const phase=u*2 + 0.6*sin(3*u);
  const a=sin(7*u+0.6*cos(9*u))+0.55*sin(11*u-2.1);
  const ragged=random()**7;
  const radius=335+43*cos(3*u-1)+27*sin(5*u+.7)+12*a+110*ragged;
  const aperture=236+54*random()**3 +.65*sin(17*u);
  const skew=0.49+.18*sin(2*u+1)+0.085*cos(6*u)+.07*(random()-.5);
  const shade=(.30+random()**4*1.7)*(.65+.26*sin(4*u-.5)+.095*cos(7*u));
  const hue=3.0*u+.14*a+1.6*random();
  const lum=.24*shade;
  const n=1200;
  for(let j=0;j<n;j++){
    const t=j*turn/n;
    const h=(1-cos(t))*.5;
    const theta=u+skew*sin(t)+.38*h;
    const f=sin(3*t+phase+1.2*sin(4*u))+.3*sin(7*t+u*5);
    const r=aperture+h*(radius+23*f);
    const z=sin(t)*radius*.56;
    const x=r*cos(theta)+.46*z*h;
    const y=r*sin(theta)+.22*z*h;
    const drift=.32+3.8*ragged+9*h*random()**10;
    const w=lum*(.24+random()**3*3.1)*(1-.34*h)*(.5+.5*pow(cos(2*t+u),2));
    const tint=.32*cos(1.7*t+.4);
    deposit(size/2+x+drift*(random()-.5),size/2+y+drift*(random()-.5),
      w*(1+tint*sin(hue+t)),w*(1+tint*sin(hue+t-2.1)),w*(1+tint*sin(hue+t+2.1)));
  }
}

// A sparse, softer spray extends beyond the field lines.
for(let i=0;i<63000;i++){
  const a=turn*random();
  const r=258+random()*(428+64*cos(a*3));
  const theta=a+sin(2.2*r/580+4*a)*.12;
  const w=(random()**5)*.8;
  const x=size/2+r*cos(theta), y=size/2+r*sin(theta);
  deposit(x,y,w,w,w);
  if(i%18===0) {
    for(let k=1;k<7;k++){
      const v=w*(1-k/7);
      deposit(x+k*cos(theta),y+k*sin(theta),v,v,v);
    }
  }
}

const data=Buffer.alloc(pixels.length);
for(let i=0;i<pixels.length;i++){
  const base=8+i%3;
  data[i]=base+Math.round((255-base)*(1-exp(-pixels[i]*1.4)));
}
for(const width of [720,1280]){
  await sharp(data,{raw:{width:size,height:size,channels:3}})
    .resize(width).webp({quality:86,effort:5}).toFile(dir+'iris-'+width+'.webp');
}
