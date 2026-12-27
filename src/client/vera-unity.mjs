import {desktops} from "../lib/vera-os.mjs";
import {compare,people,namesFor,strand,verdict} from "../lib/vera-unity.mjs";

export function mountUnity(root){
  const lang=document.documentElement.lang;
  const de=lang==="de";
  const one=selector=>root.querySelector(selector);
  const all=selector=>[...root.querySelectorAll(selector)];
  const picks=all("[data-vu-pick]"), rules=all("[data-vu-rule]");
  const rows=all("[data-vu-row]"), lines=all("[data-vu-line]"), arcs=all("[data-vu-arc]");
  const format=n=>n+" / "+people.length;
  const press=(button,active)=>button.setAttribute("aria-pressed",String(active));
  let own=1, mode="many";

  function paint(){
    const model=compare(own);
    const result=model[mode];
    picks.forEach((b,i)=>press(b,i===own));
    for(const button of rules){
      const id=button.dataset.vuRule;
      press(button,id===mode);
      if(id===mode) one("[data-vu-current]").textContent=button.querySelector("span").textContent;
      button.querySelector("strong").textContent=format(model[id].count);
    }
    for(const [i,row] of rows.entries()){
      const desktop=result.paths[i];
      const open=desktop<0;
      row.toggleAttribute("data-missing",open);
      row.querySelector("em").hidden=!open;
      row.querySelector("small").textContent=namesFor(model.accepts[i]).join(" / ")||picks[3].textContent;
      row.querySelector("[data-vu-assignment]").textContent=open?"":" → "+desktops[desktop];
      lines[i].setAttribute("d",strand(i,desktop));
      lines[i].toggleAttribute("data-missing",open);
      arcs[i].toggleAttribute("data-missing",open);
    }
    all("[data-vu-join]").forEach((el,i)=>el.toggleAttribute("data-unused",!(result.mask & 1<<i)));
    one("[data-vu-total]").textContent=format(result.count);
    one("[data-vu-answer]").textContent=verdict(lang,result);
    one("[data-vu-solution]").textContent=result.count+(de?" von ":" of ")+people.length+" · "+namesFor(result.mask).join(" + ");
    for(const tr of all("[data-vu-option]")){
      const mask=Number(tr.dataset.vuOption);
      tr.querySelector("td").textContent=format(model.trials[mask-1].count);
      tr.setAttribute("aria-current",String(result.mask===mask));
    }
  }
  picks.forEach((button,i)=>button.onclick=()=>{own=i;paint();});
  for(const button of rules)button.onclick=()=>{mode=button.dataset.vuRule;paint();};
  paint();
  for(const button of [...rules,...picks]) button.disabled=false;
  root.setAttribute("data-vu-ready","");
}
