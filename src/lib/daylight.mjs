// A year in UTC, indexed from zero. Hours describe the Sun's centre
// above an unobstructed geometric horizon, not observed sunshine.
const tau = 2 * Math.PI;
const msDay = 86_400_000;
export const latitudes = [-52, 0, 52, 69];

export function calendar(iso) {
  const year = Number(iso.slice(0, 4));
  const start = Date.UTC(year, 0, 1);
  const days = (Date.UTC(year + 1, 0, 1) - start) / msDay;
  const index = (Date.parse(iso) - start) / msDay;
  if (!Number.isInteger(index) || index < 0 || index >= days ||
      new Date(start + index * msDay).toISOString().slice(0, 10) !== iso)
    throw new RangeError("Expected an ISO calendar date");
  const months = Array.from({length: 12}, (_, m) => (Date.UTC(year, m, 1) - start) / msDay);
  return {year, start, days, index, months};
}

// NOAA fractional-year series evaluated at noon.
// https://gml.noaa.gov/grad/solcalc/solareqns.PDF
export function declination(index, days) {
  const g = tau * index / days;
  return .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g)
    - .006758 * Math.cos(2*g) + .000907 * Math.sin(2*g)
    - .002697 * Math.cos(3*g) + .00148 * Math.sin(3*g);
}

export function hours(latitude, index, days) {
  if (!Number.isFinite(latitude) || Math.abs(latitude) >= 90 ||
      ![365,366].includes(days) || !Number.isInteger(index) || index < 0 || index >= days)
    throw new RangeError("Invalid latitude or day");
  const cosH = -Math.tan(latitude * Math.PI / 180) * Math.tan(declination(index, days));
  return 24 / Math.PI * Math.acos(Math.max(-1, Math.min(1, cosH)));
}

export const point = (index, days, radius) => {
  const angle = tau * index / days;
  return [radius * Math.sin(angle), -radius * Math.cos(angle)].map(x => +x.toFixed(2));
};

export function dayAt(x, y, days) {
  return (Math.round(Math.atan2(x, -y) * days / tau) + days) % days;
}

// Five radial units per hour. All rays begin at the same inner circle.
export function ray(latitude, index, days) {
  const duration = hours(latitude, index, days);
  const edge = 100 + 5 * duration;
  const tip = point(index, days, edge);
  const line = duration === 0 ? "" : "M" + point(index, days, 100) + "L" + tip;
  return {duration, line, tip, marker:"M"+point(index, days, 96)+"L"+point(index, days, 229)};
}

export function yearRing(latitude, days) {
  const spokes = Array.from({length:days}, (_, i) => ray(latitude, i, days));
  return {
    lines:spokes.map(s => s.line).join(""),
    dots:spokes.map(s => "M" + s.tip + "h.01").join("")
  };
}

export function reading(latitude, index, cycle, lang) {
  const s = ray(latitude, index, cycle.days);
  const mins = Math.round(s.duration * 60);
  const date = new Intl.DateTimeFormat(lang === "de" ? "de-DE" : "en-GB",
    {month:"long", day:"numeric", timeZone:"UTC"}).format(cycle.start + index * msDay);
  const duration = Math.floor(mins / 60) + " h " + String(mins % 60).padStart(2,"0") + " min";
  const location = latitude === 0 ? (lang === "de" ? "Äquator" : "Equator") :
    Math.abs(latitude) + "° " + (latitude < 0 ? "S" : "N");
  const name = s.duration === 0 ? (lang === "de" ? "Polarnacht" : "Polar night") :
    s.duration === 24 ? (lang === "de" ? "Polartag" : "Polar day") :
    (lang === "de" ? "Tageslicht" : "Daylight");
  return {...s, name, date, location, duration};
}
