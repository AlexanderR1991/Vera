import VeraMath.Collatz

namespace VeraMath.Collatz

-- Each extra round prefixes an odd step and a halving.
private def seed : Nat → Nat → Nat
  | 0, q => q
  | k + 1, q => 2 * seed k q + 1

private theorem seed_push (k q : Nat) :
    seed k (3 * q + 2) = 3 * seed k q + 2 := by
  induction k with
  | zero => rfl
  | succ k ih =>
    simp only [seed, ih]
    omega

private theorem odd_step_pair (x : Nat) : step (2 * x + 1) = 2 * (3 * x + 2) := by
  have h : (2 * x + 1) % 2 ≠ 0 := by omega
  simp only [step, if_neg h]
  omega

private theorem halve_pair (x : Nat) : step (2 * x) = x := by
  have h : (2 * x) % 2 = 0 := by omega
  simp only [step, if_pos h]
  omega

private theorem seed_delay (k q t : Nat) (ht : t ≤ 2 * k) :
    t = 0 ∨ seed k q < orbit t (seed k q) := by
  induction k generalizing q t with
  | zero => left; omega
  | succ k ih =>
    cases t with
    | zero => exact Or.inl rfl
    | succ t =>
      right
      cases t with
      | zero =>
        change 2 * seed k q + 1 < step (2 * seed k q + 1)
        rw [odd_step_pair]
        omega
      | succ t =>
        change 2 * seed k q + 1 < orbit t (step (step (2 * seed k q + 1)))
        rw [odd_step_pair, halve_pair, ← seed_push k q]
        have hnext : 2 * seed k q + 1 < seed k (3 * q + 2) := by
          rw [seed_push]
          omega
        rcases ih (3 * q + 2) t (by omega) with hz | h
        · subst t
          exact hnext
        · exact Nat.lt_trans hnext h

private theorem seed_one (k : Nat) : seed k 1 + 1 = 2 ^ (k + 1) := by
  induction k with
  | zero => rfl
  | succ k ih =>
    rw [Nat.pow_succ]
    change 2 * seed k 1 + 1 + 1 = 2 ^ (k + 1) * 2
    omega

/-- Every one of the first `2 * k` ordinary transitions from this Mersenne
    number ends strictly above the starting number. -/
theorem mersenne_initial_ascent (k t : Nat) (ht : 0 < t) (horizon : t ≤ 2 * k) :
    2 ^ (k + 1) - 1 < orbit t (2 ^ (k + 1) - 1) := by
  have hw : 2 ^ (k + 1) - 1 = seed k 1 := by
    have := seed_one k
    omega
  rw [hw]
  exact (seed_delay k 1 t horizon).resolve_left (by omega)

/-- Every proposed uniform deadline for a strict descent has a counterexample. -/
theorem no_uniform_descent_bound (B : Nat) :
    ∃ n, 1 < n ∧ ∀ t, t ≤ B → n ≤ orbit t n := by
  refine ⟨2 ^ ((B + 1) + 1) - 1, ?_, ?_⟩
  · have := Nat.two_pow_pos B
    rw [Nat.pow_succ, Nat.pow_succ]
    omega
  · intro t ht
    cases t with
    | zero => exact Nat.le_refl _
    | succ t =>
      exact Nat.le_of_lt (mersenne_initial_ascent (B + 1) (t + 1) (by omega) (by omega))

end VeraMath.Collatz
