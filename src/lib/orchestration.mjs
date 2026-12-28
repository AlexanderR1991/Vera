// Polar coordinates on the page start at noon and increase clockwise.
export function polar(turn, radius) {
  const phase = turn * 2 * Math.PI;
  return [Math.sin(phase) * radius, -Math.cos(phase) * radius];
}

export function repositorySectors(entries) {
  const counts = new Map();
  for (const {path, type} of entries) {
    if (type !== "blob") continue;
    const root = path.includes("/") ? path.split("/")[0] : "";
    counts.set(root, (counts.get(root) ?? 0) + 1);
  }
  const total = [...counts.values()].reduce((a, b) => a + b, 0);
  let offset = 0;
  const sectors = [...counts].sort((a,b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([path, count]) => {
      const start = offset / total;
      offset += count;
      return {path, count, start, end:offset / total};
    });
  return {total, sectors};
}

export const pad = n => String(n).padStart(2, "0");
export const timeUTC = minute => pad(Math.floor(minute / 60)) + ":" + pad(minute % 60);
