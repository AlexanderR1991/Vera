import atlas from "./earth-coast.json" with {type:"json"};
import nile from "../../public/research/nile-landscape.v1.json" with {type:"json"};
import {rad,decode,tiles} from "./earth-projection.mjs";

const land=atlas.land.map(decode), lakes=atlas.lakes.map(decode);
const pieces=land.flatMap(ring=>tiles(ring)),rivers=atlas.rivers.map(decode);
const tau=2*Math.PI;
function circle(ctx,x,y,r){
  ctx.beginPath();ctx.arc(x,y,r,0,tau);
}
function radial(ctx,x,y,r,stops){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  for(const [k,v] of stops)g.addColorStop(k,v);
  return g;
}
function pattern(ctx){
  const tile=document.createElement("canvas");
  tile.width=tile.height=192;
  const g=tile.getContext("2d");
  let seed=93;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let y=0;y<192;y+=4)for(let x=0;x<192;x+=4){
    g.fillStyle="rgba(175,244,218,"+(.07+rand()*.28)+")";
    g.fillRect(x+y%8/2,y,1.3,1.3);
  }
  for(let n=0;n<8000;n++){
    g.fillStyle=rand()<.5?"#beffe313":"#00142a33";
    g.fillRect(rand()*192,rand()*192,1,1);
  }
  return ctx.createPattern(tile,"repeat");
}
function sky(ctx,w,h){
  let seed=319;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let k=0;k<w*h/780;k++){
    const x=rand()*w,y=rand()*h;
    ctx.fillStyle="rgba(209,231,245,"+(.12+.65*rand())+")";
    const d=.36+rand()**5*1.35;
    ctx.fillRect(x,y,d,d);
    if(k%89===0){
      ctx.fillStyle="#a5d9ff44";
      ctx.fillRect(x-2,y,5,.7);ctx.fillRect(x,y-2,.7,5);
    }
  }
}

function grid(view,step){
  const span=step>=10?180:step>=5?80:step>=1?30:8;
  const lines=[];
  const lo=Math.floor(view.lon/step)*step,la=Math.floor(view.lat/step)*step;
  const meridian=span>=80||Math.abs(la)>65?180:span*2;
  for(let n=-meridian;n<meridian;n+=step){
    const row=[];
    for(let k=Math.max(-90,la-span);k<=Math.min(90,la+span);k+=step/5)row.push([lo+n,k]);
    lines.push(row);
  }
  for(let n=-span;n<=span;n+=step){
    if(Math.abs(la+n)>=90)continue;
    const row=[];
    for(let k=-meridian;k<=meridian;k+=step/5)row.push([lo+k,la+n]);
    lines.push(row);
  }
  return lines;
}

export function paintSurface(ctx){
  const grain=pattern(ctx);
  return (view,{point,cx,cy,r},w,h)=>{
    ctx.clearRect(0,0,w,h);
    const zoom=view.zoom,regional=zoom>3;
    if(zoom<3){
      sky(ctx,w,h);
      ctx.fillStyle=radial(ctx,cx,cy,r*1.55,[[0,"#193645"],[.6,"#113342"],[.652,"#133449"],[.72,"#0a1a2899"],[1,"#122a3700"]]);
      ctx.fillRect(0,0,w,h);
      ctx.strokeStyle="#81b5cf44";ctx.lineWidth=.65;
      circle(ctx,cx,cy,r+12);ctx.stroke();
      ctx.beginPath();
      for(let j=0;j<360;j+=2){
        const x=Math.cos(j*rad),y=Math.sin(j*rad),n=j%30===0?10:j%10===0?6:2;
        ctx.moveTo(cx+x*(r+15),cy+y*(r+15));ctx.lineTo(cx+x*(r+15+n),cy+y*(r+15+n));
      }
      ctx.stroke();
    }
    ctx.save();
    circle(ctx,cx,cy,r);ctx.clip();
    ctx.fillStyle=radial(ctx,cx-r*.36,cy-r*.34,r*1.38,[[0,"#153649"],[.57,"#0a2033"],[1,"#040e19"]]);
    ctx.fillRect(0,0,w,h);
    function path(lines,closed){
      ctx.beginPath();
      for(const row of lines){
        // A 12° tile fully behind the tangent plane contributes no land.
        if(closed&&point(row[0][1],row[0][0]).z<-.31)continue;
        let pen=false;
        for(const [lon,lat] of row){
          const {x,y,z}=point(lat,lon);
          if(z<0&&!closed){pen=false;continue}
          // Keep the rear edge beyond the circular clip at the limb.
          const k=z<0?1-z:1;
          const u=cx+(x-cx)*k,v=cy+(y-cy)*k;
          if(!pen)ctx.moveTo(u,v);
          else ctx.lineTo(u,v);
          pen=true;
        }
        if(closed)ctx.closePath();
      }
    }
    path(pieces,true);
    ctx.fillStyle=radial(ctx,cx-r*.32,cy-r*.4,r*1.32,[[0,"#42837c"],[.46,"#24535a"],[.8,"#193446"],[1,"#112435"]]);
    ctx.fill("evenodd");
    ctx.fillStyle=grain;ctx.fill("evenodd");
    path(land,false);
    ctx.lineJoin="round";ctx.lineCap="round";
    for(const [width,color] of [[6,"#8afee50a"],[2.7,"#76dccc21"],[.7,"#95e3cbad"]]){
      ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
    }
    path(lakes,true);ctx.fillStyle="#0d2737";ctx.fill("evenodd");
    path(rivers,false);ctx.strokeStyle="#7bc9d385";ctx.lineWidth=.85;ctx.stroke();
    path(grid(view,zoom<2?15:zoom<6?5:zoom<23?1:.5),false);
    ctx.lineWidth=.62;ctx.strokeStyle="#b9e3eb38";ctx.stroke();
    if(regional){
      path([nile.seas[2]],true);ctx.fillStyle="#123b4e";ctx.fill();
    }
    path(nile.rivers,false);
    ctx.strokeStyle="#00d9ff3a";ctx.lineWidth=regional?7:4;ctx.stroke();
    ctx.strokeStyle="#92f3ff";ctx.lineWidth=regional?2:1.35;ctx.stroke();
    ctx.fillStyle=radial(ctx,cx,cy,r,[[0,"#00132400"],[.55,"#00132400"],[.88,"#030e2045"],[.975,"#00101f99"],[1,"#64ccc67a"]]);
    ctx.fillRect(0,0,w,h);
    ctx.restore();
    if(zoom<3){
      circle(ctx,cx,cy,r);
      ctx.strokeStyle="#9feddcc4";ctx.lineWidth=1.1;ctx.stroke();
    }
  };
}

