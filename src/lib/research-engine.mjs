import {angles,kinds,packet,inbox} from "../../research/engine/engine.mjs";

function save(file,content,type){
  const link=document.createElement("a");
  const url=URL.createObjectURL(new Blob([content],{type:type+";charset=utf-8"}));
  link.href=url;
  link.download=file;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function downloadSheet(sheet,id,i) {
  // Only the static, escaped elements in the kit. No scripts, remote assets or user inputs.
  const copy=sheet.cloneNode(true);
  copy.querySelector("details").open=true;
  const paper='<!doctype html><html lang="'+(i?"en":"de")+'"><meta charset="utf-8">'+
    '<meta name="viewport" content="width=device-width, initial-scale=1"><title>Vera · '+id+'</title>'+
    '<style>@page{size:A4;margin:16mm}body{max-width:45rem;margin:2em auto;padding:0 1em;color:#16232e;font:16px/1.4 system-ui}'+
    'h4{font:2em Georgia;margin:.4em 0}li{margin:.5em 0}table{border-collapse:collapse;width:100%;margin:1em 0}'+
    'td,th{border:1px solid;padding:.4em;text-align:left;width:33%}caption{text-align:left}details{border-top:1px dashed;padding:.7em 0}'+
    '@media print{body{font-size:11pt;margin:0;padding:0}details{break-inside:avoid}}</style><body>VERA / '+id+copy.outerHTML+'</body></html>';
  save("Vera-"+id+".html",paper,"text/html");
}

export function mountEngine(el){
  function init(){
    if(!el.open || el.dataset.ready) return;
    el.dataset.ready="1";
    const find=s=>el.querySelector(s);
    const {lab,roots,items,i}=JSON.parse(find("[data-engine-data]").textContent);
    const t=(de,en)=>i?en:de;
    const search=find("[data-find]"), angle=find("[data-angle]"), mode=find("[data-mode]");
    const cards=find("[data-cards]"), more=find("[data-more]"), status=find("[data-result]");
    const nodes=new Map(lab.rows.map(x=>[x.id,x]));
    const runs=new Map(roots.map(r=>[r.id,r]));
    const make=(tag,label)=>{const a=document.createElement(tag); if(label) a.textContent=label; return a;};
    const link=(href,label)=>{const a=make("a",label); a.href=href; a.referrerPolicy="no-referrer"; return a;};
    const button=(label,action)=>{
      const b=make("button",label); b.type="button"; b.addEventListener("click",action); return b;
    };
    const jump=id=>link("?frage="+encodeURIComponent(id)+"#forschungsmotor",id+" →");
    function card(q,reading){
      const run=runs.get(q.root), row=make("details"), summary=make("summary");
      row.className="ve-card";
      summary.append(make("small",q.id+" · "+run.field[i]+" · "+angles[q.angle][i]),
        make("span",q.question[i]));
      if(reading) summary.append(make("small",reading.reading.title));
      row.append(summary);
      row.addEventListener("toggle",()=>{
        if(!row.open || row.childElementCount>1) return;
        const job=reading || packet(lab,roots,q.id,i);
        const box=make("div");
        box.className="ve-info";
        box.append(make("b",t("Kleiner Versuch","Small test")),make("p",job.test),
          link(run.href,q.root+" · "+job.prior.title+" →"),make("p",job.prior.result),make("p",job.prior.limit));
        if(reading){
          box.append(make("b",t("Lesevorschlag · nur Metadaten","Reading suggestion · metadata only")),
            link(job.reading.url,job.reading.title+" ↗"),make("p",job.reading.task));
        }
        for(const a of job.attempts){
          const block=make("div");
          block.className="ve-log";
          block.append(make("small",a.attempt+" · "+kinds[a.kind][i]+" · "+a.origin),
            make("b",a.question),make("p",a.change),make("p",a.finding),
            make("p",t("Einwand · ","Objection · ")+a.objection),
            make("p",t("Zum Mitnehmen · ","Lesson · ")+a.lesson),link(a.url,a.locator+" ↗"));
          if(a.followUp!==q.id) block.append(jump(a.followUp));
          box.append(block);
        }
        if(job.lessons.length||job.possibleMatches.length){
          const related=make("details");
          related.append(make("summary",t("Andere Versuche und ähnliche Fragen","Other trials and similar questions")));
          for(const a of job.lessons) related.append(make("p",a.lesson+" "+a.objection),jump(a.from));
          for(const a of job.possibleMatches) related.append(make("p",a.question),jump(a.id));
          box.append(related);
        }
        const note=make("details"), tasks=make("ol");
        job.tasks.forEach(x=>tasks.append(make("li",x)));
        note.append(make("summary",t("Allein oder als Team mitmachen","Join solo or as a team")),tasks);
        const prompt=t("Fundstelle · Was war anders? · Ergebnis · Einwand · Was folgt daraus? · Neue Frage und Test",
          "Source · What changed? · Finding · Objection · Lesson · Next question and test");
        const label=make("label",t("Eigene Notizen · vor dem Verlassen speichern","Your notes · save before leaving"));
        const area=make("textarea");
        area.placeholder=prompt; area.rows=5; label.append(area);
        note.append(label,button(t("Notizen speichern","Save notes")+" ↓",()=>save(q.id+".txt",
          [q.id,job.question,job.test,...job.tasks,prompt,area.value].join("\n\n"),"text/plain")));
        const actions=make("div");
        actions.className="ve-buttons";
        actions.append(button(t("Arbeitspaket","Work packet")+" ↓ JSON",()=>save(q.id+".json",
          JSON.stringify(job,null,2),"application/json")),link("?frage="+q.id+"#forschungsmotor",t("Direktlink","Permalink")));
        box.append(note,actions);
        row.append(box);
      });
      return row;
    }
    const fold=x=>x.toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").replace(/ß/g,"ss");
    const cache=new Map(), reading=new Map();
    function draw(expand=false){
      const words=fold(search.value.trim()).split(/\s+/).filter(Boolean);
      const isReading=mode.value==="reading";
      if(isReading && !reading.size){
        for(const x of inbox(lab,roots,{items},i,24)) reading.set(x.id,x);
      }
      const pool=isReading?[...reading.keys()].map(id=>nodes.get(id)):
        mode.value==="open"?lab.order.map(id=>nodes.get(id)):
        mode.value==="history"?lab.rows.filter(q=>q.round):lab.rows;
      const matches=pool.filter(q=>{
        if(angle.value && q.angle!==angle.value) return false;
        const r=runs.get(q.root);
        const line=fold([q.id,q.root,q.question[i],q.test[i],r.title[i],r.field[i],
          q.round?.finding[i],q.round?.lesson[i],isReading?reading.get(q.id)?.reading.title:""].join(" "));
        return words.every(w=>/^[ar]\d+$/.test(w)?q.root.toLowerCase()===w:
          nodes.has(w)||nodes.has(w.replace(/^[ar]/,s=>s.toUpperCase()))?q.id.toLowerCase()===w:line.includes(w));
      });
      let shown=0;
      cards.replaceChildren();
      function page(){
        const previous=shown;
        for(const q of matches.slice(shown,shown+6)){
          const key=(isReading?"read/":"")+q.id;
          if(!cache.has(key)) cache.set(key,card(q,isReading?reading.get(q.id):null));
          cards.append(cache.get(key));
          shown++;
        }
        status.textContent=shown+" / "+matches.length+" "+t("Treffer","matches")+
          (isReading?t(" · bis zu 24 Lesevorschläge, ungeprüft"," · up to 24 unreviewed reading suggestions"):"");
        more.hidden=shown>=matches.length;
        if(previous<shown && previous) cards.children[previous].querySelector("summary").focus();
      }
      page();
      more.onclick=page;
      if(expand && matches.length===1) cards.firstElementChild.open=true;
    }
    el.querySelectorAll("[data-sheet]").forEach(b=>{
      b.hidden=false;
      b.onclick=()=>downloadSheet(b.closest(".ve-kit").querySelector(".ve-sheet"),b.dataset.sheet,i);
    });
    search.addEventListener("input",()=>draw());
    for(const ctrl of [mode,angle]) ctrl.addEventListener("change",()=>draw());
    find("[data-clear]").onclick=()=>{search.value=angle.value=""; mode.value="open"; draw(); search.focus();};
    const params=new URLSearchParams(location.search);
    const requested=params.get("frage");
    const view=params.get("ansicht");
    if(["reading","history","open"].includes(view)) mode.value=view;
    if(nodes.has(requested)||runs.has(requested)){mode.value="all"; search.value=requested;}
    find("[data-explore]").hidden=false;
    draw(true);
  }
  el.addEventListener("toggle",init);
  function reveal(){
    if(location.hash==="#forschungsmotor") el.open=true;
    init();
  }
  window.addEventListener("hashchange",reveal);
  reveal();
}
