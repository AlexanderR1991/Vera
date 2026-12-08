import VeraMath.Collatz

namespace VeraMath.Collatz

/-- An even coefficient makes the parity of the entire class depend only on
its constant term. This identity lets us follow all starts in a class together. -/
private theorem step_affine (a b k : Nat) (even : a % 2 = 0) :
    step (a * k + b) =
      if b % 2 = 0 then (a / 2) * k + b / 2 else (3 * a) * k + (3 * b + 1) := by
  have ha : a = 2 * (a / 2) := by omega
  have product : a * k = 2 * ((a / 2) * k) :=
    (congrArg (· * k) ha).trans (Nat.mul_assoc _ _ _)
  unfold step
  rw [Nat.mul_assoc 3 a k, product]
  split <;> split <;> omega

/-- In three ordinary steps, a start of the form `4 * k + 1` reaches `3 * k + 1`. -/
theorem orbit_three_four_mul_add_one (k : Nat) :
    orbit 3 (4 * k + 1) = 3 * k + 1 := by
  simp (disch := decide) [orbit, Descent.orbit, step_affine]

/-- Every start of the form `16 * k + 3` drops to `9 * k + 2` in six ordinary steps. -/
theorem orbit_six_sixteen_mul_add_three (k : Nat) :
    orbit 6 (16 * k + 3) = 9 * k + 2 := by
  simp (disch := decide) [orbit, Descent.orbit, step_affine]

private theorem stays_above_six (n t : Nat) (remainder : n % 16 = 7 ∨ n % 16 = 11 ∨ n % 16 = 15)
    (deadline : t ≤ 6) : n ≤ orbit t n := by
  obtain ⟨k, r, residues, rfl⟩ : ∃ k r, (r = 7 ∨ r = 11 ∨ r = 15) ∧ n = 16 * k + r :=
    ⟨n / 16, n % 16, remainder, by omega⟩
  have times : t = 0 ∨ t = 1 ∨ t = 2 ∨ t = 3 ∨ t = 4 ∨ t = 5 ∨ t = 6 := by omega
  clear remainder deadline
  rcases residues with rfl | rfl | rfl <;> rcases times with rfl | rfl | rfl | rfl | rfl | rfl | rfl
  all_goals simp (disch := decide) [orbit, Descent.orbit, step_affine] <;> omega

/-- The first six ordinary steps detect a strict descent in exactly thirteen
residue classes modulo sixteen, for every start above one. -/
theorem descends_within_six_iff (n : Nat) (aboveOne : 1 < n) :
    (∃ t, t ≤ 6 ∧ orbit t n < n) ↔ ¬ (n % 16 = 7 ∨ n % 16 = 11 ∨ n % 16 = 15) := by
  constructor
  · intro ⟨t, deadline, drop⟩ remainder
    exact (Nat.not_lt_of_ge (stays_above_six n t remainder deadline)) drop
  · intro outside
    by_cases even : n % 2 = 0
    · refine ⟨1, by decide, ?_⟩
      change step n < n
      rw [step, if_pos even]
      omega
    by_cases oneModFour : n % 4 = 1
    · obtain ⟨k, rfl⟩ : ∃ k, n = 4 * k + 1 := ⟨n / 4, by omega⟩
      exact ⟨3, by decide, by rw [orbit_three_four_mul_add_one]; omega⟩
    obtain ⟨k, rfl⟩ : ∃ k, n = 16 * k + 3 := ⟨n / 16, by omega⟩
    exact ⟨6, by decide, by rw [orbit_six_sixteen_mul_add_three]; omega⟩

/-- It suffices to find an eventual descent from every start in the three
classes whose first six steps never drop below the start. -/
theorem conjecture_iff_descent_mod_sixteen :
    Conjecture ↔ ∀ n, (n % 16 = 7 ∨ n % 16 = 11 ∨ n % 16 = 15) → Descends n := by
  constructor
  · intro h n remainder
    exact conjecture_iff_descent.mp h n (by omega)
  · intro h
    apply conjecture_iff_descent.mpr
    intro n aboveOne
    by_cases remainder : n % 16 = 7 ∨ n % 16 = 11 ∨ n % 16 = 15
    · exact h n remainder
    obtain ⟨t, _, drop⟩ := (descends_within_six_iff n aboveOne).mpr remainder
    exact ⟨t, drop⟩

/-- The three remaining classes modulo sixteen all lie in the class `3 mod 4`. -/
theorem conjecture_iff_descent_three_mod_four :
    Conjecture ↔ ∀ n, n % 4 = 3 → Descends n := by
  constructor
  · intro h n three
    exact conjecture_iff_descent.mp h n (by omega)
  · intro h
    apply conjecture_iff_descent_mod_sixteen.mpr
    intro n remainder
    exact h n (by omega)

end VeraMath.Collatz
