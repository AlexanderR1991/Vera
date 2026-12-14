// A synthetic inventory of ten affected passages. Bit i means a search found
// passage i. Enumerate the actual sets before comparing any formulas.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { correctionReach, reachBounds } from '../src/lib/correction-reach.mjs';
import { createCorrectionWave } from '../src/lib/correction-wave.mjs';

const n = 10;
const bitCount = Array.from({ length: 2 ** n }, (_, i) => i.toString(2).replaceAll('0', '').length);
const worlds = new Map();
for (const [a, title] of bitCount.entries()) {
  for (const [b, link] of bitCount.entries()) {
    const both = bitCount[a & b];
    const missed = n - bitCount[a | b];
    const key = [title, link, both].join(',');
    if (worlds.has(key)) assert.equal(worlds.get(key), missed);
    worlds.set(key, missed);
  }
}

// Model discovery as two alternative routes to the same review candidate.
// Withdrawing a search must leave candidates found by the other search intact.
function checkWave(slots) {
  const routes = ['title', 'link'];
  const ids = slots.map((_, i) => 'review-' + i);
  const rules = slots.flatMap((slot, i) => routes
    .filter(route => route === slot || slot === 'both')
    .map(route => ({ id: route + i, premises: [route], conclusion: ids[i] })));
  const wave = createCorrectionWave({ rules });
  wave.revise({ addFacts: routes });
  assert.deepEqual(ids.filter(wave.has), ids.filter((_, i) => slots[i] !== 'missed'));
  wave.revise({ removeFacts: ['title'] });
  assert.deepEqual(ids.filter(wave.has), ids.filter((_, i) => ['link', 'both'].includes(slots[i])));
}

const rows = [];
for (let a = 0; a <= n; a++) {
  for (let b = 0; b <= n; b++) {
    const { minBoth, maxBoth, minMissed, maxMissed } = reachBounds(n, a, b);
    for (let d = minBoth; d <= maxBoth; d++) {
      const t = correctionReach(n, a, b, d);
      assert.equal(t.missed, worlds.get([a, b, d].join(',')));
      if (d === minBoth) assert.equal(t.missed, minMissed);
      if (d === maxBoth) assert.equal(t.missed, maxMissed);
      checkWave(t.slots);
      rows.push([a, b, d, t.titleOnly, t.linkOnly, t.both, t.missed].join(','));
    }
  }
}
assert.equal(rows.length, worlds.size);

if (process.argv.includes('--lean')) {
  const cwd = new URL('../research/lean/', import.meta.url);
  execFileSync('lake', ['build', 'VeraMath.CorrectionReach'], { cwd });
  const input = `import VeraMath.CorrectionReach
open VeraMath.CorrectionReach
#eval show IO Unit from do
  for a in [0:11] do
    for b in [0:11] do
      for d in [0:11] do
        let t := arrange 10 a b d
        letI : Decidable (t.fits 10 a b) := by unfold Table.fits; infer_instance
        if t.fits 10 a b then
          IO.println s!"{a},{b},{d},{t.titleOnly},{t.linkOnly},{t.both},{t.missed}"
        else pure ()`;
  const out = execFileSync('lake', ['env', 'lean', '--stdin'], { cwd, input, encoding: 'utf8' });
  assert.deepEqual(out.trim().split(/\r?\n/), rows);
}

console.log(JSON.stringify({
  synthetic: true, passages: n, assignments: bitCount.length ** 2,
  tables: worlds.size, correctionWave: 'matched',
  lean: process.argv.includes('--lean') ? 'matched' : 'skipped',
}));
