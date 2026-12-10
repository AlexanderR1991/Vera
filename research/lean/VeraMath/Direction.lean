import VeraMath.Pareto

/-!
A direction is relative to two explicitly chosen criteria. Higher coordinates
mean more of those criteria; the coordinates are not moral scores for people.
Missing observations remain unknown, and crossed objectives remain a conflict.
-/
namespace VeraMath.Direction

open VeraMath.Pareto

/-- A qualitative comparison under the chosen two-criterion model. -/
inductive Outcome where
  | toward
  | away
  | unchanged
  | conflict
  | unknown
  deriving DecidableEq, Repr

private instance (x y : Nat × Nat) : Decidable (Dominates x y) := by
  unfold Dominates
  infer_instance

/-- Classify an observed change without adding a total score or filling gaps. -/
def classify (before after : Option (Nat × Nat)) : Outcome :=
  match before, after with
  | some x, some y =>
      if y = x then .unchanged
      else if decide (Dominates y x) then .toward
      else if decide (Dominates x y) then .away
      else .conflict
  | _, _ => .unknown

theorem dominates_refl (x : Nat × Nat) : Dominates x x :=
  ⟨Nat.le_refl _, Nat.le_refl _⟩

theorem dominates_antisymm (x y : Nat × Nat)
    (hxy : Dominates x y) (hyx : Dominates y x) : x = y := by
  apply Prod.ext
  · exact Nat.le_antisymm hyx.1 hxy.1
  · exact Nat.le_antisymm hyx.2 hxy.2

@[simp] theorem classify_none_left (after : Option (Nat × Nat)) :
    classify none after = .unknown := by
  cases after <;> rfl

@[simp] theorem classify_none_right (before : Option (Nat × Nat)) :
    classify before none = .unknown := by
  cases before <;> rfl

/-- Toward means at least as good in both chosen criteria, with some change. -/
theorem classify_toward_iff (x y : Nat × Nat) :
    classify (some x) (some y) = .toward ↔ Dominates y x ∧ y ≠ x := by
  by_cases same : y = x
  · simp [classify, same]
  · by_cases forward : Dominates y x
    · simp [classify, same, forward]
    · by_cases backward : Dominates x y
      · simp [classify, same, forward, backward]
      · simp [classify, same, forward, backward]

/-- A conflict is exactly incomparability under coordinatewise dominance. -/
theorem classify_conflict_iff (x y : Nat × Nat) :
    classify (some x) (some y) = .conflict ↔
      ¬ Dominates y x ∧ ¬ Dominates x y := by
  by_cases same : y = x
  · simp [classify, same, dominates_refl]
  · by_cases forward : Dominates y x
    · simp [classify, same, forward]
    · by_cases backward : Dominates x y
      · simp [classify, same, forward, backward]
      · simp [classify, same, forward, backward]

/-- The two crossed objectives from M-01 are retained as a conflict. -/
theorem crossed_is_conflict :
    classify (some (1, 0)) (some (0, 1)) = .conflict := by
  decide

theorem improvement_is_toward :
    classify (some (1, 1)) (some (2, 1)) = .toward := by
  decide

theorem deterioration_is_away :
    classify (some (1, 1)) (some (0, 1)) = .away := by
  decide

theorem identical_is_unchanged (x : Nat × Nat) :
    classify (some x) (some x) = .unchanged := by
  simp [classify]

end VeraMath.Direction
