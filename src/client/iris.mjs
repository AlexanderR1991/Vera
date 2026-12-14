import { WaveRing, contour, count, turn } from "../lib/iris-wave.mjs";

const { sin, cos, abs, min, max, floor, hypot } = Math;
const side = 600, half = side / 2;
const palette = ["#cebdff","#95cfff","#91f6db","#e9f7bb","#ffd6b0","#eeb6ff","#fafcff","#ff7950"];
const glyphs = ".:;=/<>~*?01+-";
const signIndex = glyphs.indexOf("+");
const cell = 36;
const goldenAngle = Math.PI * (3 - Math.sqrt(5));

// Rasterise the character set only when setting up the field, not on every frame.
function makeAtlas() {
  const atlas = document.createElement("canvas");
  atlas.width = glyphs.length * cell;
  atlas.height = palette.length * cell;
  const pen = atlas.getContext("2d");
  if (!pen) return null;
  pen.font = "600 29px monospace";
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  palette.forEach((color, y) => {
    pen.fillStyle = color;
    for (let x = 0; x < glyphs.length; x++) {
      pen.fillText(glyphs[x], (x + .5) * cell, (y + .52) * cell);
    }
  });
  return atlas;
}

function populate(n) {
  // Stable placement keeps the weave continuous when resizing or resuming.
  let seed = 41;
  const random = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
  return Array.from({length:n}, (_, i) => ({
    u:random() * turn, v:random() * turn,
    speed:(.23 + random() * .24) * (i % 3 ? 1 : -1),
    spread:random() ** 3, size:random(), light:random(),
    code:floor(random() * signIndex),
    dx:0, dy:0, vx:0, vy:0, hot:0
  }));
}

