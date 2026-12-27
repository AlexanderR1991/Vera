import {camera,threads,tau} from "../lib/vera-filaments.mjs";

const {sin,cos,PI}=Math;
const inks=["#d9f6fc","#88aac1","#fce2bd","#e18e56","#a2d0c0","#c1bde8"];
export const tint=i=>inks[i%inks.length];

export function instrument(canvas) {
  const ctx=canvas.getContext("2d",{alpha:false});
  if(!ctx) return ()=>{};
  let last=-1,curves;
  let seed=137;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const stars=Array.from({length:1200},()=>[rand()*2-1,rand()*2-1,rand()]);
  return ({budget,segments=[],x=0,y=0,over=-1,shortfall=0})=>{
    if(last!==budget) {
      curves=threads(budget);
      last=budget;
    }
    const size=Math.max(2,Math.round(canvas.clientWidth*Math.min(devicePixelRatio||1,2.25)));
    if(canvas.width!==size) canvas.width=canvas.height=size;
    const r=size/2,px=2/Math.max(1,canvas.clientWidth);
    ctx.setTransform(r,0,0,r,r,r);
    ctx.globalCompositeOperation="source-over";
    ctx.fillStyle="#050606";
    ctx.fillRect(-1,-1,2,2);
    const fog=ctx.createRadialGradient(.1,-.12,.1,0,0,1);
    fog.addColorStop(0,"#293438");fog.addColorStop(.64,"#101819");fog.addColorStop(1,"#050606");
    ctx.fillStyle=fog;
    ctx.fillRect(-1,-1,2,2);
    ctx.fillStyle="#e1eeef";
    for(const [a,b,z] of stars) {
      const d=(.37+z*z)*px;
      ctx.globalAlpha=.16+.72*z*z*z;
      ctx.fillRect(a+.04*z*x,b+.04*z*y,d,d);
    }
    ctx.globalAlpha=1;
    const view=camera(.48+y*.43,-.35+x*.52);
    ctx.globalCompositeOperation="lighter";
    const glow=ctx.createLinearGradient(-.7,-.3,.82,.6);
    glow.addColorStop(0,"#608b9e");glow.addColorStop(.36,"#cadbd6");
    glow.addColorStop(.53,"#927464");glow.addColorStop(.77,"#fff4d9");glow.addColorStop(1,"#65889a");
    ctx.strokeStyle=glow;
    ctx.lineWidth=.52*px;
    for(let i=0;i<curves.length;i++) {
      ctx.globalAlpha=.105+.24*(.5+.5*cos(tau*i/curves.length+2*x))**2;
      ctx.beginPath();
      for(const p of curves[i]) {
        const [u,v]=view(p);
        ctx.lineTo(u,v);
      }
      ctx.closePath();
      ctx.stroke();
    }
    ctx.globalCompositeOperation="source-over";
    ctx.globalAlpha=1;
    ctx.fillStyle="#050606";
    ctx.beginPath();ctx.arc(0,0,.346,0,tau);ctx.fill();
    function arc(radius,a,b,width,color) {
      ctx.strokeStyle=color;
      ctx.lineWidth=width*px;
      ctx.beginPath();ctx.arc(0,0,radius,a-PI/2,b-PI/2);ctx.stroke();
    }
    arc(.346,0,tau,.62,"#bfcbcb");
    arc(.31,0,tau,1,"#2b3638");
    // One radial tick per available minute. An arc covers the duration of a
    // selected note. Over-budget pins are shown on their own red scale.
    for(let i=0;i<budget;i++){
      const a=i*tau/budget;
      const d=i%5===0?.34:.33;
      ctx.beginPath();ctx.moveTo(.32*sin(a),-.32*cos(a));ctx.lineTo(d*sin(a),-d*cos(a));
      ctx.lineWidth=px*.8;ctx.strokeStyle="#b5bfbe";ctx.stroke();
    }
    let used=0;
    for(const {id,minutes} of segments) {
      const a=used*tau/(budget+shortfall);
      used+=minutes;
      const b=used*tau/(budget+shortfall);
      arc(.31,a,b-Math.min(.021,(b-a)*.15),id===over?5:2.6,shortfall?"#ff8b67":tint(id));
    }
  };
}
