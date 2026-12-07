import Std

/-! Project M-01: Can a single score reproduce all comparisons on two criteria? -/
namespace VeraMath.Pareto

/-- Larger coordinates are better on their respective criteria. -/
def Dominates (x y : Nat × Nat) : Prop :=
  y.1 ≤ x.1 ∧ y.2 ≤ x.2

theorem crossed_incomparable :
    ¬ Dominates (1, 0) (0, 1) ∧ ¬ Dominates (0, 1) (1, 0) := by
  unfold Dominates
  decide

/-- An equal-weight sum respects every comparison the two criteria already make. -/
theorem sum_preserves_dominance (x y : Nat × Nat) (h : Dominates x y) :
    y.1 + y.2 ≤ x.1 + x.2 := Nat.add_le_add h.1 h.2

/-- Exact representation would also have to reflect every score comparison back
    to the criteria. A total score compares the crossed pair in some direction. -/
theorem no_exact_total_score {α : Type u} (atLeast : α → α → Prop)
    (total : ∀ a b, atLeast a b ∨ atLeast b a) :
    ¬ ∃ score : Nat × Nat → α, ∀ x y, Dominates x y ↔ atLeast (score x) (score y) := by
  rintro ⟨score, exactRep⟩
  rcases total (score (1, 0)) (score (0, 1)) with forward | backward
  · exact crossed_incomparable.1 ((exactRep (1, 0) (0, 1)).mpr forward)
  · exact crossed_incomparable.2 ((exactRep (0, 1) (1, 0)).mpr backward)

end VeraMath.Pareto
