import Std

/-!
One side of one fixed claim. Each row has a nonempty list of required origin IDs.
Rows are alternatives. Origins within a row are joint requirements. Callers must
already have resolved dependencies and excluded inapplicable reports. No inference
about actual independence, source quality or truth is part of this test.
-/

namespace VeraMath.OriginLoss

structure Report (α : Type) where
  first : α
  more : List α

variable {α : Type} [DecidableEq α]

def Report.origins (r : Report α) : List α := r.first :: r.more

def survives (rows : List (Report α)) (lost : α) : Bool :=
  rows.any fun r => decide (lost ∉ r.origins)

theorem survives_iff (rows : List (Report α)) (lost : α) :
    survives rows lost = true ↔ ∃ r ∈ rows, lost ∉ r.origins := by
  simp [survives]

private def uniqueIDs : List α → List α
  | [] => []
  | a :: xs => if a ∈ xs then uniqueIDs xs else a :: uniqueIDs xs

private theorem mem_uniqueIDs (xs : List α) (o : α) :
    o ∈ uniqueIDs xs ↔ o ∈ xs := by
  induction xs with
  | nil => simp [uniqueIDs]
  | cons a xs ih =>
    rw [uniqueIDs]
    split
    · rename_i h
      rw [ih, List.mem_cons]
      exact ⟨Or.inr, fun t => t.elim (fun e => e.symm ▸ h) id⟩
    · simp [ih]

/-- Every common origin must be among those of the first row. -/
def critical : List (Report α) → List α
  | [] => []
  | r :: rs => uniqueIDs (r.origins.filter fun o => !survives (r :: rs) o)

theorem critical_iff (rows : List (Report α)) (o : α) :
    o ∈ critical rows ↔ rows ≠ [] ∧ ∀ r ∈ rows, o ∈ r.origins := by
  cases rows with
  | nil => simp [critical]
  | cons r rs =>
    simp [critical, mem_uniqueIDs, survives, List.any_eq_false]

/-- A simpler sufficient statistic. Count each report at most once per origin. -/
def frequency (rows : List (Report α)) (o : α) : Nat :=
  (rows.filter fun r => r.origins.contains o).length

theorem critical_iff_frequency (rows : List (Report α)) (o : α) :
    o ∈ critical rows ↔ rows ≠ [] ∧ frequency rows o = rows.length := by
  simp only [critical_iff, frequency, List.length_filter_eq_length_iff, List.contains_iff]

def robust (rows : List (Report α)) : Bool :=
  !rows.isEmpty && (critical rows).isEmpty

theorem robust_iff_no_common (rows : List (Report α)) :
    robust rows = true ↔ rows ≠ [] ∧ ¬∃ o, ∀ r ∈ rows, o ∈ r.origins := by
  simp only [robust, Bool.and_eq_true, Bool.not_eq_true', List.isEmpty_eq_false_iff,
    List.isEmpty_iff, List.eq_nil_iff_forall_not_mem (l := critical rows), critical_iff]
  constructor
  · rintro ⟨hne, ok⟩
    refine ⟨hne, ?_⟩
    rintro ⟨o, h⟩
    exact ok o ⟨hne, h⟩
  · exact fun ⟨hne, ok⟩ => ⟨hne, fun o h => ok ⟨o, h.2⟩⟩

theorem robust_iff_survives (rows : List (Report α)) :
    robust rows = true ↔ rows ≠ [] ∧ ∀ o, survives rows o = true := by
  rw [robust_iff_no_common]
  simp [← Bool.not_eq_false, survives, List.any_eq_false]

/-- Copying an existing report preserves the outcome for every possible loss. -/
theorem duplicate_iff (rows : List (Report α)) (r : Report α) (hr : r ∈ rows) (o : α) :
    survives (r :: rows) o = true ↔ survives rows o = true := by
  rw [survives_iff, survives_iff]
  constructor
  · rintro ⟨s, hs, ho⟩
    exact ⟨s, (List.mem_cons.mp hs).elim (fun e => e.symm ▸ hr) id, ho⟩
  · rintro ⟨s, hs, ho⟩
    exact ⟨s, List.mem_cons.mpr (.inr hs), ho⟩

