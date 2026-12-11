/** Stipulated examples; these are not measurements of people or society. */
export const groupCases = [
  {id: 'A', people: [true, false]},
  {id: 'B', people: [false, true]},
];
export const payCases = [
  {id: 'A', baseline: [20, 20], deduction: [0, 4], payout: [20, 16]},
  {id: 'B', baseline: [20, 16], deduction: [0, 0], payout: [20, 16]},
];
export const climatePlans = {
  A: {climate: 9, affordability: 4},
  B: {climate: 4, affordability: 9},
};
export const climateWeights = [25, 50, 75];
export function climateScores(weight) {
  if (!climateWeights.includes(weight)) throw new RangeError('Choose a displayed climate weight: 25, 50 or 75.');
  const score = plan => (weight * plan.climate + (100 - weight) * plan.affordability) / 100;
  const A = score(climatePlans.A), B = score(climatePlans.B);
  return {weight, affordabilityWeight: 100 - weight, A, B, leader: A === B ? 'tie' : A > B ? 'A' : 'B'};
}
export const ballotExample = {yes: 90, no: 10, possibleService: [true, false]};
export const candidateOptions = [{id: 'A', cost: 10}, {id: 'B', cost: 20}, {id: 'C', cost: 1}];
export function selectAvailableCandidate(includeAlternative) {
  if (typeof includeAlternative !== 'boolean') throw new TypeError('Candidate inclusion must be a Boolean.');
  const candidates = candidateOptions.slice(0, includeAlternative ? 3 : 2);
  const selected = candidates.reduce((best, item) => item.cost < best.cost ? item : best);
  return {candidates, selected};
}
