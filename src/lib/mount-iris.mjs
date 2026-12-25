import {releases, verdicts, totals, time, gap, tracePath} from "./methane-iris.mjs";
import {fibres} from "./iris-fibres.mjs";

export function mountIris(root){
  const one=selector=>root.querySelector(selector);
  const buttons=Array.from(root.querySelectorAll("[data-rule]"));
  const segments=Array.from(root.querySelectorAll("[data-sector]"));
  const choice=one("select"), plain=one("[data-plain]");
  const i=Number(root.dataset.locale);
  let rule=0;
  function show(){
    const k=Number(choice.value), sample=releases[k];
    buttons.forEach((b,j)=>b.setAttribute("aria-pressed",String(rule===j)));
    segments.forEach((g,j)=>{
      g.dataset.verdict=releases[j].outcomes[rule];
      g.dataset.active=k===j?"yes":"no";
    });
    one("[data-total]").textContent=String(totals[rule][0]);
    one("[data-reading]").textContent=buttons[rule].dataset.comment;
    one("[data-outcome]").textContent=verdicts[sample.outcomes[rule]][i];
    const {start,peaks}=sample;
    const length=peaks.length*10;
    one("[data-columns]").setAttribute("d",tracePath(peaks));
    one("[data-axis]").setAttribute("d","M0 50h"+length);
    one("[data-threshold]").setAttribute("d","M0 35h"+length);
    one("[data-stamp]").textContent=time(start)+" – "+time(start+length)+" UTC";
    one("[data-pause]").textContent=gap(peaks)+" min";
    one("[data-minutes]").textContent=(i?"Minutes reaching 3 ppm per block · ":"Minuten ab 3 ppm je Block · ")+peaks.join(", ");
  }
  buttons.forEach((b,j)=>b.addEventListener("click",()=>{rule=j;show();}));
  choice.addEventListener("change",show);
  segments.forEach((g,j)=>g.addEventListener("click",()=>{
    choice.value=String(j);
    show();
  }));
  show();
  one(".mi-switch").hidden=false;
  choice.parentElement.hidden=false;
  root.dataset.ready="yes";

  // The SVG, native select and rule controls are independent of canvas.
  const canvas=one("canvas");
  const ctx=canvas.getContext("2d");
  if(!ctx)return;
  const draw=()=>{
    const size=canvas.width;
    const frame=ctx.createImageData(size,size);
    frame.data.set(fibres(size));
    ctx.putImageData(frame,0,0);
    const toggle=()=>{
      canvas.hidden=plain.checked;
      root.dataset.plain=String(plain.checked);
    };
    plain.addEventListener("change",toggle);
    plain.parentElement.hidden=false;
    toggle();
  };
  if(!("IntersectionObserver" in window))return draw();
  const watcher=new IntersectionObserver(entries=>{
    if(entries.some(e=>e.isIntersecting)){
      watcher.disconnect();
      draw();
    }
  },{rootMargin:"160px"});
  watcher.observe(root);
}
