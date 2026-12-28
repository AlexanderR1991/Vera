import landscape from "../../public/research/nile-landscape.v1.json" with {type:"json"};
import {projection} from "./nile-math.mjs";
export const esc=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
export const num=(i,x,d=0)=>x.toFixed(d).replace(".",i?".":",").replace("-","−");
export const tags=i=>i?{temple:"Temples",pyramid:"Pyramids",underground:"Underground",anomaly:"Scan signals"}:
  {temple:"Tempel",pyramid:"Pyramiden",underground:"Untergrund",anomaly:"Messsignale"};
const hue={temple:"#efc68b",pyramid:"#fff0cb",underground:"#87deda",anomaly:"#f69586",geo:"#ebb497",ancient:"#9fe7cf"};
const short=(label,n)=>label.length<=n?label:label.slice(0,n-1).trimEnd()+"…";
const symbols={temple:'<rect x="-5" y="-5" width="10" height="10"/>',
  pyramid:'<path d="M0 -7L7 5H-7Z"/>',anomaly:'<path d="M0 -7L7 0 0 7 -7 0Z"/>',
  underground:'<circle r="5"/>',geo:'<path d="M-6 2L-3 -5H4L7 2 3 6H-4Z"/>',ancient:'<circle r="5"/>'};

function symbol(row,selected,tone,arrow){
  const key=row.kind||tone||(row.type.includes("anomaly")?"anomaly":row.type[0]);
  const ink=selected?"#fff1c8":hue[key];
  return `<circle r="13" fill="transparent"/>
    ${selected?'<circle r="16" stroke="#ffe0a2" stroke-width="1.5" fill="#ecc88f29"/><circle r="24" fill="none" stroke="#ffe0a24f"/>':""}
    <g fill="${ink}" stroke="#081823" stroke-width="1.3">${symbols[key]}</g>
    ${!arrow||row.az==null?"":`<path d="M0 4V-24M-4 -18L0 -25 4 -18" stroke="${ink}" fill="none" stroke-width="2" transform="rotate(${row.az})"/>`}`;
}

