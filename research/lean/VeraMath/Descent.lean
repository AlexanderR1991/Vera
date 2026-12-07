import Std

namespace VeraMath.Descent

/-- Perform exactly the requested number of steps, starting at the given value. -/
def orbit (step : Nat → Nat) : Nat → Nat → Nat
  | 0, start => start
  | time + 1, start => orbit step time (step start)

theorem orbit_add (step : Nat → Nat) (first rest start : Nat) :
    orbit step (first + rest) start = orbit step rest (orbit step first start) := by
  induction first generalizing start with
  | zero => simp [orbit]
  | succ first ih => simpa [Nat.succ_add, orbit] using ih (step start)

theorem orbit_pos {step : Nat → Nat} (preserves : ∀ n, 0 < n → 0 < step n)
    (time start : Nat) (positive : 0 < start) : 0 < orbit step time start := by
  induction time generalizing start with
  | zero => exact positive
  | succ time ih => exact ih (step start) (preserves start positive)

/-- Strong induction turns an eventual strict descent at each start above 1
into a finite path to 1. The time to descend may depend on the start. -/
theorem reaches_one_iff_descent (step : Nat → Nat) (preserves : ∀ n, 0 < n → 0 < step n) :
    (∀ n, 0 < n → ∃ t, orbit step t n = 1) ↔
      (∀ n, 1 < n → ∃ t, orbit step t n < n) := by
  constructor
  · intro reaches n aboveOne
    obtain ⟨t, hit⟩ := reaches n (by omega)
    exact ⟨t, hit ▸ aboveOne⟩
  · intro descends n
    induction n using Nat.strongRecOn with
    | ind n smaller =>
      intro positive
      by_cases atOne : n = 1
      · exact ⟨0, atOne⟩
      · obtain ⟨t, drop⟩ := descends n (by omega)
        obtain ⟨s, hit⟩ := smaller _ drop (orbit_pos preserves t n positive)
        exact ⟨t + s, (orbit_add step t s n).trans hit⟩

end VeraMath.Descent
