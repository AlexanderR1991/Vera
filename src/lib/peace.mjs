// All choices in every round are free unless fixed in advance.
export function guarantees(n, r, rounds) {
  return { prevent: rounds * (n - r + 1), breach: r };
}

// Upper bound on the expected count, not a trajectory or a probability.
export function bound(initial, q, t) {
  return initial * q ** t;
}
