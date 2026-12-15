import Std

/-!
One simultaneous choice per side. Each test gives both sides two points.
If just one side releases early, it gains v points at the other's expense.
These are stipulated payoffs. No empirical claim about governments, firms,
people outside the game or the likelihood of peace follows from them.
-/
namespace VeraMath.ReleaseRace

inductive Action where
  | test
  | early

open Action

/-- Own payoff, indexed first by one's own action, then the other's. -/
def payoff (v : Int) : Action → Action → Int
  | test, test => 4
  | test, early => 2 - v
  | early, test => 2 + v
  | early, early => 0

def outcome (v : Int) (a b : Action) : Int × Int :=
  (payoff v a b, payoff v b a)

/-- Hold the other side's choice fixed when comparing one's own options. -/
theorem early_advantage (v : Int) (other : Action) :
    payoff v early other - payoff v test other = v - 2 := by
  cases other <;> simp only [payoff] <;> omega

theorem incentives_iff (v : Int) (other : Action) :
    (payoff v test other > payoff v early other ↔ v < 2) ∧
    (payoff v test other = payoff v early other ↔ v = 2) ∧
    (payoff v test other < payoff v early other ↔ v > 2) := by
  have := early_advantage v other
  omega

/-- A joint move from two early releases to two tests benefits both sides. -/
theorem both_tests_better (v : Int) :
    (outcome v early early).1 < (outcome v test test).1 ∧
    (outcome v early early).2 < (outcome v test test).2 := by
  simp only [outcome, payoff]
  decide

theorem example_three :
    outcome 3 test test = (4, 4) ∧ outcome 3 test early = (-1, 5) ∧
    outcome 3 early test = (5, -1) ∧ outcome 3 early early = (0, 0) := by
  decide

end VeraMath.ReleaseRace
