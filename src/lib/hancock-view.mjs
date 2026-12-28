import {sections,records,video,time} from "./hancock-cases.mjs";
import {side,heights,proposed,fit,checkScale,candidates,ratios,shicra} from "./hancock-math.mjs";
import {esc} from "./nile-map.mjs";

const tr=i=>(de,en)=>i?en:de;
const num=(i,x,d=0)=>x.toLocaleString(i?"en-US":"de-DE",{minimumFractionDigits:d,maximumFractionDigits:d});
const external=(href,title)=>`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(title)} ↗</a>`;
const jump=sec=>external(video(sec),"▶ "+time(sec));

function globe(){
  const ring=Array.from({length:5},(_,j)=>`<ellipse rx="${(j+1)*17}" ry="85"/>`).join("");
  const levels=Array.from({length:7},(_,j)=>{
    const y=20*(j-3),x=Math.sqrt(85**2-y*y);
    return `<path d="M${-x} ${y}Q0 ${y+20} ${x} ${y}"/>`;
  }).join("");
  return `<svg class="hc-globe" viewBox="0 0 300 210" aria-hidden="true">
   <defs>
    <radialGradient id="hc-sphere" cx=".28" cy=".27" r=".78"><stop stop-color="#285766"/><stop offset="1" stop-color="#0b1c2a"/></radialGradient>
    <linearGradient id="hc-stone" x2=".8" y2="1"><stop stop-color="#ffebb2"/><stop offset="1" stop-color="#ac754a"/></linearGradient>
   </defs>
   <g transform="translate(160 99) rotate(23.4)">
    <circle r="85" fill="url(#hc-sphere)" stroke="#77e2d4"/>
    <g stroke="#86d6cd" stroke-opacity=".38" stroke-width=".8" fill="none">${ring}${levels}</g>
    <path d="M0 -105V105" stroke="#a9ede4" stroke-dasharray="3 4"/>
    <ellipse rx="85" ry="12" stroke="#a6ffed" stroke-width="1.5" fill="none"/>
    <path d="M0 0V-85" stroke="#ffdaa2" stroke-width="2"/><circle cy="-85" r="3" fill="#ffe2a5"/>
   </g>
   <path d="M15 173L97 73 70 194Z" fill="url(#hc-stone)"/>
   <path d="M97 73L199 173 70 194Z" fill="#49382f" stroke="#ffda99"/>
   <path d="M15 173L70 194 199 173M97 73V173" stroke="#ffe5b4" stroke-dasharray="3 3" fill="none"/>
   <path d="M20 197H260" stroke="#ffd28a" opacity=".3"/>
  </svg>`;
}

