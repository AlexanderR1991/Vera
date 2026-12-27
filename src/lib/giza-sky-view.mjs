import {belt,defaults,distinct,evidence,horizontal,plans,separation} from "./giza-sky.mjs";
import source from "../../public/research/giza-stars.v1.json" with {type:"json"};

const label=i=>(de,en)=>i?en:de;
const num=(i,x,d=2)=>x.toFixed(d).replace(".",i?".":",").replace("-","−");
const esc=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const axisNames=i=>i?["King · South","King · North","Queen · South","Queen · North","Zenith · 90°"]:
  ["König · Süd","König · Nord","Königin · Süd","Königin · Nord","Lot · 90°"];
const aim=(m,k)=>k===4?m.zenith:m.axes[k];
const marker=(h,az)=>{
  const r=(90-h)*1.96,a=az*Math.PI/180;
  return [202-r*Math.sin(a),202-r*Math.cos(a)].map(x=>+x.toFixed(2));
};
const paintStar=({label,hip})=>`${esc(label)}${label.startsWith("HIP ")?"":" · HIP "+hip}`;

function skyDisc(i,model,focus,star,clock){
  const t=label(i),{axes,stars,params}=model;
  const axis=aim(model,focus), position=horizontal(star,clock);
  const distance=separation(star,axis.dec,clock);
  const active=distinct(axes.map(a=>a.hits.filter(s=>separation(s,a.dec,clock)<=params.epsilon+1e-8).map(s=>s.hip)));
  const points=stars.map(s=>{
    const {h,az}=horizontal(s,clock);
    if(h<0)return "";
    const [x,y]=marker(h,az);
    const r=Math.max(.82,2.4-s.mag*.4);
    return `<circle cx="${x}" cy="${y}" r="${r.toFixed(2)}" fill="${belt.includes(s.hip)?"#ffdb91":"#dfedff"}" opacity="${s.mag>2.5 ? .7 : 1}"><title>${paintStar(s)}</title></circle>`;
  }).join("");
  const track=Array.from({length:361},(_,a)=>{
    const {h,az}=horizontal(star,a);
    return marker(h,az).join(",");
  }).join(" ");
  const [sx,sy]=marker(position.h,position.az);
  const [tx,ty]=marker(axis.h,axis.az);
  const target=t("Schacht","Shaft");
  const description=`${axisNames(i)[focus]} · ${star.label} · ${t("Höhe","Altitude")} ${num(i,position.h)}° · ${t("Abstand","Gap")} ${num(i,distance)}°`;
  return `<svg viewBox="0 0 404 404" role="img" aria-label="${esc(description)}" font-family="monospace" font-size="13" text-anchor="middle" fill="#cee4ed">
    <defs>
      <radialGradient id="sky-shell" cx=".49" cy=".35" r=".66"><stop stop-color="#17354b"/><stop offset=".73" stop-color="#08172a"/><stop offset="1" stop-color="#342638"/></radialGradient>
      <clipPath id="sky-hemisphere"><circle cx="202" cy="202" r="176.4"/></clipPath>
    </defs>
    <circle cx="202" cy="202" r="176.4" fill="url(#sky-shell)" stroke="#6b909e"/>
    <g stroke="#6392a6" fill="none" stroke-width=".65">
      ${Array.from({length:72},(_,n)=>`<path d="M202 26v${n%6?3:8}${n%6?"":"M202 34V194"}" transform="rotate(${n*5} 202 202)" opacity="${n%6?".85":".4"}"/>`).join("")}
      ${[30,60].map(h=>`<circle cx="202" cy="202" r="${(90-h)*1.96}" stroke-dasharray="2 4"/>`).join("")}
      <circle cx="202" cy="202" r="3" stroke="#f4ddbc"/>
    </g>
    <text x="202" y="17">N</text><text x="202" y="398">S</text><text x="13" y="207">${t("O","E")}</text><text x="392" y="207">W</text>
    <g clip-path="url(#sky-hemisphere)">
      <polyline points="${track}" fill="none" stroke="#ffca82" stroke-opacity=".86" stroke-width="1.3"/>
      ${points}
      ${axes.map((a,j)=>{
        const [x,y]=marker(a.h,a.az);
        return `<path transform="translate(${x} ${y})" d="M-5 0L0 -5 5 0 0 5Z" fill="none" stroke="#93fff0" stroke-width="${focus===j?2:1}" opacity="${focus===j?1:.6}"/>`;
      }).join("")}
      ${position.h>=0?`<circle cx="${sx}" cy="${sy}" r="9" stroke="#ffc272" stroke-width="1.6" fill="none"/>`:""}
    </g>
    <path d="M${tx-8} ${ty}h-26l-8 -8" fill="none" stroke="#9ee5df"/>
    <text x="${tx-45}" y="${ty-7}" text-anchor="end" fill="#9ee5df">${num(i,axis.h)}°</text>
    <text x="216" y="198" text-anchor="start">${t("Zenit","Zenith")}</text>
  </svg>
  <div class="sky-key"><span>◇ ${target}</span><span>○ ${esc(star.label)} · ${position.h<0?t("unter Horizont","below horizon"):num(i,position.h)+"°"}</span></div>
  <div class="sky-reading"><div><small>${t("Abstand jetzt","Gap now")}</small><strong>${num(i,distance)}°</strong></div>
  <div><small>${t("Minimum","Minimum")}</small><strong>${num(i,Math.abs(star.dec-axis.dec))}°</strong></div>
  <div><small>${t("Schächte jetzt","Shafts now")}</small><strong>${active} / 4</strong></div></div>`;
}