function createScene(ctx, atlas) {
  const ring = new WaveRing();
  const outer = new Float32Array(count + 1);
  const wave = new Float32Array(count + 1);
  const particles = populate(2160);
  let time = 0;
  let width = 0;
  let wakeX = 0, wakeY = 0, dragX = 0, dragY = 0;
  let tracking = false;

  // The field lines are loops around the cross-section of a torus.
  // Interpolate the same ring for filaments, characters and signs.
  let x, y, angle, displacement;
  function locate(u, h, sweep, spread) {
    angle = u + sweep + .36 * h;
    const index = ((angle / turn + 2) % 1) * count;
    const i = floor(index), fraction = index - i;
    const extent = outer[i] + fraction * (outer[i + 1] - outer[i]);
    displacement = wave[i] + fraction * (wave[i + 1] - wave[i]);
    const r = 89 + h * (extent - 89 + spread) + (.16 + .84 * h) * displacement;
    x = r * cos(angle);
    y = r * sin(angle);
  }

  function filaments(pointer) {
    const strands = width < 400 ? 116 : 176;
    const samples = 60;
    ctx.lineWidth = .96;
    for (let i = 0; i < strands; i++) {
      const u = i * turn / strands + .005 * sin(i * 44.6);
      const twist = .48 + .16 * sin(2*u + .24*time) + .085 * cos(5*u - .26*time);
      const spread = 12 * sin(13*u + .38*time) + 8 * sin(i * 12.1);
      const tint = floor(3 + 2.98 * sin(3*u + .18*time));
      ctx.strokeStyle = palette[tint];
      ctx.globalAlpha = (.125 + .20 * (.5 + .5 * cos(7*u - .6*time))) * (i % 6 === 0 ? 1.48 : 1);
      ctx.beginPath();
      for (let j = 0; j < samples; j++) {
        const v = turn * j / samples;
        const h = (1 - cos(v)) * .5;
        locate(u, h, twist * sin(v), spread + 10 * sin(3*v + 2*u + .4*time));
        // The braid bends under a moving pointer, while the central mark stays fixed.
        if (pointer) {
          const dx = x - wakeX, dy = y - wakeY;
          const weight = h * max(0, 1 - (dx*dx + dy*dy) / 15200) ** 2;
          x += weight * dragX;
          y += weight * dragY;
        }
        if (j === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    }
  }

  function glyph(column, row, px, py, size, alpha) {
    ctx.globalAlpha = min(1, alpha);
    ctx.drawImage(atlas, column * cell, row * cell, cell, cell,
      px - size/2, py - size/2, size, size);
  }

  function letters(dt, pointer) {
    const small = width < 400;
    const total = small ? 1140 : particles.length;
    const damping = Math.exp(-10 * dt), cool = Math.exp(-3.35 * dt);
    for (let i = 0; i < total; i++) {
      const p = particles[i];
      const u = p.u + time * .035;
      const v = p.v + time * p.speed;
      const twist = .48 + .16 * sin(2*u + .24*time) + .085 * cos(5*u - .26*time);
      const h = .07 + .93 * (.5 - .5 * cos(v));
      locate(u, h, twist * sin(v), 10*sin(3*v + 2*u + .4*time) + 46*p.spread - 10);

      // Each character has its own inertia. A passing pointer draws a local
      // bundle out of the weave, then the restoring spring lets it settle.
      let fx = -62 * p.dx, fy = -62 * p.dy;
      if (pointer) {
        const dx = pointer.x - x - p.dx, dy = pointer.y - y - p.dy;
        const influence = max(0, 1 - (dx*dx + dy*dy) / 9400);
        // Different orbital phases keep the moving letters readable at rest.
        const orbit = i * goldenAngle + 1.55*time;
        const radius = 24 + 44 * Math.sqrt(p.spread);
        const pull = influence * influence * (90 + 145 * p.light);
        fx += pull * (dx + radius*cos(orbit));
        fy += pull * (dy + radius*sin(orbit));
        p.hot = max(p.hot, influence);
      }
      p.vx = (p.vx + fx * dt) * damping;
      p.vy = (p.vy + fy * dt) * damping;
      p.dx += p.vx * dt;
      p.dy += p.vy * dt;
      p.hot *= cool;
      const px = x + p.dx, py = y + p.dy;
      const radius = hypot(px, py);
      if (radius < 76 || radius >= 299) continue;
      const edge = min(1, (299-radius)/39, (radius-76)/15);
      const pulse = min(1, abs(displacement) * .055);
      const light = (.22 + .76*p.light**2) * (.76 + .24*sin(v + p.u)) + p.hot*.18 + pulse*.2;
      const size = (6.5 + 9.5*p.size**2 + 2*p.hot + 1.8*pulse) * (small ? 1.3 : 1);
      const sign = pulse > .37 && p.light > .48;
      const code = sign ? signIndex + (displacement < 0 ? 1 : 0) : p.code;
      const color = floor(3 + 2.98 * sin(3*angle + .18*time));
      const row = p.hot > .45 && p.light < .74 ? 7 : sign ? (displacement > 0 ? 4 : 1) : p.light > .83 ? 6 : color;
      glyph(code, row, px, py, size, edge * light);
    }
  }

  return {
    resize(cssWidth, scale) {
      width = cssWidth;
      const pixels = min(1350, Math.round(width * scale));
      ctx.canvas.width = pixels;
      ctx.canvas.height = pixels;
      ctx.setTransform(pixels / side, 0, 0, pixels / side, pixels/2, pixels/2);
      ctx.globalCompositeOperation = "lighter";
    },
    kick(angle, strength) { ring.excite(angle, strength); },
    draw(dt, pointer) {
      time += dt;
      ring.advance(dt);
      for (let i = 0; i < count; i++) {
        outer[i] = contour(i * turn / count, time);
        wave[i] = 45 * Math.tanh(ring.offset[i] / 45);
      }
      outer[count] = outer[0];
      wave[count] = wave[0];
      ctx.clearRect(-half, -half, side, side);
      if (pointer) {
        const decay = tracking ? Math.exp(-8 * dt) : 0;
        wakeX = pointer.x + (wakeX - pointer.x)*decay;
        wakeY = pointer.y + (wakeY - pointer.y)*decay;
        dragX = pointer.x - wakeX;
        dragY = pointer.y - wakeY;
      }
      tracking = !!pointer;
      filaments(pointer);
      ctx.globalCompositeOperation = "source-over";
      letters(dt, pointer);
      ctx.globalCompositeOperation = "lighter";
    }
  };
}

export function mountIris(host) {
  const canvas = host?.querySelector("canvas");
  const button = host?.querySelector("button");
  if (!canvas || !button) return;
  let scene, frame = 0, previous = 0, active = false;
  let pointer = null, lastKick = null;
  function tick(now) {
    if (!active) return;
    frame = requestAnimationFrame(tick);
    if (previous && now - previous < (pointer && now - pointer.moved < 200 ? 15 : 31)) return;
    const dt = previous ? min(.045, (now - previous) / 1000) : 0;
    previous = now;
    scene.draw(dt, pointer);
  }
  function resize() {
    const width = host.getBoundingClientRect().width;
    if (!scene || width <= 0) return;
    scene.resize(width, min(2, window.devicePixelRatio || 1));
    scene.draw(0, pointer);
  }
  function move(event) {
    if (!active || !event.isPrimary) return;
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * side / rect.width - half;
    const y = (event.clientY - rect.top) * side / rect.height - half;
    const radius = hypot(x, y);
    if (radius > 312) return reset();
    pointer = {x, y, moved:performance.now()};
    if (radius <= 65 || radius >= 277) {
      lastKick = null;
      return;
    }
    // Measure from the last impulse, so small, frequent movements add up.
    const distance = lastKick ? hypot(x - lastKick.x, y - lastKick.y) : 0;
    if (lastKick && (distance < 2 || event.timeStamp - lastKick.at < 85)) return;
    const sense = lastKick && radius < lastKick.radius ? -1 : 1;
    const force = lastKick ? sense * min(250, 58 + distance * 6) : 320;
    scene.kick(Math.atan2(y, x), force);
    lastKick = {x, y, radius, at:event.timeStamp};
  }
  function reset() { pointer = lastKick = null; }
  button.addEventListener("pointermove", move, {passive:true});
  button.addEventListener("pointerdown", move, {passive:true});
  button.addEventListener("pointerleave", reset);
  button.addEventListener("pointercancel", reset);
  button.addEventListener("pointerup", e => { if (e.pointerType !== "mouse") reset(); });
  button.addEventListener("click", event => {
    if (!active) return;
    const box = canvas.getBoundingClientRect();
    const dx = event.clientX - box.left - box.width/2;
    const dy = event.clientY - box.top - box.height/2;
    scene.kick(event.detail && hypot(dx,dy) > 5 ? Math.atan2(dy,dx) : -Math.PI/4, 810);
  });

  function setup() {
    const context = canvas.getContext("2d");
    if (!context) return false;
    const atlas = makeAtlas();
    if (!atlas) return false;
    scene = createScene(context, atlas);
    resize();
    if ("ResizeObserver" in window) new ResizeObserver(resize).observe(host);
    else window.addEventListener("resize", resize);
    return true;
  }
  return (running, reduced, paused) => {
    if (!scene && (!running || !setup())) return;
    host.toggleAttribute("data-live", !reduced);
    button.hidden = reduced || paused;
    if (active === running) return;
    active = running;
    if (running) {
      previous = 0;
      frame = requestAnimationFrame(tick);
    } else {
      reset();
      cancelAnimationFrame(frame);
    }
  };
}