theorem duplicate_robust (rows : List (Report α)) (r : Report α) (hr : r ∈ rows) :
    robust (r :: rows) = true ↔ robust rows = true := by
  have hne : rows ≠ [] := fun h => by simp [h] at hr
  simp [robust_iff_survives, duplicate_iff rows r hr, hne]

/-- Adding alternatives keeps a positive result only under fixed requirements. -/
theorem robust_mono {rows more : List (Report α)} (sub : rows ⊆ more)
    (h : robust rows = true) : robust more = true := by
  rw [robust_iff_no_common] at *
  refine ⟨?_, ?_⟩
  · intro empty
    exact h.1 (List.eq_nil_iff_forall_not_mem.mpr fun r hr => by
      have := sub hr
      simp [empty] at this)
  · rintro ⟨o, common⟩
    exact h.2 ⟨o, fun r hr => common r (sub hr)⟩

theorem disjoint_pair_suffices (rows : List (Report α)) (r s : Report α)
    (hr : r ∈ rows) (hs : s ∈ rows) (apart : ∀ o ∈ r.origins, o ∉ s.origins) :
    robust rows = true := by
  rw [robust_iff_no_common]
  refine ⟨fun h => by simp [h] at hr, ?_⟩
  rintro ⟨o, ho⟩
  exact apart o (ho r hr) (ho s hs)

def overlap (rows : List (Report α)) : Bool :=
  rows.all fun r => rows.all fun s => r.origins.any fun o => s.origins.contains o

/-- Every pair shares a requirement, yet no single loss erases all rows. -/
def triangle : List (Report String) :=
  [⟨"A", ["B"]⟩, ⟨"B", ["C"]⟩, ⟨"A", ["C"]⟩]

theorem triangle_example :
    overlap triangle = true ∧ robust triangle = true ∧ critical triangle = [] := by
  decide

/-- Diagonal entries count each report's own distinct origins. Off-diagonal
    entries count common origins. Include total distinct origins as well. -/
def profile (rows : List (Report α)) : Nat × List (List Nat) :=
  ((uniqueIDs (rows.flatMap Report.origins)).length,
   rows.map fun r => rows.map fun s =>
     (uniqueIDs (r.origins.filter fun o => s.origins.contains o)).length)

def spread : List (Report String) :=
  [⟨"A", ["B", "C", "D"]⟩, ⟨"A", ["B"]⟩, ⟨"A", ["C"]⟩, ⟨"B", ["C"]⟩]

def shared : List (Report String) :=
  [⟨"A", ["B", "C", "D"]⟩, ⟨"A", ["B"]⟩, ⟨"A", ["C"]⟩, ⟨"A", ["D"]⟩]

theorem same_pair_counts :
    profile spread = profile shared ∧
    profile spread = (4, [[4,2,2,2], [2,2,1,1], [2,1,2,1], [2,1,1,2]]) ∧
    ["A","B","C","D"].map (frequency spread) = [3,3,3,1] ∧
    ["A","B","C","D"].map (frequency shared) = [4,2,2,2] ∧
    robust spread = true ∧ robust shared = false ∧ critical shared = ["A"] := by
  decide

/-- Even exact pairwise counts and the total origin count can be insufficient. -/
theorem no_profile_decoder :
    ¬∃ f : Nat × List (List Nat) → Bool, ∀ rows : List (Report String),
        f (profile rows) = robust rows := by
  rintro ⟨f, h⟩
  have e := h spread
  rw [same_pair_counts.1, h shared] at e
  exact Bool.false_ne_true e

end VeraMath.OriginLoss
