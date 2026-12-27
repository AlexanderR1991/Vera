// All lengths below are model outputs. No measured profile is reconstructed.
export const depth = (ns, epsilon) => .299792458 * ns / (2 * Math.sqrt(epsilon));
export const spread = (a,b) => 23000 * Math.tan(Math.abs(a-b)*Math.PI/10800);
export const surveys = [[-3.6,-4.1],[-4,-5.3],[-3.7,-5.3]];
export const sunsets = [294.9,295.5];
export const bisector = 294.7;

const fmt=(i,x,n=2)=>x.toFixed(n).replace(".",i?".":",").replace("-","−");
function graph(w,h,label,marks){
 return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg" fill="#dbe9eb" font-size="13" font-family="monospace" text-anchor="middle">${marks}</svg>`;
}

export function slices(i,e=6){
 const t=(de,en)=>i?en:de, y=d=>46+d*115;
 const sections=[[.45,.74],[.96,1.56]];
 const ends=[7.4,15.6].map(ns=>depth(ns,e));
 const result=ends.map(d=>fmt(i,d,3)+" m").join("  /  ");
 const grid=[0,.5,1,1.5].map(d=>`<text x="20" y="${y(d)+4}">${fmt(i,d,1)}</text>
   <path d="M44 ${y(d)}H348" stroke="#68828f" stroke-opacity=".6" stroke-dasharray="${d?"2 4":"none"}"/>`).join("");
 const strips=sections.map(([first,second],k)=>{
   const x=126+150*k, calc=y(ends[k]);
   return `<g transform="translate(${x},0)">
    <text y="23">14${k?"b":"a"} · ${fmt(i,k?15.6:7.4,1)} ns</text>
    <path d="M0 46V${calc}" stroke="#f4cd8a" stroke-width="1.5" stroke-dasharray="3 3"/>
    <path d="M-65 ${y(first)}h130" stroke="#8ae6df" stroke-width="2.5"/>
    <text y="${y(first)-8}" x="-34" fill="#9ee5df">§6 ${fmt(i,first)}</text>
    <path d="M-65 ${y(second)}h130" stroke="#d7dded" stroke-width="2" stroke-dasharray="5 3"/>
    <text y="${y(second)+17}" x="-34">§7 ${fmt(i,second)}</text>
    <circle cy="${calc}" r="5" fill="#ffcd84" stroke="#091923" stroke-width="1.5"/>
   </g>`;
 }).join("");
 return graph(360,256,t("Tiefe in Metern. Modellwert zu 14a und 14b","Depth in metres. Model for 14a and 14b")+" · "+result,
   `<text x="20" y="23">m ↓</text>${grid}${strips}`)+
   `<div class="gz-read"><span>${t("Modell","Model")} · εᵣ = ${fmt(i,e)}</span><strong>${result}</strong></div>`;
}

export function survey(i,k=0){
 const t=(de,en)=>i?en:de, [a,b]=surveys[k], x=n=>32+52*(6+n);
 const delta=fmt(i,Math.abs(a-b),1)+"′", distance=fmt(i,spread(a,b))+" cm";
 const ticks=Array.from({length:7},(_,j)=>`<text x="${x(-j)}" y="146">${j?"−"+j+"′":"N"}</text><path d="M${x(-j)} 14V126" stroke="#628594" opacity=".55"/>`).join("");
 const lines=[a,b].map((n,j)=>`<text x="38" y="${25+j*69}" text-anchor="start">${j?t("Chephren","Khafre"):t("Cheops","Khufu")} · ${fmt(i,n,1)}′</text>
   <path d="M344 ${40+j*69}H${x(n)}" stroke="${j?"#9ee5df":"#f5ca91"}" stroke-width="3"/>
   <circle cx="${x(n)}" cy="${40+j*69}" r="5" fill="${j?"#9ee5df":"#f5ca91"}"/>`).join("");
 return graph(368,162,t("Abweichung von Norden in Bogenminuten","Deviation from north in arcminutes")+" · "+[a,b].map(n=>fmt(i,n,1)).join(" / "),
  ticks+`<rect x="${x(b)}" y="40" width="${x(a)-x(b)}" height="69" fill="#f3c788" opacity=".18"/>`+lines)+
  `<div class="gz-read"><span>Δ ${delta} · 230 m</span><strong>${distance}</strong></div>`;
}

