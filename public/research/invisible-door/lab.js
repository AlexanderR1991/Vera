import { solve, bounds, availability, branches } from "./model.js";

const $ = id => document.getElementById(id);
const de = document.documentElement.lang === "de";
const t = (a, b) => de ? a : b;
const fmt = (n, decimals = 0) => n.toLocaleString(t("de-DE", "en-GB"), {
  minimumFractionDigits: decimals, maximumFractionDigits: decimals
});
const span = (a, b) => a === b ? fmt(a) : fmt(a) + t(" bis ", " to ") + fmt(b);
const buttons = (selector, index) => document.querySelectorAll(selector).forEach((el, i) =>
  el.setAttribute("aria-pressed", i === index));
const signs = ["–","N","S","±"];
const doors = t(["keine Tür","Nord","Süd","beide Türen"], ["neither","North","South","both doors"]);
const cases = [
  [3,4,"NNNNNSSSNSSS",null,t("Das kleinste Raster mit einem möglichen Vorteil bei anfangs genau einer offenen Tür pro Feld.",
    "The smallest grid where advice can help with exactly one door open initially in each cell.")],
  [2,3,"NNSNSN",null,t("Einer der 48 schwierigen Pläne. Bei zwei verlässlichen Antworten reicht eine weitere Öffnung. Kann eine Antwort fehlen, braucht es zwei.",
    "One of the 48 difficult plans. If both answers arrive, one extra opening is enough. If either may be missing, it takes two.")],
  [2,2,"NNSS",[100,1,1,100],t("Auf der Diagonale kostet jede Änderung 100 Einheiten. Die Grenze für gleiche Kosten gilt hier nicht.",
    "Each diagonal change costs 100 units. The equal-cost bound no longer applies.")],
  [2,3,"-NBBBS",null,t("Im ersten Feld hilft keine Auskunft. Eine echte Ergänzung schafft den fehlenden Weg.",
    "No advice can help in the first cell. An actual opening creates the missing route.")]
];

let h, m, plan, weights, mode, result;
const cellName = i => "T" + (Math.floor(i / m) + 1) + "·" + "ABCD"[i % m];
function draw() {
  result = solve(h, m, plan, weights);
  const {base, best, single, advice, routes, add} = result;
  const delta = base - best;
  const weighted = weights.some(v => v !== 1);
  plan.forEach((v, i) => {
    const b = $("pos" + i);
    b.className = "cell z" + v + (add[i] ? " more" : "");
    b.innerHTML = signs[v] + (add[i] ? "<small>+ " + (add[i] === 3 ? "N S" : signs[add[i]]) + "</small>" : "");
    b.setAttribute("aria-label", cellName(i) + ", " + doors[v] +
      (add[i] ? t(", zusätzlich ", ", add ") + doors[add[i]] : "") + t(". Wechseln", ". Change"));
  });
  $("apply").disabled = best === 0;
  const changes = add.map((v, i) => v ? cellName(i) + " + " + (v === 3 ? t("N und S", "N and S") : signs[v]) : "").filter(Boolean);
  const directions = advice.map((v, i) => (i < h ? "T" + (i + 1) : "ABCD"[i - h]) + " → " + signs[v]);
  const unit = weighted ? t("Kosteneinheiten","cost units") : delta === 1 ? t("Öffnung","opening") : t("Öffnungen","openings");
  const count = routes === 1 ? t("Eindeutige beste Zuordnung.","One optimal rule.") :
    t("Eine von " + routes + " optimalen Zuordnungen.", "One of " + routes + " optimal rules.");
  $("calc").innerHTML =
    '<div class="tag">' + t("Günstigste Lösung im aktuellen Plan","Lowest cost for this plan") + '</div>' +
    '<div class="pair mt"><div><div class="big">' + fmt(base) + '</div><small>' + t("Fester Weg ", "Fixed route ") +
    doors[single] + '</small></div><div><div class="big num">' + fmt(best) + '</div><small>' +
    t("Bei einer Auskunft", "Either signal alone") + '</small></div></div><hr class="rule"><p>' +
    (delta ? '<strong class="positive">' + t("Vorteil von ", "Saving of ") + fmt(delta) + " " + unit + ".</strong>" :
      t("Gleichstand. Ein fester Weg kommt ohne Auskunft aus.", "A tie. One fixed route works without advice.")) +
    '</p><p class="sub">' + (changes.length ? t("Ergänze ", "Add ") + changes.join(", ") + "." :
      t("Keine weitere Öffnung nötig.","No extra opening needed.")) + '</p><p class="values">' +
    directions.slice(0, h).join(" · ") + '</p><p class="values">' + directions.slice(h).join(" · ") +
    '</p><div class="sub">' + count + " " + (weighted ? t("Gewichtete Kosten.", "Weighted costs.") :
      t("Jede Ergänzung zählt einmal.", "Each extra opening counts once.")) +
    (weighted || plan.some(v => v === 3 || v === 0) ?
      t(" Die allgemeine Prozentgrenze gilt hier nicht.", " The general percentage bound does not apply here.") : "") + "</div>";
}
function loadCase(index) {
  mode = index;
  const [rows, cols, marked, prices, note] = cases[index];
  h = rows; m = cols;
  plan = [...marked].map(x => "-NSB".indexOf(x));
  weights = prices ? prices.slice() : plan.map(() => 1);
  buttons("[data-mode]", mode);
  $("costs").hidden = !prices;
  $("costview").setAttribute("aria-pressed", !!prices);
  $("scenario").textContent = t("Ausgangsbeispiel. ","Initial example. ") + note;
  for (const id of ["cells","wgrid"]) {
    $(id).style.gridTemplateColumns = "34px repeat(" + m + ",minmax(0,1fr))";
    let s = "<div></div>";
    for (let j = 0; j < m; j++) s += '<div class="row">' + "ABCD"[j] + "</div>";
    for (let i = 0; i < plan.length; i++) {
      if (!(i % m)) s += '<div class="row">T' + (i / m + 1) + "</div>";
      s += id === "cells" ? '<button id="pos' + i + '"></button>' :
        '<div class="cell"><input id="w' + i + '" type="number" step="1" min="1" max="999" required value="' +
        weights[i] + '" aria-label="' + t("Kosten ", "Cost ") + cellName(i) + '"></div>';
    }
    $(id).innerHTML = s;
  }
  plan.forEach((v, i) => {
    $("pos" + i).onclick = () => {plan[i] = (plan[i] + 1) % 4; draw();};
    $("w" + i).oninput = e => {
      if (e.target.validity.valid) {weights[i] = +e.target.value; draw();}
    };
    $("w" + i).onchange = e => {e.target.value = weights[i];};
  });
  draw();
}
document.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => loadCase(+b.dataset.mode));
$("costview").onclick = () => {
  $("costs").hidden = !$("costs").hidden;
  $("costview").setAttribute("aria-pressed", !$("costs").hidden);
};
$("restart").onclick = () => loadCase(mode);
$("apply").onclick = () => {plan = plan.map((v,i) => v | result.add[i]); draw(); $("restart").focus();};
loadCase(0);

