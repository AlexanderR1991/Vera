import test from "node:test";
import assert from "node:assert/strict";
import { chordCircle, chordReading } from "../src/lib/chord-circle.mjs";

test("the open marker starts at 700, the filled marker lands at 200 after one full turn", () => {
  const study = chordCircle(2);
  assert.deepEqual(study.start, [125, -216.51]);
  assert.deepEqual(study.end, [-216.51, 125]);
  assert.deepEqual([study.product, study.turns, study.target], [1400, 1, 200]);
  assert.equal(study.chord, "M125,-216.51L-216.51,125");
  assert.match(chordReading(study, "de").shape, /Herzkurve/);
  assert.match(chordReading(study, "en").shape, /heart-shaped/);
});

test("each rendered chord connects the right pair, omitting only zero-length lines", () => {
  function index(coordinates) {
    const [x, y] = coordinates.split(",").map(Number);
    assert.ok(Math.abs(Math.hypot(x, y) - 250) < .01);
    return (Math.round(Math.atan2(-x, y) * 600 / Math.PI) + 1200) % 1200;
  }
  for (let m = 2; m <= 11; m++) {
    const {paths, target} = chordCircle(m);
    const starts = new Set();
    for (const stroke of paths.join("").split("M").slice(1)) {
      const [from, to] = stroke.split("L").map(index);
      assert.equal(to, (from * m) % 1200);
      assert.notEqual(from, to);
      assert.ok(!starts.has(from));
      starts.add(from);
    }
    for (let k = 0; k < 1200; k++) assert.equal(starts.has(k), k !== (k * m) % 1200);
    assert.equal(target, (700 * m) % 1200);
    assert.ok(target !== 0 && target !== 700, "highlighted markers and zero must remain distinct");
  }
});

test("adding 1200 to any displayed factor preserves all endpoints and adds 700 example turns", () => {
  for (let m = 2; m <= 11; m++) {
    const first = chordCircle(m);
    const second = chordCircle(m + 1200);
    assert.deepEqual(second.paths, first.paths);
    assert.equal(second.chord, first.chord);
    assert.equal(second.turns, first.turns + 700);
    for (const lang of ["de", "en"]) {
      const a = chordReading(first, lang);
      const b = chordReading(second, lang);
      assert.equal(a.shape, b.shape);
      assert.notEqual(a.route, b.route);
      assert.notEqual(a.equation, b.equation);
    }
  }
});

test("reject fractional factors and products outside the exact integer range", () => {
  for (const invalid of [-1, 0, 1, 2.5, NaN, Number.MAX_SAFE_INTEGER]) {
    assert.throws(() => chordCircle(invalid), RangeError);
  }
});
