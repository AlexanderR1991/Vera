import data from "./days.js";
import {evening,preview,answersForMask} from "./model.js";

const el=id=>document.getElementById(id);
const tr=(de,en)=>document.documentElement.lang==="de"?de:en;
const locale=tr("de-DE","en-GB");
const clock=t=>String(16+(t>>2))+":"+["00","15","30","45"][t%4];
const info=x=>x.toLocaleString(locale,{minimumFractionDigits:2,maximumFractionDigits:2});
let q,flags;
function loadDay(){
  const date=el("date").value;
  if(!Object.hasOwn(data,date))return;
  const [prices,,lo,hi]=data[date];
  q=evening(date,data[date]);
  flags=Array(q.people.length).fill(-1);
  const count=q.first.filter(Boolean).length;
  el("cap").textContent=tr("Obergrenze","Peak limit")+" "+q.limit+" kW";
  el("choices").innerHTML=q.first.map((o,i)=>o?`
    <div role="group" class="house" aria-label="${tr("Haushalt","Household")} ${i+1}">
      <strong>H ${String(i+1).padStart(2,"0")}</strong>
      <button data-i="${i}" data-v="0">${clock(q.people[i].first.s)}</button>
      <button data-i="${i}" data-v="1">${clock(o.s)}</button>
      <button data-i="${i}" data-v="-1" class="wait">${tr("Offen","Open")}</button>
    </div>`:"").join("") || "<p>"+tr("Heute ist kein zweiter Termin möglich.","No second start time fits this evening.")+"</p>";
  el("prices").textContent=prices.map((v,i)=>clock(i*4)+" · "+info(v/100)+" €/MWh").join("  /  ");
  const headings=["ID",tr("Fenster","Window"),tr("Ersttermin","First start"),"Alternative"];
  const rows=q.people.map((h,i)=>`<tr><td>${i+1}</td><td>${clock(h.lo)}–${clock(h.hi+5)}</td>
    <td>${clock(h.first.s)}</td><td>${q.first[i]?clock(q.first[i].s):"–"}</td></tr>`).join("");
  el("times").innerHTML="<table><thead><tr>"+headings.map(t=>"<th>"+t+"</th>").join("")+
      "</tr></thead><tbody>"+rows+"</tbody></table><p>"+tr("Stand vor der ersten Antwort. Das Fenster umfasst beide Heizimpulse.",
      "Before the first reply. The window includes both heating pulses.")+"</p>";
  const span=lo===hi?String(lo):lo+tr(" bis "," to ")+hi;
  const combinations=(2**count).toLocaleString(locale);
  el("range").textContent=tr(
    `Wenn alle in Runde eins antworten, ergibt sich für diesen Abend eine Gesamtzahl von ${span} Zweitangeboten. Geprüfte Antwortmuster: ${combinations}.`,
    `If everyone replies in round one, the total number of second offers this evening is ${span}. Response patterns checked: ${combinations}.`);
  document.querySelectorAll("button[data-day]").forEach(n=>n.setAttribute("aria-pressed",String(n.dataset.day===date)));
  for(const name of ["keep","change","bad","clear"])el(name).disabled=!count;
  update();
}
function update(){
  const {live,available,replied,chosen}=preview(q,flags);
  const n=q.first.filter(Boolean).length;
  const tally=tr(`${n+chosen.size} von 24`,`${n+chosen.size} of 24`);
  const caption=tr(`mit Wahl · ${n} zuerst + ${chosen.size} in Runde zwei`,`with a choice · ${n} initially + ${chosen.size} in round two`);
  el("status").innerHTML="<b>"+tally+"</b> <span>"+caption+"</span>";
  el("freed").textContent=tr(`${replied} von ${n} Antworten bestätigt. `,`${replied} of ${n} replies confirmed. `)+
    (chosen.size?tr("In Runde zwei kommen diese Haushalte hinzu.","These households get a choice in round two."):
                 tr("Zurzeit ist kein weiteres Angebot frei.","No additional offers are available yet."));
  el("extra").innerHTML=chosen.take.map((o,i)=>o?
    `<span>H ${i+1} · ${clock(q.people[i].first.s)} ${tr("oder","or")} ${clock(o.s)}</span>`:"").join("");
  document.querySelectorAll("[data-i]").forEach(b=>b.setAttribute("aria-pressed",String(flags[+b.dataset.i]===+b.dataset.v)));
  graph(live,available);
}
function graph(live,env){
 const W=el('plot').clientWidth<540?395:875,H=230,xs=32,dx=(W-48)/32,m=q.limit+2;
 const y=v=>Math.round((H-40)*(1-v/m))+10;
 let s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+tr("Höchste mögliche Viertelstundenleistung","Highest possible 15-minute load")+' '+Math.max(...env)+' kW, '+tr("Grenze","limit")+' '+q.limit+' kW.">';
 const tx=(x,y,t,anch='start',color='#b3bfca')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anch+'" fill="'+color+'" style="font:12px Segoe UI, sans-serif">'+t+'</text>';
 for(let v=0;v<=q.limit-2;v+=5)s+=tx(23,y(v)+4,v,'end')+'<line x1="'+xs+'" x2="'+(W-14)+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="#284050"/>';
 for(let t=0;t<32;t++){
   const x=xs+t*dx;
   s+='<g><title>'+clock(t)+' · '+env[t]+' kW '+tr("inklusive","including")+' '+(env[t]-live[t])+tr(" kW für neue Optionen"," kW for new options")+'</title>';
   for(const [b,z,c] of [[0,q.base[t],'#435669'],[q.base[t],live[t],'#82bff3'],[live[t],env[t],'#79e0b9']])if(z>b)s+='<rect x="'+(x+1)+'" width="'+(dx-2)+'" y="'+y(z)+'" height="'+(y(b)-y(z))+'" rx="1" fill="'+c+'"/>';
   s+='</g>';
   if(t%(W<500?8:4)===0)s+=tx(x,y(0)+21,clock(t));
 }
 s+=tx(W-12,y(0)+21,'24:00','end')+tx(23,y(q.limit)+3,q.limit,'end','#f9c977')+'<path d="M'+xs+' '+y(q.limit)+'H'+(W-15)+'" stroke="#f9c977" stroke-width="1.6" stroke-dasharray="4 3"/></svg>';
 el('plot').innerHTML=s;
}
el('choices').addEventListener('click',e=>{let b=e.target.closest('[data-i]');if(!b)return;flags[+b.dataset.i]=+b.dataset.v;update();});
el('date').addEventListener('change',()=>{if(!data[el('date').value])el('date').value=q.date;loadDay()});
document.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>{el('date').value=b.dataset.day;loadDay()});
el('clear').onclick=()=>{flags.fill(-1);update()};
el('keep').onclick=()=>{flags.fill(0);update()};
el('change').onclick=()=>{flags.fill(1);update()};
el('bad').onclick=()=>{flags=answersForMask(q,data[q.date][4]);update()};
function bars(target,items){
 el(target).innerHTML=items.map(([name,total,colour])=>'<div class="bar"><div class="barhead"><span>'+name+'</span><b>'+info(total/87.6)+' %</b></div><div class="track"><div style="background:'+colour+';width:'+total/43.8+'%"></div></div></div>').join('');
}
bars("bars1",[[tr("Einfache Vergabe B","Simple allocation B"),1944,"#648cac"],
  [tr("16 Suchläufe C","16 passes C"),2078,"#82bff3"],[tr("Exaktes Maximum","Exact maximum"),2102,"#80e4c0"]]);
bars("bars2",[[tr("Keine Antwort","No replies"),2102,"#648cac"],
  [tr("Alle antworten · Minimum","All reply · minimum"),2327,"#80e4c0"],
  [tr("Alle antworten · günstigster Fall","All reply · best case"),3136,"#80e4c0"]]);
for(let j=0;j<52;j++){
 let p='';for(let i=0;i<200;i++){
  const t=i/199,u=j/51,a=(Math.sin(Math.PI*t))**1.8;
  const x=20+t*510,y=162+a*(67*Math.sin(t*7.5+u*3.25)+36*Math.cos(t*10-u*3.5)+49*(u-.5));
  p+=(i?' L':'M')+x.toFixed(1)+' '+y.toFixed(1);
 }
 el('threads').insertAdjacentHTML('beforeend','<path d="'+p+'" stroke="hsl('+(178+j*.9)+',76%,78%)" stroke-opacity="'+(.14+.24*j/51)+'" fill="none" stroke-width=".8"/>');
}
let width=0;
window.addEventListener("resize",()=>{
  if(q && width!==window.innerWidth){width=window.innerWidth;update();}
});
loadDay();
el("demo").hidden=false;
update();
