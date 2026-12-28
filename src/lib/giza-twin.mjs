import report from "../../public/research/giza/roof.v1.json" with {type:"json"};

// The ledger stores integer tenths of a British inch. Each profile has its
// own zero at the eastern wall. Equal graphic heights carry no dimension.
import {oneLoss} from "./source-trace.mjs";
const {beams}=report;
const originCheck=oneLoss([[report.source.family]]);
const initial=beams.find(b=>b.number===2);
const tr=i=>(de,en)=>i?en:de;
const fmt=(i,n,d=1)=>n.toFixed(d).replace(".",i?".":",").replace("-","−");
const inch=(i,tenths,signed=false)=>(signed&&tenths>0?"+":"")+fmt(i,tenths/10);
const sides=["north","south"];
const breadth=Math.max(...sides.map(side=>beams.reduce((a,b)=>a+b[side],0)));
const ratio=x=>100*x/breadth;

function profile(i,side){
  let x=0;
  return beams.map(b=>{
    const left=ratio(x);
    x+=b[side];
    const w=ratio(x)-left;
    return `<g data-twin-interval="${b.number}" class="tw-${side}" data-active="${b===initial}">
      <title>${tr(i)("Balken","Beam")} ${b.number} · ${inch(i,b[side])} in</title>
      <rect x="${left}%" width="${w}%" height="46"/>
      ${b.edge?`<rect class="tw-hatch" x="${left}%" width="${w}%" height="46" fill="url(#tw-ends)"/>`:""}
      <text x="${left+w/2}%" y="28" text-anchor="middle">${b.number}</text>
    </g>`;
  }).join("");
}

function diagram(i){
  const t=tr(i);
  const ticks=Array.from({length:Math.floor(breadth/100)+1},(_,n)=>{
    const x=ratio(n*100),major=n%10===0;
    return `<line x1="${x}%" x2="${x}%" y1="${major?22:30}" y2="36" stroke="#7999a9"/>
      ${major?`<text x="${x}%" y="14" text-anchor="${n?"middle":"start"}">${n*10}</text>`:""}`;
  }).join("");
  return `<figure class="tw-figure">
    <div class="tw-scale"><span>${t("Ostwand","East wall")}</span><span>${t("Zoll","inches")}</span><span>${t("nach Westen","westwards")} →</span></div>
    <svg data-twin-profile role="img" aria-label="${t("Breiten der neun Deckenbalken an Nord- und Südwand. Die Tabelle enthält alle Werte.","Widths of nine roof beams at the north and south walls. See table for all values.")}">
      <defs><pattern id="tw-ends" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
        <path stroke="#e4f6ff" stroke-opacity=".35" d="M.5 0V6"/>
      </pattern></defs>
      <g fill="#acc6d2">${ticks}</g>
      <text fill="var(--teal)" y="60">${t("Nordwand","North wall")}</text>
      <g transform="translate(0 70)">${profile(i,"north")}</g>
      <text fill="var(--sand)" y="151">${t("Südwand","South wall")}</text>
      <g transform="translate(0 161)">${profile(i,"south")}</g>
    </svg>
    <figcaption>${t("Beide Messlinien beginnen im Osten. Ihr Abstand im Bild ist frei gewählt. Die Schraffur markiert die Randbalken. Wie weit sie hinter die Seitenwände reichen, bleibt offen.",
      "Both survey lines start in the east. Their spacing on screen is arbitrary. Hatching marks the outer beams. How far they extend beyond the side walls remains unknown.")}</figcaption>
  </figure>`;
}

function reading(i,b){
  const t=tr(i),max=Math.max(b.north,b.south);
  const metric=(b.delta>0?"+":"")+fmt(i,b.delta*2.54,2);
  return `<small>${t("Balken","Beam")} ${b.number} · ${t("Süd minus Nord","South minus north")}</small>
    <strong data-twin-delta>${inch(i,b.delta,true)} in</strong>
    <span class="tw-metric">≈ ${metric} mm</span>
    <div class="tw-bars">${sides.map((side,j)=>`<div class="tw-${side}">
      <span>${j?t("Süd","South"):t("Nord","North")}</span>
      <b>${inch(i,b[side])} in</b>
      <span aria-hidden="true"><i style="width:${100*b[side]/max}%"></i></span>
    </div>`).join("")}</div>
    <p>${t("Beide Breiten beginnen hier bei null. Die größere Breite füllt die Skala aus.",
      "Both widths start at zero here. The longer bar fills the scale.")}</p>
    ${b.edge?`<p data-twin-edge>${t("Am Rand kennen wir nur den sichtbaren Anteil.","At the edge only the exposed portion is known.")}</p>`:""}`;
}

