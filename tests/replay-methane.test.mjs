import test from 'node:test';
import assert from 'node:assert/strict';
import { replay } from '../scripts/replay-methane.mjs';

function stamp(minute) {
  return new Date(Date.UTC(2022, 4, 9, 0, minute)).toISOString().slice(0, 19).replace('T', ' ');
}

function simulate({ start = 0, end = 50, stop = 70, peaks = 3, skip = () => false,
  wind = t => t <= 10 ? 350 : 10, extra = [], next } = {}) {
  const sensors = ['"time","name","methane","wind.speed","wind.direction"'];
  for (let t = 1; t <= stop; t++) {
    for (const name of ['A', 'B', 'C', 'D', 'E']) {
      if (skip(t, name)) continue;
      const ppm = name === 'A' && t <= peaks ? 3 : 2;
      sensors.push([stamp(t), name, ppm, 1, wind(t, name)].join(','));
    }
  }
  const events = [
    'tc_ExperimentID,tc_ExpStartDatetime,tc_ExpEndDatetime',
    '1,' + stamp(start) + '+00:00,' + stamp(end) + '+00:00',
  ];
  if (next) events.push('2,' + stamp(next) + '+00:00,' + stamp(next + 30) + '+00:00');
  return replay([...sensors, ...extra].join('\n'), events.join('\r\n')).summary;
}

test('quiet windows may close too early, and directions wrap across north', () => {
  const result = simulate();
  assert.equal(result.quiet30.early, 1);
  assert.equal(result.quiet60.within60, 1);
  assert.equal(result.wind30.early, 1);
  assert.equal(simulate({ end: 40 }).quiet30.within60, 1);
});

test('reject partial signal blocks, two peak minutes and duplicate sensor rows', () => {
  assert.equal(simulate({ start: 1 }).quiet30.noSignal, 1);
  assert.equal(simulate({ peaks: 2 }).quiet30.noSignal, 1);
  assert.equal(simulate({ extra: [stamp(3) + ',A,2,1,350'] }).quiet30.noSignal, 1);
});

test('eight valid minutes suffice, seven interrupt the window', () => {
  const missing = count => simulate({ stop: 40, skip: (t, name) =>
    t > 10 && t <= 10 + count && ['D', 'E'].includes(name) });
  assert.equal(missing(2).quiet30.early, 1);
  assert.equal(missing(3).quiet30.open, 1);
});

test('a wind check needs the original sensor, reference wind and ten matches', () => {
  const matches = number => simulate({ skip: (t, name) => name === 'A' && t > 10 + number });
  assert.equal(matches(9).wind30.open, 1);
  assert.equal(matches(10).wind30.early, 1);
  assert.equal(simulate({ wind: () => 'NA' }).wind30.open, 1);
  assert.equal(simulate({ wind: t => t <= 10 ? 0 : 90 }).wind30.open, 1);
});

test('a subsequent release cuts off the search, even if it has no signal', () => {
  const result = simulate({ end: 20, next: 35 });
  assert.equal(result.quiet30.open, 1);
  assert.equal(result.quiet30.noSignal, 1);
});
