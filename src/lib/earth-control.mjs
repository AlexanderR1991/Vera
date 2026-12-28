import {projection,interpolate,rad,clamp,wrap,centreOn} from "./earth-projection.mjs";
import {paintSurface,drawPlaces} from "./earth-draw.mjs";

export function mountEarth(root){
  const one=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)];
  const canvas=one("canvas"),ctx=canvas.getContext("2d");
  if(!ctx)return ()=>{};
  const en=document.documentElement.lang==="en";
  const places=all("[data-location]").map(el=>{
    const d=el.dataset;
    return {el,id:d.location,lat:+d.lat,lon:+d.lon,name:d.label,nile:d.theme==="nile",
      priority:["khufu","karnak","abu","zawyet","stone","world-gobekli","peru"].includes(d.location)};
  });
  const special={id:"nil",lat:28,lon:31.3,name:en?"Nile · Egypt":"Nil · Ägypten",priority:true};
  const globe={lat:17,lon:19,zoom:1};
  const entry=one(".earth-start"),deck=one(".earth-panel");
  const menus=all(".earth-browse"),term=one("input"),filters=all("[data-theme-filter]");
  const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
  const controller=new AbortController();
  const on=(el,name,fn,opts={})=>el.addEventListener(name,fn,{...opts,signal:controller.signal});
  let view={...globe},pick=null,hover="",surface,area,proj,frame,transition,resting,ratio=1,hits=[];
  const baseLayer=document.createElement("canvas"),base=baseLayer.getContext("2d",{willReadFrequently:true});
  const draw=paintSurface(base);
  const close=()=>menus.forEach(m=>m.open=false);
  function show(place){
    if(pick===place&&root.dataset.selected)return;
    const prev=pick?.el||entry;
    prev.hidden=true;
    prev.querySelector("details")?.removeAttribute("open");
    pick=place;
    const el=pick?.el||entry;
    el.hidden=false;
    deck.scrollTop=0;
    root.dataset.selected=pick?.id||"nil";
    root.classList.toggle("earth-river",!!pick?.nile);
    one("[data-river]").setAttribute("aria-current",String(!!pick?.nile));
    one("[data-world]").setAttribute("aria-current",String(!pick?.nile));
  }
  function dimensions(){
    const w=canvas.clientWidth,h=canvas.clientHeight,small=w<800;
    if(!w||!h)return false;
    ratio=Math.min(2,window.devicePixelRatio||1,Math.sqrt(3000000/(w*h)));
    const pane=small?0:deck.offsetWidth+Math.min(w*.05,72);
    const top=small?113:58,bottom=small?Math.max(Math.min(191,h*.30),Math.min(265,deck.offsetHeight+22)):46;
    const cx=(w-pane)/2+(small?0:12),cy=(h+top-bottom)/2;
    const r=Math.max(60,Math.min((w-pane)*(small?.415:.433),(h-top-bottom)*.455));
    area={w,h,small,top,bottom,cx,cy,r,right:w-pane};
    if(canvas.width===Math.floor(w*ratio)&&canvas.height===Math.floor(h*ratio))return true;
    for(const c of [canvas,baseLayer]){
      c.width=Math.floor(w*ratio);c.height=Math.floor(h*ratio);
    }
    base.setTransform(ratio,0,0,ratio,0,0);
    return true;
  }
  function render(force=false){
    if(root.hidden||!area)return;
    const {w,h,cx,cy,r}=area;
    if(force||surface!==view){
      surface=view;
      proj=projection(view,r*view.zoom,cx,cy);
      draw(view,proj,w,h);
      const coord=(d,a,b)=>Math.abs(d).toFixed(1)+"° "+(d<0?b:a);
      one(".earth-readout span").textContent=coord(view.lat,"N","S")+"  "+coord(view.lon,en?"E":"O","W");
      one(".earth-readout b").textContent=view.zoom.toFixed(1)+"×";
    }
    ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(baseLayer,0,0);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    const local=view.zoom>=3.1;
    const visible=places.filter(p=>!p.nile||local);
    if(!local)visible.unshift(special);
    hits=drawPlaces(ctx,visible.map(p=>({...p,...proj.point(p.lat,p.lon)})),area,
      local?(pick?.id||"khufu"):pick?.nile?"nil":pick?.id||"nil",hover);
  }
  function refresh(){
    frame=0;render();
  }
  function redraw(){
    if(!frame)frame=requestAnimationFrame(refresh);
  }
  function stop(){
    cancelAnimationFrame(transition);
    clearTimeout(resting);
    hover="";
  }
  function travel(dest,instant){
    stop();
    if(instant||motion.matches){view=dest;render(true);return}
    const from=view;
    const far=Math.hypot(wrap(dest.lon-from.lon),dest.lat-from.lat)>28;
    const start=performance.now(),duration=far?980:750;
    function tick(time){
      const t=clamp((time-start)/duration,0,1);
      view=interpolate(from,dest,t);
      if(far)view.zoom=1+(view.zoom-1)*(2*t-1)**2;
      if(t===1)view=dest;
      render();
      if(t<1)transition=requestAnimationFrame(tick);
    }
    transition=requestAnimationFrame(tick);
  }
  function route(instant=false){
    close();stop();
    if(root.hidden)return;
    const key=location.hash.slice(1);
    const river=key==="karte-nil";
    const p=places.find(x=>river?x.id==="khufu":"ort-"+x.id===key)||null;
    show(p);
    if(!dimensions())return;
    surface=null;
    const {r,h,top,bottom}=area;
    const zoomRiver=(h-top-bottom)*.83/(r*9.5*rad);
    travel(!p?globe:river?{lat:26.65,lon:31.8,zoom:zoomRiver}:
      {lat:p.lat,lon:p.lon,zoom:p.nile?Math.max(zoomRiver,26):2.25},instant);
  }
  // Manual gestures never trigger a flight. Once the view settles, follow
  // nearby sites and update the link without flooding browser history.
  function settle(){
    clearTimeout(resting);
    resting=setTimeout(()=>{
      if(root.hidden||!proj)return;
      const {cx,cy,r}=area;
      const near=places.filter(p=>!p.nile||view.zoom>=3.1)
        .map(p=>{const {x,y,z}=proj.point(p.lat,p.lon);return {p,d:z<=0?Infinity:Math.hypot(x-cx,y-cy)}})
        .sort((a,b)=>a.d-b.d)[0];
      const next=near?.d<r*.8?near.p:null;
      if(next===pick)return;
      show(next);
      redraw();
      const hash=next?"#ort-"+next.id:"#archaeologie-themen";
      history.replaceState(history.state,"",hash);
      for(const a of document.querySelectorAll(".vera-languages a"))a.hash=hash;
      root.dispatchEvent(new Event("earthselection"));
    },140);
  }
  function zoomBy(scale,x=area.cx,y=area.cy){
    stop();
    const {r,cx,cy}=area,zoom=clamp(view.zoom*scale,1,65);
    const point=projection(view,r*view.zoom,cx,cy).locate(x,y);
    const center=point&&Math.hypot(x-cx,y-cy)<r*zoom*.985?
      centreOn(point,x,y,r*zoom,cx,cy):view;
    view={...center,zoom};
    redraw();settle();
  }
  function move(dx,dy){
    const scale=rad*area.r*view.zoom;
    view={...view,lon:wrap(view.lon-dx/scale/Math.max(.18,Math.cos(view.lat*rad))),
      lat:clamp(view.lat+dy/scale,-89.99,89.99)};
    redraw();settle();
  }
  function jump(id){
    const next="#"+id;
    if(location.hash===next)route();
    else location.hash=next;
  }
  function action(act){
    if(act==="in"||act==="out")zoomBy(act==="in"?1.65:1/1.65);
    if(act==="reset")jump("archaeologie-themen");
    if(act==="prev"||act==="next"){
      const list=places.filter(p=>p.nile===!!pick?.nile);
      const n=list.indexOf(pick),step=act==="next"?1:-1;
      jump("ort-"+list[((n<0&&step<0?0:n)+step+list.length)%list.length].id);
    }
  }
  const pos=e=>{
    const rect=canvas.getBoundingClientRect();
    return {x:e.clientX-rect.left,y:e.clientY-rect.top};
  };
  function hit({x,y}){
    let best,dist=20;
    for(const p of hits){
      const l=p.label,d=Math.hypot(x-p.x,y-p.y);
      if(l&&x>=l.left&&x<=l.edge&&Math.abs(y-l.ty)<13)return p;
      if(d<dist){best=p;dist=d}
    }
    return best;
  }
  const pointers=new Map();
  let dragged=false,start;
  const span=()=>{
    const [a,b]=pointers.values();
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
  };
  on(canvas,"pointerdown",e=>{
    if(e.button!==0||pointers.size>=2)return;
    close();stop();
    start=pos(e);
    pointers.set(e.pointerId,start);
    dragged=pointers.size>1;
    canvas.setPointerCapture(e.pointerId);
  });
  on(canvas,"pointermove",e=>{
    const p=pos(e),prev=pointers.get(e.pointerId);
    if(!prev){
      if(e.pointerType!=="mouse")return;
      const target=hit(p)?.id||"";
      if(hover!==target){hover=target;canvas.style.cursor=hover?"pointer":"";redraw()}
      return;
    }
    if(pointers.size===2){
      const a=span();pointers.set(e.pointerId,p);
      const b=span();zoomBy(b.d/a.d,a.x,a.y);move(b.x-a.x,b.y-a.y);
    }else{
      if(!dragged&&Math.hypot(p.x-start.x,p.y-start.y)<4)return;
      dragged=true;pointers.set(e.pointerId,p);move(p.x-prev.x,p.y-prev.y);
    }
  });
  on(canvas,"pointerup",e=>{
    if(!pointers.delete(e.pointerId)||dragged)return;
    const target=hit(pos(e));
    if(!target)return;
    if(target.members.length>1){
      nearby=target.members;
      term.value="";
      for(const f of filters)f.setAttribute("aria-pressed","false");
      filter();
      menus[0].open=true;
      menus[0].querySelector("summary").focus({preventScroll:true});
    }else jump(target.id==="nil"?"karte-nil":"ort-"+target.id);
  });
  on(canvas,"lostpointercapture",e=>pointers.delete(e.pointerId));
  on(canvas,"pointerleave",()=>{hover="";redraw()});
  on(canvas,"wheel",e=>{
    if(e.ctrlKey||e.metaKey||!area)return;
    const {x,y}=pos(e);
    if(!proj?.locate(x,y)||(view.zoom===1&&e.deltaY>0))return;
    e.preventDefault();
    zoomBy(Math.exp(clamp(-e.deltaY*(e.deltaMode?.04:.0026),-.55,.55)),x,y);
  },{passive:false});
  on(canvas,"keydown",e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    const d={ArrowLeft:[42,0],ArrowRight:[-42,0],ArrowUp:[0,42],ArrowDown:[0,-42]}[e.key];
    if(d){stop();move(...d)}
    else if(["+","=","-","Home"].includes(e.key))action(e.key==="Home"?"reset":e.key==="-"?"out":"in");
    else return;
    e.preventDefault();
  });

  const fold=s=>s.toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").replace(/ß/g,"ss");
  const links=all("[data-place]").map(el=>{
    const p=places.find(x=>x.id===el.dataset.place);
    return {el,theme:p.el.dataset.theme,index:fold(el.textContent+" "+p.el.textContent+" "+p.id)};
  });
  let nearby=null;
  function filter(){
    const words=fold(term.value).split(/\s+/).filter(Boolean);
    const theme=filters.find(el=>el.getAttribute("aria-pressed")==="true")?.dataset.themeFilter||"all";
    one("[data-nearby]").hidden=!nearby;
    for(const row of links)row.el.hidden=(nearby&&!nearby.includes(row.el.dataset.place))||(theme!=="all"&&theme!==row.theme)||words.some(q=>!row.index.includes(q));
    one("[data-none]").hidden=links.some(row=>!row.el.hidden);
    one(".earth-results").scrollTop=0;
  }
  function clearNearby(){
    if(!nearby)return;
    nearby=null;
    filters[0].setAttribute("aria-pressed","true");
    filter();
  }
  on(term,"input",()=>{clearNearby();filter()});
  on(root,"click",e=>{
    const b=e.target.closest("button"),a=e.target.closest("a");
    if(b?.dataset.themeFilter){
      nearby=null;
      for(const f of filters)f.setAttribute("aria-pressed",String(f===b));
      filter();
    }
    if(b?.dataset.earthAction)action(b.dataset.earthAction);
    if(a?.getAttribute("href")?.startsWith("#")&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
      close();
      if(location.hash===a.hash){e.preventDefault();route()}
    }
  });
  for(const menu of menus)on(menu,"toggle",()=>{
    if(!menu.open){if(menu===menus[0])clearNearby();return}
    for(const other of menus)if(other!==menu)other.open=false;
  });
  on(document,"pointerdown",e=>{if(!e.target.closest(".earth-browse"))close()});
  on(root,"keydown",e=>{
    if(e.key==="Escape"){
      const open=menus.find(m=>m.open);
      if(open){close();open.querySelector("summary").focus()}
      else if(pick?.el.querySelector("details").open)pick.el.querySelector("details").open=false;
    }
  });
  for(const p of places)p.el.hidden=true;
  root.classList.add("earth-mounted");
  const resize=new ResizeObserver(()=>{
    if(!root.hidden&&dimensions())render(true);
  });
  resize.observe(canvas);
  on(window,"hashchange",()=>route());
  route(true);
  return ()=>{stop();cancelAnimationFrame(frame);resize.disconnect();controller.abort()};
}
