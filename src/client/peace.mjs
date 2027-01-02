import {guarantees} from "../lib/peace.mjs";

export function initPeace() {
  const page = document.querySelector("[data-peace]");
  if (!page) return;
  const de = document.documentElement.lang === "de";
  const n = Number(page.dataset.n);
  const votes = page.querySelector("#pc-votes");
  const rounds = page.querySelector("#pc-rounds");
  const rings = page.querySelectorAll(".pc-ring");
  const presets = page.querySelectorAll("[data-set]");
  const write = (selector, value) => { page.querySelector(selector).textContent = value; };

  function updateTime() {
    const t = rounds.valueAsNumber;
    const r = votes.valueAsNumber;
    const {prevent, breach} = guarantees(n,r,t);
    write("[data-rounds]", t);
    write("[data-total]", t + " × " + (n-r+1) + " = " + prevent + (de ? " Nein" : " no"));
    write("[data-once]", breach + (de ? " Ja" : " yes"));
  }

  function update() {
    const r = votes.valueAsNumber;
    const {prevent, breach} = guarantees(n,r,1);
    write("[data-r]", r);
    rings.forEach((ring, i) => {
      const count = i === 0 ? prevent : breach;
      ring.querySelector("[data-count]").textContent = count;
      ring.querySelectorAll("[data-vote]").forEach((dot,j) => {
        dot.setAttribute("fill", j < count ? "currentColor" : "var(--vera-panel)");
      });
    });
    for (const button of presets) {
      button.setAttribute("aria-pressed", String(Number(button.dataset.set) === r));
    }
    const no = prevent === 1 ? "Ein Nein sichert" : prevent + " Nein sichern";
    const yes = breach === 1 ? "Ein Ja genügt" : breach + " Ja genügen";
    const noEN = prevent === 1 ? "One no vote secures" : prevent + " no votes secure";
    const yesEN = breach === 1 ? "One yes is" : breach + " yes votes are";
    write("[data-summary]", de
      ? no + " den Waffenstillstand. " + yes + " für den Bruch."
      : noEN + " the ceasefire. " + yesEN + " enough to break it.");
    updateTime();
  }
  for (const button of presets) {
    button.addEventListener("click", () => {
      votes.value = button.dataset.set;
      update();
    });
  }
  votes.addEventListener("input", update);
  rounds.addEventListener("input", updateTime);
  update();
  for (const block of page.querySelectorAll("[data-pc-controls]")) block.hidden = false;
}
