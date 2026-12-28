import {packets,runPacket,shadeAt,splitAt} from "../lib/machine-models.mjs";

export function describe(r,en) {
  const t=(de,english)=>en?english:de;
  const title=t("Paket ","Packet ")+r.packet+" · ";
  if (r.id==="regenwaage") {
    const {plan,jam}=r.best;
    return title+t("Beste Folge in diesem Paket","Best pattern in this packet")+" "+plan+
      t(". Größter Endabstand mit Klemmer ",". Worst final gap with a stall ")+jam+
      t(" ml, bei sechsmal ABBA "," ml, versus ABBA repeated six times at ")+r.control.jam+" ml.";
  }
  return title+t("Zwei Fühler schneiden so ab","Two sensors compared with one")+" · "+
    r.wins+t(" besser, "," better, ")+r.ties+t(" gleich, "," tied, ")+r.losses+t(" schlechter."," worse.")+
    (r.worst ? t(" Größter Nachteil bei "," Largest loss at ")+r.worst.sequence+" · "+
      r.worst.pair+t(" statt "," versus ")+r.worst.single+t(" Fehlern."," errors.") : "");
}

export function mountInventions(shelf) {
  let cancel=null;
  for (const card of shelf.querySelectorAll("[data-machine]")) {
    const find=s=>card.querySelector(s);
    const id=card.dataset.machine, rain=id==="regenwaage", en=card.dataset.language==="en";
    const t=(de,english)=>en?english:de;
    const slider=find("[data-slider]");
    const draw=()=>{
      const n=slider.valueAsNumber, totals=rain?splitAt(n):[];
      const errors=rain?totals.map(([a,b])=>Math.abs(a-b)):shadeAt(n);
      find("[data-value]").textContent=String(n);
      card.querySelectorAll("[data-reading]").forEach((el,i)=>{
        el.textContent=errors[i]+(rain?" ml":"");
      });
      card.querySelectorAll("[data-bar]").forEach((el,i)=>{
        el.style.width=errors[i]/(rain?105:100)*100+"%";
      });
      if (rain) find("[data-result]").textContent=totals.map((v,i)=>
        (i?"ABBA":"ABAB")+" · "+v.join(" / ")+" ml").join("  ·  ");
    };
    slider.addEventListener("input",draw);
    draw();
    find("[data-adjust]").hidden=false;
    const pick=find("[data-packet]"), start=find("[data-start]"), stop=find("[data-stop]");
    const status=find("[data-status]"), progress=find("[data-progress]");
    const result=find("[data-done]"), report=find("[data-report]"), copy=find("[data-copy]");
    let running=false,timer,deadline;
    function finish(message) {
      clearTimeout(timer);
      clearTimeout(deadline);
      running=false;
      cancel=null;
      pick.disabled=false;
      start.hidden=false;
      stop.hidden=progress.hidden=true;
      status.textContent=message;
    }
    function abort() {
      if (!running) return;
      finish(t("Gestoppt. Kein vollständiges Ergebnis.","Stopped. No complete result."));
    }
    function reset() {
      result.hidden=true;
      report.value="";
      status.textContent="";
      copy.textContent=t("Ergebnis kopieren","Copy result");
    }
    pick.value=String(1+Math.floor(Math.random()*packets));
    pick.addEventListener("input",reset);
    start.addEventListener("click",()=>{
      if (running || document.hidden || !card.open || card.hidden) return;
      const n=pick.valueAsNumber;
      if (!Number.isInteger(n) || n<1 || n>packets) {
        status.textContent=t("Wähle eine ganze Zahl von 1 bis 1024.","Choose an integer from 1 to 1024.");
        pick.focus();
        return;
      }
      cancel?.();
      reset();
      const work=runPacket(id,n);
      const end=performance.now()+10000;
      running=true;
      cancel=abort;
      start.hidden=pick.disabled=true;
      stop.hidden=progress.hidden=false;
      stop.focus({preventScroll:true});
      progress.value=0;
      status.textContent=t("Ich prüfe Paket ","Checking packet ")+n+" …";
      deadline=setTimeout(abort,10000);
      function tick() {
        if (!running) return;
        if (document.hidden || card.hidden || !card.open || performance.now()>=end) return abort();
        try {
          const step=work.next();
          if (performance.now()>=end) return abort();
          if (!step.done) {
            progress.value=step.value;
            timer=setTimeout(tick,12);
            return;
          }
          report.value=JSON.stringify(step.value,null,2);
          result.hidden=false;
          finish(describe(step.value,en));
        } catch {
          abort();
        }
      }
      timer=setTimeout(tick,12);
    });
    stop.addEventListener("click",()=>{abort();start.focus();});
    card.addEventListener("toggle",()=>{if(!card.open) abort();});
    copy.addEventListener("click",async()=>{
      try {
        await navigator.clipboard.writeText(report.value);
        copy.textContent=t("Kopiert","Copied");
      } catch {
        report.focus();
        report.select();
        copy.textContent=t("Markiert · selbst kopieren","Selected · copy manually");
      }
    });
    find("[data-panel]").hidden=false;
  }
  document.addEventListener("visibilitychange",()=>{if(document.hidden) cancel?.();});
  window.addEventListener("pagehide",()=>cancel?.());
}
