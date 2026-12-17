import Std

/-!
Per 1,000 answers, p is the percentage correct and d the percentage
detected among errors. Both are whole percentages from 0 to 100.
The expected number missed is stored in tenths to avoid rounding.
At perfect accuracy no errors remain, so the choice of d has no effect.
The arithmetic does not predict whether a person's detection rate changes.
-/
namespace VeraMath.HiddenErrors

def missedTenths (p d : Fin 101) : Nat := (100 - p.val) * (100 - d.val)

theorem worked_example :
    missedTenths 90 90 = 100 ∧ missedTenths 98 30 = 140 := by
  decide

/-- At 98% accuracy, detecting half the errors matches the reference case. -/
theorem threshold_98 (d : Fin 101) :
    (missedTenths 98 d > missedTenths 90 90 ↔ d.val < 50) ∧
    (missedTenths 98 d = missedTenths 90 90 ↔ d.val = 50) ∧
    (missedTenths 98 d < missedTenths 90 90 ↔ d.val > 50) := by
  have h : missedTenths 98 d = 2 * (100 - d.val) := rfl
  rw [h, worked_example.left]
  omega

/-- Even if all remaining errors are missed, there are at most ten. -/
theorem bound_99 (p d : Fin 101) (hp : 99 ≤ p.val) :
    missedTenths p d ≤ missedTenths 90 90 := by
  change (100 - p.val) * (100 - d.val) ≤ 1 * 100
  exact Nat.mul_le_mul (by omega) (by omega)

/-- Better accuracy cannot cause a reversal at a fixed detection rate. -/
theorem fixed_detection (p q d : Fin 101) (h : p.val ≤ q.val) :
    missedTenths q d ≤ missedTenths p d := by
  unfold missedTenths
  exact Nat.mul_le_mul_right _ (by omega)

end VeraMath.HiddenErrors
