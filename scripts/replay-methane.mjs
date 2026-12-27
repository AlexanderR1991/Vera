// Offline replay of the DLQ sample week. A quiet window is a test outcome,
// never a safety clearance or evidence that a repair has succeeded.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const origin = Date.parse('2022-05-09T00:00:00Z');
const week = 7 * 24 * 60;

// Only the two input formats used here: no embedded commas or escaped quotes.
function* rows(csv, fields) {
  const lines = csv.trim().split(/\r?\n/);
  const header = lines.shift().replaceAll('"', '').split(',');
  const indices = fields.map(field => header.indexOf(field));
  if (indices.includes(-1)) throw new Error('Missing CSV column: ' + fields.join(', '));
  for (const line of lines) {
    const cells = line.split(',');
    if (cells.length !== header.length) throw new Error('Unexpected CSV row width');
    yield indices.map(i => cells[i].trim().replace(/^"([^"]*)"$/, '$1'));
  }
}

function timestamp(cell) {
  const iso = cell.replace(' ', 'T');
  const ms = Date.parse(iso.endsWith('+00:00') ? iso : iso + 'Z');
  if (!Number.isFinite(ms)) throw new Error('Invalid timestamp: ' + cell);
  return (ms - origin) / 60000;
}

function readReleases(csv) {
  const events = [];
  for (const [id, start, end] of rows(csv, ['tc_ExperimentID', 'tc_ExpStartDatetime', 'tc_ExpEndDatetime'])) {
    const from = timestamp(start);
    const to = timestamp(end);
    if (from >= to) throw new Error('Invalid interval: ' + id);
    if (from >= 0 && to <= week) events.push({ id, from, to });
  }
  events.sort((a, b) => a.from - b.from);
  if (events.some((e, i) => i && e.from < events[i - 1].to)) {
    throw new Error('This replay requires disjoint single-source events');
  }
  return events;
}

function minute(sensors) {
  const present = new Set();
  let peak = -Infinity, name, x = 0, y = 0, winds = 0;
  for (const [sensor, { ppm, speed, degrees }] of sensors) {
    if (Number.isFinite(ppm)) {
      present.add(sensor);
      if (ppm > peak) { peak = ppm; name = sensor; }
    }
    if (Number.isFinite(speed) && Number.isFinite(degrees)) {
      const angle = degrees * Math.PI / 180;
      x += speed * Math.cos(angle);
      y += speed * Math.sin(angle);
      winds++;
    }
  }
  return { present, peak, name, speed: winds ? Math.hypot(x, y) / winds : 0, angle: Math.atan2(y, x) };
}

function readBlocks(csv) {
  const samples = Array.from({ length: week }, () => new Map());
  const fields = ['time', 'name', 'methane', 'wind.speed', 'wind.direction'];
  for (const [time, name, ppm, speed, degrees] of rows(csv, fields)) {
    const t = timestamp(time);
    if (!Number.isInteger(t) || t < 1 || t > week || !name) throw new Error('Unexpected sample: ' + time);
    // Last row wins for a sensor at a given minute. "NA" becomes NaN.
    samples[t - 1].set(name, { ppm: Number(ppm || NaN), speed: Number(speed || NaN), degrees: Number(degrees || NaN) });
  }
  const blocks = [];
  for (let from = 0; from < week; from += 10) {
    // Minute stamps 00:01 through 00:10 belong to the block ending at 00:10.
    const minutes = samples.slice(from, from + 10).map(minute).filter(m => m.present.size >= 4);
    const valid = minutes.length >= 8;
    const signal = valid && minutes.filter(m => m.peak >= 3).length >= 3;
    blocks.push({ from, to: from + 10, minutes, valid, signal });
  }
  return blocks;
}

function comparable(m, ref) {
  return m.present.has(ref.name) && m.speed >= 0.5
    && m.speed >= ref.speed / 2 && m.speed <= ref.speed * 2
    && Math.cos(m.angle - ref.angle) >= Math.cos(Math.PI / 6) - 1e-12;
}

function evaluate(blocks, event, nextStart, length, checkWind) {
  const first = blocks.findIndex(b => b.from >= event.from && b.to <= event.to && b.signal);
  if (first < 0) return 'noSignal';
  const ref = blocks[first].minutes.filter(m => m.peak >= 3 && m.speed >= 0.5)
    .sort((a, b) => b.peak - a.peak)[0];
  if (checkWind && !ref) return 'open';

  // Scan beyond the first signal, including windows wholly before the true end.
  for (let i = first + length; i < blocks.length; i++) {
    const end = blocks[i].to;
    if (end > event.to + 120 || end >= nextStart) break;
    const window = blocks.slice(i + 1 - length, i + 1);
    if (window.some(b => !b.valid || b.signal)) continue;
    if (checkWind && window.flatMap(b => b.minutes).filter(m => comparable(m, ref)).length < 10) continue;
    if (end < event.to) return 'early';
    return end <= event.to + 60 ? 'within60' : 'later';
  }
  return 'open';
}

// The same pass supplies both the published counts and the visual index.
// Store only derived block counts and outcomes, never the sensor series.
export function replay(sensorCSV, releaseCSV, includeIndex = false) {
  const blocks = readBlocks(sensorCSV);
  const events = readReleases(releaseCSV);
  const summary = {};
  const index = includeIndex ? events.map(event => {
    const inside = blocks.filter(b => b.from >= event.from && b.to <= event.to);
    return {
      start: inside[0]?.from ?? null,
      peaks: inside.map(b => b.valid ? b.minutes.filter(m => m.peak >= 3).length : null),
      outcomes: []
    };
  }) : null;
  for (const [rule, length, wind] of [['quiet30', 3, false], ['quiet60', 6, false], ['wind30', 3, true]]) {
    const counts = { early: 0, within60: 0, later: 0, open: 0, noSignal: 0 };
    events.forEach((event, i) => {
      const outcome = evaluate(blocks, event, events[i + 1]?.from ?? Infinity, length, wind);
      counts[outcome]++;
      if (index) index[i].outcomes.push(outcome);
    });
    summary[rule] = counts;
  }
  return { events: events.length, summary, ...(index ? { index } : {}) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const visual = process.argv.length === 5 && process.argv[4] === '--iris';
  if (!visual && process.argv.length !== 4) {
    throw new Error('Usage: node scripts/replay-methane.mjs ADED_data_clean_SAMPLE.csv leak_data.csv [--iris]');
  }
  const result = replay(readFileSync(process.argv[2], 'utf8'), readFileSync(process.argv[3], 'utf8'), visual);
  console.log(visual ? JSON.stringify(result.index) : JSON.stringify(result, null, 2));
}
