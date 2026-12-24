// Cover markup is constant. Historical strings only enter text nodes.
function paintCover(stage, cover, base, lang) {
  stage.dataset.era = cover.kind;
  stage.innerHTML = `
    <div class="vt-scene container">
      <div class="vt-figure" aria-hidden="true">
        <svg viewBox="0 0 200 200" fill="none" stroke="currentColor">
          <circle cx="100" cy="100" r="85" pathLength="360" stroke-dasharray="346 14" transform="rotate(-38 100 100)"/>
        </svg>
      </div>
      <div class="vt-copy">
        <div class="vt-brand"></div>
        <h1></h1>
        <div class="vt-note"></div>
        <div class="vt-lead"></div>
        <div class="vt-issue"></div>
        <div class="vt-paper"></div>
        <div class="vt-caption"></div>
      </div>
    </div>`;
  const at = sel => stage.querySelector(sel);
  const title = at("h1");
  const add = (parent, tag, text) => {
    const node = document.createElement(tag);
    node.textContent = text;
    parent.append(node);
    return node;
  };
  if ((cover.tint || cover.kind === "iris") && cover.title.endsWith("Vera.")) {
    title.textContent = cover.title.slice(0, -5);
    add(title, "span", "Vera");
    title.append(".");
  } else title.textContent = cover.title || "";
  if (cover.accent) {
    title.append(" ");
    add(title, "em", cover.accent);
  }
  for (const [key, selector] of Object.entries({
    name:"brand", note:"note", lead:"lead", issue:"issue", paperTitle:"paper", caption:"caption"
  })) at(".vt-" + selector).textContent = cover[key] || "";
  if (cover.kind === "mark") title.textContent = cover.name;
  if (cover.issue) at(".vt-issue").prepend(Object.assign(document.createElement("small"), {
    textContent:lang === "de" ? "openSource Forschung" : "openSource Research"
  }));
  const art = at(".vt-figure");
  if (cover.aside) {
    art.replaceChildren();
    art.removeAttribute("aria-hidden");
    add(art, "small", cover.label || "");
    add(art, "strong", cover.aside);
    add(art, "div", cover.excerpt || "");
  } else if (cover.kind === "orb") {
    add(art, "span", "+1");
  } else if (cover.kind === "iris") {
    const image = new Image();
    image.alt = "";
    image.src = base + "images/objekte/iris-720.webp";
    art.prepend(image);
  } else if (cover.kind === "ascii") {
    for (let i=0; i<60; i++) {
      const glyph = add(art, "i", "01·+=:×"[i%7]);
      glyph.style.setProperty("--angle", 6*i + "deg");
    }
  }
}

