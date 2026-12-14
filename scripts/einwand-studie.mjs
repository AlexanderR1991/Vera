import { randomInt } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

// One fictional hearing per pair. See docs/einwand-studie.md for the two prompts.
const contexts = ['single', 'repeated'];
const arms = ['plain', 'vera'];
const outcomes = ['traced', 'echo', 'miss', 'missing'];
const perCell = 10;
const minimumGain = 2;

export function drawPlan() {
  const plan = contexts.flatMap(context => arms.flatMap(arm =>
    Array.from({ length: perCell }, () => ({ context, arm }))));
  for (let i = plan.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [plan[j], plan[i]] = [plan[i], plan[j]];
  }
  return plan;
}

function checkKeys(object, keys) {
  if (!object || typeof object !== 'object' || Array.isArray(object)
      || keys.length !== Object.keys(object).length || !keys.every(key => Object.hasOwn(object, key))) {
    throw new TypeError('Expected only ' + keys.join(', '));
  }
}

function checkCell(cell) {
  checkKeys(cell, outcomes);
  const values = Object.values(cell);
  if (!values.every(x => Number.isInteger(x) && x >= 0)
      || values.reduce((x, y) => x + y, 0) !== perCell) {
    throw new RangeError('Expected four nonnegative counts totalling ' + perCell);
  }
}

// Extreme assignments of unobserved outcomes, not statistical confidence limits.
function extraTraces({ plain, vera }) {
  const observed = vera.traced - plain.traced;
  return { min: observed - plain.missing, max: observed + vera.missing };
}

export function assessPilot(input) {
  if (input?.stop === true) {
    checkKeys(input, ['stop']);
    return { status: 'stop' };
  }
  checkKeys(input, ['stop', ...contexts]);
  if (input.stop !== false) throw new TypeError('Explicit stop flag required');
  const bounds = {};
  for (const context of contexts) {
    checkKeys(input[context], arms);
    for (const arm of arms) checkCell(input[context][arm]);
    bounds[context] = extraTraces(input[context]);
  }
  const strata = Object.values(bounds);
  const status = strata.some(range => range.max < minimumGain) ? 'below-target'
    : strata.every(range => range.min >= minimumGain) ? 'retest' : 'inconclusive';
  const pooled = {
    min: bounds.single.min + bounds.repeated.min,
    max: bounds.single.max + bounds.repeated.max,
  };
  return { status, perCell, minimumGain, extraTraces: { ...bounds, pooled }, counts: input };
}

const demo = {
  stop: false,
  single: {
    plain: { traced: 7, echo: 1, miss: 1, missing: 1 },
    vera: { traced: 5, echo: 3, miss: 1, missing: 1 },
  },
  repeated: {
    plain: { traced: 3, echo: 3, miss: 3, missing: 1 },
    vera: { traced: 10, echo: 0, miss: 0, missing: 0 },
  },
};

function run(args) {
  if (!args.length) return { source: 'synthetic', ...assessPilot(demo) };
  if (args.length === 1 && args[0] === '--plan') return drawPlan();
  if (args.length === 1 && args[0] === '--stdin') {
    const raw = readFileSync(0, 'utf8');
    const input = JSON.parse(raw);
    const report = assessPilot(input);
    // In this closed schema every colon separates a key from its value:
    // no string values, no colons in keys. Do not lose a stop to duplicate keys.
    if (raw.split(':').length !== JSON.stringify(input).split(':').length) {
      throw new TypeError('Ambiguous input');
    }
    return { source: 'unverified-input', ...report };
  }
  throw new TypeError('Usage: node scripts/einwand-studie.mjs [--plan | --stdin]');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    console.log(JSON.stringify(run(process.argv.slice(2)), null, 2));
  } catch (error) {
    // Do not echo submitted material, including snippets in JSON parse errors.
    console.error(error instanceof SyntaxError ? 'Invalid JSON' : error.message);
    process.exitCode = 1;
  }
}
