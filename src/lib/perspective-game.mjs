import {twoViews} from "./two-views.mjs";

// Keep the same lettering in every language. Only the top layer can move.
export const model = twoViews("de");
const top = model.sparse.filter(([,y]) => y === 0);
const size = top.length;
const factorial = [1];
for (let i=1; i<=size; i++) factorial.push(i * factorial[i-1]);
export const total = factorial[size];

const isIndex = i => Number.isInteger(i) && i >= 0 && i < size;
function checkOrder(order) {
  if (!Array.isArray(order) || order.length !== size ||
      ![...order].every(isIndex) || new Set(order).size !== size)
    throw new RangeError("Expected a permutation of the top layer's depth indices");
}

// Every possible first depth starts a block of (size - 1)! arrangements.
// Select that block, then repeat with just the unused depths.
export function arrangement(rank) {
  if (!Number.isInteger(rank) || rank < 0 || rank >= total)
    throw new RangeError("Invalid arrangement rank");
  const depths = top.map((_,i) => i);
  const order = [];
  while (depths.length) {
    const block = factorial[depths.length-1];
    order.push(depths.splice(Math.floor(rank / block), 1)[0]);
    rank %= block;
  }
  return order;
}

export function cubesFor(order) {
  checkOrder(order);
  return model.sparse.map(([x,y,z],i) => [x,y,y === 0 ? top[order[i]][2] : z]);
}

export function swap(order,a,b) {
  checkOrder(order);
  if (!isIndex(a) || !isIndex(b)) throw new RangeError("Invalid cube index");
  const result = [...order];
  [result[a],result[b]] = [result[b],result[a]];
  return result;
}

// A cycle of k misplaced depths takes k-1 swaps. One swap can split at
// most one cycle. Fixing the first mismatch always performs such a split.
export function solution(target,current) {
  checkOrder(target);
  checkOrder(current);
  const steps = [];
  for (let i=0; i<size; i++) {
    if (current[i]===target[i]) continue;
    const j = current.indexOf(target[i]);
    steps.push([i,j]);
    current = swap(current,i,j);
  }
  return steps;
}

export function newRound(random=Math.random) {
  function draw(limit) {
    const value = random();
    if (!Number.isFinite(value) || value < 0 || value >= 1)
      throw new RangeError("Expected a random value in [0,1)");
    return Math.floor(value * limit);
  }
  const target = arrangement(draw(total));
  const a = draw(size);
  // Sample from the eight remaining positions, even for a constant random source.
  const b = draw(size-1);
  return {target, current:swap(target,a,b < a ? b : b+1)};
}
