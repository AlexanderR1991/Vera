import VeraMath.Descent

namespace VeraMath.Collatz

/-- One ordinary (unaccelerated) Collatz step. Positive inputs stay positive. -/
def step (n : Nat) : Nat := if n % 2 = 0 then n / 2 else 3 * n + 1

abbrev orbit := Descent.orbit step

def Descends (n : Nat) : Prop := ∃ t, orbit t n < n

/-- The open conjecture. This declaration gives its statement. -/
def Conjecture : Prop := ∀ n, 0 < n → ∃ t, orbit t n = 1

theorem step_pos (n : Nat) (positive : 0 < n) : 0 < step n := by
  unfold step
  split <;> omega

theorem conjecture_iff_descent : Conjecture ↔ ∀ n, 1 < n → Descends n :=
  Descent.reaches_one_iff_descent step step_pos

end VeraMath.Collatz
