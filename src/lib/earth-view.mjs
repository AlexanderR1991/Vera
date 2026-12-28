import {atlasSites,worldSites,riverSites,themes} from "./earth-sites.mjs";
import {esc} from "./nile-map.mjs";

// A small engraved section drawing for the Egyptian starting point.
function engraving(){
  const peak=(x,y,r)=>`<g transform="translate(${x} ${y}) scale(${r})">
    <path d="M-58 43 0 0 65 37 8 52Z" fill="#0b1821"/>
    <path d="M0 0 8 52M0 0V52" stroke-dasharray="2 2"/>
    ${Array.from({length:15},(_,j)=>{
      const u=(j+1)/16;
      return `<path d="M${-58*u} ${43*u}L${8*u} ${52*u} ${65*u} ${37*u}" opacity=".36"/>`;
    }).join("")}</g>`;
  return `<svg class="earth-sketch" aria-hidden="true" viewBox="0 0 280 85" fill="none" stroke="currentColor" stroke-width=".85">
    <g opacity=".54"><circle cx="181" cy="33" r="17"/><circle cx="181" cy="33" r="24" stroke-dasharray="1 3"/>
    <path d="M0 63H280M35 72H247M112 4V82M1 48H264" stroke-dasharray="3 5"/></g>
    ${peak(214,38,.68)}${peak(163,24,.92)}${peak(97,10,1.31)}</svg>`;
}

