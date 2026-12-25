import {releases, sector, radius} from "./methane-iris.mjs";

// A still, seeded texture behind the chart. The stroke tips and verdict
// arcs in the SVG are the scales. This layer encodes no additional readings.
export function fibres(size){
  let seed=190517;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const light=new Float32Array(size*size);
  const scale=size/540;
  const {sin,cos}=Math;
  function grain(a,r,energy){
    const x=(270+r*sin(a))*scale, y=(270-r*cos(a))*scale;
    const i=Math.floor(x), j=Math.floor(y);
    if(i<0||j<0||i+1>=size||j+1>=size)return;
    const d=j*size+i, fx=x-i, fy=y-j;
    light[d]+=energy*(1-fx)*(1-fy);
    light[d+1]+=energy*fx*(1-fy);
    light[d+size]+=energy*(1-fx)*fy;
    light[d+size+1]+=energy*fx*fy;
  }
  for(let k=0;k<releases.length;k++){
    const {rays}=sector(k);
    for(const {a,n} of rays){
      const ragged=5*sin(7*a)+2*cos(19*a)+2*sin(73*a);
      const start=49+ragged;
      const end=radius(n);
      const fold=sin(9*a+2*sin(5*a))+.4*cos(32*a);
      for(let f=0;f<16;f++){
        const phase=random()*6.28, scatter=random()**3, offset=(random()-.5)*.021;
        const lo=start+random()*11, hi=end*(.76+random()*.32)+random()**6*39;
        const energy=(.013+random()**5*.42)*scale;
        for(let r=lo;r<hi;r+=.53){
          const t=(r-lo)/(hi-lo);
          const twist=sin(t*Math.PI)*(.104*fold+.057*sin(3*t+phase)+.008*sin(.17*r+phase));
          const angle=a+offset+twist+.078*sin(6*a+t*3)*(1-t)+(random()-.5)*scatter*.23;
          const ribbon=1+.86*Math.exp(-(((r-86-8*fold)/8)**2));
          grain(angle,r,energy*ribbon*(.45+.55*sin(Math.PI*t))*(.2+random()));
        }
      }
      for(let z=0;z<130;z++){
        const r=start+random()*(end+53-start);
        grain(a+(random()-.5)*.1,r,random()**5*1.7);
      }
    }
  }
  const pixels=new Uint8ClampedArray(size*size*4);
  for(let i=0;i<light.length;i++){
    const v=1-Math.exp(-light[i]);
    pixels[4*i]=235; pixels[4*i+1]=247; pixels[4*i+2]=255; pixels[4*i+3]=255*v;
  }
  return pixels;
}
