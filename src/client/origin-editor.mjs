import { attribution, papers } from "../lib/source-examples.mjs";
import { traceSources } from "../lib/source-trace.mjs";

// The editor can change only the four report roles and their direct requirements.
// The JSON is reusable input. It never contains an inferred result or simulated loss.
export function originInput(rows) {
  const {version, target, notes} = attribution("right");
  if (rows.length !== notes.length) throw new TypeError("Expected four report slots");
  const input = {version, target, nodes:papers.map(id => ({id, needs:[]})), notes:[]};
  for (const [i, note] of notes.entries()) {
    const {polarity, needs} = rows[i];
    if (polarity === "unused") continue;
    if (!["supports","challenges"].includes(polarity) || !Array.isArray(needs)
        || !needs.every(id => papers.includes(id))) throw new TypeError("Invalid report slot");
    const required = papers.filter(id => needs.includes(id));
    input.nodes.push({id:note.id, needs:required.length ? required : null});
    input.notes.push({...note, polarity});
  }
  return input;
}

export function mountOriginEditor(section) {
  const t = (de, en) => section.dataset.lang === "en" ? en : de;
  const form = section.querySelector("form");
  const rows = [...form.querySelectorAll("[data-report]")];
  const loss = form.querySelector("#origin-loss");
  const verdict = {
    open:t("Offen","Open"),
    unresolved:t("Herkunft ungeklärt","Unresolved provenance"),
    supported:t("Gestützt","Supported"),
    challenged:t("Gegenbeleg","Challenged"),
    conflict:t("Widersprüchlich","Conflicting")
  };
  function read() {
    return originInput(rows.map(row => ({
      polarity:row.querySelector("select").value,
      needs:[...row.querySelectorAll("input:checked")].map(box => box.value)
    })));
  }

  function render() {
    const input = read();
    const base = traceSources(input);
    const shown = loss.value ? traceSources(input, loss.value) : base;
    for (const row of rows) {
      const report = shown.rows.find(r => r.id === row.dataset.report);
      for (const box of row.querySelectorAll("input")) box.disabled = !report;
      row.dataset.state = report ? (report.reason ?? "kept") : "unused";
    }
    const label = loss.value
      ? t("Ohne ", "Without ") + loss.value
      : t("Mit allen Quellen", "With all sources");
    form.querySelector("[data-origin-status]").textContent = label + " · " + verdict[shown.status];
    const remaining = shown.rows.filter(r => r.reason === null).map(r => r.id);
    const parts = [remaining.length
      ? t("Berücksichtigt werden ", "Included reports · ") + remaining.join(", ") + "."
      : t("Keine Meldung mit geklärter Herkunft bleibt übrig.", "No report with known origins remains.")];
    if (shown.unresolved.length) parts.push(t("Herkunft offen bei ", "Unknown origins for ") + shown.unresolved.join(", ") + ".");
    form.querySelector("[data-remaining]").textContent = parts.join(" ");

    // Keep critical origins anchored to the original input. Recomputing them
    // after a loss would silently test two losses rather than one.
    for (const side of ["supports","challenges"]) {
      const result = base[side];
      const unknown = base.rows.some(r => r.polarity === side && r.reason === "unknown");
      const message = unknown ? t("Herkunft ungeklärt","Unresolved provenance")
        : result.robust ? t("Jeder Einzelausfall wird überstanden.","Survives any single loss.")
        : result.critical.length ? t("Kritisch · ", "Critical · ") + result.critical.join(", ")
        : t("Keine Meldung", "No reports");
      form.querySelector('[data-side="' + side + '"]').textContent = message;
    }
  }

  form.addEventListener("change", render);
  form.addEventListener("reset", () => requestAnimationFrame(render));
  form.addEventListener("submit", event => event.preventDefault());
  form.querySelector("[data-origin-export]").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(read(), null, 2) + "\n"], {type:"application/json"});
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "vera-sources.json";
    form.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  });
  window.addEventListener("pageshow", render);
  render();
  form.hidden = false;
}
