import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { assessPilot, drawPlan } from '../scripts/einwand-studie.mjs';

const cli = fileURLToPath(new URL('../scripts/einwand-studie.mjs', import.meta.url));
const run = (args, input = '') => spawnSync(process.execPath, [cli, ...args], { input, encoding: 'utf8' });
const cell = (traced, missing = 0) => ({ traced, echo: 0, miss: 10 - traced - missing, missing });
const pilot = (plain, vera) => ({
  stop: false, single: { plain, vera }, repeated: { plain: cell(8), vera: cell(10) },
});

test('draw conceals no extra arms and assigns exactly ten per cell', () => {
  const plan = drawPlan();
  assert.equal(plan.length, 40);
  for (const context of ['single', 'repeated']) for (const arm of ['plain', 'vera']) {
    assert.equal(plan.filter(item => item.context === context && item.arm === arm).length, 10);
  }
});

test('the published synthetic example fails despite a robust pooled gain', () => {
  const { source, status, extraTraces, counts } = JSON.parse(run([]).stdout);
  assert.equal(source, 'synthetic');
  assert.equal(status, 'below-target');
  assert.deepEqual(extraTraces, {
    single: { min: -3, max: -1 }, repeated: { min: 6, max: 7 }, pooled: { min: 3, max: 6 },
  });
  const figure = readFileSync(new URL('../docs/einwand-studie.md', import.meta.url), 'utf8');
  for (const context of [counts.single, counts.repeated]) {
    const glyphs = c => '●'.repeat(c.traced) + '○'.repeat(c.echo) + '×'.repeat(c.miss) + '?'.repeat(c.missing);
    assert.ok(figure.includes([glyphs(context.plain), glyphs(context.vera)].join(' | ')));
  }
  const result = JSON.parse(run(['--stdin'], JSON.stringify(counts)).stdout);
  assert.equal(result.source, 'unverified-input');
  assert.deepEqual(result.extraTraces, extraTraces);
});

test('every feasible missing-data split agrees with enumerating all completions', () => {
  const cells = [];
  for (let t = 0; t <= 10; t++) for (let m = 0; m <= 10 - t; m++) cells.push(cell(t, m));
  for (const plain of cells) for (const vera of cells) {
    const changes = [];
    for (let a = 0; a <= plain.missing; a++) for (let b = 0; b <= vera.missing; b++) {
      changes.push((vera.traced + b) - (plain.traced + a));
    }
    const result = assessPilot(pilot(plain, vera));
    assert.deepEqual(result.extraTraces.single, { min: Math.min(...changes), max: Math.max(...changes) });
    assert.equal(result.status, changes.every(n => n >= 2) ? 'retest'
      : changes.every(n => n < 2) ? 'below-target' : 'inconclusive');
  }
});

test('stopping needs no data, and an echo alone cannot qualify', () => {
  assert.deepEqual(assessPilot({ stop: true }), { status: 'stop' });
  assert.equal(assessPilot(pilot(cell(0), { ...cell(0), echo: 10, miss: 0 })).status, 'below-target');
  assert.equal(assessPilot(pilot(cell(0, 10), cell(0, 10))).status, 'inconclusive');
});

test('silent omissions, malformed counts or additional data cannot enter a report', () => {
  for (const bad of [null, {}, cell(-1), cell(1.5), cell('2'), { ...cell(4), miss: 5 }, { ...cell(4), text: 'private' }]) {
    assert.throws(() => assessPilot(pilot(cell(3), bad)));
  }
  assert.throws(() => assessPilot({ ...pilot(cell(2), cell(3)), stop: null }));
  assert.throws(() => assessPilot({ stop: true, plain: cell(2) }));
  const twoStopFlags = '{"stop":true,' + JSON.stringify(pilot(cell(0), cell(10))).slice(1);
  assert.equal(run(['--stdin'], twoStopFlags).status, 1);
  for (const input of ['private', '{"private":true}']) {
    const failure = run(['--stdin'], input);
    assert.equal(failure.status, 1);
    assert.doesNotMatch(failure.stderr + failure.stdout, /private/);
  }
});