function choices(i,m){
  const t=label(i);
  return [...m.axes,m.zenith].map((a,j)=>`<button type="button" data-sky-axis="${j}" aria-pressed="${j===0}">
    <span>${axisNames(i)[j]}<small>${j===4?t("Extra","Separate"):num(i,a.h)+"°"} · ${a.hits.length} ${t("im Fenster","in range")}</small></span>
    <span>${esc(a.nearest.label)}<small>Δ ${num(i,Math.abs(a.dec-a.nearest.dec))}°</small></span></button>`).join("");
}

function candidates(i,m,focus){
  const a=aim(m,focus), t=label(i);
  const list=a.hits.length?a.hits:[a.nearest];
  return `<p><small>${a.hits.length?t("Alle Treffer für die Richtung","All matches for this direction"):t("Außerhalb des Fensters · nächster Stern","Outside tolerance · nearest star")}</small></p>
  <div class="ak-choices">${list.map(s=>`<button type="button" data-sky-star="${s.hip}">${esc(s.label)} · ${num(i,Math.abs(a.dec-s.dec))}°</button>`).join("")}</div>`;
}

function comparison(i,m){
  const t=label(i);
  return `<h3>${t("Wie oft gelingt das anderen Bauplänen?","How often do other layouts match this?")}</h3>
  <p class="lead">${t(`Im Laufe eines Sterntags treffen ${m.score} von vier Richtungen eine Sternbahn. Zum selben Zeitpunkt sind es höchstens ${m.together.score} von vier.`,`Over one sidereal day ${m.score} of four directions meet a stellar track. At most ${m.together.score} of four do so at the same time.`)}</p>
  <p>${t("Verglichen wird die Tagesbilanz. Jeder Schacht und jeder Stern zählt höchstens einmal. Die hellen Balken zeigen Pläne mit mindestens ebenso vielen Treffern wie das Ausgangsmodell.","We compare the full day. Each shaft and each star counts at most once. Bright bars mark designs that score at least as many matches as the starting model.")}</p>
  <div class="sky-pair">${m.comparisons.map(({bins,tail,total},j)=>`<div>
    <small>${j?t("Neue Neigungen · Nord und Süd fest","New slopes · north and south fixed"):t("Gleiche Winkel · ganze Anlage drehen","Same slopes · rotate entire layout")}</small>
    <strong>${num(i,100*tail/total,1)} %</strong>
    <small>${tail} / ${total} · ${t("mindestens","at least")} ${m.score} ${t("Treffer","matches")}</small>
    <div class="sky-bars">${bins.map((v,k)=>`<div><span>${k}</span><i style="width:${(100*v/Math.max(...bins)).toFixed(3)}%" class="${k>=m.score?"sky-ok":""}"></i><span>${v}</span></div>`).join("")}</div>
    <small>${t("Links Trefferzahl · rechts Anzahl der Pläne","Left, matches · right, number of layouts")}</small>
    </div>`).join("")}</div>`;
}

