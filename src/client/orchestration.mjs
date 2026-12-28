import {paintOrbit} from "./paint-orbit.mjs";
import {timeUTC} from "../lib/orchestration.mjs";

export function mountOrchestration(root) {
  const links = [...root.querySelectorAll("[data-mode-pick]")];
  const panels = [...root.querySelectorAll("[data-panel]")];
  const status = root.querySelector("[data-orch-status]");
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const play = root.querySelector("[data-play]");
  let timer;
  function stop() {
    clearInterval(timer);
    timer = null;
    play.setAttribute("aria-pressed","false");
    play.querySelector("span").textContent = play.dataset.label;
  }
  const current = (item,active) => active ? item.setAttribute("aria-current","true") : item.removeAttribute("aria-current");
  const intercept = (link,action) => link.addEventListener("click", event => {
    if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey || event.button) return;
    event.preventDefault();
    action();
  });
  const views = panels.map((panel,mode) => {
    const notes = [...panel.querySelectorAll("[data-note]")];
    const nodes = [...panel.querySelectorAll("[data-node]")];
    const ink = [...panel.querySelectorAll("[data-ink]")];
    const canvas = panel.querySelector("canvas");
    const selector = panel.querySelector("[data-sector]");
    let active = 0;
    function select(index,animate=true,minute) {
      if (!notes.length) return;
      active = (index + notes.length) % notes.length;
      const note = notes[active];
      notes.forEach((item,i) => item.hidden = i!==active);
      if (mode===1) {
        minute ??= ink[active].querySelector("[data-minute]").dataset.minute;
        const angle = (Number(minute)/4).toLocaleString(document.documentElement.lang);
        note.querySelector("[data-angle]").textContent = timeUTC(minute)+" → 360° × "+minute+" / 1440 = "+angle+"°";
      }
      nodes.forEach(node => current(node, Number(node.dataset.node)===active && node.dataset.time===minute));
      ink.forEach((group,i) => group.classList.toggle("selected", i===active));
      if (selector) selector.value = String(active);
      paintOrbit(canvas,mode,active,ink);
      if (animate) {
        status.textContent = note.querySelector("h2").textContent+" · "+note.querySelector("p").textContent;
        if (motion.matches) {
          canvas.animate([{opacity:.62},{opacity:1}],{duration:420,easing:"ease-out"});
          note.animate([{opacity:.3,transform:"translateY(4px)"},{opacity:1,transform:"none"}],{duration:230});
          ink[active].querySelector(".orbit-pulse")?.animate([
            {strokeDashoffset:13,opacity:0},{opacity:1,offset:.24},{strokeDashoffset:-99,opacity:0}
          ],{duration:1300,easing:"ease-in-out"});
        }
      }
    }
    nodes.forEach(node => intercept(node,()=>select(Number(node.dataset.node),true,node.dataset.time)));
    for (const hit of panel.querySelectorAll("[data-hit]")) {
      hit.addEventListener("click",()=>select(Number(hit.dataset.hit)));
    }
    if (selector) {
      selector.hidden = false;
      selector.addEventListener("change",()=>select(Number(selector.value)));
    }
    panel.querySelector("[data-prev]").addEventListener("click",()=>select(active-1));
    panel.querySelector("[data-next]").addEventListener("click",()=>select(active+1));
    panel.querySelector(".orch-controls").hidden = !notes.length;
    return {select, notes, get active(){return active;}};
  });
  function show(mode, item=views[mode].active, animate=true) {
    panels.forEach((panel,i)=>panel.hidden = i!==mode);
    links.forEach((link,i)=>current(link,i===mode));
    views[mode].select(item,animate);
  }
  links.forEach((link,i)=>intercept(link,()=>show(i)));
  function reveal() {
    const id = location.hash.slice(1);
    for (const [mode,view] of views.entries()) {
      const index = view.notes.findIndex(note=>note.id===id);
      if (index!==-1 || panels[mode].id===id) {
        show(mode,Math.max(index,0),false);
        return;
      }
    }
    show(0,0,false);
  }
  // One user-started tour. A manual selection or leaving the page always takes priority.
  play.addEventListener("click",()=>{
    if (timer) return stop();
    const flow = views[0];
    const last = flow.notes.length-1;
    play.setAttribute("aria-pressed","true");
    play.querySelector("span").textContent = play.dataset.stop;
    flow.select(flow.active===last ? 0 : flow.active);
    timer = setInterval(()=>{
      flow.select(flow.active+1);
      if (flow.active===last) stop();
    },8500);
  });
  root.addEventListener("click",event=>{if(timer && !play.contains(event.target)) stop();},true);
  root.addEventListener("focusin",event=>{if(timer && event.target!==play) stop();});
  document.addEventListener("visibilitychange",()=>{if(document.hidden) stop();});
  root.dataset.ready = "";
  reveal();
  window.addEventListener("hashchange",()=>{
    stop();
    if (/^#(stage|job|folder|orbit)-\d+$/.test(location.hash)) reveal();
  });
}