function scale() {
  const d = +$("d").value, n = +$("n").value;
  const ok = 2 * (n - 1) ** d >= n ** d;
  const cap = fmt(100 * (2 ** (1 / d) - 1) ** d, d < 4 ? 2 : 5);
  const threshold = Math.ceil(1 / (1 - 2 ** (-1 / d)));
  $("dn").textContent = d; $("nn").textContent = n;
  $("scale").innerHTML = '<hr class="rule"><h3>' +
    (ok ? t("Ein Vorteil ist möglich.", "Advice can help.") : t("Ein fester Weg reicht.", "A fixed route suffices.")) +
    '</h3><p class="sub">' + fmt(n ** d) + t(" Kombinationen. ", " combinations. ") +
    (ok ? t("Mindestens ein Plan kann profitieren.", "At least one plan could benefit.") :
      t("Kein Plan spart hier eine Öffnung.", "No plan saves an opening here.")) +
    '</p><div class="formula">2 × ' + (n - 1) + '<sup>' + d + '</sup> ' + (ok ? "≥" : "&lt;") +
    " " + n + '<sup>' + d + '</sup></div><p class="sub mt">' +
    t("Obergrenze über alle Rastergrößen für " + d + " Quellen, gerundet auf " + cap +
      " % der Ergänzungen eines festen Weges. Kleinste mögliche gleiche Seitenlänge für einen Vorteil · ",
      "Across grid sizes, the bound for " + d + " sources is about " + cap +
      "% of the extra openings for a fixed route. Smallest equal side length allowing a saving · ") + threshold + ".</p>";
}
$("n").oninput = $("d").oninput = scale;
scale();

const keys = [t("Gruppe","Group"),"A","B","C","AB","AC","BC"];
$("entry").innerHTML = keys.map((v,i) => "<label>" + v + '<input type="number" min="0" max="1000000000" step="1" required id="in' + i + '"></label>').join("");
function renderBounds() {
  const inputs = keys.map((v,i) => $("in" + i));
  const {lo, hi, offset, pairs, loss} = bounds(inputs.map(x => +x.value));
  if (inputs.some(x => !x.validity.valid) || lo > hi) {
    $("range").textContent = t("Keine passende Tabelle. Prüfe leere Felder, ganze Anzahlen und Überschneidungen.",
      "No feasible table. Check for empty fields, whole counts and consistent overlaps.");
    return;
  }
  $("range").innerHTML = '<div class="tag">' + t("Alle möglichen Verteilungen","All possible distributions") +
    '</div><h3 class="mt num">' + span(offset - hi, offset - lo) + t(" ohne Weg", " without a route") +
    '</h3><p class="sub">' + span(pairs - 2 * hi, pairs - 2 * lo) + t(" mit mindestens zwei Wegen.", " with at least two routes.") +
    '</p><label for="triple">' + t("Menschen mit allen drei Wegen", "People with all three routes") +
    ' &nbsp; <output id="tr"></output></label><input id="triple" type="range" min="' + lo + '" max="' + hi + '" value="' +
    lo + '"' + (lo === hi ? " disabled" : "") + '><p id="one" aria-live="polite"></p><p class="sub">' +
    t("Wenn nur A, B oder C entfällt, bleiben jeweils so viele Menschen ganz ohne Weg · ",
      "People left without a route if A, B or C alone is removed, respectively · ") + loss.map(x => fmt(x)).join(" / ") + "</p>";
  function show() {
    const v = +$("triple").value;
    $("tr").textContent = fmt(v);
    $("one").textContent = t("Ohne Weg · ","No route · ") + fmt(offset - v) + t(". Mit Reserve · ",". With a backup · ") + fmt(pairs - 2 * v) + ".";
  }
  $("triple").oninput = show;
  show();
}
function example(a) {a.forEach((x,i) => $("in" + i).value = x); renderBounds();}
$("entry").oninput = renderBounds;
$("example").onclick = () => example([4,2,2,2,1,1,1]);
$("example2").onclick = () => example([100,50,45,43,23,22,18]);
$("example").click();