export function drawPlaces(ctx,points,area,active,hover){
  const {w,h,small,top,bottom,right}=area;
  const candidates=points.filter(p=>p.z>0&&p.x>4&&p.x<w-4&&p.y>4&&p.y<h-4);
  const hits=[],labels=[];
  const rank=p=>p.id===hover?5:p.id===active?4:p.priority?3:p.z;
  candidates.sort((a,b)=>rank(b)-rank(a));
  for(const p of candidates){
    const parent=hits.find(q=>q.id!=="nil"&&p.id!=="nil"&&
      Math.hypot(q.x-p.x,q.y-p.y)<(small?24:19));
    if(parent){parent.members.push(p.id);continue}
    p.members=[p.id];
    hits.push(p);
  }
  ctx.font=(small?"11":"12")+"px ui-monospace, monospace";
  for(const p of hits){
    const focus=p.id===active||p.id===hover;
    const color=focus?"#ffd494":p.nile?"#b8f9ff":"#ffba80";
    const {x,y}=p;
    const glow=focus?30:15;
    ctx.fillStyle=radial(ctx,x,y,glow,[[0,color+"91"],[.45,color+"30"],[1,color+"00"]]);
    ctx.fillRect(x-glow,y-glow,glow*2,glow*2);
    ctx.lineWidth=focus?1.4:.75;ctx.strokeStyle=color;
    circle(ctx,x,y,focus?9:5.7);ctx.stroke();
    if(focus){ctx.strokeStyle=color+"70";circle(ctx,x,y,15);ctx.stroke()}
    ctx.fillStyle=focus?"#ffedcd":color;circle(ctx,x,y,focus?4:2.75);ctx.fill();
    if(labels.length>=(small?6:13)||p.z<.06)continue;
    const label=p.name+(p.members.length>1?" +"+(p.members.length-1):"");
    const width=ctx.measureText(label).width+14;
    const dir=x<w*.4?-1:1;
    for(const [side,dy] of [[dir,-23],[-dir,-23],[dir,23],[-dir,23],[dir,-46],[-dir,-46],[dir,46],[-dir,46]]){
      const left=x+side*(small?17:24)-(side<0?width:0),ty=y+dy,edge=left+width;
      if(left<6||edge>right||ty<top+12||ty>h-bottom-12)continue;
      if(small&&left<61&&ty<213)continue;
      if(!small&&left<w*.25&&ty<138)continue;
      if(labels.some(q=>q.left<edge+4&&q.edge>left-4&&Math.abs(q.ty-ty)<26))continue;
      if(hits.some(q=>left-10<q.x&&edge+10>q.x&&Math.abs(q.y-ty)<19))continue;
      ctx.strokeStyle=focus?color:"#8cb3b7ce";ctx.lineWidth=.9;
      ctx.beginPath();ctx.moveTo(x+side*5,y+Math.sign(dy)*5);
      const end=side<0?edge:left;
      ctx.lineTo(end-side*6,ty);ctx.lineTo(end,ty);ctx.stroke();
      ctx.fillStyle=focus?"#392b20f5":"#081620e8";
      ctx.fillRect(left,ty-11,width,22);ctx.strokeRect(left,ty-11,width,22);
      ctx.fillStyle=focus?"#ffdfaa":"#f0f8f6";ctx.fillText(label,left+7,ty+4);
      p.label={left,edge,ty};labels.push(p.label);
      break;
    }
  }
  return hits;
}
