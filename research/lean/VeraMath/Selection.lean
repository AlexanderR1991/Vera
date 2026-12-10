import Std

/-!
Finite selection of a least-cost eligible action. Eligibility and cost are
explicit inputs; this module does not claim that either describes reality.
Ties retain the first occurrence in the supplied candidate order.
-/
namespace VeraMath.Selection

/-- Choose the least costly eligible candidate, retaining the first on ties. -/
def choose (eligible : α → Bool) (cost : α → Nat) : List α → Option α
  | [] => none
  | a :: rest =>
      if eligible a then
        match choose eligible cost rest with
        | none => some a
        | some b => if cost a ≤ cost b then some a else some b
      else choose eligible cost rest

/-- No recommendation is returned exactly when no candidate is eligible. -/
theorem choose_none_iff (eligible : α → Bool) (cost : α → Nat) (xs : List α) :
    choose eligible cost xs = none ↔ ∀ a ∈ xs, eligible a ≠ true := by
  induction xs with
  | nil => simp [choose]
  | cons a xs ih =>
      by_cases ha : eligible a = true
      · cases ht : choose eligible cost xs with
        | none => simp [choose, ha, ht]
        | some b =>
            by_cases hc : cost a ≤ cost b <;> simp [choose, ha, ht, hc]
      · simp [choose, ha, ih]

/-- The recursive selector returns a supplied eligible action whose cost is
    no larger than that of any other supplied eligible action. -/
theorem choose_spec (eligible : α → Bool) (cost : α → Nat)
    {xs : List α} {a : α} (h : choose eligible cost xs = some a) :
    a ∈ xs ∧ eligible a = true ∧
      ∀ b ∈ xs, eligible b = true → cost a ≤ cost b := by
  induction xs generalizing a with
  | nil => simp [choose] at h
  | cons x xs ih =>
      by_cases hx : eligible x = true
      · cases ht : choose eligible cost xs with
        | none =>
            have heq : x = a := by simpa [choose, hx, ht] using h
            subst a
            refine ⟨by simp, hx, ?_⟩
            intro b hb he
            rcases List.mem_cons.mp hb with rfl | hb
            · exact Nat.le_refl _
            · exact False.elim ((choose_none_iff eligible cost xs).mp ht b hb he)
        | some y =>
            have sy := ih ht
            by_cases hc : cost x ≤ cost y
            · have heq : x = a := by simpa [choose, hx, ht, hc] using h
              subst a
              refine ⟨by simp, hx, ?_⟩
              intro b hb he
              rcases List.mem_cons.mp hb with rfl | hb
              · exact Nat.le_refl _
              · exact Nat.le_trans hc (sy.2.2 b hb he)
            · have heq : y = a := by simpa [choose, hx, ht, hc] using h
              subst a
              refine ⟨List.mem_cons_of_mem _ sy.1, sy.2.1, ?_⟩
              intro b hb he
              rcases List.mem_cons.mp hb with rfl | hb
              · exact Nat.le_of_lt (Nat.lt_of_not_ge hc)
              · exact sy.2.2 b hb he
      · have ht : choose eligible cost xs = some a := by simpa [choose, hx] using h
        have sy := ih ht
        refine ⟨List.mem_cons_of_mem _ sy.1, sy.2.1, ?_⟩
        intro b hb he
        rcases List.mem_cons.mp hb with rfl | hb
        · exact False.elim (hx he)
        · exact sy.2.2 b hb he

theorem choose_mem (eligible : α → Bool) (cost : α → Nat)
    {xs : List α} {a : α} (h : choose eligible cost xs = some a) : a ∈ xs :=
  (choose_spec eligible cost h).1

theorem choose_eligible (eligible : α → Bool) (cost : α → Nat)
    {xs : List α} {a : α} (h : choose eligible cost xs = some a) : eligible a = true :=
  (choose_spec eligible cost h).2.1

theorem choose_minimal (eligible : α → Bool) (cost : α → Nat)
    {xs : List α} {a b : α} (h : choose eligible cost xs = some a)
    (hb : b ∈ xs) (he : eligible b = true) : cost a ≤ cost b :=
  (choose_spec eligible cost h).2.2 b hb he

/-- A finite candidate list containing an eligible action always yields one. -/
theorem choose_exists (eligible : α → Bool) (cost : α → Nat)
    {xs : List α} (h : ∃ a ∈ xs, eligible a = true) :
    ∃ a, choose eligible cost xs = some a := by
  cases hc : choose eligible cost xs with
  | none =>
      obtain ⟨a, ha, he⟩ := h
      exact False.elim ((choose_none_iff eligible cost xs).mp hc a ha he)
  | some a => exact ⟨a, rfl⟩

/-- An eligible head that is no more costly than every eligible tail element
    wins, including ties. No hidden ordering on actions is introduced. -/
theorem choose_head_of_minimal (eligible : α → Bool) (cost : α → Nat)
    (a : α) (xs : List α) (ha : eligible a = true)
    (hmin : ∀ b ∈ xs, eligible b = true → cost a ≤ cost b) :
    choose eligible cost (a :: xs) = some a := by
  cases ht : choose eligible cost xs with
  | none => simp [choose, ha, ht]
  | some b =>
      have hs := choose_spec eligible cost ht
      simp [choose, ha, ht, hmin b hs.1 hs.2.1]

end VeraMath.Selection