let service = 1, day = 5, slot = 5;
const days = t(["Mo","Di","Mi","Do","Fr","Sa","So"], ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]);
function timetable() {
  buttons("[data-b]", service);
  let html = "<div></div>" + days.map(name => "<small>" + name + "</small>").join("");
  for (let u = 0; u < 9; u++) {
    html += "<small>" + (u + 10) + ":00</small>";
    for (let d = 0; d < 7; d++) {
      const n = availability(d, u).filter(x => x > service).length;
      html += '<button aria-pressed="' + (day === d && slot === u) + '" aria-label="' + days[d] + " " + (10 + u) + ":00, " +
        n + t(" Standorte"," branches") + '" class="' + (n ? "" : "empty") + '" data-slot="' + (d * 10 + u) + '">' + n + "</button>";
    }
  }
  $("woche").innerHTML = html;
  document.querySelectorAll("[data-slot]").forEach(b => b.onclick = () => {
    day = Math.floor(+b.dataset.slot / 10); slot = +b.dataset.slot % 10;
    timetable();
    $("woche").querySelector('[aria-pressed="true"]').focus({preventScroll:true});
  });
  const selected = availability(day, slot);
  const names = t(["geschlossen","geöffnet, servicefrei","geöffnet, Service möglich"],
    ["closed","open, no service","open, service possible"]);
  $("stelle").innerHTML = '<div class="tag">' + (service ? t("Anmeldung","Registration") : t("Geöffnet","Open")) +
    " · " + days[day] + " " + (slot + 10) + ":00–" + (slot + 11) + ":00</div><h3 class=\"mt\">" +
    selected.filter(x => x > service).length + t(" von 4 Häusern"," of 4 branches") + "</h3>" +
    branches.map((name,i) => "<p>" + name + '<br><span class="' + (selected[i] > service ? "positive" : "num") +
      ' sub">' + names[selected[i]] + "</span></p>").join("");
}
document.querySelectorAll("[data-b]").forEach(b => b.onclick = () => {service = +b.dataset.b; timetable();});
timetable();

function book(ordered) {
  $("recent").setAttribute("aria-pressed", !ordered);
  $("newer").setAttribute("aria-pressed", ordered);
  let last = 0, active = false;
  const history = [];
  for (const [rev, status, action] of [[1,true,t("Buchung","Booking")],[2,false,t("Rücktritt","Cancellation")],
    [1,true,t("Alte Bestätigung","Old confirmation")]]) {
    const accepted = !ordered || rev > last;
    if (accepted) {last = rev; active = status;}
    history.push("<li>" + action + " · " + rev + " → " + (accepted ? "" : t("ignoriert · ","ignored · ")) +
      (active ? t("gebucht","booked") : t("zurückgetreten","cancelled")) + "</li>");
  }
  $("book").innerHTML = "<ol>" + history.join("") + '</ol><div class="' + (active ? "num" : "positive") + '">' +
    (active ? t("Der Rücktritt ist verloren.","The cancellation was undone.") :
      t("Der Rücktritt bleibt wirksam.","The cancellation stands.")) + "</div>";
}
$("recent").onclick = () => book(false);
$("newer").onclick = () => book(true);
book(false);
document.querySelectorAll("[data-filter]").forEach(b => b.onclick = () => {
  const k = +b.dataset.filter;
  buttons("[data-filter]", k + 1);
  document.querySelectorAll(".chapter").forEach((a,i) => a.hidden = k !== -1 && Math.floor(i / 5) !== k);
});
function openTarget() {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.matches(".proof, .chapter, details[data-trial]")) {
    if (target.hidden) document.querySelector('[data-filter="-1"]').click();
    target.open = true;
    target.scrollIntoView({block:"start"});
  }
}
window.addEventListener("hashchange", openTarget);
openTarget();
document.documentElement.classList.add("ready");
