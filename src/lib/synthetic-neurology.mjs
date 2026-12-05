// Abstract state machine: one synthetic pulse, no biological units or measurements.
export function signalTrace({feedback = false, inhibition = false} = {}) {
  const values = [3];
  for (let step = 1; step <= 6; step++) {
    const last = values.at(-1);
    values.push(Math.max(0, last - 1 + (feedback && last > 0 ? 1 : 0) - (inhibition ? 1 : 0)));
  }
  return values;
}
