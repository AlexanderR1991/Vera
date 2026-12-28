// Bit 0 is North, bit 1 South. A set bit means the entrance already works.
// Each service observes only its row or column. Either message may be the only one received.
const bit = (code, index) => 1 << ((code >> index) & 1);
const count = mask => (mask & 1) + ((mask >> 1) & 1);

export function solve(rows, cols, plan, weights) {
  if (![rows, cols].every(n => Number.isInteger(n) && n > 0) || rows + cols > 12 ||
      plan.length !== rows * cols || weights.length !== plan.length ||
      !plan.every(mask => Number.isInteger(mask) && mask >= 0 && mask <= 3) ||
      !weights.every(cost => Number.isInteger(cost) && cost > 0 && cost <= 999))
    throw new RangeError("Invalid door plan");
  const cost = missing => missing.reduce((sum, mask, i) => sum + weights[i] * count(mask), 0);
  const fixed = [1, 2].map(direction => cost(plan.map(mask => direction & ~mask)));
  const base = Math.min(...fixed);
  const single = fixed.indexOf(base) + 1;
  let best = Infinity, routes = 0, add, advice;
  for (let code = 0; code < 2 ** (rows + cols); code++) {
    const rule = Array.from({length: rows + cols}, (_, i) => bit(code, i));
    const missing = plan.map((mask, i) =>
      (rule[Math.floor(i / cols)] | rule[rows + i % cols]) & ~mask);
    const total = cost(missing);
    if (total < best) {
      best = total;
      add = missing;
      advice = rule;
      routes = 0;
    }
    if (total === best) routes++;
  }
  return {best, base, single, add, advice, routes};
}

// Inclusive intersections. The two endpoints are feasible exactly when lo <= hi.
export function bounds([n, a, b, c, ab, ac, bc]) {
  const offset = n - a - b - c + ab + ac + bc;
  const lo = Math.max(0, ab + ac - a, ab + bc - b, ac + bc - c);
  const hi = Math.min(ab, ac, bc, offset);
  return {lo, hi, offset, pairs: ab + ac + bc,
    loss: [n - b - c + bc, n - a - c + ac, n - a - b + ab]};
}

// Regular weekly timetable. 0 closed, 1 open without service, 2 possible service.
// Hours start at 10:00 and end at 19:00. First row is Monday.
export const branches = ["Pablo Neruda", "Wilhelm Liebknecht / Namık Kemal",
  "Friedrich von Raumer", "Else Ury · Pop-Up"];
export const week = [
  ["122222222","222222222","222222222","222222222","222222211","222221111","111111111"],
  ["022222222","022222222","022222222","022222222","022222211","022222111","000000000"],
  ["000222222","000222222","022222200","000222222","022222211","022222000","000000000"],
  ["000222220","222220000","000000000","000222220","002222200","000000000","000000000"]
];
export const availability = (day, slot) => week.map(rows => Number(rows[day][slot]));
