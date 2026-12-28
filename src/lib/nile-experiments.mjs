import {deviation,simulate,rising,wrap} from "./nile-math.mjs";
import {catalogue,horizontal,belt} from "./giza-sky.mjs";
import {num,esc} from "./nile-map.mjs";
import data from "../../public/research/nile-temples.v1.json" with {type:"json"};

const {rows}=data;
const rad=Math.PI/180;
const nearLuxor=r=>r.lat>=25.6&&r.lat<=25.8;
export function selectedRows(exclude){
  return exclude?rows.filter(r=>!nearLuxor(r)):rows;
}
export function axisReading(i,state,row){
  const t=(de,en)=>i?en:de;
  const {tolerance,target,exclude}=state;
  const sample=selectedRows(exclude);
  const a=simulate(sample,tolerance,target);
  const gap=deviation(row.delta,target);
  const x=n=>8+324*n/sample.length;
  const percent=num(i,a.observed*100/sample.length,1);
  // Orient the diagram relative to the river. Only the magnitude of the
  // difference is used, never a reconstructed north bearing for the channel.
  const rel=deviation(row.delta,0);
  return `<div class="nl-axis">
    <svg viewBox="0 0 124 112" role="img" aria-label="${t("Winkel zwischen Fluss und Bauachse","Angle between river and axis")} ${num(i,rel,2)}°">
      <circle cx="62" cy="56" r="52" stroke="#455961" fill="#071620"/>
      <path d="M56 5V107 M68 5V107" stroke="#72dcd4" stroke-width="2"/><path d="M62 5V107" stroke="#72dcd4" opacity=".19" stroke-width="10"/>
      <path d="M10 56H114" stroke="#93abb6" stroke-dasharray="3 4"/>
      <g transform="rotate(${rel} 62 56)" stroke="#ffce88"><path d="M62 6V106" stroke-width="2"/><rect x="57" y="35" width="10" height="42" fill="#362b20"/></g>
      <circle cx="62" cy="56" r="3" fill="#ffd7a1"/>
    </svg>
    <div><small>${esc(row.dynasty[i])}</small>
     <b>${num(i,gap,2)}° ${t("Abweichung","off target")}</b>
     <small>${t("Tor","Gate")} ${num(i,row.az,2)}° · Δ ${num(i,row.delta,2)}°</small>
     <div class="nl-legend"><span>${t("Nil","Nile")}</span><span>${t("Bauachse","Axis")}</span></div></div>
  </div>
  <div class="nl-score"><strong>${a.observed} / ${sample.length}</strong><span>${percent} % ${target?t("quer zum Nil","across the Nile"):t("parallel zum Nil","parallel to the Nile")} ±${tolerance}°</span></div>
  <svg class="nl-bars" viewBox="0 0 340 99" role="img" aria-label="${t("Treffer","Matches")} ${a.observed}, ${t("Zufallsbereich","Random range")} ${a.low}–${a.high}">
    <g fill="#ccdae1" font-size="12" font-family="system-ui">
      <text x="8" y="13">${t("Gemessen","Observed")}</text>
      <text x="332" y="13" text-anchor="end">${a.observed}</text>
      <text x="8" y="54">${t("Zufall · mittlere 90 %","Random · central 90%")}</text>
      <text x="332" y="54" text-anchor="end">${a.low}–${a.high}</text>
      <text x="8" y="94">0</text><text x="332" y="94" text-anchor="end">${sample.length}</text>
    </g>
    <path d="M8 26H332M8 67H332" fill="none" stroke="#233d48" stroke-width="9"/>
    <path d="M8 26H${x(a.observed)}" stroke="#f8c685" stroke-width="9"/>
    <path d="M${x(a.low)} 67H${x(a.high)}" stroke="#7ed9cf" stroke-width="9"/>
    <path d="M${x(a.median)} 59V75" stroke="#eef8ff" stroke-width="2"/>
  </svg>
  <p>${i?`${a.atLeast} of ${a.count} random trials matched or exceeded this count. Each trial rotates ${a.groups} groups. This checks one simple model. It cannot establish intent.`:
   `In ${a.atLeast} von ${a.count} Zufallsversuchen gab es mindestens so viele Treffer. Pro Versuch drehen wir ${a.groups} Gruppen. Das prüft ein einfaches Modell. Die Absicht der Erbauer bleibt offen.`}</p>`;
}

