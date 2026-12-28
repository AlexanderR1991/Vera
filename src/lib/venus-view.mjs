export function mountVenus(root){
  const de=document.documentElement.lang.startsWith("de");
  const places=root.querySelector("[data-places]");
  const fields=Array.from(root.querySelectorAll("[data-field]"));
  const regions=Array.from(places.querySelectorAll("button"));
  const select=(index)=>{
    fields.forEach((f,j)=>{f.hidden=index!==j});
    regions.forEach((button,j)=>button.setAttribute("aria-pressed",String(index===j)));
  };
  fields.forEach((field,j)=>{
    const readings=JSON.parse(field.querySelector("[data-values]").dataset.values);
    const coeff=field.querySelectorAll("[data-coeff]");
    const buttons=field.querySelectorAll(".vx-dots button");
    const show=k=>{
      const x=k%3,y=Math.floor(k/3);
      field.querySelector("[data-window]").setAttribute("transform","translate("+32*x+" "+32*y+")");
      buttons.forEach((button,i)=>button.setAttribute("aria-pressed",String(i===k)));
      readings[k].forEach((row,i)=>{
        coeff[i].textContent=row.map(v=>v.toFixed(4).replace(".",de?",":".")).join("  ");
      });
      const both=readings[k].every(row=>row.every((n,i)=>i%2?n>0:n<0));
      const label=both?(de?"Beide Richtungen":"Both directions"):(de?"Nur eine Richtung":"One direction only");
      field.querySelector("[data-reading]").textContent=(k+1)+" / 9  ·  "+label;
    };
    buttons.forEach((button,k)=>button.addEventListener("click",()=>show(k)));
    regions[j].addEventListener("click",()=>select(j));
    show(4);
    field.querySelector(".vx-picker").hidden=false;
  });
  select(0);
  places.hidden=false;
}