export function mountTimeline(strip) {
  const page = document.querySelector("main");
  const {rows, covers} = JSON.parse(strip.querySelector("script").textContent);
  if (!page || rows.length < 2) return;
  const {repo, base} = strip.dataset;
  const lang = strip.lang;
  const tr = (de, en) => lang === "de" ? de : en;
  const last = rows.length - 1;
  const date = new Intl.DateTimeFormat(tr("de-DE","en-GB"), {
    day:"2-digit", month:"short", year:"numeric", hour:"2-digit", minute:"2-digit", timeZone:"Europe/Berlin"
  });
  const stamp = row => date.format(row.seconds * 1000);
  const subject = row => {
    if (row === rows[0]) return tr("Der erste Entwurf", "The first draft");
    if (/^research: refresh unreviewed metadata/.test(row.title))
      return tr("Forschungsdaten aktualisiert", "Research metadata updated");
    return row.title;
  };
  const source = row => row.pr ? "#" + row.pr : row.sha.slice(0,7);
  const prev = tr("Einen Stand zurück", "Previous revision");
  const next = tr("Einen Stand vor", "Next revision");
  const start = tr("Zum ersten Commit", "First commit");
  const live = tr("Zur aktuellen Startseite", "Return to the live homepage");
  const label = tr("Veras Zeitstrahl", "Vera’s timeline");
  const arrow = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m10 3-5 5 5 5" stroke="currentColor" stroke-width="1.4" fill="none"/></svg>';
  strip.innerHTML = `
    <div class="vt-rail container" role="group" aria-label="${label}">
      <button type="button" class="vt-start" title="${start}" aria-label="${start}">
        <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.55" aria-hidden="true">
          <path d="M2 3v5h5M2.4 8A8 8 0 1 1 3 14M10 5v5l3 2"/>
        </svg>${tr("Anfang","Start")}
      </button>
      <button type="button" class="vt-prev" aria-label="${prev}" title="${prev}">${arrow}</button>
      <div class="vt-slider">
        <div class="vt-track" aria-hidden="true"><div class="vt-ticks"></div><i></i></div>
        <input type="range" min="0" step="1" aria-label="${label}" autocomplete="off"/>
        <div class="vt-tip" hidden aria-hidden="true"></div>
      </div>
      <button type="button" class="vt-next" aria-label="${next}" title="${next}">${arrow}</button>
      <button type="button" class="vt-live" title="${live} (Esc)" aria-label="${live}">Live</button>
    </div>`;
  const archive = document.createElement("div");
  archive.className = "vt-archive";
  archive.hidden = true;
  archive.innerHTML = `
    <div class="vt-history container">
      <div class="vt-meta"><time></time><span></span></div>
      <div class="vt-change" aria-live="polite" aria-atomic="true"></div>
      <div class="vt-skip">
        <button type="button" aria-label="${tr("Vorherige Ansicht", "Previous design")}">${arrow}</button>
        <span>${tr("Ansicht", "Design")}</span>
        <button type="button" aria-label="${tr("Nächste Ansicht", "Next design")}">${arrow}</button>
      </div>
    </div>
    <div class="vt-stage"></div>
    <div class="vt-source container">
      <span>${tr("Rekonstruktion aus dem Git-Verlauf", "Reconstructed from Git history")}</span>
      <a target="_blank" rel="noopener noreferrer"></a>
      <a target="_blank" rel="noopener noreferrer">${tr("Stand auf GitHub", "Browse revision")} ↗</a>
    </div>`;
  page.prepend(archive);
  const control = sel => strip.querySelector(sel);
  const info = sel => archive.querySelector(sel);
  const input = control("input");
  const track = control(".vt-track");
  const stage = info(".vt-stage");
  const tip = control(".vt-tip");
  const languages = document.querySelectorAll(".vera-languages a");
  const changes = rows.map((r,i) => !i || rows[i-1].cover !== r.cover || i === last);
  const ticks = control(".vt-ticks");
  for (const [i,row] of rows.entries()) {
    const tick = document.createElement("i");
    tick.style.left = 100 * i / last + "%";
    tick.style.height = (changes[i] ? 16 : Math.min(11, 3 + Math.log2(row.files+1))) + "px";
    if (changes[i]) tick.className = "vt-key";
    else if (row.merge) tick.className = "vt-merge";
    ticks.append(tick);
  }
  input.max = last;
  let index = last, frame = 0, animation;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const route = i => i === last ? "" : "#stand-" + rows[i].sha;
  function show(i, reset = true) {
    const row = rows[i], old = index, now = i === last;
    index = i;
    input.value = i;
    input.setAttribute("aria-valuetext", now ? live : stamp(row) + " · " + source(row) + " · " + subject(row));
    track.style.setProperty("--pos", 100 * i / last + "%");
    control(".vt-prev").disabled = !i;
    control(".vt-next").disabled = now;
    control(".vt-live").setAttribute("aria-current", String(now));
    document.body.toggleAttribute("data-vera-history", !now);
    archive.hidden = now;
    for (const a of languages) a.hash = route(i);
    if (!now) {
      info("time").dateTime = new Date(row.seconds*1000).toISOString();
      info("time").textContent = stamp(row);
      info(".vt-meta span").textContent = (i+1) + " / " + rows.length + "  ·  " + source(row);
      info(".vt-change").textContent = subject(row);
      const [diff, tree] = archive.querySelectorAll(".vt-source a");
      diff.href = repo + "/commit/" + row.sha;
      diff.textContent = row.files + " " + (row.files === 1 ? tr("Datei", "file") : tr("Dateien", "files")) + " · " + row.sha.slice(0,7) + " ↗";
      tree.href = repo + "/tree/" + row.sha;
      info(".vt-skip button").disabled = !i;
      if (old === last || rows[old].cover !== row.cover) {
        paintCover(stage, covers[row.cover], base, lang);
        animation?.cancel();
        if (!reduced.matches && stage.animate) {
          animation = stage.animate([
            {opacity:.76, transform:"translateX(" + (i < old ? -12 : 12) + "px)"},
            {opacity:1, transform:"translateX(0)"}
          ], {duration:155, easing:"cubic-bezier(.15,.7,.25,1)"});
        }
      }
    }
    if (reset && window.scrollY) window.scrollTo({top:0, behavior:"instant"});
  }

  // Never queue a chain of intermediate pages or write history on every pixel.
  function choose(i) {
    cancelAnimationFrame(frame);
    tip.hidden = true;
    if (index !== i) show(i);
    const url = new URL(location.href);
    url.hash = route(i);
    history.replaceState(history.state, "", url);
  }
  function restore() {
    cancelAnimationFrame(frame);
    const i = rows.findIndex(r => location.hash === "#stand-" + r.sha);
    const leaving = i < 0 && index !== last;
    show(i < 0 ? last : i, false);
    if (leaving && location.hash) {
      // The target may still have been hidden during native fragment navigation.
      let id;
      try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
    }
  }
  input.addEventListener("input", () => {
    tip.hidden = true;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => show(input.valueAsNumber));
  });
  input.addEventListener("change", () => choose(input.valueAsNumber));
  input.addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse" || e.buttons) return;
    const rect = track.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const i = Math.round(x / rect.width * last);
    tip.textContent = stamp(rows[i]) + " · " + (i === last ? "Live" : source(rows[i])) + "  —  " + subject(rows[i]);
    tip.hidden = false;
    const half = tip.offsetWidth/2 + 10;
    tip.style.left = Math.max(half, Math.min(innerWidth-half, e.clientX)) - rect.left + 8 + "px";
  });
  for (const event of ["pointerleave","pointerdown","blur"]) {
    input.addEventListener(event, () => {tip.hidden = true;});
  }
  control(".vt-start").onclick = () => choose(0);
  control(".vt-live").onclick = () => choose(last);
  control(".vt-prev").onclick = () => choose(Math.max(0, index-1));
  control(".vt-next").onclick = () => choose(Math.min(last, index+1));
  for (const [n,button] of archive.querySelectorAll(".vt-skip button").entries()) {
    button.onclick = () => {
      const step = n ? 1 : -1;
      let i = index;
      while (i+step >= 0 && i+step <= last && rows[i+step].cover === rows[index].cover) i += step;
      choose(Math.max(0,Math.min(last,i+step)));
      if (index === last) input.focus({preventScroll:true});
    };
  }
  document.addEventListener("keydown", event => {
    if (event.target instanceof Element && event.target.closest(".vera-header details, dialog")) return;
    if (event.key === "Escape" && index !== last && !event.defaultPrevented && !document.querySelector(".vera-header details[open],dialog[open]")) {
      choose(last);
      input.focus({preventScroll:true});
    }
  });
  window.addEventListener("hashchange", restore);
  window.addEventListener("pageshow", restore);
  restore();
  strip.hidden = false;
}
