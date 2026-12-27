import {insights} from "../lib/vera-insights.mjs";
import {costOf,horizon,pageSize} from "../lib/vera-space.mjs";
import {minutesForDrag} from "../lib/vera-filaments.mjs";
import {illuminate,lightFor} from "./vera-light.mjs";
import {plotView} from "./vera-plot.mjs";

export function mountFlow(root,{t,budget,openNote,refresh,isMoving}) {
  const $=q=>root.querySelector(q);
  const text=(key,value)=>{$("[data-"+key+"]").textContent=value;};
  const sky=$("[data-lightfield]"),screen=$(".vf-screen"),range=$("[data-horizon]");
  const tasks=$("[data-tasks]"),pins=$(".vs-stage"),proposal=$("[data-propose]");
  const lens=plotView(root,t,n=>openNote(space.items.indexOf(n)));
  const modes=[...root.querySelectorAll("[data-view]")];
  const fmt=m=>m+" min";
  let space,plan,oldTime=null,changedTo=null,mode="time",queued=0,visible=false;
  let notesDirty=true;
  const time=new Intl.DateTimeFormat(t("de-DE","en-GB"),{weekday:"short",day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"});
  function updateTime(){text("local",time.format(new Date()));}
  updateTime();setInterval(updateTime,30000);
  function paint() {
    if(!queued&&visible) queued=requestAnimationFrame(()=>{
      queued=0;
      if(mode!=="pins") illuminate(sky,plan,space.budget);
    });
  }
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)paint();}).observe(screen);
  new ResizeObserver(paint).observe(screen);
  function renderNotes(){
    if(mode==="lens" && notesDirty) {
      lens.showNotes(space.items.filter(n=>!n.done));
      notesDirty=false;
    }
  }
  function show(next,scroll=true){
    mode=next;
    sky.style.transform="";
    root.dataset.mode=mode;
    for(const button of modes) button.setAttribute("aria-pressed",String(mode===button.dataset.view));
    pins.hidden=$(".vs-bottom").hidden=mode!=="pins";
    $("[data-flow]").hidden=mode!=="time";
    $("[data-lens]").hidden=mode!=="lens";
    renderNotes();lens.request();paint();
    if(scroll&&(screen.getBoundingClientRect().top<-48||screen.getBoundingClientRect().top>innerHeight*.45))
      screen.scrollIntoView({block:"start",behavior:"instant"});
  }
  for(const button of modes) button.onclick=()=>show(button.dataset.view);
  // Allow dragging from anywhere on the sculpture, plus a native range for
  // keyboard and assistive technology. Vertical scrolling remains available.
  let drag=null;
  const main=$("[data-flow]");
  main.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||e.target.closest("button,.vf-card")) return;
    e.preventDefault();range.focus({preventScroll:true});
    screen.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,b:space.budget};
  };
  screen.onpointermove=e=>{
    if(drag?.id===e.pointerId){
      const value=minutesForDrag(drag.b,e.clientX-drag.x,range.clientWidth,horizon);
      if(value!==space.budget)budget(value);
    }
    if(mode!=="time"||!isMoving()||e.pointerType==="touch") return;
    const r=screen.getBoundingClientRect();
    sky.style.transform="translate3d("+((e.clientX-r.left)/r.width-.5)*18+"px,"+((e.clientY-r.top)/r.height-.5)*14+"px,0)";
  };
  screen.onlostpointercapture=()=>{drag=null;};
  screen.onpointerleave=()=>{sky.style.transform="";};
  range.oninput=()=>budget(+range.value);
  $("[data-less]").onclick=()=>budget(space.budget-5);
  $("[data-more]").onclick=()=>budget(space.budget+5);
  $("[data-start]").onclick=()=>$("[data-begin]").click();
  $("[data-first]").onclick=()=>$("[data-new]").click();
  $("[data-table]").onclick=()=>$("[data-import]").click();
  $("[data-math]").onclick=$("[data-details]").onclick=()=>$("[data-reason]").click();
  proposal.onclick=()=>{
    if(!plan.next)return;
    oldTime=space.budget;changedTo=plan.next.budget;budget(changedTo);
    $("[data-revert]").focus({preventScroll:true});
  };
  $("[data-revert]").onclick=()=>{
    const old=oldTime;oldTime=null;budget(old);
    if(!proposal.hidden)proposal.focus({preventScroll:true});
  };
  function row(id) {
    const box=document.createElement("div");
    box.className="vf-row";
    box.innerHTML='<button type="button" data-task><i aria-hidden="true"></i><span></span><small></small></button>'+
      '<button type="button" data-reserve><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M8 3H16L15 10L18 14V15H6V14L9 10Z M12 15V22"/></svg></button>';
    box.querySelector("[data-task]").onclick=()=>openNote(id);
    box.querySelector("[data-reserve]").onclick=()=>{
      const note=space.items[id];note.pinned=!note.pinned;
      space.page=Math.floor(id/pageSize);refresh();
    };
    tasks.append(box);
    return box;
  }
  function drawRows(items) {
    while(tasks.children.length>items.length) tasks.lastChild.remove();
    for(const [id,n] of items.entries()) {
      const box=tasks.children[id]||row(id);
      const included=plan.ids.includes(id);
      box.style.setProperty("--ink-note",lightFor(id));
      box.toggleAttribute("data-in",included);
      box.toggleAttribute("data-over",n.done);
      const title=box.querySelector("[data-task]");
      title.querySelector("span").textContent=n.title;
      title.querySelector("small").textContent=n.done?"✓":fmt(costOf(n));
      const state=n.done?t("Erledigt","Done"):n.pinned?t("Reserviert","Reserved"):included?t("Eingeplant","Planned"):t("Später","Later");
      title.title=n.title+" · "+state+" · "+fmt(costOf(n));
      title.setAttribute("aria-label",title.title);
      const toggle=box.querySelector("[data-reserve]");
      toggle.title=(n.pinned?t("Zeit freigeben für ","Unreserve "):t("Zeit reservieren für ","Reserve time for "))+n.title;
      toggle.disabled=n.done;
      toggle.setAttribute("aria-label",toggle.title);
      toggle.setAttribute("aria-pressed",String(n.pinned&&!n.done));
    }
  }
  function piece(parent,n,color) {
    const b=document.createElement("i");
    b.style.flexGrow=n;b.style.background=color;
    parent.append(b);
  }
  function update(newSpace) {
    if(space!==newSpace) {
      oldTime=null;tasks.replaceChildren();
      if(space){lens.reset();show("time");}
    }
    space=newSpace;
    const {items,budget:b}=space;
    if(changedTo!==b) oldTime=null;
    plan=insights(items,b);
    const {pending,done,total,selected,required,free,later,shortage,ids,parts,words,next}=plan;
    const begin=$("[data-begin]"), start=$("[data-start]");
    text("amount",b);range.value=b;
    range.setAttribute("aria-valuetext",fmt(b));
    $("[data-less]").disabled=b===1;$("[data-more]").disabled=b===horizon;
    text("caption",shortage||!pending?$("[data-result]").textContent:
      ids.length+t(" von "," of ")+pending+t(" eingeplant · "," planned · ")+fmt(free)+t(" frei"," free"));
    start.disabled=begin.disabled;
    start.querySelector("span").textContent=$("[data-action]").textContent;
    start.title=begin.title;start.setAttribute("aria-label",begin.title);
    text("open-total",fmt(total)+t(" offen"," open"));
    text("complete",done+t(" erledigt"," done"));
    const summary=document.querySelector("[data-desk-budget]");
    if(summary) summary.textContent=$("[data-board]").textContent+" · "+fmt(b)+" · "+$("[data-caption]").textContent;
    drawRows(items);
    $("[data-first]").hidden=items.length>0;
    proposal.hidden=!next||oldTime!==null;
    $("[data-revert]").hidden=oldTime===null;
    if(next) {
      const name=id=>items[id].title;
      const label=shortage?t("Reservierungen passen","Reservations fit"):
        next.add.map(name).join(", ")+(next.drop.length?t(" statt "," instead of ")+next.drop.map(name).join(", "):"");
      proposal.querySelector("strong").textContent="+"+fmt(next.delta);
      proposal.querySelector("span").textContent=label;
      proposal.title="+"+fmt(next.delta)+" · "+label;
    }
    $("[data-fit]").hidden=!!next||oldTime!==null;
    text("fit",!pending?t("Zeit für einen neuen Gedanken.","Room for a new thought."):
      shortage?t("Über 180 min reserviert. Löse eine Reservierung.","Over 180 min reserved. Unpin a task."):
      later?t("Bis 180 min steigt die Gewichtssumme nicht weiter.","No higher score within 180 min."):
      t("Alles passt in deine Zeit.","Everything fits."));
    const strip=$("[data-strip]"),names=$("[data-names]"),band=$("[data-band]");
    strip.replaceChildren();names.replaceChildren();band.replaceChildren();
    for(const id of ids) {
      const color=shortage?"#ff896c":lightFor(id);
      piece(strip,costOf(items[id]),color);
      const label=document.createElement("button");
      label.type="button";label.style.setProperty("--ink-note",color);
      label.textContent=items[id].title+" · "+fmt(costOf(items[id]));
      label.title=label.textContent;label.onclick=()=>openNote(id);
      names.append(label);
    }
    if(free)piece(strip,free,"#ffffff32");
    text("mid",shortage?fmt(b)+t(" verfügbar"," available"):"↔");
    text("end",fmt(Math.max(b,selected)));
    for(const p of parts)piece(band,p.minutes,p.kind==="later"?"#73829c":lightFor(p.id));
    text("formula",selected+" + "+later+" = "+fmt(total));
    text("under",fmt(selected)+t(" eingeplant und "," planned and ")+fmt(later)+t(" für später. "," for later. ")+
      fmt(required)+t(" davon sind fest reserviert."," of the total are reserved."));
    text("story",items.length+t(" Notizen mit insgesamt "," notes with ")+words+t(" Wörtern. "," words in total. ")+
      t("Vera reserviert deine festen Zusagen zuerst. In der übrigen Zeit zählt das Gewicht, das du jeder offenen Notiz gibst. Bei Gleichstand bleibt mehr Zeit frei.",
        "Vera puts your commitments first. Your weights determine what fits in the remaining time. Ties leave you more time free."));
    notesDirty=true;renderNotes();paint();
  }
  return {
    update,
    load(raw,name){renderNotes();lens.showNotes(space.items.filter(n=>!n.done));lens.load(raw,name);show("lens");},
    init(){show("time",false);}
  };
}
