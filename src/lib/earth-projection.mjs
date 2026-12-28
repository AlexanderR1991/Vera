// Orthographic globe, degrees in the catalogue, pixels on the surface.
// The far hemisphere must never receive pointer events.
export const rad=Math.PI/180;
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const wrap=lon=>lon-360*Math.floor((lon+180)/360);
export function projection({lat,lon},r,cx,cy){
  const c=Math.cos(lat*rad),s=Math.sin(lat*rad);
  function point(lat,lonEast){
    const phi=lat*rad,delta=(lonEast-lon)*rad,cos=Math.cos(phi);
    const x=cos*Math.sin(delta),y=Math.sin(phi),z=cos*Math.cos(delta);
    return {x:cx+r*x,y:cy-r*(c*y-s*z),z:c*z+s*y};
  }
  function locate(x,y){
    const u=(x-cx)/r,v=(cy-y)/r,d=1-u*u-v*v;
    if(d< -1e-10)return null;
    const z=Math.sqrt(Math.max(0,d));
    return {lat:Math.asin(clamp(v*c+z*s,-1,1))/rad,lon:wrap(lon+Math.atan2(u,z*c-v*s)/rad)};
  }
  return {point,locate,r,cx,cy};
}

// Keep the picked geographical point at the same screen position. At a pole
// the requested north-up view may not exist, so stop at the pole.
export function centreOn(anchor,x,y,r,cx,cy){
  const u=(x-cx)/r,v=(cy-y)/r,z=Math.sqrt(Math.max(0,1-u*u-v*v));
  const lat=Math.asin(clamp(Math.sin(anchor.lat*rad)/Math.max(1e-9,Math.hypot(v,z)),-1,1))-Math.atan2(v,z);
  return {lat:clamp(lat/rad,-89.99,89.99),lon:wrap(anchor.lon-Math.atan2(u,z*Math.cos(lat)-v*Math.sin(lat))/rad)};
}

export function interpolate(a,b,t){
  const q=t*t*(3-2*t);
  return {lat:a.lat+(b.lat-a.lat)*q,lon:wrap(a.lon+wrap(b.lon-a.lon)*q),zoom:a.zoom*(b.zoom/a.zoom)**q};
}

export function decode(line){
  let x=0,y=0;
  const points=[];
  for(let n=0;n<line.length;n+=2)points.push([(x+=line[n])/100,(y+=line[n+1])/100]);
  return points;
}

// Split large rings before projection, so the hidden side cannot fold back
// over the visible one. Fill all fragments together, stroke only real coasts.
export function tiles(points,output=[]){
  let a=180,b=-180,c=90,d=-90;
  for(const [x,y] of points){
    a=Math.min(a,x);b=Math.max(b,x);c=Math.min(c,y);d=Math.max(d,y);
  }
  if(Math.max(b-a,d-c)<=12){output.push(points);return output}
  const i=b-a>d-c?0:1,mid=i?(c+d)/2:(a+b)/2,lo=[],hi=[];
  let p=points.at(-1);
  for(const q of points){
    if((p[i]<mid)!==(q[i]<mid)){
      const f=(mid-p[i])/(q[i]-p[i]),cut=[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f];
      lo.push(cut);hi.push(cut);
    }
    (q[i]<mid?lo:hi).push(q);
    p=q;
  }
  if(lo.length>=3)tiles(lo,output);
  if(hi.length>=3)tiles(hi,output);
  return output;
}
