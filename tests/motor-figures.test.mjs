import test from "node:test";
import assert from "node:assert/strict";
import fixtures from "../public/research/philosophical-motor-examples.v0.json" with {type:"json"};
import { examineDirection } from "../src/lib/philosophical-motor.mjs";

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-12, `${actual} ≠ ${expected}`);

test("SYN-M03-01 · every slider position agrees with the engine and the two plotted endpoints", () => {
  const example = fixtures.cases.find(item => item.id === "SYN-M03-01");
  const profiles = Array.from({length:101}, (_,percent) => ({
    id: String(percent),
    weights: {autonomy:(100-percent)/200, care:(100-percent)/200, resources:percent/100}
  }));
  const {profile_results: rows} = examineDirection({...example, value_profiles:profiles});
  assert.equal(rows.length,101);
  for (const [percent, row] of rows.entries()) {
    // Decimal arithmetic expressed as integer ratios to avoid sharing the implementation.
    close(row.lower, (2500-85*percent)/10000);
    close(row.estimate, (3500-75*percent)/10000);
    close(row.upper, (4500-65*percent)/10000);
    for (const key of ["lower","estimate","upper"]) {
      close(row[key], rows[0][key]*(1-percent/100)+rows[100][key]*(percent/100));
    }
  }
  const [a,b] = examineDirection(example).profile_results;
  for (const key of ["lower","estimate","upper"]) {
    close(a[key],rows[20][key]);
    close(b[key],rows[60][key]);
  }
  assert.ok(rows[29].lower > 0 && rows[30].lower < 0);
  assert.ok(rows[46].estimate > 0 && rows[47].estimate < 0);
  assert.ok(rows[69].upper > 0 && rows[70].upper < 0);
});

test("M-03.2 · the box includes an impossible low when the two effects are coupled", () => {
  // Here x and y are expressed in hundredths. The smallest x and y occur in different pairs.
  const pairs = Array.from({length:101},(_,i) => [i-50,70-i]);
  assert.ok(pairs.every(([x,y]) => (x+y)/2 === 10));
  const minX = Math.min(...pairs.map(([x]) => x));
  const minY = Math.min(...pairs.map(([,y]) => y));
  assert.equal((minX + minY)/2, -40);
  assert.equal(pairs.some(([x,y])=>x===minX && y===minY), false);
  // The engine has marginal bounds only. It cannot infer x + y = 0.2.
  const result = examineDirection({
    ...fixtures.cases[0],
    dimensions:[{id:"x", effects:[-0.5,0,0.5]}, {id:"y",effects:[-0.3,0.2,0.7]}],
    value_profiles:[
      {id:"equal",weights:{x:0.5,y:0.5}},
      {id:"second",weights:{x:0.45,y:0.55}}
    ]
  });
  assert.equal(result.direction,"undetermined");
  close(result.profile_results[0].lower,-0.4);
  close(result.profile_results[0].upper,0.6);
  assert.equal(result.public_score_allowed,false);
});
