// The circle is periodic. Distances are in the 600-unit drawing, time in seconds.
export const count = 144;
export const turn = 2 * Math.PI;
export const step = 1 / 120;
const speed = 52; // neighbour spacings per second
const damping = 1.65;
const tether = 7;

// The static plate and the live field use the same three travelling harmonics.
// Their amplitudes and directions are visual choices.
export const radius = 230;
export const modes = [
  (angle, phase) => 19 * Math.cos(2 * (angle + phase)),
  (angle, phase) => 23 * Math.cos(3 * (angle - phase) - 1),
  (angle, phase) => 10 * Math.sin(5 * (angle + phase) + .7)
];

export function contour(angle, time) {
  const phase = time * .155;
  return radius + modes[0](angle, phase) + modes[1](angle, phase) + modes[2](angle, phase);
}

export class WaveRing {
  offset = new Float64Array(count);
  velocity = new Float64Array(count);
  remainder = 0;

  // A local, smooth kick, also across the seam between the last and first point.
  excite(angle, strength) {
    const center = count * ((angle / turn) % 1 + 1) % count;
    for (let i = 0; i < count; i++) {
      const d = Math.abs(i - center);
      const distance = Math.min(d, count - d);
      if (distance > 14) continue;
      const impulse = strength * Math.exp(-.5 * (distance / 3.8) ** 2);
      this.velocity[i] = Math.max(-850, Math.min(850, this.velocity[i] + impulse));
    }
  }

  advance(seconds) {
    if (!Number.isFinite(seconds) || seconds <= 0) return;
    this.remainder += seconds;
    const u = this.offset, v = this.velocity;
    // Semi-implicit Euler. Update every velocity before moving any point.
    // speed * step = 0.433..., below the 1D wave propagation limit.
    while (this.remainder + 1e-12 >= step) {
      for (let i = 0; i < count; i++) {
        const laplacian = u[(i + 1) % count] + u[(i + count - 1) % count] - 2 * u[i];
        v[i] += step * (speed * speed * laplacian - damping * v[i] - tether * u[i]);
      }
      for (let i = 0; i < count; i++) u[i] += step * v[i];
      this.remainder -= step;
    }
  }
}
