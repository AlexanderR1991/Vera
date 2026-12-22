import test from 'node:test';
import assert from 'node:assert/strict';
import { bookTrial, bookY, registrations, revisionCounts } from '../src/lib/research-books.mjs';

test('all twelve stock levels agree with the plot, including exact fits', () => {
  assert.deepEqual(revisionCounts(registrations), { changed: 7, visible: 2, hidden: 5 });
  for (let b = 94; b <= 105; b++) {
    const { editions } = bookTrial(b, 'de');
    assert.deepEqual(editions.map(r => r.enough), [b >= 96, b >= 103, b >= 98]);
    for (const { n, enough } of editions) assert.equal(bookY(n) >= bookY(b), enough);
  }
  const de = bookTrial(100, 'de').editions;
  assert.deepEqual(de.map(r => r.answer), ['Ja', 'Nein', 'Ja']);
  assert.deepEqual(de.map(r => r.balance), ['4 übrig', '3 fehlen', '2 übrig']);
  assert.deepEqual(bookTrial(100, 'en').editions.map(r => r.answer), ['Yes', 'No', 'Yes']);
  assert.equal(bookTrial(102, 'de').editions[1].balance, '1 fehlt');
  assert.equal(bookTrial(103, 'en').editions[1].balance, 'Exact fit');
});

test('exhaust all six-version histories and fixed stocks from 0 to 5', () => {
  let pairs = 0, changed = 0, hidden = 0;
  for (let i = 0; i < 6 ** 6; i++) {
    const history = Array.from({ length: 6 }, (_, j) => Math.floor(i / 6 ** j) % 6);
    let flips = 0, visible = 0;
    for (let b = 0; b < 6; b++) {
      const answers = history.map(n => b >= n);
      if (answers.some(a => a !== answers[0])) flips++;
      if (answers[0] !== answers.at(-1)) visible++;
      pairs++;
    }
    assert.deepEqual(revisionCounts(history), { changed: flips, visible, hidden: flips - visible });
    changed += flips;
    hidden += flips - visible;
  }
  assert.deepEqual({ pairs, changed, hidden }, { pairs: 279936, changed: 192250, hidden: 101530 });
});

test('the same range and endpoints do not determine the number of switches', () => {
  const a = [99, 100, 99, 101], b = [99, 101, 100, 101];
  const switches = ns => ns.slice(1).filter((n, i) => (n <= 100) !== (ns[i] <= 100)).length;
  assert.deepEqual(revisionCounts(a), revisionCounts(b));
  assert.deepEqual([switches(a), switches(b)], [1, 3]);
});

test('empty or invalid histories are rejected and one version has no switches', () => {
  for (const input of [[], [0, -1], [1.2], [NaN], ['4'], [2 ** 53]]) {
    assert.throws(() => revisionCounts(input), RangeError);
  }
  assert.deepEqual(revisionCounts([3]), { changed: 0, visible: 0, hidden: 0 });
});
