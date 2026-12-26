// A picked minute has one core line. The veil, dust and reflections add
// depth. The straight ruler below the sculpture gives the exact scale.
const palette=["#80eaff","#e2b4ff","#ffb694","#9aacff","#9ef6ce","#fff0aa"];
export const lightFor=id=>palette[id%palette.length];
export function illuminate(canvas,plan,budget) {
  const box=canvas.getBoundingClientRect();
  if(!box.width||!box.height) return;
  const scale=Math.min(2,window.devicePixelRatio||1,2400/box.width);
  const w=canvas.width=Math.ceil(box.width*scale), h=canvas.height=Math.ceil(box.height*scale);
  const ctx=canvas.getContext("2d",{alpha:false});
  if(!ctx) return;
  let seed=5011;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const {sin,cos,PI}=Math;
  const mobile=box.width<=784;
  ctx.fillStyle="#040712";ctx.fillRect(0,0,w,h);
  function halo(x,y,rx,ry,color,opacity) {
    ctx.save();ctx.translate(w*x,h*y);ctx.scale(w*rx,h*ry);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);g.addColorStop(1,color+"00");
    ctx.fillStyle=g;ctx.globalAlpha=opacity;ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  }
  ctx.globalCompositeOperation="lighter";
  halo(.19,.62,.65,.56,"#215582",.35);
  halo(.57,.4,.45,.54,"#514090",.44);
  halo(.83,.27,.39,.61,"#166783",.27);
  halo(.4,.42,.25,.3,"#1daddf",.2);
  halo(.66,.53,.42,.31,"#db5b39",.28);
  halo(.44,.8,.41,.19,"#402f94",.47);
  for(let i=0;i<Math.min(7000,box.width*3);i++) {
    const x=random(),y=random(),z=random()**7,r=(.36+1.23*z)*scale;
    ctx.fillStyle=i%3?"#c3dfff":"#ffdabc";ctx.globalAlpha=.12+.59*z;
    ctx.fillRect(x*w,y*h,r,r);
    if(z>.985) halo(x,y,10*r/w,10*r/h,"#94d4ff",.17);
  }
  const bend=.045*sin(budget*.05);
  const Y=y=>(mobile?y*.48+.335:y)*h;
  function line(q,t,reverse=false){
    const f=sin(q*PI),s=cos(q*PI),v=sin(t*3+q*5);
    ctx.beginPath();
    if(reverse) {
      ctx.moveTo(-.07*w,Y(.27+q*.5));
      ctx.bezierCurveTo(.27*w,Y(.67-q*.07),.33*w,Y(.79-q*.56),.47*w,Y(.51-.25*f+.22*q));
      ctx.bezierCurveTo(.63*w,Y(.2-.1*f+.37*q),.79*w,Y(.64+.17*s),1.1*w,Y(.05+q*.3));
    } else {
      ctx.moveTo(-.08*w,Y(.48+.26*q));
      ctx.bezierCurveTo(.13*w,Y(.59+.08*s),(.24+.12*q)*w,Y(.72-.11*f),(.41+.07*q+.012*v)*w,Y(.31+.27*q-.17*f+bend));
      ctx.bezierCurveTo((.53+.10*q)*w,Y(-.19+.23*q+.09*v+bend),(.56+.1*q)*w,Y(.72+.13*q),(.76+.06*sin(q*9))*w,Y(.52-.1*s));
      ctx.bezierCurveTo(.88*w,Y(.36+.24*q),1.02*w,Y(.05+.22*q),1.13*w,Y(.03+.1*q));
    }
  }
  function ink(colors) {
    const g=ctx.createLinearGradient(0,0,w,0);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
    return g;
  }
  const sea=ink(["#3084dc","#64dbfa","#809fff","#f5b5fe","#ff814c","#f0b179","#3659bc"]);
  const ice=ink(["#1a628b","#46befd","#50bdfa","#947aff","#d97bff","#fd8e46","#346bb9"]);
  for(let i=0;i<420;i++){
    const a=i/419,q=(1-cos(a*PI))*.5;
    ctx.strokeStyle=i%3?ice:sea;
    ctx.lineWidth=(i%7===0?.85:.45)*scale;
    ctx.globalAlpha=.048+.12*(1-a)**3;
    line(q,.1);ctx.stroke();
    if(i%2===0) {
      ctx.globalAlpha=.072;ctx.lineWidth=.55*scale;
      line(q,.25,true);ctx.stroke();
    }
  }
  // Draw only the portion that can fit. Overrun has its own red indicator.
  let start=0;
  for(const id of plan.ids) {
    const {minutes}=plan.parts.find(p=>p.id===id);
    const color=plan.shortage?"#ff8b67":lightFor(id);
    ctx.strokeStyle=ink(["#6192f5",color,color,"#e9ebff",color,"#ff9867","#8566ca"]);
    for(let i=0;i<minutes && start+i<budget;i++) {
      const q=(start+i+.5)/budget;
      line(.045+.91*q,.1);
      ctx.lineWidth=.88*scale;ctx.globalAlpha=.48;ctx.stroke();
      ctx.lineWidth=7*scale;ctx.globalAlpha=.028;ctx.stroke();
    }
    start+=minutes;
    line(.045+.91*Math.min(start/budget,1),.1);
    ctx.lineWidth=1.1*scale;ctx.globalAlpha=.88;ctx.stroke();
    if(start>=budget) break;
  }
  for(let i=0;i<1900;i++) {
    const q=random(),x=random(),a=1-x;
    const px=a*a*a*(-.08)+3*a*a*x*.13+3*a*x*x*(.24+.12*q)+x*x*x*(.41+.07*q+.012*sin(.3+q*5));
    const py=a*a*a*(.48+.26*q)+3*a*a*x*(.59+.08*cos(q*PI))+3*a*x*x*(.72-.11*sin(q*PI))+x*x*x*(.31+.27*q-.17*sin(q*PI)+bend);
    const size=scale*(.48+random()**6);
    ctx.fillStyle=x>.85?"#eee8ff":"#c8faff";ctx.globalAlpha=.1+.68*random();
    ctx.fillRect(px*w,Y(py+(random()-.5)*random()**3*.25),size,size);
  }
  ctx.globalAlpha=1;
  ctx.globalCompositeOperation="source-over";
}
