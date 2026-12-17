// Counts per 1,000 answers. The UI uses a ten-point detection step so every
// visible mark is one whole error. Compare tenths exactly, as in HiddenErrors.lean.
export function hiddenErrors(accuracy, detection) {
  if (!Number.isInteger(accuracy) || accuracy < 90 || accuracy > 100 ||
      !Number.isInteger(detection) || detection < 0 || detection > 100) {
    throw new RangeError("Expected integer percentages in 90–100 and 0–100");
  }
  const errors = 10 * (100 - accuracy);
  const tenths = (100 - accuracy) * (100 - detection);
  return {
    accuracy,
    detection: errors ? detection : null,
    errors,
    caught: (10 * errors - tenths) / 10,
    missed: tenths / 10,
    difference: (tenths - 100) / 10,
  };
}

export const reference = hiddenErrors(90, 90);
export const example = hiddenErrors(98, 30);

export function markAt(index, result) {
  if (index >= result.errors) return "empty";
  return index < result.missed ? "missed" : "caught";
}

export function describeErrors(lang, result) {
  const {accuracy, detection, errors, caught, missed, difference} = result;
  const de = lang === "de";
  const nf = new Intl.NumberFormat(de ? "de-DE" : "en-GB");
  const count = n => nf.format(n);
  const diff = count(Math.abs(difference));
  const summary = errors === 0
    ? (de ? "Keine Fehler. Die Erkennungsquote entfällt." : "No errors. The detection rate is undefined.")
    : de
      ? `${accuracy} % richtig · ${detection} % der Fehler erkannt`
      : `${accuracy}% correct · ${detection}% of errors caught`;
  const tally = de
    ? `${errors} Fehler · ${count(caught)} erkannt · ${count(missed)} übersehen`
    : `${errors} errors · ${count(caught)} caught · ${count(missed)} missed`;
  const conclusion = difference === 0
    ? (de ? "Gleichstand. In beiden Fällen bleiben 10 Fehler unentdeckt." : "A tie. In both cases 10 errors go unnoticed.")
    : de
      ? `Wir übersehen in B ${diff} Fehler ${difference > 0 ? "mehr" : "weniger"} als in A.`
      : `In B we miss ${diff} ${difference > 0 ? "more" : "fewer"} ${Math.abs(difference) === 1 ? "error" : "errors"} than in A.`;
  return {summary, tally, conclusion};
}
