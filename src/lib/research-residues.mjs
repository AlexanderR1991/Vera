// Ordinary Collatz steps. Stop at the first strict drop or after eight steps.
// Keep the coefficients of a*k+b exact, without choosing a sample k.
export function residueTrace(r) {
  if (!Number.isInteger(r) || r < 0 || r >= 32) throw new RangeError('Expected a residue from 0 to 31.');
  // The smallest eligible representatives of classes 0 and 1 are 32 and 33.
  const start = r < 2 ? r + 32 : r;
  let a = 32, b = start;
  const terms = [{a, b}];
  for (let step = 1; step <= 8; step++) {
    // All k >= 0 take the same branch exactly when a is even.
    if (a % 2 !== 0) throw new Error('Split the class before choosing the next branch.');
    [a, b] = b % 2 === 0 ? [a / 2, b / 2] : [3 * a, 3 * b + 1];
    terms.push({a, b});
    // Sign of (a - 32)*k + (b - start) for every nonnegative k.
    if (a <= 32 && b < start) return {r, terms, drop: step};
    if (a < 32 || b < start) throw new Error('The comparison depends on k.');
  }
  return {r, terms, drop: null};
}

export const residueClasses = Array.from({length: 32}, (_, r) => residueTrace(r));
