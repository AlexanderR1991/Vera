// Fixed synthetic IDs, no external inputs. Lean tries removing each ID in the
// first row. The site instead intersects the sets. Compare both to deleting
// every affected report for each distinct ID in the entire case.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { oneLoss, traceSources } from '../../src/lib/source-trace.mjs';

const cwd = new URL('./', import.meta.url);
execFileSync('lake', ['build', 'VeraMath.OriginLoss'], { cwd });
const input = `import VeraMath.OriginLoss
open VeraMath.OriginLoss
def printResult (rows : List (Report String)) : IO Unit := do
  let code := String.intercalate "." (rows.map fun r => String.join r.origins)
  IO.println s!"{code}|{robust rows}|{String.join (critical rows)}"
def choices : List (Report String) :=
  [⟨"A", []⟩, ⟨"B", []⟩, ⟨"C", []⟩, ⟨"A", ["B"]⟩, ⟨"A", ["C"]⟩, ⟨"B", ["C"]⟩,
   ⟨"A", ["B", "C"]⟩]
def enumerate : Nat → List (Report String) → IO Unit
  | 0, rows => printResult rows
  | n + 1, rows => do
    printResult rows
    for r in choices do enumerate n (r :: rows)
#eval show IO Unit from do
  enumerate 4 []
  printResult spread
  printResult shared
  printResult [⟨"B", ["A", "B"]⟩, ⟨"A", ["B"]⟩]`;
const out = execFileSync('lake', ['env', 'lean', '--stdin'], { cwd, input, encoding: 'utf8' });
// Give each origin an intermediate record. Each downstream report depends
// on records rather than directly on the origins. Run both polarities.
function checkGraph(rows, roots, expected) {
  const target = { subject: 'X', predicate: 'P', slot: 'S' };
  const nodes = roots.flatMap(id => [{ id, needs: [] }, { id: 'via-' + id, needs: [id] }]);
  const ids = rows.map((row, i) => {
    const id = 'report-' + i;
    nodes.push({ id, needs: [...new Set(row)].map(o => 'via-' + o) });
    return id;
  });
  for (const [polarity, present] of [['supports', 'supported'], ['challenges', 'challenged']]) {
    const notes = ids.map(id => ({ ...target, id, issuer: 'X', polarity }));
    const input = { version: 1, nodes, notes, target };
    const result = traceSources(input);
    assert.deepEqual(result[polarity], expected);
    assert.equal(result.status, rows.length ? present : 'open');
    for (const root of roots) {
      const after = traceSources(input, root);
      assert.equal(after.status, expected.critical.includes(root) ? 'open' : present);
    }
  }
}

const cases = new Map();
for (const line of out.trim().split(/\r?\n/)) {
  const [code, robust, ids] = line.split('|');
  assert.match(robust, /^(true|false)$/);
  const rows = code ? code.split('.').map(row => [...row]) : [];
  const roots = [...new Set(rows.flat())];
  const critical = roots.filter(root => rows.filter(row => !row.includes(root)).length === 0).sort();
  const expected = { robust: rows.length > 0 && !critical.length, critical };
  assert.deepEqual({ robust: robust === 'true', critical: [...ids].sort() }, expected, code);
  assert.deepEqual(oneLoss(rows), expected, code);
  checkGraph(rows, roots, expected);
  assert(!cases.has(code), code);
  cases.set(code, expected);
}

// Require each ordered list separately so omissions cannot hide behind totals.
function check(prefix = []) {
  assert(cases.has(prefix.join('.')));
  if (prefix.length === 4) return;
  for (let mask = 1; mask < 8; mask++) {
    const row = [...'ABC'].filter((_, bit) => mask & (1 << bit)).join('');
    check([...prefix, row]);
  }
}
check();
assert.deepEqual(cases.get('ABCD.AB.AC.BC'), { robust: true, critical: [] });
assert.deepEqual(cases.get('ABCD.AB.AC.AD'), { robust: false, critical: ['A'] });
assert.deepEqual(cases.get('BAB.AB'), { robust: false, critical: ['A', 'B'] });
assert.equal(cases.size, 2801 + 3);
console.log(`${cases.size} synthetic lists matched across Lean, oneLoss, direct removal and both graph polarities.`);
