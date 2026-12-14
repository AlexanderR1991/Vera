// Inputs in euro cents. Product < 10^14 even at the input limit.
// Whole cents, remainders and their sums are safe integers throughout.
const cap = 9_999_999;
export function euroCents(value) {
  if (typeof value !== "string") return null;
  const parts = /^(\d{1,5})(?:[,.](\d{1,2}))?$/u.exec(value.trim());
  return parts ? Number(parts[1]) * 100 + Number((parts[2] ?? "").padEnd(2, "0")) : null;
}

function allocate(total, weights) {
  const sum = weights.reduce((s, weight) => s + weight, 0);
  if (!sum) return null;
  const products = weights.map(weight => total * weight);
  const parts = products.map(product => Math.floor(product / sum));
  const order = [0, 1, 2].sort((a, b) => products[b] % sum - products[a] % sum || a - b);
  const remaining = total - parts.reduce((s, part) => s + part, 0);
  for (const index of order.slice(0, remaining)) parts[index]++;
  return parts;
}

export function rentShares(total, incomes) {
  const valid = value => Number.isSafeInteger(value) && value >= 0 && value <= cap;
  if (!valid(total) || !Array.isArray(incomes) || incomes.length !== 3 ||
      ![0, 1, 2].every(i => valid(incomes[i]))) throw new RangeError("Expected rent and three incomes in cents");
  return { equal: allocate(total, [1, 1, 1]), share: allocate(total, incomes) };
}

export function rentView(values, lang) {
  const cents = values.map(euroCents);
  if (cents.some(value => value === null)) return null;
  const [total, ...incomes] = cents;
  const result = rentShares(total, incomes);
  const locale = lang === "en" ? "en-IE" : "de-DE";
  const euro = new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" });
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 });
  const money = n => euro.format(n / 100);
  const format = (parts, index) => {
    if (!parts) return { text: "—", width: 0 };
    const part = parts[index];
    const fraction = incomes[index] ? percent.format(part / incomes[index]) : "—";
    return { text: money(part) + " · " + fraction, width: total ? part / total * 100 : 0 };
  };
  return {
    total: money(total), noIncome: !result.share, zero: incomes.includes(0),
    rows: incomes.map((_, i) => ({ equal: format(result.equal, i), share: format(result.share, i) }))
  };
}
