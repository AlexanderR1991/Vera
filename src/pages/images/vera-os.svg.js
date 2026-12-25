// Orthographic projection of T(2,3). Each pair of crossing arcs has opposite z.
// The six half-waves end at z=0. Draw the three far halves before the near ones.
const {cos, sin, hypot, PI} = Math;
const tau = 2 * PI;
function point(t, u = 0) {
  const r = 2 + .83 * cos(3*t), dr = -2.49 * sin(3*t);
  const x = sin(2*t), y = cos(2*t);
  const dx = dr*x + 2*r*y, dy = dr*y - 2*r*x;
  const offset = u * (1 + .18*sin(3*t)) / hypot(dx, dy);
  return [320 + 89*r*x - dy*offset, 265 + 89*r*y + dx*offset];
}

const fmt = p => p.map(n => +n.toFixed(1)).join(" ");
function arc(k, offset) {
  const at = i => point((k + i/12)*tau/6, offset);
  const handle = (a,b,c) => a.map((v,i) => v + (b[i]-c[i])/6);
  let d = "M" + fmt(at(0));
  for (let i=0; i<12; ++i) {
    const a=at(i), b=at(i+1);
    d += "C" + fmt(handle(a,b,at(i-1))) + " " + fmt(handle(b,a,at(i+2))) + " " + fmt(b);
  }
  return d;
}

function tube(k) {
  const front = !(k%2);
  const filaments = Array.from({length:19}, (_,j) => {
    const u = (j-9)*2.65;
    const glow = .18 + .8 * Math.exp(-((j-6)**2)/24);
    return '<path d="'+arc(k,u)+'" stroke="url(#wire)" opacity="'+glow.toFixed(2)+'"/>';
  });
  return '<g opacity="'+(front?1:.86)+'"><path d="'+arc(k,0)+'" stroke="#061419" stroke-width="57"/>'+
    '<path d="'+arc(k,0)+'" stroke="url(#metal)" stroke-width="50"/>'+
    '<g stroke-width="1.25">'+filaments.join("")+'</g></g>';
}

export function GET() {
  const ticks=Array.from({length:120},(_,i) =>
    '<path transform="rotate('+3*i+' 320 283)" d="M320 7v'+(i%10?4:12)+'"/>').join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 566" fill="none">
    <defs>
      <linearGradient id="wire" gradientUnits="userSpaceOnUse" x1="79" y1="100" x2="564" y2="429">
        <stop stop-color="#75c1f1"/><stop offset=".32" stop-color="#e6fffb"/>
        <stop offset=".65" stop-color="#60f5cc"/><stop offset="1" stop-color="#b3d5ff"/>
      </linearGradient>
      <linearGradient id="metal" gradientUnits="userSpaceOnUse" x2="0" y2="560">
        <stop stop-color="#16466d"/><stop offset=".43" stop-color="#081820"/>
        <stop offset=".8" stop-color="#195551"/><stop offset="1" stop-color="#0e2634"/>
      </linearGradient>
    </defs>
    <g stroke="#98cdda" opacity=".37">${ticks}
      <circle cx="320" cy="283" r="258" stroke-dasharray="1 6"/>
      <path d="M320 0v566M0 265h640" stroke-dasharray="3 7"/>
    </g>
    <g stroke-linecap="round" stroke-linejoin="round">${[1,3,5,0,2,4].map(tube).join("")}</g>
    <g stroke="#d7fff5" stroke-width="1.5"><path d="M310 265h20m-10 -10v20"/>
      <circle cx="320" cy="265" r="16" stroke-opacity=".35"/>
    </g>
  </svg>`;
  return new Response(svg, {headers:{"Content-Type":"image/svg+xml"}});
}
