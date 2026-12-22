// Four six-hour jobs, equal unit costs. Split only the fourth into thirds.
// The handover is measured in extra person-hours across the whole team.
export function shifts(extra) {
  if (!Number.isInteger(extra) || extra < 0 || extra > 18 || extra % 3 !== 0)
    throw new RangeError("Choose 0, 3, 6, 9, 12, 15 or 18 additional hours.");
  const each = 6 + (6 + extra) / 3;
  return { each, total: each * 3, saved: 12 - each };
}