function ground(i,m,extent){
  const t=label(i);
  const p=plans(m.stars,extent);
  const {site,span,orion,best,count,closer}=p;
  const fixed=span*Math.hypot(1-site.x-orion.triangle.x,site.y-orion.triangle.y);
  const bestNames=best.stars.map(s=>esc(s.label)).join(" · ");
  const point=({x,y})=>`${(28+x*324).toFixed(2)},${(94-y*324).toFixed(2)}`;
  const detail=({x,y})=>[(190+(x-.49)*2200).toFixed(2),(179-(y-.04)*2200).toFixed(2)];
  const [x,y]=detail(site),[u,v]=detail(orion.triangle);
  return `<div class="sky-pair sky-plan"><div>
    <svg viewBox="0 0 380 240" role="img" aria-label="${t("Grundriss und Gürtel nach Anpassung der Endpunkte","Site plan and belt after fitting the endpoints")}" font-family="monospace" font-size="13">
      <path d="M28 94H352" stroke="#71929d" stroke-dasharray="3 4"/>
      <path d="M28 94L${point(site)} 352 94" fill="none" stroke="#9ee5df" stroke-width="2"/>
      <path d="M28 94L${point(orion.triangle)} 352 94" fill="none" stroke="#ffca82" stroke-width="2"/>
      <g fill="#9ee5df"><path d="M28 87l7 7 -7 7 -7 -7z M352 87l7 7 -7 7 -7 -7z"/>
      <text x="12" y="70">${t("Mykerinos","Menkaure")}</text><text x="368" y="70" text-anchor="end">${t("Cheops","Khufu")}</text>
      <text x="190" y="38" text-anchor="middle">${t("Chephren","Khafre")}</text></g>
      <path d="M184 45V70" stroke="#9ee5df"/>
      <circle cx="186" cy="81" r="13" fill="none" stroke="#e1cfad"/>
      <path d="M173 82L95 130H283L199 82" stroke="#547687" fill="none"/>
      <rect x="95" y="130" width="188" height="96" fill="#07141e" stroke="#547687"/>
      <path d="M${x} ${y}L${u} ${v}" stroke="#b8cad5" stroke-dasharray="3 3"/>
      <path d="M${x} ${y}m-5 0l5 -5 5 5 -5 5z" fill="#9ee5df"/>
      <circle cx="${u}" cy="${v}" r="5" fill="#ffca82"/>
      <text fill="#9ee5df" x="${+x+12}" y="${+y+5}">${t("Bau","Site")}</text>
      <text fill="#ffca82" text-anchor="end" x="${+u-12}" y="${+v+5}">Alnilam</text>
      <text fill="#cfdae2" x="190" y="120" text-anchor="middle">${num(i,span,0)} m</text>
      <text fill="#cfdae2" x="294" y="185">Δ ${num(i,orion.error,1)} m</text>
    </svg>
    <small>${t("Die beiden äußeren Punkte sitzen fest. Die Lupe zeigt die Mitte im günstigeren der beiden Fälle.","Both endpoints are fixed. The inset shows the middle in the closer of the two fits.")}</small></div>
    <div><small>${t("Orions Gürtel · Rang","Orion’s belt · rank")}</small>
    <strong>${closer+1} / ${count}</strong>
    <p>${t(`Wir legen Alnitak auf Cheops und Mintaka auf Mykerinos. Nach Skalierung und erlaubter Spiegelung verfehlt Alnilam die Mitte der Chephrenpyramide um ${num(i,fixed,1)} m. Vertauschen wir die Enden, bleiben ${num(i,orion.error,1)} m.`,`Place Alnitak on Khufu and Mintaka on Menkaure. After scaling and allowing reflection, Alnilam misses Khafre’s centre by ${num(i,fixed,1)} m. Swapping the ends leaves ${num(i,orion.error,1)} m.`)}</p>
    <small>${t("Kleinste Abweichung im Suchfeld","Smallest offset in this search")}</small>
    <p>${bestNames} · ${num(i,best.error,1)} m</p></div></div>
    <p>${t(`Die drei Lote erzählen eine andere Geschichte. Damit Alnitak und Mintaka zugleich senkrecht über zwei Orten stünden, müssten diese auf einer Erdkugel rund ${num(i,m.zenithKm,0)} km auseinanderliegen. Von Cheops bis Mykerinos sind es nur ${num(i,span,0)} m.`,`For Alnitak and Mintaka to stand directly overhead at two sites at once, those sites would need to be about ${num(i,m.zenithKm,0)} km apart on a spherical Earth. Khufu and Menkaure are only ${num(i,span,0)} m apart.`)}</p>`;
}

