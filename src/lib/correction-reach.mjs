// Two searches of the same, known set of affected passages. Each search
// counts a given passage at most once. Counts describe discovery, not repair.
export function reachBounds(n, title, link) {
  if (![n, title, link].every(k => Number.isSafeInteger(k) && k >= 0 && k <= n)) {
    throw new RangeError('Expected whole counts between zero and the inventory size.');
  }
  // Subtract before adding to stay exact up to Number.MAX_SAFE_INTEGER.
  return {
    minBoth: Math.max(0, link - (n - title)),
    maxBoth: Math.min(title, link),
    minMissed: Math.max(0, n - title - link),
    maxMissed: n - Math.max(title, link),
  };
}

// Construct one possible arrangement for display, not a reconstruction of IDs.
export function correctionReach(n, title, link, both) {
  const { minBoth, maxBoth } = reachBounds(n, title, link);
  if (!Number.isSafeInteger(both) || both < minBoth || both > maxBoth) {
    throw new RangeError('Impossible overlap for these two searches.');
  }
  if (n > 10000) throw new RangeError('Use reachBounds for inventories above 10,000.');
  const titleOnly = title - both;
  const linkOnly = link - both;
  const missed = n - title - linkOnly;
  const slots = [
    ...Array(both).fill('both'),
    ...Array(titleOnly).fill('title'),
    ...Array(linkOnly).fill('link'),
    ...Array(missed).fill('missed'),
  ];
  return { titleOnly, linkOnly, both, missed, slots };
}
