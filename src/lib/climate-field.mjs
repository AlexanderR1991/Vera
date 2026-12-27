import {lightGrid, smooth, contours, profile} from "./earth-light.mjs";

function readImage(img) {
  const panel = document.createElement("canvas");
  const w = panel.width = img.naturalWidth;
  const h = panel.height = img.naturalHeight;
  const ctx = panel.getContext("2d", {colorSpace:"srgb"});
  ctx.drawImage(img, 0, 0);
  return lightGrid(ctx.getImageData(0, 0, w, h).data, w, h);
}

function drawField(canvas, img, grid) {
  const ctx = canvas.getContext("2d");
  const {cols, rows, values} = grid;
  ctx.setTransform(canvas.width / cols, 0, 0, canvas.height / rows, 0, 0);
  ctx.fillStyle = "#041012";
  ctx.fillRect(0, 0, cols, rows);
  ctx.globalAlpha = .23;
  ctx.drawImage(img, 0, 0, cols, rows);
  ctx.fillStyle = "#defffb";
  for (let i = 0; i < values.length; i++) {
    // Each luminous speck belongs to a cell. Brighter cells get more ink.
    const light = Math.sqrt(values[i]);
    const side = .24 + .48 * light;
    ctx.globalAlpha = .12 + .8 * light;
    ctx.fillRect(i % cols + (1 - side) / 2, Math.floor(i / cols) + (1 - side) / 2, side, side);
  }
  ctx.globalAlpha = 1;
  const field = smooth(smooth(grid));
  ctx.lineCap = "round";
  for (let k = 1; k < 13; k++) {
    ctx.beginPath();
    contours(field, (k / 13) ** 2, ([x,y],[u,v]) => {
      ctx.moveTo(x, y);
      ctx.lineTo(u, v);
    });
    ctx.lineWidth = k % 3 ? .28 : .48;
    ctx.strokeStyle = k % 3 ? "rgb(211 248 251 / .55)" : "#fff";
    ctx.stroke();
  }
}

export function initField(root) {
  const one = selector => root.querySelector(selector);
  const all = selector => Array.from(root.querySelectorAll(selector));
  const images = all(".cf-plate > img"), choices = all("[data-view]");
  const sets = [images, all(".cf-observe > div"), all("[data-note]"), all(".cf-credit > div")];
  const slider = one("input"), overlay = one(".cf-analysis"), graph = one(".cf-profile");
  const de = document.documentElement.lang === "de";
  const decimal = new Intl.NumberFormat(de ? "de-DE" : "en-GB", {minimumFractionDigits:3, maximumFractionDigits:3});
  let current = 0, grid;

  function update() {
    if (!grid) return;
    const percent = slider.valueAsNumber;
    const {samples, col, mean} = profile(grid, percent);
    const path = "M" + samples.map((v, i) => i + " " + (50 * (1 - v)).toFixed(2)).join("L");
    one("[data-curve]").setAttribute("d", path);
    one("[data-fill]").setAttribute("d", path + "L239 50H0Z");
    one("[data-mean]").textContent = "Ø " + decimal.format(mean);
    overlay.style.setProperty("--cut", percent + "%");
    slider.setAttribute("aria-valuetext", percent + (de ? " % Foto, Spalte " : "% image, column ") + (col + 1)
      + (de ? ", Mittelwert " : ", mean ") + decimal.format(mean));
  }

  function render(i) {
    if (i !== current || !images[i].naturalWidth) return;
    try {
      grid = readImage(images[i]);
      drawField(one("canvas"), images[i], grid);
      update();
      overlay.hidden = graph.hidden = false;
    } catch {
      // Canvas readback can be blocked. Keep the photo, caption, credits and game usable.
      grid = undefined;
      overlay.hidden = graph.hidden = true;
    }
  }

  function select(index) {
    if (current === index) return;
    current = index;
    grid = undefined;
    overlay.hidden = graph.hidden = true;
    for (const list of sets) list.forEach((el, i) => { el.hidden = i !== index; });
    choices.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
    if (images[index].complete) render(index);
  }

  slider.addEventListener("input", update);
  choices.forEach((button, i) => {
    button.addEventListener("click", () => select(i));
    images[i].addEventListener("load", () => render(i), {once:true});
  });
  one(".cf-pick").hidden = false;
  if (images[0].complete) render(0);
}
