import test from "node:test";
import assert from "node:assert/strict";
import {growthAt} from "../src/lib/growth.mjs";
import {firstAnswer} from "../src/lib/first-answer.mjs";

test("the three laws agree to first order, but diverge under different feedback", () => {
  assert.deepEqual(growthAt(0), [1,1,1]);
  const dt = 1e-6;
  for (const value of growthAt(dt)) assert.ok(Math.abs((value - 1) / dt - 1) < 2e-6);
  for (let i=1;i<=150;i++) {
    const t = i/100;
    const [saturated, exponential, quadratic] = growthAt(t);
    assert.ok(Math.abs(saturated - 2 / (1 + Math.exp(-2*t))) < 1e-12);
    assert.ok(saturated < 2 && saturated < exponential && Number.isFinite(exponential));
    if (t >= 1) assert.equal(quadratic, null);
    else assert.ok(quadratic > exponential && Math.abs(1 / quadratic - (1-t)) < 1e-12);
  }
  assert.equal(growthAt(0.75)[2],4);
  assert.equal(Math.round(growthAt(0.99)[2]),100);
  assert.equal(growthAt(1)[1],Math.E);
  for (const invalid of [-1,NaN,Infinity]) assert.throws(() => growthAt(invalid), RangeError);
});

test("questions about technological singularity open the comparison without predicting a date", () => {
  for (const [lang, text] of [["de","Erschaffe Singularität!"],["de","Was ist die technologische Singularität?"],["en","What is the technological singularity?"]]) {
    const response = firstAnswer(text,lang);
    assert.equal(response.href, "/Vera/"+lang+"/synthetische-neurologie/#singularitaet");
    assert.match(response.answer, /offen|open question/);
  }
  assert.equal(firstAnswer("Erschaffe Singularität! Wie viel kostet das?","de").kind,"unknown");
});
