import {stars,lightField} from "./vera-universe.mjs";
const {sin,cos,hypot,exp,min,PI}=Math;
const tau=2*PI;
export const angles=[0,37,73];

// Rz(-0.28) Rx(tilt), then orthographic projection along the depth axis.
// The point catalogue and the mark in the middle stay in the image plane.
export function camera(tilt) {
  if(!Number.isFinite(tilt)) throw new TypeError("Invalid tilt");
  const roll=-.28, c=cos(roll),s=sin(roll),ca=cos(tilt*PI/180),sa=sin(tilt*PI/180);
  return (x,y,z)=>{
    const v=y*ca-z*sa;
    return [c*x-s*v, s*x+c*v, y*sa+z*ca];
  };
}

// The catalogue is sampled once in the 1920×1080 composition. Reject stars
// under the aperture, in the margin or at an already occupied pixel.
export function eclipseStars() {
  const catalogue=[], used=new Set();
  for(const [x,y,a] of stars(1800)) {
    if(x<.005 || x>.995 || y<.008 || y>.992) continue;
    if(hypot((x-.672)*1600,(y-.46)*900) <= 144) continue;
    const pixel=Math.round(x*1920)+1920*Math.round(y*1080);
    if(used.has(pixel)) continue;
    used.add(pixel);
    catalogue.push([x,y,a]);
    if(catalogue.length===1200) return catalogue;
  }
  throw new Error("Incomplete star field");
}

export function eclipse(width,height,tilt) {
  const {scale,cx,cy,sky,add,dot,glow,trace,resolve}=lightField(width,height);
  const pearl=[.92,.93,.97], amber=[1,.63,.36], smoke=[.45,.54,.66];
  const project=camera(tilt);
  glow(cx,cy,420*scale,.087,smoke);
  glow(cx-210*scale,cy+45*scale,96*scale,.12,amber);
  for(const [x,y,a] of eclipseStars()) {
    const u=x*width,v=y*height,b=a**4;
    dot(u,v,(.43+3.1*b)*scale*scale,pearl);
    if(b>.5) glow(u,v,(.4+b*.5)*scale,b*.8,pearl);
    if(b>.92) glow(u,v,(b*7)*scale,b*.1,smoke);
  }
  // Three families of filaments. Depth controls the light of the inner shell.
  for(let i=0;i<148;i++) {
    const f=i/148,p=tau*f;
    trace(720,t=>{
      const r=218+320*f*f+48*sin(3*t+3*p);
      const [x,y]=project(r*cos(t),r*sin(t),65*sin(2*t+p)*cos(p)+45*sin(5*t+p));
      return [x,y,(.65+.35*sin(t-p))*(1-f)];
    },i%5===0?amber:pearl,.44);
  }
  for(let i=0;i<87;i++){
    const f=i/87;
    trace(720,t=>{
      const r=260+1000*f*f;
      const [x,y]=project(r*cos(t),r*sin(t),62*sin(t+f*9));
      return [x,y,(.5+.45*cos(t+1))*min(1,2.4-2.4*f)];
    },smoke,.26);
  }
  for(let i=0;i<280;i++){
    const f=i/280,p=tau*f;
    trace(480,t=>{
      const r=178+48*cos(3*t+p);
      const [x,y,z]=project(r*cos(t),r*sin(t),184*sin(3*t+p));
      return [x,y,(.65+.35*cos(t+p))*(z>0?.94:.36)];
    },i%4?pearl:amber,.146);
  }
  // The central aperture is a graphic device, not a lensing simulation.
  for(let j=0;j<height;j++) for(let i=0;i<width;i++) {
    const d=hypot(i-cx,j-cy)/scale-137, k=(j*width+i)*3;
    if(d<0) sky[k]=sky[k+1]=sky[k+2]=0;
    else {
      add(k,.25*exp(-d/28),smoke);
      add(k,1.3*exp(-d/1.5),pearl);
    }
  }
  for(let i=0;i<120;i++){
    const a=tau*i/120;
    const r=106;
    dot(cx+r*cos(a)*scale,cy+r*sin(a)*scale,scale*(i%10?.62:2.6),pearl);
  }
  glow(cx-131*scale,cy+48*scale,21*scale,.55,amber);
  glow(cx-131*scale,cy+48*scale,4*scale,2.5,pearl);
  glow(cx,cy,2.5*scale,4,amber);
  glow(cx,cy,27*scale,.28,amber);
  return resolve([251,250,248]);
}
