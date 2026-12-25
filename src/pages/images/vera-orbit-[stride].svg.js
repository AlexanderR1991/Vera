import {orbit, people} from "../../lib/vera-os.mjs";
import {count, turn} from "../../lib/iris-wave.mjs";

// The point set and the camera never change, only the successor rule does.
// Equal-area latitude bands on a Fibonacci sphere. Screen y points down.
const {sin, cos, sqrt, hypot} = Math;
const golden = Math.PI * (3 - sqrt(5));
function point(i) {
  const y = 1 - 2*(i+.5)/people, r = sqrt(1-y*y);
  const x = r*cos(golden*i), z = r*sin(golden*i);
  const b = y*cos(.38)-z*sin(.38);
  return [x*cos(.42)-b*sin(.42), b*cos(.42)+x*sin(.42), y*sin(.38)+z*cos(.38)];
}
const points = Array.from({length:people}, (_,i)=>point(i));
const xy = ([x,y]) => (x*242).toFixed(1)+" "+(y*242).toFixed(1);
const pairs = (n) => Array.from({length:n}, () => "");
const start = 600;
function weave(stride) {
  const {order} = orbit(stride,start);
  const active = new Set(order), trace = new Set(order.slice(0,5));
  const links = pairs(7), dots = pairs(7);
  for (const [i,a] of points.entries()) {
    const b = points[(i+stride)%people];
    const half = a.map((v,k)=>(v+b[k])/2);
    // Quadratic approximation to the projected great circle through the midpoint.
    const control = half.map(v => v*(2/hypot(...half)-1));
    const level = z => !active.has(i) ? 0 : trace.has(i) ? 6 : 1+Math.min(4,Math.floor((z+1)*2.5));
    links[level(half[2])] += "M"+xy(a)+"Q"+xy(control)+" "+xy(b);
    dots[level(a[2])] += "M"+xy(a)+"h.01";
  }
  const colors = ["#9ab1bd","#7193b8","#9edcfb","#70ccde","#b1eeef","#d6fff5","#ff956d"];
  const light = [.105,.11,.21,.30,.42,.55,1], size = [1.4,1.3,1.6,2.1,2.6,3,6];
  const path = (d,i,dot) => '<path d="'+d+'" stroke="'+colors[i]+'" stroke-width="'+
    (dot?size[i]:i===6?1.95:.84)+'" opacity="'+(dot?Math.min(1,light[i]*2.6):light[i])+'"/>';
  return links.map((d,i)=>path(d,i,false)).join("")+dots.map((d,i)=>path(d,i,true)).join("");
}

export function getStaticPaths() {
  return ["36","37"].map(stride => ({params:{stride}}));
}
export function GET({params}) {
  const ticks = Array.from({length:count},(_,i) =>
    '<path transform="rotate('+i*turn/count*180/Math.PI+')" d="M0 -283v'+(i%12?4:11)+'"/>').join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-300 -300 600 600" fill="none">
    <defs>
      <radialGradient id="depth" cx=".35" cy=".29" r=".76">
        <stop stop-color="#1b424c"/><stop offset=".7" stop-color="#0a1a25"/><stop offset="1" stop-color="#163042"/>
      </radialGradient>
    </defs>
    <g stroke="#c1dfed" opacity=".58" stroke-width=".8">${ticks}</g>
    <circle r="265" stroke="#99bac8" stroke-opacity=".62" stroke-width=".8" pathLength="360" stroke-dasharray="346 14" transform="rotate(-38)"/>
    <circle cx="187.38" cy="-187.38" r="4" fill="#ff875d"/>
    <circle r="242" fill="url(#depth)" stroke="#aacfd4" stroke-opacity=".65"/>
    <g stroke-linecap="round">${weave(Number(params.stride))}</g>
  </svg>`;
  return new Response(svg, {headers:{"Content-Type":"image/svg+xml"}});
}