// Markers stay at their coordinates. Only move the labels and draw leaders.
export function nileMap(i,points,focus,zoom,oldRiver,other,tone){
  const t=(de,en)=>i?en:de;
  const {xy,kmPerUnit}=projection(focus||{},focus?zoom:1);
  const line=pts=>"M"+pts.map(([x,y])=>xy(x,y).join(" ")).join("L");
  const scaleKm=zoom>=12?10:zoom>=4?25:zoom>1?50:100;
  const ticks=Array.from({length:15},(_,j)=>j+21);
  const labels=[],pins=[],occupied=[];
  const ordered=[...points].sort((a,b)=>Number(b===focus)-Number(a===focus)||Number(b===other)-Number(a===other)||b.lat-a.lat);
  for(const p of ordered){
    const [x,y]=xy(p.lon,p.lat);
    if(x<5||x>515||y<5||y>615)continue;
    const active=p===focus;
    const label=p.place?.[i]||p.name[i].split(" · ")[0];
    const attr=`data-nl-pin="${esc(p.id)}"`;
    const hidden=occupied.some(o=>Math.hypot(x-o.x,y-o.y)<23);
    if(!hidden||p===other){
      const preferred=x>288?-1:1;
      const room=side=>occupied.every(o=>o.side!==side||Math.abs(o.ty-y)>23);
      const swap=x>158&&x<365&&!room(preferred)&&room(-preferred);
      const onLeft=swap?preferred===1:preferred===-1;
      const side=onLeft?-1:1,span=Math.min(98,Math.max(33,(onLeft?x:520-x)-155));
      const tx=x+side*span;
      const ideal=Math.min(570,Math.max(y,onLeft?40:76));
      const ty=[0,24,-24,48,-48,72,-72].map(d=>ideal+d).find(v=>v>=36&&v<=576&&
        occupied.every(o=>o.side!==side||Math.abs(o.ty-v)>21))??ideal;
      const text=short(label,Math.max(6,Math.min(18,Math.floor(((onLeft?tx:520-tx)-13)/8.5))));
      const ink=active?"#ffdaa0":p===other?"#fbeedb":"#c7dadf";
      const anchor=onLeft?"end":"start";
      labels.push(`<g ${attr}><title>${esc(label)}</title>
        <path d="M${x+side*9} ${y}L${tx-side*6} ${ty}" stroke="${ink}" opacity=".57" fill="none"/>
        <text x="${tx}" y="${ty+5}" font-size="16" font-family="system-ui,sans-serif" text-anchor="${anchor}"
          fill="${ink}" stroke="#0a1a21" stroke-width="4" paint-order="stroke" font-weight="${active?650:450}">${esc(text)}</text></g>`);
      occupied.push({x,y,side,ty});
    }
    pins.unshift(`<g transform="translate(${x} ${y})" ${attr}><title>${esc(label)}</title>${symbol(p,active,tone,!hidden)}</g>`);
  }
  const segment=other&&focus?`<path d="M${xy(focus.lon,focus.lat)}L${xy(other.lon,other.lat)}" stroke="#ffe1a0" stroke-dasharray="6 4" stroke-width="2" fill="none"/>`:"";
  const sea=landscape.seas.map(pts=>`<path d="${line(pts)}Z" fill="#113847" stroke="#376679" stroke-width="1"/>`).join("");
  const rivers=landscape.rivers.map(pts=>`<path d="${line(pts)}"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 620" role="img"
    aria-label="${esc(t("Nilkarte","Nile map")+" · "+(focus?.name[i]||t("Keine Auswahl","No selection")))}" font-family="monospace">
   <defs>
    <radialGradient id="nl-dune" cx=".28" cy=".35" r=".92"><stop stop-color="#293334"/><stop offset=".55" stop-color="#172a31"/><stop offset="1" stop-color="#0b1c28"/></radialGradient>
    <pattern id="nl-grain" width="33" height="41" patternUnits="userSpaceOnUse"><path d="M1 8l1 0m5 21h1m13 -20h1m3 22h1M11 18h1m6 22h1" fill="none" stroke="#dacaa0" stroke-opacity=".14"/></pattern>
   </defs>
   <path fill="url(#nl-dune)" d="M0 0H520V620H0Z"/><path fill="url(#nl-grain)" d="M0 0H520V620H0Z"/>
   ${sea}
   <g stroke="#c5e0dc" stroke-opacity=".105" stroke-width=".8" fill="none">
    ${ticks.map(j=>`<path d="M${xy(j,27)[0]} 0V620M0 ${xy(30,j)[1]}H520"/>`).join("")}
   </g>
   <g fill="none" stroke-linecap="round" stroke-linejoin="round">
     <g stroke="#5bcbb1" stroke-width="16" opacity=".065">${rivers}</g>
     <g stroke="#60ccb7" stroke-width="7" opacity=".14">${rivers}</g>
     <g stroke="#79d8d1" stroke-width="2.8">${rivers}</g>
     ${oldRiver?`<path d="${line(landscape.ancient)}" stroke="#d4ecc1" stroke-width="9" opacity=".12"/>
       <path d="${line(landscape.ancient)}" stroke="#dbffbf" stroke-width="2.6" stroke-dasharray="6 5"/>`:""}
   </g>
   ${zoom===1?`<g fill="#8bb4be" font-size="11.5" letter-spacing="2.8">
     <text x="20" y="24">${t("MITTELMEER","MEDITERRANEAN")}</text>
     <text x="42" y="339" transform="rotate(-67 42 339)">${t("WESTLICHE WÜSTE","WESTERN DESERT")}</text>
     <text x="488" y="314" transform="rotate(58 488 314)">${t("ROTES MEER","RED SEA")}</text>
    </g>`:""}
   ${segment}${labels.reverse().join("")}${pins.join("")}
   <g transform="translate(485 33)" fill="#f3e5c7"><text x="0" text-anchor="middle" font-size="13">N</text>
      <path d="M0 5L-7 32 0 27 7 32Z" fill="#edce99"/><path d="M0 5V27L7 32Z" fill="#56777a"/></g>
   <g transform="translate(20 596)" fill="#e0e8de" font-size="13">
    <path d="M0 -7V0H${scaleKm/kmPerUnit}v-7" stroke="#e0e8de" fill="none" stroke-width="1.5"/>
    <text x="${scaleKm/kmPerUnit+10}" y="2">≈ ${scaleKm} km</text>
   </g>
  </svg>`;
}