function methods(i,base){
  const t=label(i);
  const report="https://www.rombergintegrali.org/gizapiramitleri/g1/upuautproject/thefindings/";
  const petrie="https://gizamedia.rc.fas.harvard.edu/images/MFA-images/Giza/GizaImage/full/library/petrie_gizeh.pdf#page=";
  const link=(url,title)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${title} ↗</a>`;
  return `<details><summary>${t("Welche Richtung hat ein Schacht mit Knicken?","What direction does a bent shaft have?")}</summary>
    <p>${t("Alle vier Schächte der Cheopspyramide beginnen waagerecht. Wir verlängern ausgewählte geneigte Abschnitte gedanklich bis zum Himmel. Für das Azimut setzen wir exakt Nord oder Süd an. Aus den Kammern gibt es keine durchgehende Sichtlinie. Die unteren Schächte enden im Bauwerk.","All four shafts in Khufu’s pyramid start horizontally. We extend selected sloping sections towards the sky and assume exact north or south in azimuth. No continuous sightline runs from the chambers. The lower shafts end inside the masonry.")}</p>
    <p>${t("Oben im Süden steigt der Schacht zunächst mit 39,20° und dann mit 50,54°. Ab Block 5 beschreibt Gantenbrink 45°. Petrie maß außen lokal 44°26′ bis 45°30′. Oben im Norden nehmen wir 32,60° zwischen Block 6 und Auslass. Auf den äußeren elf Metern sind es im Mittel 31,20°.","The upper southern shaft climbs first at 39.20° and then at 50.54°. Gantenbrink reports 45° from block 5. Petrie measured local outer slopes of 44°26′ to 45°30′. For upper north we take 32.60° from block 6 to the outlet. The outer eleven metres average 31.20°.")}</p>
    <p>${t("Unten im Süden verwenden wir 39,6078° aus 24 Messungen. Für Norden ist 39,12° mit etwa 2° Unsicherheit besonders schwach bestimmt. Lokale Neigungen reichen von 33,3° bis 40,1°. Die Variante nimmt Petries innere Winkel von 38°28′ und 37°28′ sowie oben Nord 31,20°. Oben Süd bleibt dein Wert. Die Varianten betreffen unterschiedliche Abschnitte.","For lower south we use 39.6078° from 24 measurements. Lower north is poorly constrained at 39.12° with about 2° uncertainty. Local slopes range from 33.3° to 40.1°. The alternative uses Petrie’s inner angles of 38°28′ and 37°28′ and 31.20° for upper north. Upper south keeps your value. The alternatives describe different sections.")}</p>
    <div class="sky-refs">${["uppersouth","uppernorth","lowersouth","lowernorth"].map((k,j)=>link(report+"the"+k+"shaft/"+k+".html","Upuaut · "+axisNames(i)[j])).join("")}
    ${link(petrie+"37","Petrie · 24")} ${link(petrie+"42","Petrie · 29")}
    ${link("https://gizamedia.rc.fas.harvard.edu/images/MFA-images/Giza/GizaImage/full/library/haase_sokar_5_2002.pdf#page=11","Haase · SOKAR 5 · 31")}</div></details>
    <details><summary>${t("Wie rechnen wir den Himmel zurück?","How do we reconstruct the sky?")}</summary>
    <p>${t("Für das Jahr n vor Christus rechnen wir mit dem astronomischen Jahr 1 − n. Wir verschieben die J2000-Sternpositionen mit konstanter Raumgeschwindigkeit und berechnen den damaligen Himmelspol nach Vondrák, Capitaine und Wallace. Aus dem Skalarprodukt mit der Sternrichtung folgt die Deklination δ. Die Sternzeit ist relativ zu Alnitaks höchstem Stand. Ein Sterntag entspricht 360°.","For year n BCE we use astronomical year 1 − n. We move J2000 positions at constant space velocity and reconstruct the celestial pole using Vondrák, Capitaine and Wallace. Its dot product with a star’s unit vector gives the sine of declination δ. Sidereal time is relative to Alnitak’s upper transit. A sidereal day spans 360°.")}</p>
    <div class="ak-equation">φ = ${num(i,29.98)}° N<br>sin δ = sin φ sin h + cos φ cos h cos A<br>Δmin = |δ${t("Stern","star")} − δ${t("Achse","axis")}|</div>
    <p>${t("h ist die Höhe über dem Horizont, A der Winkel ab Nord im Uhrzeigersinn. Der kleinste Abstand zur Tagesbahn ist der Betrag der Deklinationsdifferenz. Für die Gleichzeitigkeit bestimmen wir die Zeitfenster aller Treffer und prüfen ihre Überlappungen. Zeitfenster, in denen derselbe Stern mehrfach passen würde, zählen ihn nur einmal.","h is altitude above the horizon, A is azimuth clockwise from north. The absolute difference in declination is the closest approach to a daily track. For simultaneous matches we compute the time intervals of all hits and check their overlaps. A star may count only once.")}</p>
    <p>${t("Die Auswahl nutzt heutige Helligkeiten. Wir berücksichtigen weder Tageslicht noch Gelände, Lichtbrechung, kurzfristige Schwankungen der Erdachse oder Sichtbarkeit mit bloßem Auge. Die Nachkommastellen beschreiben das Modell. 2500 v. Chr. ist ein Rechenbeispiel, keine Datierung der Schächte.","Selection uses modern magnitudes. We omit daylight, terrain, refraction, short-term variations in the Earth’s axis and naked-eye visibility. Decimal places describe the calculation. The year 2500 BCE is illustrative and does not date the shafts.")}</p>
    <div class="sky-refs">
    ${link("https://doi.org/10.1051/0004-6361/201117274","Vondrák et al. · A&A 534 A22")}
    ${link("https://github.com/liberfa/erfa/blob/master/src/ltpequ.c","ERFA · ltpequ")}
    ${link("https://gizamedia.rc.fas.harvard.edu/documents/trimble_mio_10_1964.pdf#page=5","Trimble · 1964 · Fig. 3")}
    ${link("https://academic.oup.com/mnras/article/491/2/2688/5626361","Vida et al. · Appendix")}
    </div></details>
    <div class="sky-source"><small>HYG v4.1 © David Nash / Astronexus · ${t("Auswahl und Formatierung durch Vera","Selected and formatted by Vera")} · ${link(source.licenseURL,source.license)}</small>
    <div class="sky-refs">${link(source.source,t("Originalkatalog","Source catalogue"))}
    <a href="${esc(base)}research/giza-stars.v1.json" download>${t("517 Sterne","517 stars")} · JSON ↓</a>
    ${link("https://github.com/AlexanderR1991/Vera/blob/main/src/lib/giza-sky.mjs",t("Rechenweg","Calculations"))}</div></div>`;
}

export function renderSky(i,base="/"){
  const t=label(i),m=evidence(),initial=m.orion[0];
  return `<section id="sternhimmel" class="ak-unit sky-lab" data-sky>
  <small>01　/　${t("Gizeh · Der Sternenhimmel","Giza · The night sky")}</small>
  <h2>${t("Ein Schacht. Ein Stern.<br><em>Ein Zufall?</em>","One shaft. One star.<br><em>A coincidence?</em>")}</h2>
  <p class="lead">${t("Im Jahr 2500 v. Chr. steigt Alnitak über Gizeh bis auf 44,96°. Ein Abschnitt des Südschachts der Königskammer steigt mit 45°. Vier Hundertstel Grad trennen die beiden Zahlen. Was passiert, wenn du fünfzig Jahre zurückgehst?","In 2500 BCE Alnitak rises to 44.96° over Giza. A section of the King’s Chamber south shaft rises at 45°. The numbers differ by four hundredths of a degree. What happens if you go back fifty years?")}</p>
  <p>${t("Der Schacht knickt mehrfach ab. Wir prüfen die gedachte Verlängerung eines Abschnitts. Die Genauigkeit, mit der man ihn gebaut hat, lässt sich an dieser Differenz nicht ablesen.","The shaft bends several times. We test an imaginary extension of one section. The difference alone cannot tell us the builders’ precision.")}</p>
  <div class="sky-stage">
    <div class="sky-tools" data-sky-js hidden>
      <label>${t("Jahr vor Christus","Year BCE")}<select id="sky-year">${Array.from({length:41},(_,k)=>2700-k*10).map(y=>`<option value="${y}" ${y===2500?"selected":""}>${y}</option>`).join("")}</select></label>
      <label>${t("Sternauswahl","Star sample")}<select id="sky-limit">
       <option value="2.5">92 · V ≤ ${num(i,2.5,1)}</option><option value="4">517 · V ≤ 4</option></select></label>
      <label>${t("Winkelfenster","Tolerance")}<select id="sky-epsilon">${[.1,.5,1].map(e=>`<option value="${e}" ${e===.5?"selected":""}>± ${num(i,e,1)}°</option>`).join("")}</select></label>
      <button type="button" data-sky-reset>${t("Zurücksetzen","Reset")}</button>
    </div>
    <div class="sky-columns">
      <div>
        <div data-sky-disc>${skyDisc(i,m,0,initial,0)}</div>
        <div data-sky-js hidden>
        <label for="sky-time">${t("Sternstunden ab Alnitaks Höchststand","Sidereal hours from Alnitak’s upper transit")} <output for="sky-time" data-sky-time>0 h</output></label>
        <input id="sky-time" type="range" min="-12" max="12" value="0" step="0.001">
        <div class="ak-choices"><button type="button" data-sky-transit>${t("Zum kleinsten Abstand","Closest approach")}</button><button type="button" data-sky-together>${t("Die meisten zugleich","Most at once")}</button></div>
        </div>
        <small>${t("Blick nach oben. Der Rand ist der Horizont, die Mitte liegt senkrecht über dir. Die Linie zeigt die Tagesbahn des gewählten Sterns. Tageslicht ist ausgeblendet. Die Rauten markieren die vier Modellrichtungen.","Look up. The rim is the horizon, the centre is directly overhead. The line traces the chosen star’s daily track, ignoring daylight. Diamonds mark the four model directions.")}</small>
      </div>
      <div>
        <small>${t("Cheopspyramide · Richtung auswählen","Khufu’s pyramid · select a direction")}</small>
        <div class="sky-list" data-sky-list>${choices(i,m)}</div>
        <div data-sky-candidates>${candidates(i,m,0)}</div>
        <div data-sky-js hidden>
        <label>${t("Jeden Katalogstern prüfen","Inspect any catalogue star")}<select id="sky-pick"></select></label>
        <label>${t("Neigung König Süd","King south slope")}<select id="sky-angle">
          <option value="${44+26/60}">44°26′ · ${t("unterer Wert","low end")}</option>
          <option value="45" selected>45° · ${t("Modell","model")}</option>
          <option value="45.5">45°30′ · ${t("oberer Wert","high end")}</option>
        </select></label>
        <label class="sky-alt"><input type="checkbox" id="sky-alt">${t("Für die drei anderen Schächte alternative Abschnitte nehmen","Use alternative sections for the other three shafts")}</label>
        </div>
        <p data-sky-result role="status">${t("Drei der 92 hellen Sterne passen zur südlichen Richtung der Königskammer. Die Karte zeigt Alnitaks Höchststand.","Three of the 92 bright stars fit the King’s Chamber south direction. The chart shows Alnitak at upper transit.")}</p>
      </div>
    </div>
    <noscript><p>${t("Feste Ansicht für 2500 v. Chr., 92 Sterne und 0,5° Toleranz. Zum Verstellen wird JavaScript benötigt.","Static view for 2500 BCE, 92 stars and 0.5° tolerance. JavaScript enables the controls.")}</p></noscript>
  </div>
  <p>${t("Das Lot prüft den Punkt senkrecht über dem Plateau. Wähle 517 Sterne und dann „Lot“. Für 2500 v. Chr. kommt Gamma Persei (Gam Per) dem Zenit bei 29,98° Nord bis auf etwa 0,01° nahe. Zehn Jahre früher sind es rund 0,04°. Schon der genaue Standort spielt bei solchen Abständen eine Rolle. Das Lot zählt in der Schachtbilanz nicht mit.","The zenith is directly above the plateau. Choose 517 stars, then Zenith. In 2500 BCE Gamma Persei (Gam Per) comes within about 0.01° of the zenith at 29.98° north. Ten years earlier the gap is about 0.04°. At such small separations even the exact location matters. The zenith is excluded from all shaft counts.")}</p>
  <div data-sky-comparison>${comparison(i,m)}</div>
  <details><summary>${t("Was vergleichen die beiden Versuche?","What do the two comparisons test?")}</summary>
  <p>${t("Links drehen wir alle vier Schachtrichtungen als Einheit in 0,1°-Schritten einmal rundum. Ihre Neigungen und die Winkel zueinander bleiben erhalten. Die Ausrichtung nach den Himmelsrichtungen geht dabei meist verloren.","Left, we rotate all four directions together in steps of 0.1° over a full circle. Slopes and relative angles stay fixed. Most rotations lose the cardinal alignment.")}</p>
  <p>${t("Rechts halten wir Nord und Süd fest und erzeugen 10 000 Vergleichspläne. Jede der vier Steigungen ziehen wir unabhängig und gleichverteilt zwischen 30° und 50°. Wir verwenden jedes Mal dieselbe Zahlenfolge mit Startwert 2500.","Right, we keep north and south fixed and generate 10,000 layouts. Each of four slopes is drawn independently and uniformly from 30° to 50°. We reuse the same sequence with seed 2500.")}</p>
  <p>${t("Die zweite Regel kennt keine baulichen Zwänge. Beide Verfahren testen vier Richtungen. Sie simulieren weder den Bau noch eine historische Verteilung von Pyramiden. Die Anteile gelten für die gewählten Einstellungen. Sie geben keine Wahrscheinlichkeit für eine Absicht an.","The second rule ignores construction constraints. Both experiments test four directions, without simulating construction or a historical population of pyramids. The fractions apply to the selected settings. They give no probability of intent.")}</p></details>
  <h3>${t("Wenn zwei Spitzen passen, wo landet die dritte?","If two peaks fit, where does the third land?")}</h3>
  <p>${t("Jetzt schauen wir von oben auf die drei Pyramiden. Die Frage ist, ob der Grundriss denselben Knick macht wie der Gürtel des Orion.","Now look down at the three pyramids. Does the ground plan bend the same way as Orion’s belt?")}</p>
  <label class="sky-extent" data-sky-js hidden>${t("Größter erlaubter Sternabstand","Maximum separation in a triple")}
   <select id="sky-extent"><option value="6">6°</option><option value="10" selected>10°</option><option value="20">20°</option></select></label>
  <div data-sky-plan>${ground(i,m,10)}</div>
  <details><summary>${t("Wie fair ist der Vergleich mit Orion?","How fair is the Orion comparison?")}</summary>
  <p>${t("Wir bilden alle Dreiergruppen der gewählten Sterne, die in Gizeh jeweils über den Horizont kommen. Jede Seite muss in das gewählte Suchfeld passen. Wir messen gerade Sehnen auf der Einheitskugel. Die längste Seite wird auf die Strecke Mykerinos–Cheops gelegt. Wir erlauben Drehung, freie Größe, Spiegelung und den Tausch der Endpunkte bei allen Gruppen. Dann messen wir den Abstand des dritten Punktes zu Chephren.","We take all triples of selected stars that individually rise above Giza’s horizon. Every pair must meet the chosen separation limit. We measure straight chords on the unit sphere. The longest side is fitted to the Menkaure–Khufu baseline. Every triple can rotate, scale, reflect and swap endpoints. The score is the remaining distance to Khafre.")}</p>
  <p>${t("Probier 10° und dann 20°. Die Kandidatenliste ändert sich, obwohl der Gürtel gleich bleibt. Die Winkelgrenzen sind frei gewählte Suchregeln. Den Rang kann man deshalb kaum als Beleg für einen Sternenplan lesen.","Try 10° and then 20°. The candidates change while the belt stays the same. We chose the search boundaries ourselves. The resulting rank is weak evidence for a deliberate stellar plan.")}</p>
  <div class="sky-refs"><a href="https://pdfs.petrieproject.com/cu31924012038927.pdf#page=164">Petrie · § 92 ↗</a><a href="https://arxiv.org/pdf/1109.6266#page=4">Orofino · Fig. 1 ↗</a><a href="#gz-orion">${t("Zum Pyramidentext","Read the Pyramid Text")} →</a></div>
  </details>
  ${methods(i,base)}
  </section>`;
}

export function mountSky(root,i){
  const one=q=>root.querySelector(q), all=q=>[...root.querySelectorAll(q)], t=label(i);
  if(!one("[data-sky]"))return;
  const get=id=>one("#sky-"+id);
  let m,focus=0,star={hip:belt[0]},clock=0;
  function showClock(value){
    clock=value;
    get("time").value=String(clock/15);
    one("[data-sky-time]").textContent=num(i,clock/15)+" h";
    one("[data-sky-disc]").innerHTML=skyDisc(i,m,focus,star,clock);
  }
  function selectStar(s){
    star=s;
    get("pick").value=String(s.hip);
    const gap=Math.abs(aim(m,focus).dec-star.dec);
    for(const b of all("[data-sky-star]"))b.setAttribute("aria-pressed",String(+b.dataset.skyStar===star.hip));
    one("[data-sky-result]").textContent=axisNames(i)[focus]+" · "+star.label+" · "+
      num(i,m.params.bce,0)+t(" v. Chr."," BCE")+" · Δ "+num(i,gap,3)+"° · "+
      (gap<=m.params.epsilon?t("im Fenster","within tolerance"):t("außerhalb","outside tolerance"));
    showClock(s.phase);
  }
  function choose(j,preserve=false){
    focus=j;
    for(const b of all("[data-sky-axis]"))b.setAttribute("aria-pressed",String(+b.dataset.skyAxis===j));
    one("[data-sky-candidates]").innerHTML=candidates(i,m,j);
    for(const b of all("[data-sky-star]"))b.onclick=()=>selectStar(m.stars.find(s=>s.hip===+b.dataset.skyStar));
    selectStar((preserve&&m.stars.find(s=>s.hip===star.hip))||aim(m,j).nearest);
  }
  function plan(){
    one("[data-sky-plan]").innerHTML=ground(i,m,+get("extent").value);
  }
  function refresh(){
    m=evidence({bce:+get("year").value,upper:+get("angle").value,
      epsilon:+get("epsilon").value,limit:+get("limit").value,alternate:get("alt").checked});
    one("[data-sky-list]").innerHTML=choices(i,m);
    one("[data-sky-comparison]").innerHTML=comparison(i,m);
    plan();
    get("pick").innerHTML=m.stars.slice().sort((a,b)=>a.label.localeCompare(b.label)).map(s=>
      `<option value="${s.hip}">${paintStar(s)}</option>`).join("");
    for(const b of all("[data-sky-axis]"))b.onclick=()=>choose(+b.dataset.skyAxis);
    choose(focus,true);
  }
  for(const key of ["year","epsilon","limit","angle","alt"])get(key).onchange=()=>refresh();
  get("extent").onchange=plan;
  get("pick").onchange=()=>selectStar(m.stars.find(s=>s.hip===+get("pick").value));
  get("time").oninput=()=>showClock(15*+get("time").value);
  one("[data-sky-transit]").onclick=()=>showClock(star.phase);
  one("[data-sky-together]").onclick=()=>showClock(m.together.clock);
  one("[data-sky-reset]").onclick=()=>{
    for(const [field,value] of Object.entries({year:defaults.bce,limit:defaults.limit,epsilon:defaults.epsilon,angle:defaults.upper,extent:10}))
      get(field).value=String(value);
    get("alt").checked=false;
    focus=0;
    star=m.orion[0];
    refresh();
  };
  refresh();
  for(const el of all("[data-sky-js]"))el.hidden=false;
}
