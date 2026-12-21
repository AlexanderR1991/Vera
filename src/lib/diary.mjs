// MED-T01. Three invented days. True = harder, false = usual, null = missing.
// This exercise answers a question about a count, never about a person's health.
export function twoDays(entries) {
  const lower = entries.filter(day => day === true).length;
  const upper = lower + entries.filter(day => day === null).length;
  return lower >= 2 ? true : upper < 2 ? false : null;
}

// Each rule has the same limit: one question about the earliest gap.
// Decide using only the visible entries. Never inspect a hidden day here.
export function promptIndex(entries, rule) {
  const gap = entries.indexOf(null);
  if (gap < 0 || rule === "none") return -1;
  if (rule === "first") return gap;
  if (twoDays(entries) !== null) return -1;
  if (rule === "open") return gap;
  if (rule !== "test") throw new Error("Unknown diary rule");
  const mayResolve = [false, true].some(reply => twoDays(entries.with(gap, reply)) !== null);
  return mayResolve ? gap : -1;
}

const patterns = Array.from({length:8}, (_,n) => [1,2,4].map(bit => Boolean(n & bit)));
export function compareDiaries(response = "accurate") {
  if (!["accurate", "missing", "inverted"].includes(response)) throw new Error("Unknown response");
  return ["none", "first", "open", "test"].map(rule => {
    const row = {rule, prompts:0, correct:0, wrong:0, open:0, openYes:0};
    for (const truth of patterns) for (const missing of patterns) {
      const visible = truth.map((value,i) => missing[i] ? null : value);
      const index = promptIndex(visible, rule);
      if (index >= 0) {
        row.prompts++;
        if (response !== "missing") visible[index] = response === "accurate" ? truth[index] : !truth[index];
      }
      const result = twoDays(visible);
      const actual = twoDays(truth);
      if (result === null) {
        row.open++;
        if (actual) row.openYes++;
      } else if (result === actual) row.correct++;
      else row.wrong++;
    }
    return row;
  });
}
