import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { readCards, readingPath, render } from '../encyclopedia-universalis/lesepfad.mjs';

const cards = readCards();
const index = readFileSync(new URL('../encyclopedia-universalis/README.md', import.meta.url), 'utf8');

function rows(id) {
  const table = cards.get(id).text.split('\n').filter(line => line.startsWith('|'));
  assert.ok(table.length > 2, id);
  return table.slice(2).map(row => row.split('|').slice(1, -1).map(cell => cell.trim()));
}

test('every card has a trial, counterexample, limit, source and reachable prerequisites', () => {
  assert.ok(cards.size >= 25);
  for (const card of cards.values()) {
    for (const field of ['Probe.', 'Gegenprobe.', 'Grenze.']) {
      assert.ok(card.text.includes('\n**' + field + '** '), card.link + ' ' + field);
    }
    assert.match(card.text, /^\*\*Quelle\*\* .*\]\((https:\/\/|\.\.\/docs\/)/m, card.link);
    const path = readingPath(cards, card.title);
    const visited = new Set();
    for (const current of path) {
      for (const ref of current.needs) assert.ok(visited.has(ref), ref);
      assert.ok(!visited.has(current.link));
      visited.add(current.link);
    }
    assert.equal(path.at(-1), card);
    const book = render(path);
    for (const [, target] of book.matchAll(/\]\(([^)]+)\)/g)) {
      if (target.startsWith('https://')) continue;
      assert.ok(path.some(c => target === '#' + c.id), target);
    }
  }
  assert.equal(readingPath(cards).length, cards.size);
});

test('one shared foundation, no circular explanations or silent fallback to the full book', () => {
  const path = readingPath(cards, 'Nachricht').map(c => c.title);
  assert.equal(path.filter(t => t === 'Zeichen').length, 1);
  assert.ok(path.includes('Messen') && path.includes('Binärzahlen'));
  assert.ok(!path.includes('Flechten'));
  assert.throws(() => readingPath(cards, 'Unbekanntes Ziel'), /Unbekannte Karte/);
  const cyclic = new Map(cards);
  cyclic.set('zeichen', { ...cards.get('zeichen'), needs: ['rechner.md#nachricht'] });
  assert.throws(() => readingPath(cyclic), /Kreis/);
});

test('the first workshop exercise and the message table agree on both failures', () => {
  const examples = rows('nachricht');
  assert.equal(examples.length, 3);
  for (const [i, [, bits, check, count, result]] of examples.entries()) {
    const word = bits + check;
    assert.match(word, /^[01]{5}$/);
    assert.ok(index.includes('| ' + word + ' |'));
    assert.equal([...word].filter((b, j) => b !== '11011'[j]).length, i);
    const ones = [...word].filter(b => b === '1').length;
    assert.equal(ones, Number(count));
    assert.equal(result, ones % 2 ? 'Fehler erkannt' : parseInt(bits, 2) + ' K, unauffällig');
  }
});

test('binary place values, the carry bit and both switch arrangements', () => {
  for (const [, a, b, c, d, total] of rows('binärzahlen')) {
    assert.equal(parseInt(a + b + c + d, 2), Number(total));
  }
  for (const id of ['addition', 'schalten']) {
    const cases = rows(id);
    assert.equal(cases.length, 4);
    for (const [i, row] of cases.entries()) {
      const a = i >> 1, b = i & 1;
      const expected = id === 'addition'
        ? [a, b, a & b, a ^ b, (a + b).toString(2).padStart(2, '0')].map(String)
        : [a, b, a & b, a | b].map(v => v ? 'ja' : 'nein');
      assert.deepEqual(row, expected);
    }
  }
});

test('sorting preserves duplicates and removes exactly one minimum per step', () => {
  const values = s => s === 'leer' ? [] : s.split(', ').map(Number);
  const [start, ...steps] = rows('sortieren');
  const rest = values(start[2]), sorted = [];
  for (const [, left, right] of steps) {
    sorted.push(...rest.splice(rest.indexOf(Math.min(...rest)), 1));
    assert.deepEqual(values(left), sorted);
    assert.deepEqual(values(right), rest);
  }
  assert.equal(rest.length, 0);
});

test('a reservation affects available stock only once', () => {
  const [start, crop, used, lost, stored, reserved, free] =
    rows('vorrat')[0].map(cell => parseInt(cell.replace('−', '-'), 10));
  assert.equal(start + crop + used + lost, stored);
  assert.equal(stored - reserved, free);
});
