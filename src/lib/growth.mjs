// Three solutions with the same initial value and slope. The last solution
// stops at its first pole. Do not plot the algebraic branch beyond it.
export function growthAt(t) {
  if (!Number.isFinite(t) || t < 0) throw new RangeError("Expected a finite nonnegative time");
  return [1 + Math.tanh(t), Math.exp(t), t < 1 ? 1 / (1 - t) : null];
}

export const initialTime = 0.75;
export const xAt = t => 32 + 300 * t;
export const yAt = value => 235 - 40 * value;
