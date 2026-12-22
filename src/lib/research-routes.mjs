// The three paths in this six-station example, with times in seconds.
// B must use X, so A can avoid sharing a station only by using Y.
export function routeTrial(secondsAY) {
  if (secondsAY !== 1 && secondsAY !== 2) throw new RangeError('Choose 1 or 2 seconds for A to Y.');
  const times = { AY: secondsAY, YC: 1, AX: 1, XC: 1, BX: 1, XD: 1 };
  const viaY = times.AY + times.YC;
  const viaX = times.AX + times.XC;
  const deliveryB = times.BX + times.XD;
  const extraSeconds = viaY - Math.min(viaX, viaY);
  return { times, viaY, viaX, deliveryB, extraSeconds, disjointShortest: extraSeconds === 0 };
}