export const skyNames=[[26727,"Alnitak"],[26311,"Alnilam"],[25930,"Mintaka"],[32349,"Sirius"],[68756,"Thuban"],[21421,"Aldebaran"]];
export const epochLabel=(i,year)=>year<=0?(1-year)+(i?" BCE":" v. Chr."):year+(i?" CE":" n. Chr.");
export function skyReading(i,state,site){
  const t=(de,en)=>i?en:de;
  // Astronomical year 0 corresponds to 1 BCE. Use the existing HYG motions
  // and long-term precession model, changing the observer's latitude.
  const stars=catalogue(1-state.year,4);
  const star=stars.find(s=>s.hip===state.hip);
  const point=(s,angle=state.clock*15)=>{
    const {h,az}=horizontal(s,angle,site.lat);
    const r=(90-h)*1.25;
    return {x:165-r*Math.sin(az*rad),y:131-r*Math.cos(az*rad),h,az:wrap(az)};
  };
  const cur=point(star),rise=rising(site.lat,star.dec);
  const track=Array.from({length:181},(_,j)=>point(star,j*2)).map(p=>p.x.toFixed(2)+","+p.y.toFixed(2)).join(" ");
  const dots=stars.map(s=>{
    const p=point(s);
    if(p.h<0)return "";
    return `<circle cx="${p.x.toFixed(2)}" cy="${p.y.toFixed(2)}" r="${Math.max(.7,1.92-s.mag*.32).toFixed(2)}" fill="${belt.includes(s.hip)?"#fed090":"#ceeafa"}" opacity="${s.mag>2.6?.66:1}"/>`;
  }).join("");
  return `<svg class="nl-sky" viewBox="0 0 330 262" role="img" aria-label="${esc(star.label)} · ${t("Höhe","Altitude")} ${num(i,cur.h,1)}°">
    <defs><clipPath id="nl-visible"><circle cx="165" cy="131" r="112.5"/></clipPath>
     <radialGradient id="nl-night"><stop stop-color="#173350"/><stop offset="1" stop-color="#050f1c"/></radialGradient></defs>
    <circle cx="165" cy="131" r="112.5" fill="url(#nl-night)" stroke="#628188"/>
    <g stroke="#638da3" stroke-opacity=".46" stroke-width=".8" fill="none">
      <circle cx="165" cy="131" r="37.5"/><circle cx="165" cy="131" r="75"/>
      ${Array.from({length:6},(_,n)=>`<path d="M165 19V243" transform="rotate(${n*30} 165 131)"/>`).join("")}
    </g>
    <g fill="#c6d9df" font-size="12" font-family="monospace" text-anchor="middle">
      <text x="165" y="13">N</text><text x="165" y="258">S</text><text x="39" y="135">${i?"E":"O"}</text><text x="291" y="135">W</text>
    </g>
    <g clip-path="url(#nl-visible)"><polyline points="${track}" fill="none" stroke="#f8c981" stroke-opacity=".8"/>
    ${dots}${cur.h>=0?`<circle cx="${cur.x}" cy="${cur.y}" r="6" stroke="#fff1cd" stroke-width="1.5" fill="none"/>`:""}</g>
  </svg>
  <div class="nl-score"><strong>${num(i,cur.h,1)}°</strong><span>${esc(star.label)} · ${cur.h<0?t("unter dem Horizont","below horizon"):t("über dem Horizont","above horizon")}</span></div>
  <small>${t("Aufgang ab Nord","Rising azimuth from north")} · ${rise===null?(star.dec>0?t("zirkumpolar","circumpolar"):t("kein Aufgang","never rises")):num(i,rise,1)+"°"} · ${t("Höchststand","Peak")} ${num(i,90-Math.abs(site.lat-star.dec),1)}°</small>`;
}
