import {arrangement, cubesFor, model, newRound, solution, swap, total} from "../lib/perspective-game.mjs";
import {drawCubes} from "../lib/cube-view.mjs";

export function mountPerspectiveGame(root) {
  const find = selector => root.querySelector(selector);
  const all = selector => [...root.querySelectorAll(selector)];
  const canvases = all("canvas");
  if (!canvases.every(canvas=>canvas.getContext("2d"))) return;
  const t = (de,en) => document.documentElement.lang === "de" ? de : en;
  const plans = all("[data-plan]");
  const picks = all("[data-pick]");
  const slider = find("input");
  const progress = find(".progress");
  const hint = find("[data-hint]");
  const undo = find("[data-undo]");
  const next = find("[data-next]");
  const goal = find(".goal");
  const originalGoal = goal.textContent;
  let {target,current} = newRound();
  let minimum = 1;
  let selected = null, top = false;
  const history = [];
  const matches = () => current.reduce((n,value,i)=>n+Number(value===target[i]),0);
  const won = () => matches()===target.length;

  function message(text) {
    if (progress.textContent!==text) progress.textContent=text;
  }

  function showPlan() {
    [target,current].forEach((order,j)=>{
      const plan = plans[j];
      plan.querySelector(".sequence").textContent = t("Tiefen von links nach rechts. ","Depths from left to right. ")+order.map(n=>n+1).join(", ");
      plan.querySelectorAll("[data-column]").forEach((column,i)=>{
        column.querySelector("[data-block]").setAttribute("y",29+24*order[i]);
        column.classList.toggle("picked",i===selected);
      });
    });
    picks.forEach((button,i)=>{
      button.setAttribute("aria-pressed",String(i===selected));
      button.setAttribute("aria-label",t(
        `Spalte ${i+1}, Tiefe in A ${target[i]+1}, in B ${current[i]+1}`,
        `Column ${i+1}, depth in A ${target[i]+1}, in B ${current[i]+1}`
      ));
      button.setAttribute("aria-disabled",String(won()));
    });
    hint.disabled=won();
    undo.disabled=history.length===0;
    next.classList.toggle("won",won());
    find("[data-score]").textContent=t(`Züge ${history.length} · Minimum ${minimum}`,`Moves ${history.length} · Minimum ${minimum}`);
    if (won()) {
      message(t("Gelöst. Alle 49 Würfel stimmen überein. Welcher Blick fehlt uns, wenn wir uns alle einig sind?",
        "Solved. All 49 cubes match. When we all agree, whose perspective might we be missing?"));
    } else if (selected!==null) {
      message(t(`Spalte ${selected+1} ist gewählt. Wähle eine zweite zum Tauschen.`,
        `Column ${selected+1} selected. Choose another to swap their depths.`));
    } else {
      message(t(`${matches()} von 9 stimmen. Wähle zwei Spalten in B, um ihre Tiefen zu tauschen.`,
        `${matches()} of 9 match. Select two columns in B to swap their depths.`));
    }
  }

  function showView(view) {
    top = view==="top";
    if (!top) slider.value=String(view);
    const angle = slider.valueAsNumber;
    find("[data-angle]").textContent = top ? "–" : angle+"°";
    slider.setAttribute("aria-valuetext",angle+"°"+(top?t(", von oben eingeblendet",", top view shown"):""));
    for (const button of all("[data-view]"))
      button.setAttribute("aria-pressed",String(button.dataset.view===String(view)));
    find("[data-moves]").hidden = find("[data-key]").hidden = !top;
    for (const plan of plans) plan.hidden = !top;
    for (const canvas of canvases) canvas.hidden = top;
    if (top) return showPlan();
    [target,current].forEach((order,i)=>drawCubes(canvases[i],model,cubesFor(order),angle,{highlightTop:true}));
    if (won()) message(t("Gelöst. Beide Figuren sind jetzt gleich.","Solved. The two shapes now match."));
    else if (angle===0) message(t("Beide zeigen ICH. Drehe sie oder schau von oben.","Both spell ICH. Turn them or look from above."));
    else if (angle===90) message(t("Beide zeigen WIR. Was siehst du von oben?","Both spell WIR. What can you see from above?"));
    else message(t("Achte auf die goldenen Würfel. Von oben kannst du sie tauschen.","Watch the gold cubes. Switch to the top view to move them."));
  }

  function pick(index) {
    if (!top || won()) return;
    if (selected===null) selected=index;
    else {
      if (selected!==index) {
        history.push(current);
        current=swap(current,selected,index);
      }
      selected=null;
    }
    showPlan();
  }
  picks.forEach((button,i)=>button.addEventListener("click",()=>pick(i)));
  plans[1].addEventListener("click",event=>{
    const column=event.target.closest("[data-column]");
    if (column) pick(Number(column.dataset.column));
  });
  hint.addEventListener("click",()=>{
    if (won()) return;
    const [first,second]=solution(target,current)[0];
    selected=first;
    showPlan();
    message(t(`Spalte ${first+1} braucht die Tiefe von Spalte ${second+1}. Wähle jetzt ${second+1}.`,
      `Column ${first+1} needs the depth in column ${second+1}. Select ${second+1} now.`));
  });
  undo.addEventListener("click",()=>{
    if (!history.length) return;
    current=history.pop();
    selected=null;
    showPlan();
  });
  find("[data-shuffle]").addEventListener("click",()=>{
    const shuffled=arrangement(Math.floor(Math.random()*total));
    history.length=0;
    current=shuffled.every((d,i)=>d===target[i]) ? swap(shuffled,0,1) : shuffled;
    minimum=solution(target,current).length;
    selected=null;
    goal.textContent=t("Du siehst ICH. Ich sehe WIR. Alle neun oberen Würfel dürfen jetzt ihre Tiefe wechseln. Bringe B mit möglichst wenigen Zügen zur Deckung mit A.",
      "You see ICH. I see WIR. All nine top cubes can now change depth. Match B to A in as few moves as possible.");
    showPlan();
  });
  next.addEventListener("click",()=>{
    ({target,current}=newRound());
    minimum=1;
    selected=null;
    history.length=0;
    goal.textContent=originalGoal;
    showView("top");
  });
  for (const button of all("[data-view]")) button.addEventListener("click",()=>showView(button.dataset.view));
  slider.addEventListener("input",()=>showView(slider.value));
  // Drag either sculpture to turn the pair. Vertical scrolling remains native.
  for (const canvas of canvases) {
    let drag;
    canvas.addEventListener("pointerdown",event=>{
      if (!event.isPrimary || event.button!==0) return;
      canvas.setPointerCapture(event.pointerId);
      drag={x:event.clientX,angle:slider.valueAsNumber,id:event.pointerId};
    });
    canvas.addEventListener("pointermove",event=>{
      if (drag?.id!==event.pointerId) return;
      const angle=Math.round(drag.angle+120*(event.clientX-drag.x)/canvas.clientWidth);
      showView(Math.max(0,Math.min(90,angle)));
    });
    canvas.addEventListener("lostpointercapture",()=>{drag=undefined;});
  }
  showView(0);
  root.dataset.ready="";
  find("[data-controls]").hidden=find("[data-play]").hidden=false;
  find("[data-fallback]").hidden=true;
}
