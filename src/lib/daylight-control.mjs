import {calendar, dayAt, reading, yearRing} from "./daylight.mjs";

export function initDaylight(root) {
  const {lang, yearStart} = root.dataset;
  const cycle = calendar(yearStart);
  const el = key => root.querySelector(key);
  const slider = el("input");
  const dial = el("[data-calendar]");
  const buttons = [...root.querySelectorAll("[data-lat]")];
  let lat = Number(el('[data-lat][aria-pressed="true"]').dataset.lat);

  function showDay() {
    const view = reading(lat, slider.valueAsNumber, cycle, lang);
    el("[data-date]").textContent = view.date;
    el("[data-phenomenon]").textContent = view.name;
    el("[data-duration]").textContent = view.duration;
    el("[data-place]").textContent = view.location;
    el("[data-ray]").setAttribute("d", view.line);
    el("[data-indicator]").setAttribute("d", view.marker);
    el("[data-tip]").setAttribute("cx", view.tip[0]);
    el("[data-tip]").setAttribute("cy", view.tip[1]);
    slider.setAttribute("aria-valuetext", [view.date, view.location, view.name, view.duration].join(", "));
  }

  for (const button of buttons) {
    button.addEventListener("click", () => {
      lat = Number(button.dataset.lat);
      for (const choice of buttons)
        choice.setAttribute("aria-pressed", String(choice === button));
      const ring = yearRing(lat, cycle.days);
      el("#sy-spokes").setAttribute("d", ring.lines);
      el("[data-tips]").setAttribute("d", ring.dots);
      showDay();
    });
  }
  slider.addEventListener("input", showDay);

  // The range provides full keyboard access. Picking on the chart is optional.
  function pointDay(event) {
    const rect = dial.getBoundingClientRect();
    const x = event.clientX - rect.left - rect.width / 2;
    const y = event.clientY - rect.top - rect.height / 2;
    const radius = Math.hypot(x, y) / rect.width;
    if (radius < .17 || radius > .5) return;
    slider.value = String(dayAt(x, y, cycle.days));
    showDay();
  }
  dial.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    dial.setPointerCapture(event.pointerId);
    pointDay(event);
  });
  dial.addEventListener("pointermove", event => {
    if (event.isPrimary && dial.hasPointerCapture(event.pointerId)) pointDay(event);
  });
  showDay();
  el(".sy-controls").hidden = false;
}
