// Keep links usable as ordinary document fragments, including without JavaScript.
export const chapters=[
  ["fraktale","Fraktale","Fractals","Wiederholt sich die Form?","Does the shape repeat?",
   "M24 39C9 39 5 30 4 15Q16 16 24 31Q32 16 44 15C43 30 39 39 24 39ZM24 39Q8 23 24 5Q40 23 24 39ZM24 44V29M10 40H38"],
  ["sternhimmel","Sternhimmel","Night sky","Zeigen die Schächte auf Orion?","Do the shafts point to Orion?",
   "M10 9L34 6 29 22 38 41 13 38 19 25ZM19 25L24 23 29 22M10 6V12M7 9H13M34 3V9M31 6H37M38 38V44M35 41H41M10 38H16M13 35V41M18 24l2 2M23 22l2 2M28 21l2 2"],
  ["spuren","Messungen","Measurements","Wie tief liegt das Radarecho?","How deep is the radar echo?",
   "M4 13H14L18 7L24 21L29 10L32 13H44M5 25Q24 47 43 25M9 21Q24 39 39 21M15 19Q24 29 33 19M19 41H29"],
  ["befunde","Befunde von Gizeh","Giza records","Was zeigen die Scans?","What do the scans show?",
   "M6 38L17 17H41L30 38ZM12 27H36M18 38L28 17M13 12H38M17 7H41M8 42H32L44 20"],
  ["gizeh","Mathematik","Mathematics","Wie nah kommt Cheops an π?","How close does Khufu get to π?",
   "M3 32L24 7 45 32 19 41ZM24 7L19 41M3 32L28 26 45 32M24 7V29M23 29H28V25"],
  ["stimmen","Inschriften","Inscriptions","Wen spricht Hatschepsut an?","Who was Hatshepsut addressing?",
   "M13 38V17A11 11 0 0 1 35 17V38ZM9 42H39M24 34V22M18 25H30M24 22C13 15 25 6 28 15Q29 19 24 22Z"],
  ["welt","Weltatlas","World atlas","Was verbindet Peru und Stonehenge?","What links Peru and Stonehenge?",
   "M44 24A20 20 0 1 1 4 24A20 20 0 1 1 44 24ZM24 4Q5 24 24 44Q43 24 24 4ZM4 24H44M9 11Q24 20 39 11M9 37Q24 28 39 37"],
  ["thesen","Wilde Thesen","Wild ideas","Eine Pyramide als Startrampe?","A pyramid as a launch ramp?",
   "M4 36L24 15 44 36ZM24 15V43M6 29Q0 23 10 18M38 18Q48 23 42 29M24 3V10M14 8L18 12M34 8L30 12"]
];