export function earthView(i,base,chapters){
  const t=(de,en)=>i?en:de;
  const btn=(act,text,symbol)=>`<button type="button" data-earth-action="${act}" aria-label="${text}" title="${text}">${symbol}</button>`;
  const link=(key,title)=>`<a href="#${key}">${title}</a>`;
  const place=s=>`<a href="#ort-${s.id}" data-place="${s.id}"><span>${esc(s.name[i])}</span><small>${esc(s.question[i])}</small></a>`;
  const local={
    khufu:[["giza","GIZA"],["befunde","Scans"],["gizeh",t("Mathematik","Maths")],["sternhimmel",t("Sterne","Stars")]],
    osiris:[["befunde",t("Befunde","Records")]],mykerinos:[["befunde","Scans"]],
    zawyet:[["zawyet",t("Grube in 3D","Pit in 3D")],["fraktale-sarg",t("Wanne","Vat")]],
    karnak:[["stimmen",t("Inschriften","Inscriptions")],["nil-achsen",t("Achsen","Axes")]],
    bent:[["fraktale",t("Fraktale","Fractals")]],hatshepsut:[["stimmen",t("Inschriften","Inscriptions")]]
  };
  const entry=s=>{
    const egypt=s.theme==="nile";
    return `<section id="ort-${s.id}" class="earth-entry" data-location="${s.id}" data-lat="${s.lat}" data-lon="${s.lon}" data-theme="${s.theme}" data-label="${esc(s.name[i].split(" · ")[0])}">
      <small>${esc(s.name[i])}</small>
      <h2>${esc(s.question[i])}</h2>
      <div class="earth-links">
        ${(local[s.id]||[]).map(([k,label])=>link(k,label)).join("")}
        ${s.href?link(s.href.slice(1),(egypt?t("Nilatlas","Nile atlas"):t("Zum Vergleich","Compare"))+" →"):""}
      </div>
      <details><summary>${egypt?t("Befund & Quelle","Evidence & source"):t("Befund & Prüfvorschlag","Evidence & proposed test")}</summary>
        <small>${esc(s.era[i])}</small><p>${esc(s.known[i])}</p>
        <a target="_blank" rel="noopener noreferrer" href="${esc(s.source)}">${esc(s.credit||t("Quelle","Source"))} ↗</a>
        ${s.test?`<p><b>${t("Veras Prüfvorschlag","Vera’s proposed test")}</b> ${esc(s.test[i])}</p>`:""}
      </details>
    </section>`;
  };
  return `<div id="archaeologie-themen" data-arch-overview class="earth">
    <div class="earth-title"><a href="${base}${i?"en":"de"}/open-source-forschung/">← ${t("Forschungslabor","Research Lab")}</a>
      <span>${t("Archäologie","Archaeology")}</span></div>
    <div class="earth-camera" id="karte-nil">
      <a href="#archaeologie-themen" data-world>${t("Welt","World")}</a>
      <a href="#karte-nil" data-river>${t("Nil","Nile")}</a>
    </div>
    <canvas tabindex="0" role="application" aria-label="${t("Weltkarte. Mit den Pfeiltasten drehen, mit Plus und Minus zoomen. Alle Ziele unter Orte.","World map. Rotate with arrow keys, zoom with plus and minus. All destinations under Places.")}"></canvas>
    <div class="earth-zoom">
      ${btn("in",t("Vergrößern","Zoom in"),"+")}${btn("out",t("Verkleinern","Zoom out"),"−")}
      ${btn("reset",t("Zur Weltansicht","Reset globe"),'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12H21"/></svg>')}
    </div>
    <div class="earth-readout" aria-hidden="true"><span></span> <b></b></div>
    <div class="earth-tip">${t("Ziehen zum Drehen · Scrollen zum Zoomen","Drag to rotate · Scroll to zoom")}</div>
    <div class="earth-tools">
      <details class="earth-browse"><summary>${t("Orte","Places")} <span>${atlasSites.length}</span></summary>
        <div class="earth-sheet">
          <input type="search" aria-label="${t("Ort oder Frage suchen","Find a site or question")}" placeholder="${t("Ort oder Frage suchen","Find a site or question")}">
          <div class="earth-tags">${Object.entries({all:["Alle","All"],...themes}).map(([key,title])=>`<button type="button" data-theme-filter="${key}" aria-pressed="${key==="all"}">${title[i]}</button>`).join("")}</div>
          <small data-nearby hidden>${t("Orte an diesem Punkt · Alle zeigt die ganze Welt","Nearby places · Choose All for the whole world")}</small>
          <div class="earth-note">${t("Auswahl · Orte und Regionen näherungsweise","Selected sites and regions · Approximate positions")} · <a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth ↗</a></div>
          <div class="earth-results">${[...worldSites].sort((a,b)=>a.name[i].localeCompare(b.name[i],i?"en":"de")).map(place).join("")}
          ${riverSites.map(place).join("")}</div>
          <p data-none hidden>${t("Kein Treffer. Anderes Thema oder kürzere Suche versuchen.","No matches. Try a different topic or a shorter search.")}</p>
        </div>
      </details>
      <details class="earth-browse"><summary>${t("Themen","Topics")} <span>☰</span></summary>
        <div class="earth-sheet">
          <div class="earth-shortcuts">
            ${link("karte-nil",t("Ägypten · Zum Nil","Egypt · Nile valley"))}
            ${link("giza",t("GIZA · Königskammer","GIZA · King’s Chamber"))}
            ${link("nilatlas",t("Nilatlas","Nile atlas"))}
            ${link("zawyet","Zawyet el-Aryan · 3D")}
            ${link("hancock","Graham Hancock")}
            ${link("fragen",t("Forschungsfragen","Research questions"))}
          </div>
          <nav class="ak-directory" aria-label="${t("Themen","Chapters")}">
            ${chapters.map(([key,de,en,qde,qen,path])=>`<a data-lab-extra href="#${key}">
              <svg aria-hidden="true" viewBox="0 0 48 48" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="${path}"/></svg>
              <span>${t(de,en)}<small>${t(qde,qen)}</small></span><span aria-hidden="true">→</span>
            </a>`).join("")}
          </nav>
        </div>
      </details>
    </div>
    <div class="earth-panel">
      <div class="earth-turns">${btn("prev",t("Voriger Ort","Previous place"),"←")}${btn("next",t("Nächster Ort","Next place"),"→")}</div>
      <div class="earth-selection" aria-live="polite">
        <section class="earth-entry earth-start">
          <small>${t("Ägypten","Egypt")} · ${riverSites.length} ${t("Orte","sites")}</small>
          ${engraving()}
          <h2>${t("Was verbirgt sich im Stein von Gizeh?","What lies inside the stone of Giza?")}</h2>
          <a class="earth-go" href="#karte-nil">${t("Zum Nil","Explore the Nile")} <span>→</span></a>
        </section>
        ${atlasSites.map(entry).join("")}
      </div>
    </div>
  </div>`;
}