export function sun(i,k=1){
 const t=(de,en)=>i?en:de, pos=sunsets[k], err=fmt(i,pos-bisector,1)+"°", x=a=>35+210*(a-294.3);
 const sky=`<defs><radialGradient id="gz-glow"><stop stop-color="#f6ad60" stop-opacity=".6"/><stop offset="1" stop-color="#faac67" stop-opacity="0"/></radialGradient></defs>
 <circle cx="${x(pos)}" cy="68" r="79" fill="url(#gz-glow)"/>
 <circle cx="${x(pos)}" cy="68" r="10" fill="#ffdc99"/>
 <text x="${x(pos)}" y="44" fill="#ffdc99">${fmt(i,pos,1)}°</text>
 <path d="M12 86H348 M${x(bisector)} 14V113" stroke="#a2e8de" stroke-dasharray="4 3"/>
 <path d="M${x(bisector)} 98 H${x(pos)}" stroke="#ffd99b" stroke-width="3"/>
 <text x="${x(bisector)}" y="132" fill="#a2e8de">${t("Mitte","Centre")} ${fmt(i,bisector,1)}°</text>
 <text x="339" y="132" text-anchor="end">${t("Azimut","Azimuth")} →</text>`;
 return graph(360,149,t("Richtung der Sonne gegenüber der Winkelmitte","Sun direction relative to midpoint")+" · "+fmt(i,pos,1)+"° / "+fmt(i,bisector,1)+"°",sky)+
  `<div class="gz-read"><span>OP1 · ${k?t("um 2500 v. Chr.","c. 2500 BCE"):"2011"}</span><strong>Δ ${err}</strong></div>`;
}

const fold=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replaceAll("ß","ss");
export function mountGiza(root,i){
 const one=s=>root.querySelector(s), all=s=>[...root.querySelectorAll(s)];
 const panels=all("[data-gz-panel]"), cards=all("[data-gz-case]");
 function activate(id){
   for(const panel of panels) panel.hidden=panel.id!==id;
   for(const btn of all("[data-gz-target]"))btn.setAttribute("aria-pressed",String(btn.dataset.gzTarget===id));
 }
 for(const btn of all("[data-gz-target]"))btn.onclick=()=>activate(btn.dataset.gzTarget);
 activate(panels[0].id);
 const er=one("#gz-epsilon");
 er.oninput=()=>{
   one("[data-gz-plot=radar]").innerHTML=slices(i,+er.value);
   er.setAttribute("aria-valuetext",fmt(i,+er.value));
   for(const b of all("[data-gz-e]"))b.setAttribute("aria-pressed",String(+b.dataset.gzE===+er.value));
 };
 for(const b of all("[data-gz-e]"))b.onclick=()=>{er.value=b.dataset.gzE;er.oninput()};
 for(const [name,draw] of [["survey",survey],["sun",sun]]){
   const buttons=all('[data-gz-chart="'+name+'"]');
   buttons.forEach((b,k)=>b.onclick=()=>{
     one("[data-gz-plot="+name+"]").innerHTML=draw(i,k);
     for(const other of buttons)other.setAttribute("aria-pressed",String(other===b));
   });
 }
 const query=one("#gz-search"),group=one("#gz-group"),access=one("#gz-access");
 const index=cards.map(card=>fold(card.textContent+" "+card.id+" "+card.dataset.gzKeywords));
 const filter=()=>{
   const words=fold(query.value).trim().split(/\s+/);
   let count=0;
   cards.forEach((card,k)=>{
     card.hidden=!!((group.value&&group.value!==card.dataset.gzCase) ||
       (access.value&&access.value!==card.dataset.gzAccess) || !words.every(w=>index[k].includes(w)));
     if(!card.hidden)count++;
   });
   for(const el of all("[data-gz-set]"))el.hidden=!el.querySelector("[data-gz-case]:not([hidden])");
   one("[data-gz-count]").textContent=count+(i?" of ":" von ")+cards.length;
   one("[data-gz-empty]").hidden=count!==0;
 };
 function reset(){
   query.value=group.value=access.value="";
   filter();
 }
 query.oninput=group.onchange=access.onchange=filter;
 one("[data-gz-clear]").onclick=()=>{reset();query.focus()};
 filter();
 for(const el of all("[data-gz-controls]"))el.hidden=false;
 const jump=()=>{
   const id=location.hash.slice(1);
   const card=cards.find(el=>el.id===id);
   if(card){
     if(card.hidden)reset();
     card.querySelector("details").open=true;
     card.scrollIntoView({block:"start"});
   }
   if(panels.some(el=>el.id===id)){
     activate(id);
     one("#spuren").scrollIntoView({block:"start"});
   }
 };
 const repeated=event=>{
   const href=event.target.closest("a")?.getAttribute("href");
   if(href && href===location.hash)jump();
 };
 root.addEventListener("click",repeated);
 window.addEventListener("hashchange",jump);
 jump();
 return ()=>{window.removeEventListener("hashchange",jump);root.removeEventListener("click",repeated)};
}
