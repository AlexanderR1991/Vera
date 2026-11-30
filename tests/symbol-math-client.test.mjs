import test from 'node:test';
import assert from 'node:assert/strict';
import {initSymbolMathLab} from '../src/client/symbol-math-lab.mjs';

test('the lab distinguishes a rounded upper tail from an exact one', () => {
  for (const lang of ['de', 'en']) {
    const nodes = new Map();
    const root = {
      dataset: {lang},
      querySelector(selector) {
        if (!nodes.has(selector)) nodes.set(selector, new EventTarget());
        return nodes.get(selector);
      },
      querySelectorAll: () => [],
    };
    const fields = Object.fromEntries(['n', 'k', 'p0', 'm'].map(key => [key, new EventTarget()]));
    fields.p0.valueAsNumber = 0.5;
    fields.p0.setCustomValidity = message => { fields.p0.validationMessage = message; };
    const form = root.querySelector('[data-statistics]');
    form.elements = {namedItem: key => fields[key]};
    form.checkValidity = () => !fields.p0.validationMessage;
    const previousDocument = globalThis.document;
    globalThis.document = {querySelector: () => root};
    try {
      initSymbolMathLab();
    } finally {
      if (previousDocument === undefined) delete globalThis.document;
      else globalThis.document = previousDocument;
    }
    for (const [n, k, m, raw, adjusted] of [
      [21, 1, 1, '≈ 1', '≈ 1'],
      [54, 1, 2, '≈ 1', '1'],
      [21, 0, 1, '1', '1'],
      [20, 1, 2, lang === 'de' ? '0,999999' : '0.999999', '1'],
    ]) {
      const values = {n, k, p0: 0.5, m};
      for (const [key, value] of Object.entries(values)) fields[key].valueAsNumber = value;
      form.dispatchEvent(new Event('submit', {cancelable: true}));
      assert.equal(root.querySelector('[data-stat-result]').hidden, false);
      assert.equal(root.querySelector('[data-tail]').textContent, raw);
      assert.equal(root.querySelector('[data-adjusted]').textContent, adjusted);
    }
  }
});