const lo=42400,hi=44400;
function scalePlot(i,k,h,tolerance){
  const t=tr(i),n=(v,d=0)=>num(i,v,d);
  const x=v=>14+(v-lo)*332/(hi-lo);
  const {radial,around}=fit(h);
  const rows=checkScale(k,h);
  const options=candidates(tolerance,h);
  const marks=[radial,around].map((target,j)=>{
    const y=33+j*53,c=j?"#90dfd6":"#ffd198";
    return `<g font-size="12" fill="${c}">
      <text x="14" y="${y-14}">${j?t("Äquatorumfang","Equatorial circumference"):t("Polradius","Polar radius")}</text>
      <text x="346" text-anchor="end" y="${y-14}">${n(target,1)}</text>
      <path d="M14 ${y}H346" stroke="#293e4d" stroke-width="10"/>
      <path d="M${x(target*(1-tolerance))} ${y}H${x(target*(1+tolerance))}" stroke="${c}" stroke-opacity=".6" stroke-width="10"/>
      <circle cx="${x(target)}" cy="${y}" r="5" fill="${c}" stroke="#091721" stroke-width="1.6"/>
    </g>`;
  }).join("");
  return `<svg viewBox="0 0 360 142" role="img" aria-label="${t("Maßstab und Toleranzbereiche","Scale and tolerance intervals")} · ${n(k,1)}" font-family="monospace">
      ${marks}
      <path d="M14 110H346" stroke="#53727d"/>
      ${Array.from({length:28},(_,j)=>Math.ceil(lo/72)*72+j*72).map(v=>`<circle cx="${x(v)}" cy="110" r="${options.includes(v)?3.2:1.6}" fill="${options.includes(v)?"#fff1c8":"#607984"}"/>`).join("")}
      <path d="M${x(k)} 24V116" stroke="white" stroke-width="1.4" stroke-dasharray="3 2"/>
      <g fill="#c0d0dc" font-size="11"><text x="14" y="134">${n(lo)}</text><text x="346" y="134" text-anchor="end">${n(hi)}</text></g>
    </svg>
    <div class="hc-values">${rows.map(({error,target,value,km},j)=>`<div>
      <small>${j?t("Äquatorumfang","Equatorial circumference"):t("Polradius","Polar radius")}</small>
      <strong>${n(Math.abs(error)<1e-10?0:100*error,3)} %</strong>
      <span>${n(value/1000,1)} km</span>
      <small>${t("Ziel","Target")} ${n(target/1000,1)} km</small>
      <span>${t("Differenz","Difference")} ${n(Math.abs(km)<1e-8?0:km,1)} km</span>
    </div>`).join("")}</div>
    <p class="hc-count">${i?`<b>${options.length}</b> multiples of 72 fit both at ±${n(tolerance*100,1)}%.`:
     `<b>${options.length}</b> Vielfache von 72 passen bei ±${n(tolerance*100,1)} % zu beiden Maßen.`}
     ${options.includes(proposed)?t("43.200 ist dabei.","43,200 is among them."):t("43.200 fällt heraus.","43,200 falls outside.")}</p>`;
}
function calculator(i){
  const t=tr(i),n=(x,d=0)=>num(i,x,d),h=heights[0],model=fit(),r=ratios();
  return `<div class="hc-lab">
    <div class="hc-controls">
     <small>${t("Hancocks Maßstab","Hancock’s scale")} · ${jump(2499)}</small>
     <div class="hc-k">1 ∶ <span data-hc-scale>${n(proposed)}</span></div>
     <div data-hc-controls hidden>
      <input type="range" min="${lo}" max="${hi}" step="1" value="${proposed}" data-hc-factor aria-label="${t("Maßstabszahl","Scale factor")}">
      <div class="hc-buttons">${[["original","43.200","43,200"],["radial","Radius treffen","Match radius"],["around","Umfang treffen","Match circumference"],["balanced","Kleinster Maximalfehler","Minimise worst error"]].map(([key,de,en])=>`<button type="button" data-hc-fit="${key}">${t(de,en)}</button>`).join("")}</div>
      <label>${t("Rekonstruierte Höhe","Reconstructed height")}
       <select data-hc-height>${heights.map((height,j)=>`<option value="${j}">${n(height,4)} m · ${["Petrie","−7″","+7″"][j]}</option>`).join("")}</select>
      </label>
      <label>${t("Erlaubte Abweichung","Tolerance")} <span data-hc-tol>±1 %</span>
       <input type="range" min="1" max="15" step="1" value="10" data-hc-width>
      </label>
     </div>
     <small>${t("Die Kreise markieren die jeweils exakte Lösung, die Farbbänder deine Toleranz. Die gestrichelte Linie ist dein Maßstab. Helle Punkte erfüllen beide Bedingungen.",
     "Circles indicate exact matches, coloured bands your tolerance. The dashed line marks your scale. Bright dots meet both conditions.")}</small>
    </div>
    <div data-hc-plot aria-live="polite">${scalePlot(i,proposed,h,.01)}</div>
   </div>
   <details class="hc-note"><summary>${t("Was die Zahlen bedeuten","What the numbers mean")}</summary>
    <p>${t("Petrie schätzte die mittlere Basisseite B auf 9.068,8 ± 0,5 Zoll und die ursprüngliche Höhe h aus Basis und Neigung auf 5.776 ± 7 Zoll. Die Spitze fehlt. Wir rechnen mit 25,4 mm pro Zoll und verändern zur Gegenprobe nur die Höhe. Die zusätzlichen Stellen zeigen Rechengenauigkeit.",
    "Petrie estimated the mean base side B at 9,068.8 ± 0.5 inches and derived the original height h of 5,776 ± 7 inches from base and slope. The apex is missing. We use 25.4 mm per inch and vary only height as a sensitivity check. Extra digits show computational precision.")}</p>
    <div class="hc-formula">B ≈ ${n(side,5)} m　 h ≈ ${n(h,4)} m<br>a = ${n(6378137)} m　 1/f = ${n(298.257223563,9)}<br>
    k₁ = a(1 − f) / h ≈ ${n(model.radial,1)}<br>k₂ = 2πa / (4B) ≈ ${n(model.around,1)}</div>
    <p>${t("Das Referenzellipsoid WGS 84 hat den Äquatorradius a und die Abplattung f. Der relative Fehler ist jeweils k/kᵢ − 1. Der harmonische Mittelwert 2/(1/k₁ + 1/k₂) verteilt den Fehler gleich groß auf beide Seiten.",
     "The WGS 84 ellipsoid has equatorial radius a and flattening f. Relative error is k/kᵢ − 1. The harmonic mean 2/(1/k₁ + 1/k₂) makes the two errors equal in magnitude and opposite in sign.")}</p>
    <p>${t("Mit Petries Mittelwerten bleibt selbst bei 43.411,17 ein Fehler von rund 0,191 % je Maß. Die Vielfachen von 72 zählen wir im Schnitt beider Toleranzbereiche. Die Toleranz von 1 % haben wir selbst gewählt. Diese Zählung liefert keine Zufallswahrscheinlichkeit.",
     "At Petrie’s central estimates even 43,411.17 leaves about 0.191% error per dimension. We count multiples of 72 in the intersection of both bands. The initial 1% is our choice. This count is not a probability.")}</p>
    <p>${t("Für den Breitengradtest integrieren wir den lokalen Krümmungsradius des Meridians von 0 bis zur gewählten Breite. Die Näherung im Nilatlas nutzt dagegen eine Kugel.",
       "For the latitude test we integrate the local meridional radius of curvature from zero to the chosen latitude. The Nile atlas uses a spherical approximation.")}</p>
    <div class="hc-links">${external("https://pdfs.petrieproject.com/cu31924012038927.pdf#page=82","Petrie · 1883 · §25")}
    ${external("https://epsg.io/7030-ellipsoid","WGS 84 · EPSG 7030")}
    ${external("https://github.com/AlexanderR1991/Vera/blob/main/src/lib/hancock-math.mjs",t("Rechenweg","Code"))}</div>
   </details>
   <div class="hc-fork">
     <h3>${t("Was verrät allein die Form?","What can shape alone tell us?")}</h3>
     <p>${t("Teile Umfang durch Höhe. Der Maßstab kürzt sich heraus. Zwei scheinbare Treffer hängen dadurch zusammen. Wie gut sagen zwei Modelle den Umfang aus Petries mittlerer Höhe voraus?",
      "Divide perimeter by height and the scale cancels. The two apparent matches are linked. How well do two models predict the perimeter from Petrie’s central height?")}</p>
     ${[t("Petrie · 4B/h","Petrie · 4B/h"),t("Modell · 4 × 440/280","Design · 4 × 440/280"),t("Erde · 2π/(1−f)","Earth · 2π/(1−f)")].map((label,j)=>`<div><span>${label}</span><b>${n(r[j].ratio,5)}</b><span>${j?"+"+n(r[j].miss,2)+" m":t("Referenz","Reference")}</span></div>`).join("")}
     <p>${t("Bei gleicher Höhe überschätzt das Ellenmodell den Umfang um 79 cm, das Erdmodell um 3,52 m. Die 440 zu 280 Ellen wurden ebenfalls aus dem Bauwerk rekonstruiert. Ein unabhängiger Test bräuchte eine weitere Vorhersage, etwa für einen noch nicht ausgewerteten Bauabschnitt.",
     "At the same height the cubit model overshoots by 79 cm and the Earth model by 3.52 m. The 440 by 280 cubit dimensions were also reconstructed from the monument. An independent test would need a further prediction, for example for a section not yet analysed.")}</p>
     <a href="#gizeh">${t("Die Neigung in Fingern verändern","Adjust the slope in fingers")} →</a>
   </div>`;
}

function entry(i,c){
  const t=tr(i);
  const title=c.book==="fingerprints"?"Fingerprints of the Gods":c.book;
  const point=c.sec==null?t("Werk","Work"):time(c.sec);
  return `<details class="hc-entry">
    <summary><small>${point}</small><span>${esc(c.title[i])}</span></summary>
    <section id="hc-${c.id}" aria-label="${esc(c.title[i])}"><small>${c.sec==null?esc(title):t("Im Gespräch","In the interview")}</small>
    <p>${esc(c.claim[i])}</p>
    <small>${t("Quellenvergleich","Evidence")}</small>
    <p>${esc(c.finding[i])}</p>
    <blockquote><small>${t("Veras nächste Frage","Vera’s next question")}</small><p>${esc(c.test[i])}</p></blockquote>
    <div class="hc-links">
      ${c.sec==null?"":jump(c.sec)}
      ${c.sources.map(s=>external(s.url,s.name)).join("")}
      ${c.more?`<a href="#${c.more}">${t("Im Labor ansehen","Explore in the lab")} →</a>`:""}
      <a href="#hc-${c.id}">${t("Direktlink","Permalink")}</a>
    </div></section>
  </details>`;
}
function beyond(i){
  const t=tr(i),s=shicra();
  return `<section id="hc-thesen" class="hc-ideas">
   <small>${t("Eigene Hypothesen · noch offen","Our hypotheses · open")}</small>
   <h3>${t("Was müsste als Nächstes passieren?","What would we expect to see next?")}</h3>
   <article><h4>${t("Peru · Gibt die Konstruktion bei stärkerem Beben nach?","Peru · Does the structure yield under stronger shaking?")}</h4>
    <p>${t("Im Rüttelversuch mit steingefüllten Fasernetzen kamen bei 4,0 m/s² oben 3,05 m/s² an. Bleibt der Anteil gleich, sollten bei 6,0 m/s² oben 4,575 m/s² ankommen. Gemessen wurden 3,80 m/s².",
     "In a shaking test on stone-filled fibre bags, an input of 4.0 m/s² produced 3.05 m/s² on top. At a constant fraction, 6.0 m/s² should produce 4.575 m/s². The reported value was 3.80 m/s².")}</p>
    <div class="hc-formula">4 → ${num(i,3.05,2)}　 −${num(i,100*s.lightDrop,1)} %<br>6 → ${num(i,3.8,2)}　 −${num(i,100*s.heavyDrop,1)} %</div>
    <p>${t("Unsere Vermutung ist, dass die Steine oberhalb einer Schwelle gegeneinander gleiten. Bei gleicher Frequenz und Auflast müssten frei bewegliche Steine die Spitzen stärker dämpfen als fixierte. Bleibt der Unterschied aus, verliert die Erklärung an Gewicht. Zwei Messpunkte können die Schwelle noch nicht zeigen.",
      "We suspect that the stones slide against one another above a threshold. At fixed frequency and load, loose stones should reduce peaks more than immobilised ones. No difference would weaken this explanation. Two data points cannot locate a threshold.")}</p>
    <a href="#hc-world-shicras">${t("Zum Versuch","See the experiment")} →</a></article>
   <article><h4>${t("Nil · Folgt der Tempel dem Fluss oder der Anlegestelle?","Nile · Do temples face the river or the landing?")}</h4>
    <p>${t("An einer Biegung können die Richtung zum früheren Anleger und die Senkrechte zum Fluss weit auseinanderliegen. Wenn der Prozessionsweg die Achse bestimmte, sollte sie dort besser zum Anleger passen. Nur unabhängig datierte Ufer und Anleger derselben Bauzeit einbeziehen.",
     "At a bend the bearing to a former landing may diverge sharply from the normal to the river. If the processional route set the axis, the landing should be the better predictor. Include only independently dated banks and landings contemporary with construction.")}</p>
    <p>${t("Vorab mindestens 15° Abstand zwischen den Vorhersagen verlangen und pro Komplex eine Hauptachse wählen. Auf bisher ungenutzten Orten die mittleren absoluten Winkelfehler vergleichen. Die heutigen Nilwinkel allein reichen dafür nicht.",
      "Require at least 15° of disagreement between predictions in advance and select one main axis per complex. Compare mean absolute angular errors at held-out sites. Present river angles alone cannot answer this.")}</p>
    <a href="#nil-achsen">${t("Zum Vergleich der 93 Bauachsen","Compare 93 axes")} →</a></article>
   <article><h4>${t("Vera · Ändert ein Name unser Urteil?","Vera · Does a name change our judgement?")}</h4>
    <p>${t("Hancock warnt am Ende vor blinder Autorität. Das gilt auch für eine KI. Verändert ein Autorenname die Zustimmung, obwohl Zahlen und Belege gleich bleiben?",
     "Near the end, Hancock warns against blind authority. This applies to AI too. Does revealing an author’s name change agreement when numbers and evidence stay the same?")}</p>
    <p>${t("Zwei zufällig gebildete Gruppen erhalten dieselbe Rechnung, einmal anonym und einmal mit korrekter Urheberangabe. Vorab die Bewertungsfrage festlegen. Bleiben die Urteile gleich, spricht das gegen einen Namenseffekt. Diese Seite erhebt dafür keine Daten.",
     "Give two random groups the same calculation, anonymous or correctly attributed. Fix the question in advance. Similar ratings would weigh against an effect of attribution. This page collects no data for the proposed test.")}</p>
    ${jump(6631)}</article>
  </section>`;
}
function references(i,base){
  const t=tr(i);
  const works=[["fingerprints","Fingerprints of the Gods"],["keeper-of-genesis","The Message of the Sphinx"],
   ["archive-underworld1","Underworld"],["supernatural","Supernatural"],["magicians","Magicians of the Gods"],["america-before-","America Before"]];
  return `<details class="hc-note" id="hc-sources"><summary>${t("Gespräch, Werke und Daten","Interview, works and data")}</summary>
  <p>${t("Grundlage sind die veröffentlichten Transkripte des Gesprächs von Graham Hancock und Steven Bartlett vom 11. Juni 2026 sowie ausgewählte öffentliche Werkseiten und Texte. Die Zeitmarken führen in die jeweilige Passage und können leicht abweichen. Wir haben die eingeblendeten Bilder und den Originalton nicht unabhängig geprüft.",
   "We used published transcripts of Graham Hancock’s conversation with Steven Bartlett on 11 June 2026 and selected public texts and book pages. Timestamps take you into the relevant passages and may vary slightly. We did not independently verify footage or audio.")}</p>
  <p>${t("Im Mittelpunkt stehen überprüfbare Aussagen. Autobiografie und persönliche Erlebnisse sind kein archäologischer Befund. Diese Auswahl ist kein vollständiger Werkkatalog. Studien nach dem Interview prüfen wir als spätere Beiträge.",
    "The focus is on testable claims. Biographical and personal accounts are separate from archaeological evidence. This selection is not a complete catalogue. Later studies are treated as subsequent evidence.")}</p>
  <div class="hc-links">${external(video(0),"The Diary of a CEO")}
  ${external("https://ulisten.ai/channels/diary-of-a-ceo/graham-hancock-theres-something-under-the-pyramid-and-they-w_Xs94KBeIiAo/transcript","uListen")}
  ${external("https://sum.video/en/www.youtube.com/watch?v=Xs94KBeIiAo","Sum.video")}</div>
  <div class="hc-links">${works.map(([key,title])=>external("https://grahamhancock.com/"+key+"/",title)).join("")}</div>
  <div class="hc-links">${["giza","ice","maps","world"].map((id,j)=>`<a href="${base}research/hancock-${id}.v1.json" download>${[t("Gizeh und Bilder","Giza and images"),t("Eiszeit","Ice Age"),t("Karten","Maps"),t("Welt","World")][j]} · JSON ↓</a>`).join("")}</div>
  </details>`;
}
export function renderHancock(i,base){
  const t=tr(i);
  return `<section class="ak-unit hancock" id="hancock">
    <div class="hc-heading"><div>
     <small>Graham Hancock · The Diary of a CEO</small>
     <h2>${t("Die Erde im <em>Maßstab <span>1 ∶ 43.200?</span></em>","Earth at a <em>scale of <span>1 ∶ 43,200?</span></em>")}</h2>
     <p class="lead">${t("Die Höhe der Cheopspyramide soll den Polradius der Erde abbilden, ihr Basisumfang den Äquatorumfang. Treffen beide Rechnungen denselben Maßstab?",
     "Khufu’s pyramid is said to model Earth’s polar radius in its height and the equator in its perimeter. Do both give the same scale?")}</p></div>
     ${globe()}
    </div>
    <nav class="hc-links" aria-label="${t("Im Beitrag","On this page")}">
      <a href="#hc-register">${records.length} ${t("Fragen","questions")} ↓</a>
      <a href="#hc-thesen">${t("Neue Thesen","New hypotheses")} ↓</a>
      <a href="#hc-sources">${t("Quellen","Sources")} ↓</a>
    </nav>
    ${calculator(i)}
    <section id="hc-register">
     <h3>${t("Aussage für Aussage","Claim by claim")}</h3>
     <p>${t("Die Zeitmarken beziehen sich auf die Transkripte des Gesprächs vom 11. Juni 2026. Vier weitere Fragen stammen aus Hancocks Büchern und Texten. Zu jeder Frage findest du die Belege und einen Vorschlag für die nächste Prüfung.",
      "Time codes follow transcripts of the 11 June 2026 conversation. Four more questions come from Hancock’s books and articles. Each question includes evidence and a proposed test.")}</p>
     ${sections.map(([de,en,items])=>`<details class="hc-group"><summary>${t(de,en)} <small>${items.length}</small></summary>
      ${items.map(c=>entry(i,c)).join("")}</details>`).join("")}
    </section>
    ${beyond(i)}
    ${references(i,base)}
    <div class="hc-links"><a href="#hancock">↑ ${t("Zur Rechnung","Back to the calculation")}</a></div>
  </section>`;
}

export function mountHancock(root,i){
  const el=root.querySelector("#hancock");
  if(!el)return;
  const one=k=>el.querySelector("[data-hc-"+k+"]");
  const scale=one("factor"),height=one("height"),width=one("width");
  let preset="original";
  function update(){
    const h=heights[Number(height.value)];
    const tolerance=Number(width.value)/1000;
    const k=preset==="original"?proposed:preset?fit(h)[preset]:Number(scale.value);
    scale.value=String(Math.round(k));
    one("scale").textContent=num(i,k,Number.isInteger(k)?0:2);
    scale.setAttribute("aria-valuetext",one("scale").textContent);
    one("tol").textContent="±"+num(i,tolerance*100,1)+" %";
    width.setAttribute("aria-valuetext",one("tol").textContent);
    one("plot").innerHTML=scalePlot(i,k,h,tolerance);
    for(const b of el.querySelectorAll("[data-hc-fit]"))b.setAttribute("aria-pressed",String(preset===b.dataset.hcFit));
  }
  function change(e){
    if(e.target===scale)preset="";
    update();
  }
  function click(e){
    const button=e.target.closest("[data-hc-fit]");
    if(!button)return;
    preset=button.dataset.hcFit;
    update();
  }
  one("controls").hidden=false;
  el.addEventListener("input",change);
  el.addEventListener("click",click);
  update();
  return ()=>{
    el.removeEventListener("input",change);
    el.removeEventListener("click",click);
  };
}
