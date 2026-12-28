// A direct link can pass through several native disclosures, even after filtering.
export function revealLabTarget(lab, target, clearFilters) {
  if (!target || !lab.contains(target)) return;
  if (target.closest("[hidden]")) clearFilters();
  for (let node = target; node && node !== lab; node = node.parentElement) {
    if (node.tagName === "DETAILS") node.open = true;
  }
  if (target.matches(".lab-run")) {
    const info = target.querySelector(".lab-info");
    if (info) info.open = true;
  }
  if (target.id === "klimaschutz") {
    const city = target.querySelector("[data-harbour]");
    if (city) city.open = true;
  }
  target.scrollIntoView({block:"start", behavior:"instant"});
}

export function mountCatalogue(lab) {
  const one = selector => lab.querySelector(selector);
  const search = one(".lab-search input"), rank = one(".lab-filters select");
  const reset = one(".lab-reset"), options = one(".lab-options");
  const de = document.documentElement.lang.startsWith("de");
  const fold = s => s.toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue")
    .replace(/ß/g,"ss").normalize("NFD").replace(/\p{M}/gu,"");
  const sections = Array.from(lab.querySelectorAll(".lab-category"), box => {
    const index=box.matches("a");
    const name=index?box.querySelector("h2").textContent:box.dataset.name;
    const rows=Array.from(box.querySelectorAll(index?".lab-spectrum i":".lab-run"),el=>
      ({el,text:fold(name+" "+(el.dataset.match||el.textContent))}));
    const extras=Array.from(box.querySelectorAll("[data-lab-extra],.lab-bridge"),el=>{
      // Chapter links are the visible results. Index the source text they open as well.
      const target=el.matches('a[href^="#"]')?document.getElementById(el.hash.slice(1)):null;
      const title=(el.querySelector(":scope > summary")||el).textContent;
      return {el,text:fold(name+" "+title+" "+(target?.textContent||""))};
    });
    return {box,rows,extras,count:box.querySelector(".lab-count"),extra:fold(box.dataset.extras||"")};
  });
  const shelf=one("[data-projects]");
  const projects=Array.from(lab.querySelectorAll("[data-machine]"),el=>({el,text:fold(el.dataset.terms)}));
  let filtering = false;
  function filter() {
    const words = fold(search.value.trim()).split(/\s+/).filter(Boolean);
    const active = !!(words.length || rank.value);
    let total = 0, demos = 0;
    for (const s of sections) {
      let found = 0, extra = 0;
      for (const {el,text} of s.rows) {
        el.hidden = !!(rank.value && rank.value !== el.dataset.grade) ||
          words.some(q => /^[ra]\d+$/.test(q) ? (el.dataset.key||el.id) !== "run-"+q : !text.includes(q));
        if (!el.hidden) found++;
      }
      for (const {el,text} of s.extras) {
        el.hidden = !!rank.value || words.some(q => !text.includes(q));
        if (!el.hidden) extra++;
      }
      if(s.count) {
        if(!rank.value && words.length && !words.some(q=>/^[ra]\d+$/.test(q)) && words.every(q=>s.extra.includes(q))) extra++;
        s.count.textContent=String(found);
        s.count.hidden=!found;
      }
      const title=s.box.querySelector(".lab-list-title");
      if(title) title.hidden=!found;
      s.box.hidden=!found&&!extra;
      total += found;
      demos += extra;
    }
    let shown=0;
    for (const {el,text} of projects) {
      el.hidden=!!(rank.value && rank.value!==el.dataset.grade) ||
        words.some(q=>/^[ra]\d+$/.test(q) || !text.includes(q));
      if (!el.hidden) shown++;
    }
    if (shelf) shelf.hidden=!shown;
    total+=shown;
    filtering = active;
    const hits = total + demos;
    one(".lab-total").textContent = hits+" "+(de ? "Treffer" : hits===1 ? "match" : "matches");
    one(".lab-total").hidden = !active;
    one(".lab-empty").hidden = hits !== 0;
    reset.hidden = !search.value && !rank.value;
  }
  function clearFilters() {
    search.value = rank.value = "";
    filter();
  }
  function reveal() {
    const target=document.getElementById(location.hash.slice(1));
    if (target && lab.contains(target) && target.matches("a[data-lab-move]")) {
      location.replace(target.href);
      return;
    }
    if(filtering && target?.closest("[data-arch]")){
      clearFilters();
      options.open=false;
    }
    // A site fragment selects the floating reading while the globe stays in view.
    revealLabTarget(lab,target?.closest("[data-arch-overview]")||target,clearFilters);
  }
  options.addEventListener("toggle", () => {
    if (!options.open && filtering) clearFilters();
  });
  search.addEventListener("input", filter);
  rank.addEventListener("change", filter);
  reset.addEventListener("click", () => {clearFilters(); search.focus();});
  window.addEventListener("hashchange", reveal);
  one(".lab-filters").hidden = false;
  filter();
  reveal();
}
