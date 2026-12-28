import list from "../../public/research/nile-sites.v1.json" with {type:"json"};
import temples from "../../public/research/nile-temples.v1.json" with {type:"json"};
import landscape from "../../public/research/nile-landscape.v1.json" with {type:"json"};
import {baseline,filterSites,periods} from "./nile-math.mjs";
import {esc,num,nileMap,tags} from "./nile-map.mjs";
import {selectedRows,axisReading,skyReading,skyNames,epochLabel} from "./nile-experiments.mjs";

const {sites}=list;
const tr=i=>(de,en)=>i?en:de;
const link=(url,caption)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(caption)} ↗</a>`;
const option=(id,label,active)=>`<option value="${esc(id)}"${id===active?" selected":""}>${esc(label)}</option>`;
const modes=[
  ["orte","Fundorte","Sites"],["achsen","Tempelachsen","Temple axes"],
  ["fluss","Fluss & Fels","River & rock"],["himmel","Himmel","Sky"]
];
const geo=[{id:"ahr",name:["Ahramat · alter Nilarm","Ahramat · former branch"],kind:"ancient",
  lat:29.77,lon:31.23,note:landscape.note,source:landscape.sources.at(-1).url},
  ...landscape.geology.map((g,j)=>({...g,id:"geo"+j,kind:"geo"}))];
const refs={khufu:"void",mykerinos:"mykerinos",osiris:"osiris"};
const initial=sites.find(s=>s.id==="djoser");
const date=(i,s)=>s.start<0&&s.end<0?
  `${-s.start}–${-s.end}${i?" BCE":" v. Chr."}`:
  `${s.start<0?epochLabel(i,1+s.start):s.start}–${epochLabel(i,s.end)}`;
const coords=(i,s)=>`${num(i,s.lat,3)}° N　${num(i,s.lon,3)}° ${i?"E":"O"}`;
const siteLinks=(i,s)=>[link(s.source,i?"Evidence":"Befund"),link(s.geo,i?"Location":"Lage"),
  s.dating?link(s.dating,i?"Dating":"Datierung"):"",
  refs[s.id]?`<a href="#gz-${refs[s.id]}">${i?"Study the record":"Befund prüfen"} →</a>`:""].join(" ");
function siteReading(i,s){
  const t=tr(i);
  return `<small>${esc(s.era[i])} · ${t("ca.","c.")} ${date(i,s)}</small>
    <h3>${esc(s.name[i])}</h3>
    <p>${esc(s.note[i])}</p>
    ${s.depth!==null?`<div class="nl-depth"><div aria-hidden="true"><i style="height:${s.depth/32*100}%"></i></div>
      <span><b>${s.depth} m</b><small>${esc(s.depthLabel[i])}</small></span></div>`:""}
    <div class="nl-links">${siteLinks(i,s)}</div>`;
}
function distance(i,s,other){
  const t=tr(i);
  if(!other||!s)return "";
  const d=baseline(s,other);
  if(d.km<1)return `<small>${t("Unter 1 km. Für eine Richtung liegen die gerundeten Ortsmarker zu nah beieinander.",
    "Under 1 km. These rounded location markers are too close for a meaningful bearing.")}</small>`;
  return `<div class="nl-score"><strong>≈ ${num(i,d.km)} km</strong><span>${num(i,d.az)}° ${t("ab Nord","from north")}</span></div>
   <small>${t("Luftlinie zwischen heutigen Ortsmarkern. Die Linie sagt nichts über einen historischen Weg aus.",
   "Direct distance between present-day markers. The line tells us nothing about an ancient route.")}</small>`;
}
function method(i,base){
  const t=tr(i);
  return `<details class="nl-method"><summary>${t("Wie prüft Vera die Ausrichtung?","How does Vera test alignment?")}</summary>
    <p>${esc(temples.selection[i])} ${esc(temples.location[i])}</p>
    <p>${esc(temples.angles[i])}</p>
    <p>${t("Eine Achse kann in beide Richtungen zeigen. Für den Quertest zählen wir deshalb Treffer nahe 90° und 270°, für den Paralleltest nahe 0° und 180°. Die Grafik zeigt den kleineren Winkel zwischen beiden Linien. Der Kartenpfeil zeigt die veröffentlichte Richtung vom Heiligtum zum Tor.",
    "An axis extends both ways. The transverse test counts matches near 90° or 270°, the parallel test near 0° or 180°. The diagram shows the smaller angle between the two lines. Map arrows point from sanctuary towards gate as recorded in the survey.")}</p>
    <p>${t("Bei ±5° umfasst das Fenster 10 von 180 möglichen Grad. Für 93 gleichmäßig verteilte Achsen wären im Mittel 93 × 10 / 180 ≈ 5,2 Treffer zu erwarten. Quer zum Nil zählen wir in dieser Auswahl 21.",
    "At ±5° the window spans 10 of 180 possible degrees. For 93 uniformly oriented axes we would expect an average of 93 × 10 / 180 ≈ 5.2 matches. The transverse count in this sample is 21.")}</p>
    <p>${t("Pro Durchlauf bekommt jede Gruppe einen eigenen gleichverteilten Drehwinkel von 0 bis unter 180°. Gleiche Ortsnamen oder gerundete Koordinaten verbinden Einträge zu Gruppen. Die Abstände zwischen den Δ-Werten einer Gruppe bleiben erhalten. Die Markierung im blauen Balken ist der Median. Der Bereich reicht vom 5. bis zum 95. Perzentil. Die 1.999 Durchläufe lassen sich mit dem Startwert 2005115 wiederholen.",
      "Each trial rotates each group by an independent uniform angle from 0 to under 180°. Matching place names or rounded coordinates link entries into groups, preserving differences between Δ values within each group. A tick marks the median inside the 5th to 95th percentile band. Seed 2005115 reproduces all 1,999 trials.")}</p>
    <p>${t("Der Filter lässt den Bereich von 25,6° bis 25,8° N weg. So kannst du prüfen, wie stark die große Gruppe um Luxor das Ergebnis prägt. Gelände, lokale Bautraditionen und die Auswahl der erhaltenen Gebäude können ebenfalls Muster erzeugen. Das Modell bildet diese Einflüsse nicht ab. Wer mehrere Winkel ausprobiert, betreibt eine Erkundung.",
     "The filter leaves out latitudes 25.6°–25.8° N to test the influence of the large Luxor group. Terrain, local building traditions and which monuments survive can also create patterns. The model omits these effects. Trying multiple windows is exploratory.")}</p>
    <div class="nl-links">${link(temples.source+"#page=4","Shaltout & Belmonte · 2005 · Tab. 1")} ${link("https://github.com/AlexanderR1991/Vera/blob/main/src/lib/nile-math.mjs",t("Rechenweg","Code"))}</div>
    </details>
    <details class="nl-method"><summary>${t("Kartenbasis, Datierung und Sternhimmel","Map, chronology and sky")}</summary>
    <p>${esc(landscape.note[i])}</p>
    <p>${t("Die Auswahl reicht vom ägyptischen Delta bis Abu Simbel. Ein Eintrag kann ein Bauwerk oder einen ganzen Bezirk bezeichnen. Die Zeitfilter zeigen Überschneidungen mit einer groben Bau- oder Nutzungsphase der Anlage. Sie datieren weder das Messsignal noch den Zeitpunkt einer Entdeckung.",
      "This selection extends from the Egyptian delta to Abu Simbel. A record can refer to a building or an entire precinct. Filters test overlap with an approximate phase of construction or use. They do not date a signal or a discovery.")}</p>
    <p>${t("Die Darstellung skaliert Längengrade mit dem Kosinus der mittleren Kartenbreite. Die Luftlinie folgt dem Großkreis auf einer Kugel mit 6.371 km Radius. Die Richtung am Start zählt von Norden im Uhrzeigersinn. Versetzte Tempel stehen an ihrem heutigen Ort. Linien und Messwerte zwischen gerundeten Markern sind zur Orientierung gedacht.",
      "Longitude is scaled by the cosine of the map centre’s latitude. Distances follow great circles on a sphere of radius 6,371 km. Initial bearings run clockwise from north. Relocated temples appear at their current location. Lines and distances between rounded markers are approximate.")}</p>
    <p>${t("Die Himmelsansicht verwendet die Breite des Ortes und startet nahe der Mitte der gewählten Zeitspanne. Die Skala zählt Sternstunden ab Alnitaks oberem Meridiandurchgang. Osten liegt beim Blick nach oben links, der Zenit in der Mitte. Präzession und lineare Eigenbewegung sind berücksichtigt, Gelände, Tageslicht und Lichtbrechung fehlen. Die Höhe h beim Aufgang ist im Modell 0°. Der Winkel A folgt aus cos A = sin δ / cos φ mit Deklination δ und Ortsbreite φ.",
      "The sky uses the selected latitude and starts near the midpoint of the site's date range. Sidereal hours run from Alnitak’s upper transit. Looking up, east is left and the zenith is central. Precession and linear stellar motion are included. Terrain, daylight and refraction are omitted. At a flat horizon the rising azimuth A satisfies cos A = sin δ / cos φ for declination δ and latitude φ.")}</p>
    <div class="nl-links">${landscape.sources.map(s=>link(s.url,s.name.split(" · The Egyptian")[0])).join(" ")}
     ${link("https://doi.org/10.1051/0004-6361/201117274","Vondrák et al.")}
     ${link("https://creativecommons.org/licenses/by-sa/4.0/","HYG v4.1 © David Nash / Astronexus · CC BY-SA 4.0")}
     <a href="${base}research/giza-stars.v1.json" download>${t("Sternauswahl","Star selection")} · JSON ↓</a></div>
    </details>
    <details class="nl-method"><summary>${t("Fundorte und Quellen","Site register and sources")} · ${sites.length}</summary>
    ${sites.map(s=>`<article><b>${esc(s.name[i])}</b> <small>${esc(s.era[i])} · ${date(i,s)}</small><p>${esc(s.note[i])}</p><div class="nl-links">${siteLinks(i,s)}</div></article>`).join("")}
    </details>
    <div class="nl-links nl-files">${["sites","temples","landscape"].map((k,j)=>`<a href="${base}research/nile-${k}.v1.json" download>${[t("Orte","Sites"),t("Achsen","Axes"),t("Landschaft","Landscape")][j]} · JSON ↓</a>`).join("")}</div>`;
}

function siteOptions(i,group,id){
  return group.map(s=>option(s.id,s.name[i],id)).join("");
}
function axisOptions(i,group,id){
  return Object.entries(group.reduce((o,r)=>{(o[r.place[i]]??=[]).push(r);return o},{})).map(([place,records])=>
    `<optgroup label="${esc(place)}">${records.map(r=>option(r.id,place+" · "+r.name[i]+" · "+num(i,r.az,2)+"°",id)).join("")}</optgroup>`).join("");
}
function epoch(s){
  const year=n=>n<0?n+1:n;
  return Math.round((year(s.start)+year(s.end))/2);
}
export function renderNile(i,base){
  const t=tr(i);
  const selector=(key,title,options="")=>`<label>${title}<select data-nl="${key}">${options}</select></label>`;
  const slider=(key,name,min,max,step,value)=>`<label>${name} <span data-nl-out="${key}"></span>
    <input type="range" min="${min}" max="${max}" step="${step}" value="${value}" data-nl="${key}"></label>`;
  const site=t("Fundort","Site");
  return `<section id="nilatlas" class="ak-unit nl">
    ${sites.map(s=>`<span id="nilort-${s.id}"></span>`).join("")}
    <small>${t("Ägypten","Egypt")} · ${sites.length} ${t("Orte","sites")} · ${temples.rows.length} ${t("Bauachsen","building axes")}</small>
    <h2>${t("Nilatlas","Nile atlas")}</h2>
    <div class="nl-modes nl-js" role="group" aria-label="${t("Ansicht","View")}">
    ${modes.map(([k,de,en])=>`<button type="button" id="nil-${k}" data-nl-mode="${k}" aria-pressed="${k==="orte"}">${t(de,en)}</button>`).join("")}
    </div>
    <div class="nl-grid">
      <div class="nl-figure">
        <div class="nl-map">${nileMap(i,sites,initial,1,false,null,"")}</div>
        <div class="nl-tools nl-js">
         <button type="button" data-nl-zoom="-1" aria-label="${t("Verkleinern","Zoom out")}">−</button>
         <button type="button" data-nl-zoom="1" aria-label="${t("Vergrößern","Zoom in")}">+</button>
         <button type="button" data-nl-zoom="0">${t("Gesamtkarte","Full map")}</button>
         <small data-nl-out="zoom"></small>
        </div>
        <small data-nl-out="caption">${coords(i,initial)}</small>
        <div data-nl-out="key" class="nl-legend"></div>
      </div>
      <div class="nl-pane">
        <div data-nl-panel="orte">
         <div class="nl-pair nl-js">
          ${selector("type",t("Spuren","Traces"),option("",t("Alle","All"),"")+Object.entries(tags(i)).map(([k,label])=>option(k,label)).join(""))}
          ${selector("period",t("Bau- oder Nutzungszeit","Built or used"),periods.map((p,j)=>option(j,p[2+i],0)).join(""))}
         </div>
         <div class="nl-js">${selector("siteId",site)}</div>
         <div data-nl-out="site" aria-live="polite">${siteReading(i,initial)}</div>
         <div class="nl-base nl-js">${selector("compareId",t("Luftlinie nach","Distance to"))}
         <div data-nl-out="distance" aria-live="polite"></div></div>
        </div>
        <div data-nl-panel="achsen" hidden>
         <h3>${t("Gibt der Fluss die Richtung vor?","Does the river set the direction?")}</h3>
         ${selector("axisId",t("Bauachse · Oberägypten","Building axis · Upper Egypt"))}
         <div class="nl-pair">
           ${selector("target",t("Ausrichtung","Alignment"),option(90,t("Quer zum Nil","Across the Nile"),90)+option(0,t("Parallel zum Nil","Along the Nile")))}
           ${slider("tolerance",t("Toleranz","Tolerance"),1,25,1,5)}
         </div>
         <label class="nl-switch"><input type="checkbox" data-nl="exclude">${t("Raum Luxor auslassen","Exclude the Luxor area")}</label>
         <div data-nl-out="axis" aria-live="polite"></div>
         <small>${t("Gezählt werden auch Kapellen und Bauphasen. Die Pfeile zeigen je eine Achse pro Messort.",
          "The count includes chapels and building phases. Arrows show one axis per survey location.")}</small>
         <div class="nl-links">${link(temples.source+"#page=4","Shaltout & Belmonte · 2005")}</div>
        </div>
        <div data-nl-panel="fluss" hidden>
          ${selector("geoId",t("Schauplatz","Location"),siteOptions(i,geo,"ahr"))}
          <label class="nl-switch"><input type="checkbox" data-nl="ancient" checked>${t("Ahramat-Arm einblenden","Show the Ahramat branch")}</label>
          <div class="nl-legend"><span>${t("Nil heute","Nile today")}</span><span class="nl-old">${t("Rekonstruktion","Reconstruction")}</span></div>
          <div data-nl-out="geo" aria-live="polite"></div>
        </div>
        <div data-nl-panel="himmel" hidden>
          ${selector("skyId",site,siteOptions(i,sites,initial.id))}
          ${selector("hip",t("Stern","Star"),skyNames.map(([id,n])=>option(id,n,26727)).join(""))}
          ${slider("year",t("Jahr","Year"),-2999,600,1,epoch(initial))}
          ${slider("clock",t("Sternstunden","Sidereal hours"),-12,12,.25,0)}
          <div data-nl-out="sky"></div>
          <p>${t("Die goldene Linie zeigt die tägliche Sternbahn über einem ebenen Horizont. Am Rand steht der Stern auf 0°, in der Mitte senkrecht über dir.",
          "The gold line traces the star’s daily path above a flat horizon. The rim marks 0°, the centre is directly overhead.")}</p>
          <a href="#sternhimmel">${t("Orion in Gizeh prüfen","Test Orion at Giza")} →</a>
        </div>
      </div>
    </div>
    ${method(i,base)}
   </section>`;
}


const zooms=[1,2,5,12,24];
const pick=(group,id)=>group.find(r=>r.id===id)||group[0];
function markers(rows,focus){
  // Several axes have identical survey coordinates. Keep the chosen arrow on top.
  const seen=new Set();
  return [focus,...rows].filter(r=>{
    const key=r.lat+","+r.lon;
    if(seen.has(key))return false;
    seen.add(key);
    return true;
  });
}
export function mountNile(root,i){
  const el=root.querySelector("#nilatlas");
  if(!el)return;
  const t=tr(i);
  const control=k=>el.querySelector(`[data-nl="${k}"]`);
  const out=k=>el.querySelector(`[data-nl-out="${k}"]`);
  const state={siteId:initial.id,compareId:"",axisId:"karnak-amun",geoId:"ahr",
    type:"",period:0,ancient:true,target:90,tolerance:5,exclude:false,hip:26727,year:epoch(initial),clock:0};
  let mode="",level=0,focus=null;
  const buttons=[...el.querySelectorAll("[data-nl-mode]")];
  const setSite=s=>{
    if(!s||s.id===state.siteId)return;
    state.siteId=s.id;
    state.year=epoch(s);
    state.compareId="";
  };
  function reading(){
    if(mode==="achsen"){
      out("tolerance").textContent="±"+state.tolerance+"°";
      out("axis").innerHTML=axisReading(i,state,focus);
    }
    if(mode==="himmel"){
      out("year").textContent=epochLabel(i,state.year);
      control("year").setAttribute("aria-valuetext",epochLabel(i,state.year));
      out("clock").textContent=num(i,state.clock,2)+" h";
      out("sky").innerHTML=skyReading(i,state,focus);
    }
  }
  function draw(){
    let points,other=null,tone="",key="",caption="";
    if(mode==="orte"){
      points=filterSites(sites,state.type,state.period);
      focus=pick(points,state.siteId);
      setSite(focus);
      tone=state.type;
      control("siteId").innerHTML=siteOptions(i,points,state.siteId);
      control("siteId").disabled=!focus;
      el.querySelector(".nl-base").hidden=points.length<2;
      if(focus){
        out("site").innerHTML=siteReading(i,focus);
        if(focus.id===state.compareId)state.compareId="";
        other=points.find(s=>s.id===state.compareId);
        if(!other)state.compareId="";
        control("compareId").innerHTML=option("",t("Zweiten Ort wählen","Choose a second site"),state.compareId)+
          siteOptions(i,points.filter(s=>s!==focus),state.compareId);
        out("distance").innerHTML=distance(i,focus,other);
      }else{
        level=0;
        out("site").innerHTML=`<p>${t("Keine Treffer in dieser Auswahl.","No matches in this selection.")}</p>
          <button type="button" data-nl-reset>${t("Alle Orte zeigen","Show all sites")}</button>`;
      }
      caption=control("siteId").length+" / "+sites.length+" · ";
    }else if(mode==="achsen"){
      const rows=selectedRows(state.exclude);
      focus=pick(rows,state.axisId);
      state.axisId=focus.id;
      control("axisId").innerHTML=axisOptions(i,rows,focus.id);
      points=markers(rows,focus);
      tone="temple";
      key=t("Pfeil vom Heiligtum zum Tor. Die Auswahl enthält alle Achsen am selben Ort.",
        "Arrows point from sanctuary to gate. Use the list to see other axes at the same location.");
    }else if(mode==="fluss"){
      points=geo;
      focus=pick(points,state.geoId);
      out("geo").innerHTML=`<h3>${esc(focus.name[i])}</h3><p>${esc(focus.note[i])}</p>
        <div class="nl-links">${link(focus.source,focus.id==="ahr"?"Ghoneim et al. · 2024":t("Quelle","Source"))}</div>`;
      if(focus.id==="ahr"){
        key=t("Die Markierung liegt in der Mitte der Skizze.","The marker denotes the centre of the sketch.");
      }
    }else{
      points=sites;
      focus=pick(points,state.siteId);
      control("skyId").value=state.siteId;
      control("year").value=state.year;
    }
    if(mode==="orte"||mode==="himmel"){
      key=Object.entries(tags(i)).filter(([k])=>!tone||k===tone).map(([k,label])=>
        `<span class="nl-${k}"><b>${({temple:"■",pyramid:"▲",underground:"●",anomaly:"◆"})[k]}</b> ${label}</span>`).join("")+
        `<small>${t("Nahe Orte überlagern sich. Die Liste enthält alle Treffer.","Nearby markers overlap. All matches appear in the list.")}</small>`;
    }
    out("caption").textContent=caption+(focus?coords(i,focus):t("Keine Auswahl","No selection"));
    out("key").innerHTML=key;
    out("zoom").textContent=zooms[level]+"×";
    for(const b of el.querySelectorAll("[data-nl-zoom]")){
      b.disabled=!focus||(+b.dataset.nlZoom>0?level===zooms.length-1:level===0);
    }
    el.querySelector(".nl-map").innerHTML=nileMap(i,points,focus,zooms[level],mode==="fluss"&&state.ancient,other,tone);
    reading();
  }
  function switchTo(next){
    if(mode===next)return;
    mode=next;
    level=mode==="fluss"?3:mode==="achsen"?1:0;
    for(const b of buttons)b.setAttribute("aria-pressed",String(mode===b.dataset.nlMode));
    for(const panel of el.querySelectorAll("[data-nl-panel]"))panel.hidden=panel.dataset.nlPanel!==mode;
    if(mode==="orte"&&!filterSites(sites,state.type,state.period).some(s=>s.id===state.siteId)){
      state.type=control("type").value="";
      state.period=0;
      control("period").value="0";
    }
    draw();
  }
  function route(){
    const focusSite=sites.find(s=>location.hash==="#nilort-"+s.id);
    if(focusSite){
      state.type=control("type").value="";
      state.period=0;
      control("period").value="0";
      setSite(focusSite);
      if(mode==="orte"){level=0;draw()}
      else switchTo("orte");
      return;
    }
    const match=buttons.find(b=>location.hash==="#"+b.id);
    if(match||location.hash==="#nilatlas")switchTo(match?.dataset.nlMode||"orte");
  }
  function click(e){
    const b=e.target.closest("button");
    const pin=e.target.closest("[data-nl-pin]")?.dataset.nlPin;
    if(pin){
      if(mode==="achsen")state.axisId=pin;
      else if(mode==="fluss")state.geoId=control("geoId").value=pin;
      else setSite(pick(sites,pin));
      draw();
    }else if(b?.dataset.nlMode){
      switchTo(b.dataset.nlMode);
      const hash=mode==="orte"?"#nilatlas":"#"+b.id;
      history.replaceState(history.state,"",hash);
      for(const a of document.querySelectorAll(".vera-languages a"))a.hash=hash;
    }else if(b?.hasAttribute("data-nl-reset")){
      state.type=control("type").value="";
      state.period=0;
      control("period").value="0";
      draw();
      control("siteId").focus();
    }else if(b?.hasAttribute("data-nl-zoom")){
      const d=+b.dataset.nlZoom;
      level=d?Math.max(0,Math.min(zooms.length-1,level+d)):0;
      draw();
    }
  }
  function update(e){
    const input=e.target,k=input.dataset.nl;
    if(!k)return;
    if(k==="siteId"||k==="skyId")setSite(pick(sites,input.value));
    else state[k]=input.type==="checkbox"?input.checked:typeof state[k]==="number"?+input.value:input.value;
    if(k==="compareId"||k==="type"||k==="period")level=0;
    if(k==="geoId")level=3;
    if(input.type==="range"||k==="hip"||k==="target")reading();
    else draw();
  }
  el.classList.add("nl-ready");
  el.addEventListener("click",click);
  el.addEventListener("input",update);
  window.addEventListener("hashchange",route);
  route();
  if(!mode)switchTo("orte");
  return ()=>{
    el.removeEventListener("click",click);
    el.removeEventListener("input",update);
    window.removeEventListener("hashchange",route);
  };
}
