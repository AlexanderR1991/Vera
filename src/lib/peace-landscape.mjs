// Two views of one imaginary coastline. The terrain is an illustration,
// not an environmental model. Render once at build time.
const {sin,cos,hypot,floor,max,min,exp,PI}=Math;
const clamp=t=>max(0,min(1,t));
const ease=t=>clamp(t)**2*(3-2*clamp(t));
const bell=t=>exp(-t*t);
const tau=2*PI;
export const views={ridge:[1200,346],harbour:[900,480]};

function field(seed){
  let x=seed;
  const rand=()=>((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296);
  const a=Float32Array.from({length:65536},rand);
  const at=(u,v)=>a[(u&255)+256*(v&255)];
  function noise(x,y){
    const u=floor(x),v=floor(y),s=ease(x-u),t=ease(y-v);
    return (at(u,v)*(1-s)+at(u+1,v)*s)*(1-t)+(at(u,v+1)*(1-s)+at(u+1,v+1)*s)*t;
  }
  return {rand,noise};
}

export function paint(view,scale=2){
  const [w,h]=views[view], width=w*scale, height=h*scale;
  const pixels=new Uint8ClampedArray(width*height);
  const day=view==="harbour", lake=day?185:266;
  const {rand,noise}=field(8753);
  const put=(x,y,t,a=1)=>{
    if(x<0||x>=width||y<0||y>=height)return;
    const i=x+y*width;
    pixels[i]+=a*(t-pixels[i]);
  };
  function dot(x,y,t,a=1){
    const u=x*scale,v=y*scale,j=floor(u),k=floor(v),s=u-j,b=v-k;
    put(j,k,t,a*(1-s)*(1-b));put(j+1,k,t,a*s*(1-b));
    put(j,k+1,t,a*(1-s)*b);put(j+1,k+1,t,a*s*b);
  }
  function line(x,y,u,v,c,a=1){
    const n=max(1,Math.ceil(scale*hypot(u-x,v-y)));
    for(let i=0;i<=n;i++)dot(x+(u-x)*i/n,y+(v-y)*i/n,c,a);
  }
  function oval(x,y,rx,ry,c,a=1,fill=false){
    if(fill){
      for(let j=Math.ceil((y-ry)*scale);j<=(y+ry)*scale;j++){
        const span=rx*Math.sqrt(max(0,1-((j/scale-y)/ry)**2));
        for(let i=Math.ceil((x-span)*scale);i<=(x+span)*scale;i++)put(i,j,c,a);
      }
    }else{
      const n=Math.ceil(tau*max(rx,ry)*scale);
      for(let i=0;i<n;i++)dot(x+rx*cos(tau*i/n),y+ry*sin(tau*i/n),c,a);
    }
  }

  const cx=day?698:880,cy=day?80:124,r=day?47:79;
  for(let j=0;j<lake*scale;j++)for(let i=0;i<width;i++){
    const x=i/scale,y=j/scale,d=hypot(x-cx,y-cy);
    const air=noise(x/145,y/22)*.55+noise(x/51,y/17)*.3+noise(x/20,y/8)*.15;
    let v=day?181+46*y/lake+28*air:4+17*y/lake+38*bell(d/171)+14*air;
    if(d<r)v=day?252:168+61*(1-d/r)+12*sin(y*2.6)+19*noise(x/19,y/23);
    pixels[j*width+i]=v;
  }
  for(const f of [1,1.08,1.27,1.86])oval(cx,cy,r*f,r*f,255,f===1? .96:.44);
  line(cx,0,cx,lake,255,.4);
  line(cx-r*2,cy,cx+r*2,cy,255,.25);
  for(let j=0;j<144;j++){
    const a=tau*j/144, l=r*1.27, b=l+(j%12?2:6);
    line(cx+cos(a)*l,cy+sin(a)*l,cx+cos(a)*b,cy+sin(a)*b,255,.64);
  }
  for(let i=0;i<1900;i++)dot(rand()*w,rand()*lake,255,rand()**3*.7);
  for(let k=0;k<6;k++){
    const a=rand()*w,b=rand()*lake;
    line(a-4,b,a+4,b,255,.6);line(a,b-4,a,b+4,255,.6);
  }

  // A cascade of ridged noise breaks up the shoulders. Project a slice
  // at a time, keeping only the parts visible from the lake.
  function mountain(x,z){
    const u=day?x*1.18+115:x;
    const range=.87*bell((u-775+74*z)/147)*bell((z-.37)/.34)
      +.72*bell((u-1084-29*z)/178)*bell((z-.59)/.35)
      +.54*bell((u-522+26*z)/193)*bell((z-.7)/.24)
      +.44*bell((u-245-62*z)/129)*bell((z-.41)/.31);
    let p=u/104,q=z*3.4,amp=.56,f=0;
    for(let j=0;j<6;j++){
      f+=amp*(1-Math.abs(2*noise(p,q)-1));
      const prev=p;p=p*1.91-q*.74+11;q=q*1.91+prev*.74+37;amp*=.49;
    }
    return (.14+.86*range)*(.62+.67*f);
  }
  for(let i=0;i<width;i++){
    const x=i/scale;
    let top=lake*scale;
    for(let m=0;m<=192;m++){
      const z=1-m/192;
      const elev=mountain(x,z);
      const base=day?162+33*z:209+81*z;
      const y=base-(day?118:195)*elev;
      const v=floor(y*scale);
      if(v>=top)continue;
      const slope=(mountain(x+.9,z)-elev)*90;
      const side=clamp(.45+slope*.63);
      const haze=1-z;
      const tone=day?71+108*haze+47*side:10+22*haze+97*side**2;
      for(let j=max(v,0);j<top;j++){
        let col=tone+rand()*12;
        if(!day)col+=side*rand()**4*69;
        put(i,j,col);
      }
      const ink=day? .53:.91;
      if(m%4===0)dot(x,y,255,ink);
      if(i%(scale*6)===0)line(x,y,x,min(top/scale,y+4),253,ink*.62);
      if(rand()<.38)dot(x,y+rand()*.78,255,ink*rand());
      top=v;
    }
  }

  // Alpine forest and water. Alternate the branch directions on each
  // trunk, then displace the reflection more in the foreground.
  function pine(x,y,size,c){
    line(x,y,x,y-size,c);
    const layers=Math.ceil(size*.85);
    for(let i=1;i<=layers;i++){
      const t=i/layers, z=size*(.1+.77*t), a=x+(i%2?1:-1)*z*(.09+.18*rand());
      const b=y-size+z;
      line(x,b,a,b+.065*size,c);
      line(x,b-1,a,b+.04*size,c,.7);
      if(i%4===0)dot(a,b+.03*size,255,.92);
    }
  }
  for(let k=0;k<4;k++){
    const hills=x=>lake-(day?12:18)*(3-k)-4-(day?24:32)*noise(x/182,k+5)
      +sin(.018*x+k*1.6)*(day?9:13)+5*noise(x/35,k*11);
    const c=day?145-24*k:55-14*k;
    for(let i=0;i<width;i++){
      const y=hills(i/scale);
      for(let j=floor(y*scale);j<lake*scale;j++)
        put(i,j,c+noise(i/(scale*8),j/(scale*12))*15+(j/scale-y)*.85);
    }
    for(let i=0;i<770;i++){
      const x=w*rand(),s=4+(4+k*3)*rand()**2;
      pine(x,hills(x)+3,s,c+rand()*19);
    }
  }
  for(let y=lake*scale;y<height;y++)for(let x=0;x<width;x++){
    const t=y/scale-lake,u=x/scale;
    const wave=noise(u/22,t*1.4);
    const j=max(0,floor((lake-2-t*(day? .38:1.55)-4*wave)*scale));
    const reflection=pixels[j*width+x];
    const c=day?58+35*wave+44*exp(-t/65):7+12*wave;
    put(x,y,c+reflection*(day? .42:.62)*(.45+.55*wave)+rand()*6);
  }
  for(let i=0;i<(day?5400:2700);i++){
    const x=rand()*w,y=lake+rand()**1.3*(h-lake);
    line(x,y,x+1+rand()**3*24,y,255,rand()**3*.67);
  }
  // White contour waves converge towards the horizon.
  for(let k=0;k<22;k++){
    const d=(k+1)**1.39*(day?3.7:1.18);
    for(let x=0;x<width;x++){
      const u=x/scale;
      const y=lake+d+sin(u*.019-k*.38)*d*.095+cos(u*.028+k*.17)*d*.041;
      if(k%3===0||x%8===0)dot(u,y,255,k%3? .48:.35);
    }
  }

  // The waterfront follows the same rippled curve at each elevation.
  if(day){
    const shore=a=>1+.064*sin(3*a+.4)+.065*cos(5*a-.2)+.033*sin(9*a);
    const island=(x,y)=>hypot((x-477)/292,(y-296)/99)/shore(Math.atan2((y-296)/99,(x-477)/292));
    for(let i=145*scale;i<830*scale;i++)for(let j=178*scale;j<440*scale;j++){
      const x=i/scale,y=j/scale,r=island(x,y),d=island(x,y-8);
      if(d<1)put(i,j,37+31*noise(x/6,y/12));
      if(r<1){
        const forest=48*noise(x/50,y/35)+30*noise(x/8,y/4);
        put(i,j,64+forest+rand()*19);
      }
    }
    function ring(x,y,r,s,c,a=1){
      for(let i=0;i<4200;i++){
        const angle=i*tau/4200, w=shore(angle)*r;
        dot(x+cos(angle)*w*292,y+sin(angle)*w*99*s,c,a);
      }
    }
    for(const d of [0,2,7])ring(477,296+d,1,1,255,.82);
    for(const r of [.49,.52,.76,.79,.92,1.04,1.1,1.21,1.4])ring(477,296,r,1,255,r>1? .37:.97);
    // Elevated walkways between the forested promontories.
    for(const [x,y,a,b] of [[325,243,216,185],[660,246,828,185],[275,284,600,355],[313,345,606,234]]){
      for(let i=0;i<=24;i++){
        const u=x+(a-x)*i/24,v=y+(b-y)*i/24;
        line(u,v,u,v-6,226,.84);
      }
      for(const d of [0,-5,-6])line(x,y+d,a,b+d,255);
    }
    const objects=[];
    for(const [a,b,rx,ry,n] of [[678,266,77,47,520],[318,244,68,31,255],[348,331,54,22,121],[578,338,59,25,97],[444,214,99,30,122],[247,286,45,21,76]]){
      for(let i=0;i<n;i++){
        const ang=rand()*tau,r=Math.sqrt(rand()),x=a+cos(ang)*r*rx,y=b+sin(ang)*r*ry;
        if(island(x,y)>.947)continue;
        const size=5+(1.42-r)*rand()*32;
        objects.push([x,y,size]);
        oval(x+size*.24,y,size*.38,size*.085,5,.3,true);
      }
    }

    // Each storey is a sampled curved facade. The changing radius
    // creates setbacks, planted terraces and slender observatories.
    const buildings=[
      [384,238,24,66],[423,230,18,87],[560,231,20,69],[520,220,16,53],
      [456,248,32,158],[501,253,23,99],[532,250,16,56],[582,267,23,81],
      [349,276,24,58],[389,283,16,44],[420,281,24,104],[491,290,25,88],
      [540,287,19,53],[613,286,12,34],[585,299,17,40],[375,305,23,39],
      [448,308,22,59],[409,320,19,32],[532,318,21,30],[477,324,20,29]
    ];
    for(const [x,y,w,h] of buildings){
      oval(x+h*.32,y+h*.06,w+h*.26,w*.42,9,.48,true);
      objects.push([x,y,w,h]);
    }
    function tower(x,y,w,h){
      const offset=t=>h*.068*sin(PI*t);
      const radius=t=>w*(.76+.22*cos(t*5)+.095*cos(t*15)+.1*(1-t));
      oval(x,y+1,w*1.22,w*.39,239,1,true);
      for(let j=0;j<=scale*h;j++){
        const t=j/(scale*h),b=y-j/scale,l=x+offset(t),r=radius(t);
        const deck=j%(scale*6)<1.5*scale;
        for(let i=Math.ceil(-r*scale);i<r*scale;i++){
          const u=i/(scale*r),rim=Math.sqrt(max(0,1-u*u));
          const strut=(floor(24*Math.asin(u))%4===0);
          const light=exp(-((u+.58)**2)*7);
          const v=deck?214+41*light:strut?174+58*light:52+149*light+rand()*22;
          put(Math.round(l*scale)+i,Math.round((b+rim*r*.31)*scale),v);
        }
        if(j%(12*scale)===0)oval(l,b,r*1.04,r*.32,255,.98);
      }
      const top=y-h,r=radius(1);
      oval(x,top,r*1.1,r*.35,255,1,true);
      oval(x,top,r*.78,r*.23,112,1,true);
      for(let j=0;j<w*1.4;j++)pine(x+(rand()-.5)*r*1.22,top+rand()*2-1,2+rand()*4,38+rand()*105);
      oval(x,top,r*1.15,r*.38,255);
      if(h>=80){
        line(x,top,x,top-h*.24,255);
        line(x+3,top,x+3,top-h*.135,255);
        oval(x,top-h*.24,1.7,1.7,255,1,true);
      }
    }
    for(const [x,y,s,h] of objects.sort((a,b)=>a[1]-b[1])){
      if(h)tower(x,y,s,h);
      else pine(x,y,s,22+rand()*108);
    }
    // A public conservatory on the southern shore.
    for(const [x,y,r] of [[354,348,24],[391,359,32],[432,350,18]]){
      oval(x,y+3,r*1.1,r*.31,238,.92,true);
      oval(x,y,r,r*.31,85,1,true);
      for(let j=0;j<90;j++){
        const a=j*PI/180, s=r*cos(a), b=y-r*.84*sin(a);
        oval(x,b,s,.31*s,248,j%12? .037:.98);
        for(let i=0;i<11;i++){
          const u=PI*i/10+.25*a;
          dot(x+s*cos(u),b+.31*s*sin(u),255);
        }
      }
    }
    // Soft reflections below the quay.
    for(let j=350*scale;j<height;j++)for(let i=311*scale;i<614*scale;i++){
      const x=i/scale,y=j/scale;
      if(island(x,y-10)<1)continue;
      const d=y-350,u=floor((x+10*noise(x/20,y*1.1))*scale);
      const sample=pixels[u+width*floor((336-d*1.76)*scale)];
      put(i,j,sample,.52*bell(d/118));
    }
  }

  // A flock over the ridge. Each pair of wings follows two arcs.
  const flock=day?[[184,53,10],[211,46,6],[232,53,5],[196,61,4],[158,49,5]]:
    [[573,59,12],[607,43,9],[630,32,5],[548,52,7],[530,40,5],[489,45,4],[592,66,5]];
  for(const [x,y,size] of flock){
    for(let i=0;i<60;i++){
      const u=i/30-1,t=Math.abs(u),c=day?40:255;
      const b=y-size*(1.9*t-1.6*t*t+.13*u);
      line(x+size*u,b,x+size*u,b+.15*size*(1-t),c,.87);
    }
  }
  if(!day){
    for(let k=0;k<17;k++){
      for(let i=0;i<width;i++){
        const x=i/scale, t=x/w;
        const y=188+30*sin(11*t+.24)+24*cos(7*t+.14*k)+38*sin(15*t+.09*k);
        const a=.43*(.5+.5*cos(k*7))*ease(t*2);
        if(k%3===0||i%8===0)dot(x,y,255,a);
        if(k%4===0&&i%337===0)oval(x,y,1.3,1.3,255,.9,true);
      }
    }
  }

  if(!day)for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const light=ease((x/width-.18)/.42);
    const v=.12+.88*light+.28*ease((y/height-.72)*4)*(1-light);
    put(x,y,6,1-v);
  }
  return {pixels,width,height};
}
export function tint(v,day){
  const stops=day?[[10,39,42],[34,75,77],[83,124,121],[166,196,186],[251,254,249]]:
    [[3,9,10],[43,70,72],[104,137,136],[180,205,202],[252,255,255]];
  const i=min(3,v>>6),t=(v-64*i)/64;
  return stops[i].map((c,k)=>Math.round(c+(stops[i+1][k]-c)*t));
}
