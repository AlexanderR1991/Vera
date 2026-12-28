// Papyrus H, modern reconstruction, AERAgram 23, p. 21. Column order here
// is due, delivered, arrears. Keep the published balances independent.
// Square brackets indicate restored values in III. No conversion to litres.
export const goods = [
  ["Mehl", "Flour"], ["Gerste", "Barley"], ["Korn", "Grain"], ["Datteln", "Dates"]
];
export const accounts = [
  { id: "I", rows: [[101.25,60,41.25], [17,12,5], [15,11.5,3.5], [8.5,6,2.5]],
    total: [141.75,89.5,52.25], restored: [] },
  { id: "III", rows: [[101.25,60,41.25], [17,8,9], [15,7,8], [8.5,3.5,5]],
    total: [141.75,78.5,63.25], restored: ["1.1","2.1","3.1","4.2"] }
];
export const fmt = (n, i) => String(n).replace(".", i ? "." : ",");
const sum = xs => xs.reduce((a,b) => a + b, 0);

// Counterfactual second shipment. Preserve volume while mislabelling
// part of the barley order as flour. Each unit is a quarter measure.
export function shipment(section, quarters) {
  const account = accounts.find(x => x.id === section);
  if (!account || !Number.isInteger(quarters) || quarters < 0 || quarters > 4 * account.rows[1][2])
    throw RangeError("Invalid section or transfer");
  const order = account.rows.map(([due,received]) => due - received);
  order[0] += quarters / 4;
  order[1] -= quarters / 4;
  const balance = order.map((extra,j) => account.rows[j][0] - account.rows[j][1] - extra);
  return { order, volume: sum(order), balance, short: sum(balance.map(b => Math.max(0,b))) };
}
