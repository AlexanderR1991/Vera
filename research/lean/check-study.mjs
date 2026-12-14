// Compare the executable Lean definitions to the local study evaluator.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { assessPilot } from '../../scripts/einwand-studie.mjs';

const cwd = new URL('./', import.meta.url);
execFileSync('lake', ['build', 'VeraMath.ObjectionStudy'], { cwd });
const input = `import VeraMath.ObjectionStudy
open VeraMath.ObjectionStudy
#eval show IO Unit from do
  for a in [0:11] do
    for x in [0:11] do
      if ha : a + x ≤ 10 then
        for b in [0:11] do
          for y in [0:11] do
            if hb : b + y ≤ 10 then
              let r : Row 10 := ⟨⟨a, x, ha⟩, ⟨b, y, hb⟩⟩
              IO.println s!"{a},{x},{b},{y},{r.low},{r.high}"`;
const out = execFileSync('lake', ['env', 'lean', '--stdin'], { cwd, input, encoding: 'utf8' });
const cell = (traced, missing) => ({ traced, missing, echo: 0, miss: 10 - traced - missing });
const fixed = { plain: cell(8, 0), vera: cell(10, 0) };
const checked = new Set();
for (const row of out.trim().split(/\r?\n/)) {
  const [a, x, b, y, min, max] = row.split(',').map(Number);
  const varying = { plain: cell(a, x), vera: cell(b, y) };
  for (const context of ['single', 'repeated']) {
    const report = assessPilot({ stop: false, single: fixed, repeated: fixed, [context]: varying });
    assert.deepEqual(report.extraTraces[context], { min, max });
    assert.equal(report.status, min >= 2 ? 'retest' : max < 2 ? 'below-target' : 'inconclusive');
  }
  checked.add([a, x, b, y].join(','));
}
assert.equal(checked.size, 66 ** 2);
console.log(`${checked.size} synthetic summaries checked in each context. Other context fixed at +2.`);
