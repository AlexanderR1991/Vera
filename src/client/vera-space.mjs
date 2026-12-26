import {mountFlow} from "./vera-flow.mjs";
import {examples,costOf,limit,horizon,pageSize,plan,readSpace,snapshot,remaining} from "../lib/vera-space.mjs";
import {minutesForDrag} from "../lib/vera-filaments.mjs";
import {instrument,tint} from "./vera-iris.mjs";

export function mountSpace(root) {
  const de=document.documentElement.lang==="de", t=(a,b)=>de?a:b;
  const $=q=>root.querySelector(q), all=q=>[...root.querySelectorAll(q)];
  const click=(q,f)=>$(q).addEventListener("click",f);
  const pressed=(el,on)=>el.setAttribute("aria-pressed",String(on));
  const two=n=>String(n).padStart(2,"0");
  const stage=$(".vs-stage"), disc=$(".vs-disc"), control=$("[data-scrub]");
  const paper=$(".vs-paper"), form=$(".vs-form"), proof=$(".vs-read");
  const theatre=document.querySelector(".vs-theatre");
  const slots=all("[data-slot]").sort((a,b)=>+a.dataset.slot-Number(b.dataset.slot));
  const wires=slots.map((_,i)=>$('[data-wire="'+i+'"]'));
  const preset={items:examples(de?"de":"en"),budget:25,page:0};
  const own={items:[],budget:25,page:0};
  let space=preset, result, editing=null, draft=false, clock=null, timer=0;
  let hover=-1, drag=null, queued=0, targetX=0,targetY=0,x=0,y=0;
  const reduce=matchMedia("(prefers-reduced-motion: reduce)");
  let moving=!reduce.matches;
  const paint=instrument($("[data-vs-iris]"));
  const initial=$("[data-status]").textContent;
  const tell=(text=initial)=>{$("[data-status]").textContent=text;};
  const itemIndex=i=>space.page*pageSize+i;
  const format=n=>n+" min";
  const setMotion=on=>{
    moving=on;
    root.classList.toggle("vs-still",!on);
    const b=$("[data-move]");
    b.textContent=on?t("Bewegung aus","Motion off"):t("Bewegung an","Motion on");
    pressed(b,on);
    if(!on) targetX=targetY=x=y=0;
    request();
  };
  function request() {
    if(!queued) queued=requestAnimationFrame(draw);
  }
  function draw() {
    queued=0;
    if(stage.hidden)return;
    x+=(targetX-x)*.24;
    y+=(targetY-y)*.24;
    const rect=stage.getBoundingClientRect(), core=disc.getBoundingClientRect();
    const cx=core.left-rect.left+core.width/2,cy=core.top-rect.top+core.height/2;
    paint({budget:space.budget,x,y,over:hover,shortfall:result.shortfall,
      segments:result.ids.map(id=>({id,minutes:costOf(space.items[id])}))});
    const wide=rect.width>820;
    for(const [i,pin] of slots.entries()) {
      if(pin.hidden || !wide) {wires[i].setAttribute("d","");continue;}
      const id=itemIndex(i), active=result.ids.includes(id);
      const left=pin.closest(".vs-left")!==null;
      const side=left?-1:1;
      const near=active||hover===id;
      pin.style.setProperty("--dx",(moving?x*(i+3)-side*(near?9:0):0)+"px");
      pin.style.setProperty("--dy",(moving?y*(i+3):0)+"px");
      const box=pin.getBoundingClientRect();
      const a=(left?box.right:box.left)-rect.left,b=box.top-rect.top+box.height*.43;
      const theta=Math.atan2(b-cy,a-cx);
      const ex=cx+Math.cos(theta)*core.width*.176,ey=cy+Math.sin(theta)*core.height*.176;
      const wire=wires[i];
      wire.setAttribute("d","M"+a+" "+b+" C"+(a-side*56)+" "+b+" "+(ex+side*87)+" "+ey+" "+ex+" "+ey);
      wire.setAttribute("stroke",tint(id));
      wire.setAttribute("opacity",hover===id?".97":active?".58":".11");
      wire.setAttribute("stroke-dasharray",active?"none":"2 5");
    }
    if(Math.abs(x-targetX)+Math.abs(y-targetY)>.004) request();
  }
  function refresh() {
    const {items,budget}=space;
    const pages=Math.max(1,Math.ceil(items.length/pageSize));
    space.page=Math.min(pages-1,Math.max(0,space.page));
    result=plan(items,budget);
    const {ids,minutes,shortfall}=result;
    root.toggleAttribute("data-short",shortfall>0);
    $("[data-budget]").textContent=budget;
    control.value=budget;
    control.setAttribute("aria-valuetext",format(budget));
    $("[data-board]").textContent=space===preset?t("Beispiel","Example"):t("Eigene Notizen","My notes");
    $("[data-switch]").textContent=space===preset?t("Eigener Raum","My space"):t("Zum Beispiel","Example space");
    $(".vs-pages").hidden=pages===1;
    $("[data-index]").textContent=(space.page+1)+" / "+pages;
    $("[data-back]").disabled=!space.page;
    $("[data-next]").disabled=space.page===pages-1;
    $("[data-new]").disabled=items.length>=limit;
    $(".vs-empty").hidden=items.length!==0;
    $("[data-begin]").disabled=!ids.length||shortfall>0;
    const next=shortfall?null:items[ids[0]];
    const action=next?.left?t("Fortsetzen","Resume"):t("Fokus starten","Start focus");
    $("[data-action]").textContent=action;
    const label=next?action+" · "+next.title:action;
    $("[data-begin]").title=label;
    $("[data-begin]").setAttribute("aria-label",label);
    const out=$("[data-result]");
    out.textContent=shortfall?t("Es fehlen ","You need ")+format(shortfall)+t("."," more."):
      !items.length?t("Noch keine Notiz","No notes yet"):
      !ids.length?(items.every(v=>v.done)?t("Alles erledigt","All done"):t("Noch zu wenig Zeit","Nothing fits yet")):
      format(minutes)+t(" verplant · "," planned · ")+format(budget-minutes)+t(" frei"," free");
    for(const [i,pin] of slots.entries()) {
      const id=itemIndex(i), note=items[id];
      pin.hidden=!note;
      if(!note) continue;
      const chosen=ids.includes(id);
      pin.toggleAttribute("data-chosen",chosen);
      pin.toggleAttribute("data-finished",note.done);
      pin.toggleAttribute("data-held",note.pinned && !note.done);
      pin.style.setProperty("--tone",tint(id));
      pin.querySelector(".vs-name").textContent=note.title;
      pin.querySelector(".vs-reg").textContent=two(id+1);
      pin.querySelector("[data-letter]").textContent=Array.from(note.title)[0];
      pin.querySelector(".vs-art").dataset.motif=note.art;
      pin.querySelector("[data-min]").textContent=(note.done?t("Erledigt","Done"):
        note.pinned?t("Fest","Fixed"):note===next?t("Zuerst","First"):chosen?t("Vorschlag","Suggested"):t("Später","Later"))+
        " · "+format(costOf(note))+(note.left?t(" übrig"," left"):"");
      const lock=pin.querySelector("[data-pin]");
      pressed(lock,note.pinned&&!note.done);
      lock.disabled=note.done;
      lock.title=(note.pinned?t("Zeit freigeben für ","Unreserve "):t("Zeit reservieren für ","Reserve time for "))+note.title;
      lock.setAttribute("aria-label",lock.title);
      lock.querySelector("span").textContent=note.done?"✓":note.pinned?"−":"＋";
    }
    flow.update(space);
    request();
  }

  function budget(n) {
    space.budget=Math.max(1,Math.min(horizon,n));
    refresh();
  }
  control.oninput=()=>budget(+control.value);
  for(const button of all("[data-delta]")) button.onclick=()=>budget(space.budget+Number(button.dataset.delta));
  // Absolute displacement from press, not cumulative event deltas.
  disc.onpointerdown=e=>{
    if(!e.isPrimary || e.button!==0) return;
    e.preventDefault();
    control.focus({preventScroll:true});
    disc.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,b:space.budget};
  };
  disc.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId) return;
    const next=minutesForDrag(drag.b,e.clientX-drag.x,disc.clientWidth,horizon);
    if(next!==space.budget) budget(next);
  };
  disc.onlostpointercapture=()=>{drag=null;};
  stage.onpointermove=e=>{
    if(!moving || (!drag && e.pointerType==="touch")) return;
    const box=stage.getBoundingClientRect();
    targetX=2*(e.clientX-box.left)/box.width-1;
    targetY=2*(e.clientY-box.top)/box.height-1;
    request();
  };
  stage.onpointerleave=()=>{targetX=targetY=0;request();};
  for(const [i,el] of slots.entries()) {
    el.onpointerenter=()=>{hover=itemIndex(i);request();};
    el.onpointerleave=()=>{hover=-1;request();};
    el.addEventListener("focusin",el.onpointerenter);
    el.addEventListener("focusout",el.onpointerleave);
    el.querySelector("[data-pin]").onclick=()=>{
      const v=space.items[itemIndex(i)];v.pinned=!v.pinned;refresh();
    };
    el.querySelector("[data-edit]").onclick=()=>openNote(itemIndex(i));
  }
  click("[data-switch]",()=>{space=space===preset?own:preset;tell();refresh();});
  click("[data-back]",()=>{space.page--;refresh();});
  click("[data-next]",()=>{space.page++;refresh();});
  click("[data-move]",()=>setMotion(!moving));
  reduce.addEventListener("change",()=>setMotion(!reduce.matches));
  new ResizeObserver(request).observe(stage);
  click("[data-reason]",()=>{
    const {ids,minutes,score,shortfall}=result;
    const sum=ids.map(i=>costOf(space.items[i])).join(" + ")||"0";
    $("[data-proof]").textContent=sum+" = "+format(minutes)+" · "+
      (shortfall?format(shortfall)+t(" fehlen"," over"):t("Gewicht ","Weight ")+score);
    const list=$("[data-list]");
    list.replaceChildren();
    for(const [i,n] of space.items.entries()) {
      const li=document.createElement("li");
      const b=document.createElement("button");
      b.type="button";b.onclick=()=>{proof.close();openNote(i);};
      b.textContent=n.title+" · "+format(costOf(n))+" · "+t("Gewicht ","weight ")+n.weight+"  "+
        (n.done?t("erledigt","done"):n.pinned?t("reserviert","fixed"):ids.includes(i)?t("gewählt","included"):t("später","later"));
      li.append(b);list.append(li);
    }
    proof.showModal();
  });

  const title=$("[data-title]"), body=$("[data-body]"), duration=$("[data-duration]");
  const weight=$("[data-weight]"), lock=$("[data-lock]"), art=$("[data-art]");
  const displayTime=ms=>{
    const sec=Math.ceil(ms/1000);
    return two(Math.floor(sec/60))+":"+two(sec%60);
  };
  function tick() {
    if(!clock) return;
    const left=remaining(clock,Date.now());
    $("[data-left]").textContent=displayTime(left);
    $("[data-pause]").textContent=clock.since===null?t("Weiter","Resume"):t("Pause","Pause");
    $("[data-pause]").disabled=left===0;
    if(!left) {
      clearInterval(timer);
      $("[data-hint]").textContent=t("Die Zeit ist um. Du kannst weiterschreiben oder die Notiz abschließen.","Time is up. Keep writing or mark this note as done.");
    }
  }
  click("[data-pause]",()=>{
    const now=Date.now();
    clock={left:remaining(clock,now),since:clock.since===null?now:null};
    tick();
  });
  const media=JSON.parse(root.dataset.material);
  function picture(){
    const img=$("[data-picture]");
    img.hidden=!media[art.value];
    if(!img.hidden) {
      img.src=media[art.value];
      img.alt=art.selectedOptions[0].textContent;
    }
    $("[data-source]").hidden=!["earth","night"].includes(art.value);
  }
  art.onchange=picture;
  function savedTime() {
    const n=space.items[editing];
    return n && n.minutes===+duration.value?n.left:undefined;
  }
  function showStart() {
    const start=$("[data-here]");
    const left=savedTime();
    start.disabled=!duration.validity.valid;
    start.textContent=left?t("Weiter · ","Resume · ")+displayTime(left):
      t("Fokus","Focus")+(start.disabled?"":" · "+format(+duration.value));
  }
  duration.oninput=showStart;
  function startFocus() {
    if(!duration.reportValidity()||clock) return;
    clock={left:savedTime()??+duration.value*60000,since:Date.now()};
    paper.setAttribute("data-writing","");
    $(".vs-clock").hidden=$("[data-finish]").hidden=false;
    $("[data-here]").hidden=true;
    $("#paper-title").textContent=t("Fokus","Focus");
    $("[data-hint]").textContent=t("Zurück pausiert die Uhr. Die Restzeit gehört zu dieser Notiz.",
      "Back pauses the timer. Your remaining time stays with this note.");
    tick();timer=setInterval(tick,500);
    body.focus();
  }
  click("[data-here]",startFocus);
  function openNote(id,focus=false,imported=null) {
    draft=id===null;
    editing=id;
    const n=draft?{title:imported?.title||"",note:imported?.note||"",minutes:Math.min(15,space.budget),weight:2,art:"type",pinned:false}:space.items[id];
    title.value=n.title;body.value=n.note;duration.value=n.minutes;
    weight.value=n.weight;lock.checked=n.pinned;art.value=n.art;
    picture();
    paper.removeAttribute("data-writing");
    $(".vs-clock").hidden=$("[data-finish]").hidden=true;
    $("[data-here]").hidden=!!n.done;
    showStart();
    $("[data-done]").hidden=draft;
    $("[data-done]").textContent=n.done?t("Wieder öffnen","Reopen"):t("Erledigt","Mark done");
    $("[data-hint]").textContent=n.left?
      t("Eine neue Minutenzahl setzt die Uhr zurück.","Changing the minutes resets the timer."):
      t("Zurück übernimmt Änderungen in diesem Tab.","Back keeps your changes in this tab.");
    $("#paper-title").textContent=t("Notiz","Note");
    paper.showModal();
    if(focus) startFocus();
    const target=draft&&!imported?title:body;
    target.focus();
    if(target===body) body.setSelectionRange(body.value.length,body.value.length);
  }
  function stopClock() {
    clearInterval(timer);clock=null;
  }
  function commit(toggleDone=false) {
    if(draft&&!title.value.trim()&&!body.value.trim()){stopClock();paper.close();return;}
    if(!title.value.trim()) title.value=body.value.trim().split("\n")[0].slice(0,90)||t("Notiz","Note");
    if(!form.reportValidity()) return;
    let done=!draft&&space.items[editing].done;
    if(toggleDone) done=!done;
    const note={title:title.value.trim(),note:body.value,minutes:+duration.value,weight:+weight.value,
      pinned:!done&&lock.checked,art:art.value,done};
    const left=clock?remaining(clock,Date.now()):savedTime();
    if(!done && left>0) note.left=left;
    if(draft) {editing=space.items.length;space.items.push(note);}
    else space.items[editing]=note;
    space.page=Math.floor(editing/pageSize);
    stopClock();
    paper.close();refresh();
    tell(t("Im Tab übernommen. Zum Behalten „Sichern“ wählen.","Kept in this tab. Choose Save to keep a copy."));
  }
  form.onsubmit=e=>{e.preventDefault();commit();};
  function back() {
    if(!duration.validity.valid) duration.value=draft?Math.min(15,space.budget):space.items[editing].minutes;
    commit();
  }
  paper.oncancel=e=>{e.preventDefault();back();};
  click("[data-close]",back);
  click("[data-finish]",()=>commit(true));
  click("[data-done]",()=>commit(true));
  click("[data-new]",()=>openNote(null));
  click("[data-begin]",()=>{
    if(result.ids.length && !result.shortfall) openNote(result.ids[0],true);
  });
  function saveFile(text,mime,filename) {
    const link=document.createElement("a");
    const url=URL.createObjectURL(new Blob([text],{type:mime+";charset=utf-8"}));
    link.href=url;link.download=filename;
    (paper.open?paper:root).append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  click("[data-export]",()=>saveFile(snapshot(space.items,space.budget),"application/json","Vera-Raum.json"));
  click("[data-text]",()=>saveFile(body.value,"text/plain","Vera-Notiz.txt"));
  const file=$("[data-input]");
  click("[data-import]",()=>file.click());
  file.onchange=async()=>{
    const chosen=file.files[0];file.value="";
    if(!chosen) return;
    const table=/\.(csv|tsv)$/i.test(chosen.name);
    try {
      if(chosen.size>(table?1048576:12000000)) throw Error();
      const raw=await chosen.text();
      if(paper.open || proof.open) return tell(t("Bitte öffne die Datei noch einmal.","Please open the file again."));
      if(table) {
        flow.load(raw,chosen.name);
        tell(t("Tabelle lokal geöffnet. „Sichern“ speichert nur den Notizraum.","Table opened locally. Save only includes the note space."));
      } else if(/\.json$/i.test(chosen.name)) {
        const restored=readSpace(raw);
        if(own.items.length+restored.items.length>limit)
          return tell(t("Zusammen wären das mehr als 36 Notizen. Der Raum bleibt unverändert.","That would exceed 36 notes. The space is unchanged."));
        own.page=Math.floor(own.items.length/pageSize);
        own.items.push(...restored.items);
        own.budget=restored.budget;space=own;refresh();
        tell(t("Raum geöffnet. Vorhandene Notizen bleiben erhalten.","Space opened. Existing notes are kept."));
      } else {
        if(!/\.(md|txt)$/i.test(chosen.name)||raw.length>48000||raw.includes("\u0000")) throw Error();
        if(own.items.length>=limit) return tell(t("Dieser Raum hat bereits 36 Notizen.","This space already has 36 notes."));
        space=own;refresh();
        openNote(null,false,{title:chosen.name.slice(0,90),note:raw});
      }
    } catch {
      if(table) return tell(t("CSV nicht lesbar. Prüfe Kopfzeile und Zahlenspalten. Maximal 1 MiB, 5.000 Zeilen und 32 Spalten.",
        "Cannot read CSV. Check headers and numeric columns. Up to 1 MiB, 5,000 rows and 32 columns."));
      tell(t("Datei nicht lesbar. Wähle eine Vera-Raumdatei oder eine TXT- oder MD-Datei bis 48.000 Zeichen.",
      "Could not read the file. Choose a Vera space or a TXT or MD file up to 48,000 characters."));}
  };

  function exitView() {
    theatre.before(root);
    theatre.close();
    pressed($("[data-immersive]"),false);
    $("[data-immersive]").focus({preventScroll:true});
    request();
  }
  click("[data-immersive]",()=>{
    if(theatre.open) return exitView();
    theatre.append(root);
    theatre.showModal();
    pressed($("[data-immersive]"),true);
    $("[data-immersive]").focus({preventScroll:true});
    request();
  });
  theatre.addEventListener("cancel",e=>{e.preventDefault();exitView();});
  $(".vf-dock a").onclick=()=>{if(theatre.open) exitView();};
  root.addEventListener("dragover",e=>{if(e.dataTransfer?.types.includes("Files")) e.preventDefault();});
  root.addEventListener("drop",e=>{
    if(!e.dataTransfer?.files.length) return;
    e.preventDefault();
    if(paper.open||proof.open) return;
    file.files=e.dataTransfer.files;
    file.dispatchEvent(new Event("change"));
  });
  const transfer=document.querySelector("[data-transfer]");
  if(transfer) transfer.onclick=()=>{
    const draftText=document.querySelector("#desk-note").value;
    if(!draftText.trim()) {document.querySelector("#desk-note").focus();return;}
    document.querySelector(".vdesk-shell dialog[open]")?.close();
    space=own;refresh();
    root.scrollIntoView({block:"start",behavior:"instant"});
    if(space.items.length>=limit) return tell(t("Dieser Raum hat bereits 36 Notizen.","This space already has 36 notes."));
    openNote(null,false,{title:draftText.trim().split("\n")[0].slice(0,90),note:draftText});
  };
  const flow=mountFlow(root,{t,budget,openNote,refresh,isMoving:()=>moving});
  refresh();
  flow.init();
  setMotion(moving);
  root.classList.add("vs-ready");
}