export function overview(i,base){
  const t=(de,en)=>i?en:de;
  const url=base+"research/zawyet/viewer.html?lang="+(i?"en":"de");
  const label=t("Zur Themenübersicht","All chapters");
  return `<div data-arch-overview>
    <section id="zawyet" class="ak-cover" data-lab-extra>
      <img src="${base}research/zawyet/poster.webp" alt="" width="1450" height="906">
      <div>
        <small>${t("Ägypten · 3D-Rekonstruktion","Egypt · 3D reconstruction")}</small>
        <h2>Zawyet el-Aryan</h2>
        <p>${t("Eine Grube im Fels. 21 Meter tiefer liegt eine ovale Wanne aus Granit. Wozu diente sie?",
          "A pit cut into the rock. An oval granite vat sits 21 metres below. What was it for?")}</p>
        <div class="ak-tours">
          <a data-visit href="${url}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 2 22 7V17L12 22 2 17V7ZM2 7 12 12 22 7M12 12V22"/></svg>${t("Grube in 3D","Pit in 3D")}</a>
          <a data-visit href="${url}#wanne">${t("Zur Wanne","View the vat")} →</a>
        </div>
      </div>
    </section>
    <div class="hc-doors">
    <a class="nl-door" href="#nilatlas" data-lab-extra>
      <svg viewBox="0 0 84 80" aria-hidden="true" fill="none" stroke="currentColor">
       <path opacity=".23" d="M0 17H84M0 40H84M0 63H84M19 0V80M42 0V80M65 0V80"/>
       <path stroke-width="2" d="M25 2L38 19Q28 42 45 45T49 58L60 79M38 19L50 2"/>
       <g fill="#f3c88a" stroke="#132931" stroke-width="2"><circle cx="38" cy="19" r="5"/><circle cx="37" cy="41" r="4"/><circle cx="48" cy="58" r="4"/></g>
      </svg>
      <span>${t("Nilatlas","Nile atlas")}<small>${t("Vom Delta bis Abu Simbel","From the delta to Abu Simbel")}</small></span><span aria-hidden="true">→</span>
    </a>
    <a id="archaeologie-themen" class="nl-door" href="#hancock" data-lab-extra>
      <svg viewBox="0 0 84 80" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5">
       <g transform="rotate(23 45 37)"><circle cx="45" cy="37" r="30"/><ellipse cx="45" cy="37" rx="14" ry="30"/>
       <ellipse cx="45" cy="37" rx="30" ry="6"/><path d="M45 2V72"/></g>
       <path fill="#142833" stroke="#f4c888" d="M3 66L29 32 64 66 23 73ZM29 32L23 73"/>
      </svg>
      <span>Graham Hancock<small>${t("Ein Erdmodell in Gizeh?","A model of Earth at Giza?")}</small></span><span aria-hidden="true">→</span>
    </a>
    </div>
    <nav class="ak-directory" aria-label="${t("Themen","Chapters")}">
      ${chapters.map(([key,de,en,qde,qen,path])=>`<a data-lab-extra href="#${key}">
        <svg aria-hidden="true" viewBox="0 0 48 48" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="${path}"/></svg>
        <span>${t(de,en)}<small>${t(qde,qen)}</small></span><span aria-hidden="true">→</span>
      </a>`).join("")}
    </nav>
  </div>
  <div class="ak-return" hidden><a href="#archaeologie-themen">← ${label}</a><a href="#fragen">${t("Fragen","Questions")} ↓</a></div>
  <dialog class="ak-viewer" aria-label="${t("3D-Modell von Zawyet el-Aryan","3D model of Zawyet el-Aryan")}">
    <div><a target="_blank" rel="noopener">${t("Eigener Tab","New tab")} ↗</a><button type="button" autofocus>${t("Schließen","Close")} ×</button></div>
  </dialog>`;
}

export function mountGuide(root){
  const overview=root.querySelector("[data-arch-overview]");
  const bars=root.querySelectorAll(".ak-return");
  const panels=[...root.querySelectorAll(":scope > .ak-unit")];
  const dialog=root.querySelector(".ak-viewer");
  const route=()=>{
    const target=document.getElementById(location.hash.slice(1));
    const active=panels.find(el=>el.contains(target));
    for(const a of document.querySelectorAll(".vera-languages a")){
      a.hash=root.contains(target)?target.id:"";
    }
    for(const el of panels)el.hidden=el!==active;
    overview.hidden=!!active;
    for(const bar of bars)bar.hidden=!active;
    if(active){
      for(let el=target;el!==active;el=el.parentElement){
        if(el.tagName==="DETAILS")el.open=true;
      }
    }
  };
  // Reveal the parent before the register, world atlas and individual tests
  // handle their own nested links and the lab scrolls to the target.
  route();
  window.addEventListener("hashchange",route,true);

  // A fresh query should show the matching links, even from inside a chapter.
  const filters=root.closest("[data-lab]")?.querySelector(".lab-filters");
  function browse(){
    if(!overview.hidden)return;
    history.replaceState(history.state,"","#archaeologie-themen");
    route();
  }
  filters?.addEventListener("input",browse);
  const close=()=>dialog.close();
  const receive=e=>{
    if(dialog.open && e.origin===location.origin && e.source===dialog.querySelector("iframe")?.contentWindow &&
      e.data==="vera:zawyet:close")close();
  };
  if(dialog.showModal){
    dialog.querySelector("button").onclick=close;
    dialog.onclose=()=>dialog.querySelector("iframe")?.remove();
    window.addEventListener("message",receive);
    for(const link of root.querySelectorAll("a[data-visit]")){
      link.setAttribute("aria-haspopup","dialog");
      link.onclick=e=>{
        if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||e.button)return;
        e.preventDefault();
        const frame=document.createElement("iframe");
        frame.title=dialog.getAttribute("aria-label");
        frame.allowFullscreen=true;
        frame.src=dialog.querySelector("a").href=link.href;
        dialog.append(frame);
        dialog.showModal();
      };
    }
  }
  return ()=>{
    filters?.removeEventListener("input",browse);
    window.removeEventListener("message",receive);
    window.removeEventListener("hashchange",route,true);
  };
}