export function renderTwin(i,base){
  const t=tr(i);
  return `<section id="giza" class="ak-unit tw">
    <small>GIZA · ${t("Königskammer","King’s Chamber")} · 01</small>
    <h2>${t("Neun Balken. <em>Zwei Messlinien.</em>","Nine beams. <em>Two survey lines.</em>")}</h2>
    <p class="lead">${t("Wie stark ändert sich die sichtbare Breite eines Deckenbalkens von einer Wand zur anderen? Wir beginnen mit Flinders Petries Aufmaß der Cheopspyramide.",
      "How much does the exposed width of a roof beam change from one wall to the other? We start with Flinders Petrie’s survey of Khufu’s pyramid.")}</p>
    <div class="tw-lab">
      <div>
        ${diagram(i)}
        <div class="tw-controls" hidden role="group" aria-label="${t("Deckenbalken auswählen","Select roof beam")}">
          ${beams.map(b=>`<button type="button" aria-label="${t("Balken","Beam")} ${b.number}" aria-pressed="${b===initial}" data-twin-beam="${b.number}">${b.number}</button>`).join("")}
        </div>
      </div>
      <div class="tw-reading" data-twin-reading aria-live="polite" aria-atomic="true">${reading(i,initial)}</div>
    </div>
    <p class="tw-caveat">${t("Aus zwei Breiten lässt sich der Verlauf der Fugen dazwischen nicht ablesen. Ein begehbares 3D-Modell braucht weitere Messungen.",
      "Two widths leave the path of the joints in between unknown. A walkable 3D model needs more measurements.")}</p>
    ${originCheck.critical.includes("petrie-survey")?`<p class="tw-caveat">${t("Veras Quellenprüfung · Alle 18 Breiten hängen an einer einzigen Vermessung. Fällt Petrie als Quelle weg, bleibt keine dieser Breiten belegt.",
      "Vera’s source check · All 18 widths depend on a single survey. Remove Petrie and none of these widths has supporting evidence here.")}</p>`:""}
    <details>
      <summary>${t("Alle 18 Breiten und die offene Frage an Fuge 4","All 18 widths and the open question at joint 4")}</summary>
      <div class="tw-check">
        <table>
          <caption>${t("Sichtbare Breiten in Zoll · Δ = Süd − Nord","Exposed widths in inches · Δ = South − North")}</caption>
          <thead><tr>${[t("Nr.","No."),t("Nord","North"),t("Süd","South"),"Δ"].map(x=>`<th scope="col">${x}</th>`).join("")}</tr></thead>
          <tbody>${beams.map(b=>`<tr><th scope="row">${b.number}</th><td>${inch(i,b.north)}</td><td>${inch(i,b.south)}</td><td>${inch(i,b.delta,true)}</td></tr>`).join("")}</tbody>
        </table>
        <div>
          <h3>${t("Wo steht das Dezimalzeichen?","Where is the decimal mark?")}</h3>
          <p>${t("Eine Fugenposition misst die Strecke von der Ostwand. Für Fuge 4 ergeben die beiden Positionen im Druck",
            "A joint position measures distance from the east wall. The two printed positions for joint 4 give")}</p>
          <b>${t("167,6 − 169,5 = −1,9 in","167.6 − 169.5 = −1.9 in")}</b>
          <p>${t("In der Spalte „Skew“ ist das Dezimalzeichen schwer zu lesen. Wir halten die Rechnung getrennt von der Lesart. Die Verschiebung der Fuge ist eine andere Größe als der Breitenunterschied von Balken 4.",
            "The decimal mark in the printed ‘Skew’ column is hard to read. We keep the calculation separate from the transcription. The shift of the joint and the difference in width of beam 4 are distinct quantities.")}</p>
          <p>${t("Wir rechnen den britischen Zoll näherungsweise mit dem heutigen Wert von 25,4 mm um. Die Nachkommastellen der Umrechnung sagen nichts über die Messgenauigkeit aus.",
            "We approximate a British inch using today’s 25.4 mm. Decimal places in the conversion tell us nothing about survey accuracy.")}</p>
        </div>
      </div>
    </details>
    <div class="tw-project">
      <h3>${t("Vom Stein zum Nildelta","From one stone to the Nile Delta")}</h3>
      <p>${t("GIZA soll ein begehbarer digitaler Zwilling werden. Der erste Versuch zeigt, wie weit eine historische Quelle trägt. Für die nächsten Schritte sollen Agenten Texte, Fotos und Videos lokal erfassen, jede Beobachtung zur Fundstelle zurückverfolgen und nach Gegenbelegen suchen. Menschen entscheiden, was ins Modell gelangt.",
        "GIZA aims to become a walkable digital twin. This pilot tests the limits of one historical source. Next, agents would catalogue texts, photographs and videos locally, trace each observation back to its source and seek contradictory evidence. People decide what enters the model.")}</p>
      <div class="tw-links">
        <a href="https://github.com/AlexanderR1991/GIZA" target="_blank" rel="noopener noreferrer">${t("GIZA auf GitHub","GIZA on GitHub")} ↗</a>
        <a href="${report.source.url}" target="_blank" rel="noopener noreferrer">Petrie · 1883 · VII §53 · ${t("S.","pp.")} 81–82 ↗</a>
        <a href="${base}research/giza/roof.v1.json" download>${t("Messbericht","Survey report")} · JSON ↓</a>
        <a href="${base}research/giza/request.v1.json" download>${t("Veras Forschungsfrage","Vera’s research question")} · JSON ↓</a>
      </div>
    </div>
  </section>`;
}

export function mountTwin(root,i){
  const panel=root.querySelector("#giza");
  if(!panel)return;
  const buttons=panel.querySelectorAll("[data-twin-beam]");
  const strips=panel.querySelectorAll("[data-twin-interval]");
  const controls=panel.querySelector(".tw-controls");
  const select=event=>{
    const el=event.target.closest("[data-twin-beam],[data-twin-interval]");
    if(!el)return;
    const value=el.dataset.twinBeam||el.dataset.twinInterval;
    const beam=beams.find(b=>String(b.number)===value);
    if(!beam)return;
    for(const b of buttons)b.setAttribute("aria-pressed",String(b.dataset.twinBeam===value));
    for(const g of strips)g.dataset.active=String(g.dataset.twinInterval===value);
    panel.querySelector("[data-twin-reading]").innerHTML=reading(i,beam);
  };
  controls.hidden=false;
  panel.classList.add("tw-ready");
  panel.addEventListener("click",select);
  return ()=>{
    panel.removeEventListener("click",select);
    controls.hidden=true;
    panel.classList.remove("tw-ready");
  };
}
