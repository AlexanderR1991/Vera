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
  const reset = one(".lab-reset"), expand = one(".lab-expand"), options = one(".lab-options");
  const de = document.documentElement.lang.startsWith("de");
  const fold = s => s.toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue")
    .replace(/ß/g,"ss").normalize("NFD").replace(/\p{M}/gu,"");
  const sections = Array.from(lab.querySelectorAll(".lab-category"), box => {
    const name = box.querySelector(".lab-label h2").textContent;
    const dots = box.querySelectorAll(".lab-spectrum i");
    const rows = Array.from(box.querySelectorAll(".lab-run"), (el,j) =>
      ({el, dot:dots[j], text:fold(name+" "+el.textContent)}));
    const extras = Array.from(box.querySelectorAll("[data-lab-extra]"), el =>
      ({el, text:fold(name+" "+el.querySelector("summary").textContent)}));
    return {box, rows, extras, count:box.querySelector(".lab-count"), before:false};
  });

  function updateToggle() {
    const visible = sections.filter(s => !s.box.hidden);
    expand.hidden = !visible.length;
    const close = visible.every(s => s.box.open);
    expand.textContent = de ? (close?"Alle schließen":"Alle öffnen") : (close?"Collapse all":"Expand all");
  }

  let filtering = false;
  function filter() {
    const words = fold(search.value.trim()).split(/\s+/).filter(Boolean);
    const active = !!(words.length || rank.value);
    let total = 0, demos = 0;
    for (const s of sections) {
      if (!filtering && active) s.before = s.box.open;
      let found = 0, extra = 0;
      for (const {el,text,dot} of s.rows) {
        dot.hidden = el.hidden = !!(rank.value && rank.value !== el.dataset.grade) ||
          words.some(q => /^[ra]\d+$/.test(q) ? el.id !== "run-"+q : !text.includes(q));
        if (!el.hidden) found++;
      }
      for (const {el,text} of s.extras) {
        el.hidden = !!rank.value || words.some(q => !text.includes(q));
        if (!el.hidden) extra++;
      }
      s.count.textContent = String(found);
      s.count.hidden = !found;
      s.box.hidden = !found && !extra;
      if (active) s.box.open = !s.box.hidden;
      else if (filtering) s.box.open = s.before;
      total += found;
      demos += extra;
    }
    filtering = active;
    const hits = total + demos;
    one(".lab-total").textContent = hits+" "+(de ? "Treffer" : hits===1 ? "match" : "matches");
    one(".lab-total").hidden = !active;
    one(".lab-empty").hidden = hits !== 0;
    reset.hidden = !search.value && !rank.value;
    updateToggle();
  }
  function clearFilters() {
    search.value = rank.value = "";
    filter();
  }
  function reveal() {
    revealLabTarget(lab, document.getElementById(location.hash.slice(1)), clearFilters);
  }
  sections.forEach(s => s.box.addEventListener("toggle", updateToggle));
  expand.addEventListener("click", () => {
    const open = sections.some(s => !s.box.hidden && !s.box.open);
    for (const s of sections) if (!s.box.hidden) s.box.open = open;
    updateToggle();
  });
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
