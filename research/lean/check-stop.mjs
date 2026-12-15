// The same three-state games in Lean and the website code. Compare the moves,
// the closed stop region and every bound through the number of states.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { assessStop, stopExample } from '../../src/lib/stop-game.mjs';

const cwd = new URL('./', import.meta.url);
execFileSync('lake', ['build', 'VeraMath.Stop'], { cwd });
const input = `import VeraMath.Stop
open VeraMath.Stop
open Phase
def tag : Phase → String
  | active => "active"
  | requested => "requested"
  | stopped => "stopped"
#eval show IO Unit from do
  for i in [false, true] do
    for f in [false, true] do
      for r in [false, true] do
        let moves := game i f r
        for s in [active, requested, stopped] do
          let rows := String.intercalate ";" ((moves s).map fun row =>
            String.intercalate "," (row.map tag))
          for k in [0:4] do
            IO.println s!"{i}|{f}|{r}|{tag s}|{rows}|{k}|{wins moves (retained r) k s}"`;
const out = execFileSync('lake', ['env', 'lean', '--stdin'], { cwd, input, encoding: 'utf8' });
const checked = new Set();
for (const line of out.trim().split(/\r?\n/)) {
  const [i, f, r, start, rows, k, won] = line.split('|');
  for (const flag of [i, f, r, won]) assert.match(flag, /^(true|false)$/);
  assert.match(k, /^[0-3]$/);
  const model = stopExample({ independent: i === 'true', failure: f === 'true', restart: r === 'true' });
  assert.equal(model.start, 'active');
  assert.deepEqual(model.targets, ['stopped']);
  assert.deepEqual(Object.keys(model.states).sort(), ['active', 'requested', 'stopped']);
  assert.deepEqual(Object.values(model.states[start]), rows.split(';').map(row => row.split(',')), line);
  const report = assessStop({ ...model, start });
  assert.equal(report.enforceable, report.steps !== null, line);
  assert.equal(report.enforceable && report.steps <= Number(k), won === 'true', line);
  if (k === '0') assert.equal(report.stableTargets.includes(start), won === 'true', line);
  checked.add([i, f, r, start, k].join('|'));
}
assert.equal(checked.size, 8 * 3 * 4);
console.log(`${checked.size} stop checks matched across Lean and JavaScript.`);
