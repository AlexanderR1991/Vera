import {apps,stackAfter,clampPosition,respond} from "../lib/vera-desk.mjs";

export function mountDesk(root) {
  const $ = sel=>root.querySelector(sel);
  const all = sel=>Array.from(root.querySelectorAll(sel));
  const frame=$(".vdesk-frame"), space=$(".vdesk-space"), dialog=$("dialog");
  const lang=document.documentElement.lang;
  const windows=Object.fromEntries(apps.map(id=>[id,$('[data-window="'+id+'"]')]));
  const dock=id=>$('[data-app="'+id+'"]');
  const press=(el,on)=>el.setAttribute("aria-pressed",String(on));
  const visible=(id,show)=>{windows[id].hidden=!show; press(dock(id),show);};
  const front=()=>order.at(-1);
  let order=["vera"];
  const profile=() => document.getElementById("os-toml")?.textContent ?? $("[data-profile]").textContent;
  const syncProfile=()=>{$("[data-profile]").textContent=profile();};
  document.getElementById("profil")?.addEventListener("change",()=>queueMicrotask(syncProfile));
  const time=()=> {
    const clock=$("[data-time]");
    clock.textContent=new Date().toLocaleTimeString(lang==="de"?"de-DE":"en-GB",{hour:"2-digit",minute:"2-digit"});
  };
  time();
  setInterval(time,30000);

  function top(id,show=true,focus=true) {
    order=stackAfter(order,id,show);
    visible(id,show);
    for(const key of apps) {
      const win=windows[key];
      win.style.zIndex=String(1+order.indexOf(key));
      win.toggleAttribute("data-top",key===front());
    }
    $("[data-current]").textContent=front()?dock(front()).getAttribute("aria-label"):"";
    if(id==="files") syncProfile();
    if(show && windows[id].style.left) fit();
    if(focus) {
      const target=!show?dock(id):id==="terminal"?$("#desk-command"):windows[id];
      target.focus({preventScroll:true});
    }
  }
  top("vera",true,false);
  for (const btn of all("[data-open]")) btn.onclick=()=>top(btn.dataset.open);
  for (const btn of all("[data-app]")) btn.onclick=()=>top(btn.dataset.app,front()!==btn.dataset.app);

  function position(win,x,y) {
    const [a,b]=clampPosition(x,y,space.clientWidth-win.offsetWidth,space.clientHeight-win.offsetHeight);
    win.style.left=a+"px";
    win.style.top=b+"px";
  }
  function fit() {
    for(const win of Object.values(windows)) {
      if(win.hidden || win.hasAttribute("data-full")) continue;
      if(frame.clientWidth<760) {
        win.style.left=win.style.top="";
      } else position(win,win.offsetLeft,win.offsetTop);
    }
  }
  if(typeof ResizeObserver!=="undefined") new ResizeObserver(fit).observe(space);

  for (const [id,win] of Object.entries(windows)) {
    const title=win.querySelector(".vdesk-title");
    const full=()=>{win.toggleAttribute("data-full");fit();};
    win.addEventListener("pointerdown",()=>{if(front()!==id) top(id,true,false);});
    win.addEventListener("focusin",()=>{if(front()!==id) top(id,true,false);});
    title.ondblclick=e=>{if(!e.target.closest("button")) full();};
    let drag;
    title.onpointerdown=e=>{
      if(e.button!==0 || e.target.closest("button") || win.hasAttribute("data-full") || frame.clientWidth<760) return;
      title.setPointerCapture(e.pointerId);
      drag={x:e.clientX-win.offsetLeft,y:e.clientY-win.offsetTop};
    };
    title.onpointermove=e=>{
      if(drag && title.hasPointerCapture(e.pointerId)) position(win,e.clientX-drag.x,e.clientY-drag.y);
    };
    title.onlostpointercapture=()=>{drag=undefined;};
    for (const btn of title.querySelectorAll("button")) btn.onclick=()=>{
      if(btn.dataset.action==="max") return full();
      if(btn.dataset.action==="close") {
        win.removeAttribute("data-full");
        win.style.left=win.style.top="";
      }
      top(id,false);
    };
  }
  function choose(buttons,attr,update) {
    const group=all(buttons);
    for(const button of group) button.onclick=()=>{
      for(const b of group) press(b,b===button);
      update(button.getAttribute(attr));
    };
  }
  choose("[data-file]","data-file",name=>{
    syncProfile();
    for(const el of all("[data-document]")) el.hidden=el.dataset.document!==name;
  });
  choose("[data-path]","data-path",step=>{
    for(const el of all("[data-route-view]")) el.hidden=el.dataset.routeView!==step;
  });
  let angle="73";
  function wallpaper(palette) {
    const isEclipse=palette==="eclipse";
    const source=isEclipse ? $('[data-tilt="'+angle+'"]') : $('[data-colour="aurora"]');
    root.dataset.palette=palette;
    const url=source.dataset.image;
    for(const el of all(".vdesk-sky,[data-preview]")) el.src=url;
    for(const link of all("[data-wallpaper],[data-plate-download]")) {
      link.href=url;
      link.download=isEclipse?"Vera-Eclipse-"+angle+".png":"Vera-Aurora.png";
    }
    for(const el of all("[data-tilt]")) press(el,isEclipse && el.dataset.tilt===angle);
    for(const el of all("[data-colour]")) press(el,el.dataset.colour===palette);
    $('[data-colour="eclipse"] img').src=$('[data-tilt="'+angle+'"]').dataset.image;
  }
  for(const el of all("[data-tilt]")) el.onclick=()=>{
    angle=el.dataset.tilt;
    wallpaper("eclipse");
  };
  for(const el of all("[data-colour]")) el.onclick=()=>wallpaper(el.dataset.colour);
  for(const key of ["light","side"]) {
    const btn=$("[data-"+key+"]");
    btn.onclick=()=>press(btn,root.classList.toggle("desk-"+key));
  }
  $("[data-restore]").onclick=()=>{
    for(const btn of all("[data-side],[data-light]")) if(btn.getAttribute("aria-pressed")==="true") btn.click();
    angle="73";
    wallpaper("eclipse");
    for(const win of Object.values(windows)) {
      win.removeAttribute("data-full");
      win.style.left=win.style.top="";
    }
    for(const id of [...order]) top(id,false,false);
    top("vera");
  };

  $("[data-save]").onclick=()=>{
    const link=document.createElement("a");
    const url=URL.createObjectURL(new Blob([$("#desk-note").value],{type:"text/plain;charset=utf-8"}));
    link.href=url;
    link.download=lang==="de"?"Gedanken.txt":"Thoughts.txt";
    root.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  };
  $("[data-prompt]").onsubmit=e=>{
    e.preventDefault();
    const input=$("#desk-command"), output=$("[data-output]");
    const cmd=input.value.trim();
    const result=respond(cmd,lang,profile());
    if(cmd.toLowerCase()==="clear") output.textContent="";
    else if(cmd) output.textContent=(output.textContent+"\nvera> "+cmd+"\n"+result).slice(-6000);
    output.scrollTop=output.scrollHeight;
    input.value="";
    input.focus({preventScroll:true});
  };

  let opener;
  function expand(e) {
    opener=e.currentTarget;
    dialog.append(frame);
    $("[data-expand]").hidden=true;
    $("[data-collapse]").hidden=false;
    dialog.showModal();
    $("[data-collapse]").focus({preventScroll:true});
  }
  $("[data-expand]").onclick=$("[data-zoom]").onclick=expand;
  $("[data-collapse]").onclick=()=>dialog.close();
  dialog.addEventListener("close",()=>{
    dialog.before(frame);
    $("[data-collapse]").hidden=true;
    $("[data-expand]").hidden=false;
    opener?.focus({preventScroll:true});
  });
  root.classList.add("desk-ready");
}
