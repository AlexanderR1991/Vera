// Circle numbers increase clockwise from six o'clock. One full turn wraps to 0.
export const pointCount = 1200;
export const examplePoint = 700;
export const radius = 250;

function position(index, distance) {
  const angle = 2 * Math.PI * index / pointCount;
  return [-Math.sin(angle), Math.cos(angle)].map(x => +(distance * x).toFixed(2));
}

const points = Array.from({length: pointCount}, (_, index) => position(index, radius));

export function chordCircle(factor) {
  if (!Number.isSafeInteger(factor) || factor < 2 || !Number.isSafeInteger(factor * pointCount)) {
    throw new RangeError("Expected a positive integer factor ≥ 2 with exact products.");
  }
  // Interleave strokes so intersections accumulate light without creating 1200 DOM nodes.
  const paths = Array(80).fill("");
  for (const [index, start] of points.entries()) {
    const end = points[(index * factor) % pointCount];
    if (start !== end) paths[index % paths.length] += `M${start}L${end}`;
  }
  const product = examplePoint * factor;
  const target = product % pointCount;
  return {
    factor, paths, product, target, turns: Math.floor(product / pointCount),
    chord: `M${points[examplePoint]}L${points[target]}`,
    start: points[examplePoint], end: points[target],
    startLabel: position(examplePoint, 302), endLabel: position(target, 302)
  };
}

// Reading for the slider’s ten patterns. For a base factor m in [2,11], the
// continuous family of chords has an envelope (m exp(it) + exp(imt))/(m+1),
// up to rotation. Its derivative vanishes at (m−1)t = π mod 2π. Our finite
// samples suggest those m−1 cusps, without tracing a continuous curve.
export function chordReading({factor, turns, target, product}, lang) {
  const number = new Intl.NumberFormat(lang);
  const cusps = factor % pointCount - 1;
  return {
    equation: `${examplePoint} × ${number.format(factor)} = ${number.format(product)}`,
    route: lang === "de"
      ? `${turns} ${turns === 1 ? "volle Runde" : "volle Runden"} und ${target} Schritte ab 0.`
      : `${turns} full ${turns === 1 ? "turn" : "turns"} and ${target} steps from 0.`,
    shape: lang === "de"
      ? `Wo viele Geraden dicht beieinanderliegen, zeichnet sich ${cusps === 1 ? "eine Herzkurve" : `eine Kurve mit ${cusps} Spitzen`} ab.`
      : `Where the straight lines crowd together, ${cusps === 1 ? "a heart-shaped curve" : `a curve with ${cusps} cusps`} appears.`
  };
}
