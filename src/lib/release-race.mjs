// Both teams choose once. Tests benefit both, an exclusive lead transfers points.
export const startingLead = 3;
export const maxLead = 5;

export function releaseRace(lead) {
  if (!Number.isInteger(lead) || lead < 0 || lead > maxLead) throw new RangeError("Invalid lead");
  const actions = [false, true]; // false = test, true = release early
  const cells = actions.map(a => actions.map(b => {
    const shared = 2 * (Number(!a) + Number(!b));
    const transfer = (Number(a) - Number(b)) * lead;
    return [shared + transfer, shared - transfer];
  }));
  return {
    cells, advantage: lead - 2,
    // Neither team can gain by switching on its own. Ties count.
    stable: cells.map((row, i) => row.map(([a, b], j) =>
      a >= cells[1-i][j][0] && b >= row[1-j][1]
    ))
  };
}

export const printPoints = value => String(value).replace("-", "−");
