import {polar} from "../lib/orchestration.mjs";

const tau = 2 * Math.PI;
const warm = "#ff9463", cold = "#c1dfff";

// The ink layer adds texture to the labelled SVG, never a second data series.
// Draw once per selection. No permanent animation loop or network request.
export function paintOrbit(canvas, mode, active, groups) {
  const size = Math.min(1960,Math.max(1080,Math.round(canvas.clientWidth*devicePixelRatio)));
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.width = canvas.height = size;
  ctx.scale(size / 720, size / 720);
  ctx.translate(360,360);
  let seed = 116;
  function noise() {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function haze(x,y,r,color,strength) {
    const glow = ctx.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0,color);
    glow.addColorStop(1,"transparent");
    ctx.fillStyle = glow;
    ctx.globalAlpha = strength;
    ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  function curve(points,color,width,alpha) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    ctx.bezierCurveTo(...points[1],...points[2],...points[3]);
    ctx.stroke();
  }
  ctx.globalCompositeOperation = "lighter";
  // Both the review and the research loop use evenly spaced stations.
  const stations = mode===0 || mode===3;
  // A fan of cubic curves for each stage, planned start, or directory.
  groups.forEach((g,i) => {
    const selected = i === active;
    const color = selected ? warm : cold;
    const start = Number(g.dataset.start), end = Number(g.dataset.end);
    const turns = mode === 1 ? [...g.querySelectorAll("[data-minute]")].map(el=>Number(el.dataset.minute)/1440)
      : [stations ? i/groups.length : (start+end)/2];
    for (const turn of turns) {
      const radius = stations ? 231 : mode===1 ? 132+i*36 : 220;
      const amount = mode===2 ? Math.ceil((end-start)*1200) : stations ? Math.round(1224/groups.length) : 52;
      haze(...polar(turn,radius),selected?62:28,color,selected ? .25 : .12);
      for (let j=0;j<amount;j++) {
        const f=(j+.5)/amount;
        const a=mode===2 ? start + f*(end-start) : turn;
        const spread = mode===2 ? (end-start)*.42 : .115;
        const u=(f-.5)*spread;
        const jitter=(noise()-.5)*.032;
        const p = [
          polar(turn-.192+u,82+noise()*15),
          polar(turn-.086+u*1.6+jitter,100+75*f+noise()*30),
          polar(a+.088-u*1.5+jitter,155-25*f+noise()*67),
          polar(a,radius-3-noise()*4)
        ];
        curve(p,color,noise()*.78+.18,(selected ? .099 : .052)*(.4+noise()));
        if (j%47===0) curve(p,selected?"#ffcea8":"#effaff",1,.42);
      }
    }
  });
  // Polar interference around Vera's open circle.
  for (let j=0;j<174;j++) {
    const phase=j/174;
    ctx.beginPath();
    for(let k=0;k<=540;k++) {
      const a=tau*k/540;
      const r=94+phase*52+Math.sin(3*a+phase*7)*16*phase+Math.sin(6*a-phase*4)*10+noise()*1.7;
      ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);
    }
    ctx.lineWidth=.54;
    ctx.globalAlpha=.026+.075*noise();
    ctx.strokeStyle=j%3 ? "#c8def3" : "#fce5cc";
    ctx.stroke();
  }
  for (let j=0;j<5300;j++) {
    const turn=noise(), r=84+Math.pow(noise(),1.7)*194;
    const [x,y]=polar(turn,r);
    const s=noise()**5*1.4+.34;
    ctx.fillStyle=cold;
    ctx.globalAlpha=noise()**2*.78;
    ctx.fillRect(x,y,s,s);
  }
  ctx.globalCompositeOperation="source-over";
  ctx.globalAlpha=1;
  ctx.beginPath();
  ctx.arc(0,0,85,0,tau);
  ctx.fillStyle="#08090a";
  ctx.fill();
}
