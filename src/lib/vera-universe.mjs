// A symbolic orbital drawing, not an astronomical catalogue.
// Seeded coordinates keep all 1,200 stars fixed across palettes and devices.
export function stars(count=1200) {
  let seed = 137;
  const next = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  return Array.from({length:count}, () => [next(),next(),next()]);
}

// Shared radiance buffer. The image plane uses a height of 900 units.
export function lightField(width,height) {
  const scale = height / 900, cx = width*.672, cy = height*.46;
  const {sin,cos,hypot,exp,PI,max,min,abs} = Math;
  const sky = new Float32Array(width*height*3);
  function add(k,a,c) {
    sky[k] += a*c[0]; sky[k+1] += a*c[1]; sky[k+2] += a*c[2];
  }
  function dot(x,y,a,c) {
    if (x<0 || y<0 || x>=width-1 || y>=height-1) return;
    const i=x|0, j=y|0, u=x-i,v=y-j, k=(j*width+i)*3;
    add(k,a*(1-u)*(1-v),c);
    add(k+3,a*u*(1-v),c);
    add(k+3*width,a*(1-u)*v,c);
    add(k+3*width+3,a*u*v,c);
  }
  function glow(x,y,r,brightness,c) {
    for(let j=max(0,Math.floor(y-r*3)); j<min(height,y+r*3); j++)
      for(let i=max(0,Math.floor(x-r*3)); i<min(width,x+r*3); i++) {
        const d=((i-x)**2+(j-y)**2)/(r*r);
        add((j*width+i)*3, brightness*exp(-d),c);
      }
  }
  const tau = 2*PI;
  // Integrate light along each projected curve, with subpixel coverage.
  function trace(n,fn,colour,strength) {
    let [x,y]=fn(0);
    for(let j=1;j<=n;j++) {
      const [u,v,z=1]=fn(j*tau/n), len=hypot(u-x,v-y)*scale;
      const steps=Math.max(1,Math.ceil(len*1.16));
      for(let k=0;k<steps;k++)
        dot(cx+scale*(x+(u-x)*k/steps),cy+scale*(y+(v-y)*k/steps),strength*z*len/steps * (scale/.84),colour);
      x=u; y=v;
    }
  }

  function resolve(base) {
    const rgb=new Uint8Array(sky.length);
    for(let i=0;i<sky.length;i++) rgb[i]=Math.round(255-base[i%3]*exp(-sky[i]));
    return rgb;
  }
  return {scale,cx,cy,sky,add,dot,glow,trace,resolve};
}

export function paint(width, height) {
  const {scale,cx,cy,glow,dot,trace,resolve}=lightField(width,height);
  const {sin,cos,exp,PI,abs}=Math, tau=2*PI;
  const cyan=[.28,.82,1], jade=[.27,1,.84], gold=[1,.52,.21], ice=[.76,.94,1];
  glow(cx+60*scale,cy-100*scale,404*scale,.14,cyan);
  glow(cx-210*scale,cy+120*scale,194*scale,.16,jade);
  glow(cx+188*scale,cy-150*scale,117*scale,.18,gold);
  glow(0,height,500*scale,.13,[.4,.36,1]);
  for(const [x,y,a] of stars()) {
    const u=x*width,v=y*height, b=a**5;
    dot(u,v,(.2+1.6*b)*scale*scale*1.35,ice);
    if(b>.5) glow(u,v,(.36+b*.43)*scale,b*.7,ice);
    if(b>.93) glow(u,v,(b*7)*scale,b*.095,cyan);
  }
  // Ellipses cross the whole field at a shallow inclination.
  for(let i=0;i<136;i++) {
    const f=i/135;
    trace(1200,t=>{
      const x=(500+900*f)*cos(t), y=(94+110*f)*sin(t);
      return [x,y-.32*x+48*sin(f*PI)*cos(t),.1+.9*(.5+.5*sin(t))];
    },i%5===0?gold:cyan,.22*(.08+.92*sin(f*PI)));
  }
  // A toroidal surface drawn with individual filaments.
  for(let i=0;i<168;i++) {
    const p=tau*i/168;
    const c=ice.map((_,k)=>cyan[k]*.35+jade[k]*(.5+.5*sin(p))+gold[k]*(.5+.5*cos(p))**4*1.65);
    trace(1400,t=>{
      const a=p+3*t, r=222+100*cos(a)+27*sin(2*t);
      const x=r*cos(t), y=r*sin(t), z=110*sin(a)+31*cos(2*t+p);
      const u=.886*x+.463*y*.77,v=-.463*x+.886*y*.77+z*.68;
      return [.966*u+.259*v,-.259*u+.966*v,.50+.47*cos(t+p)];
    },c,.55);
  }
  for(let j=0;j<9;j++) {
    const f=j/8;
    trace(1400,t=>{
      const r=250+178*f+24*sin(3*t-f),x=r*cos(t),y=r*sin(t);
      return [x,y*(.81+.14*f)-.24*x,.56+.44*sin(2*t+f)];
    },j%2?cyan:gold,.27);
  }
  glow(cx-164*scale,cy+35*scale,65*scale,.29,cyan);
  glow(cx+198*scale,cy-190*scale,61*scale,.23,gold);
  glow(cx,cy,57*scale,.24,jade);
  glow(cx,cy,12*scale,1.3,cyan);
  glow(cx,cy,3*scale,5,ice);
  for(let i=0;i<36;i++) {
    const p=i*tau/36;
    trace(480,t=>{
      const r=31+4*cos(6*t+p);
      return [r*cos(t),r*sin(t),.4+.34*cos(t+p)];
    },ice,.24);
  }
  for(let i=-197;i<=197;i++) dot(cx+i*scale,cy-.207*i*scale,.8*exp(-abs(i)/65),cyan);
  glow(cx+23*scale,cy-23*scale,4*scale,3,gold);
  return resolve([251,247,237]);
}
