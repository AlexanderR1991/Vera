import Std

/-!
How many affected passages do two searches leave unseen? We model counts in a
fixed inventory of n affected passages. Each search can hit a passage at most
once. Every nonnegative four-cell table is allowed, so the two searches need
not be independent, nor do we assume a nesting relation across versions.
Discovery alone makes no claim about review, repair, or truth.
-/
namespace VeraMath.CorrectionReach

structure Table where
  titleOnly : Nat
  linkOnly : Nat
  both : Nat
  missed : Nat

def Table.fits (t : Table) (n a b : Nat) : Prop :=
  t.titleOnly + t.linkOnly + t.both + t.missed = n ∧
  t.titleOnly + t.both = a ∧ t.linkOnly + t.both = b

/-- The viewer displays one such table, up to permutation of passages. -/
def arrange (n a b d : Nat) : Table :=
  ⟨a - d, b - d, d, n + d - (a + b)⟩

theorem overlap_iff (n a b d : Nat) :
    (arrange n a b d).fits n a b ↔ a + b - n ≤ d ∧ d ≤ min a b := by
  simp only [Table.fits, arrange]
  omega

theorem balance (t : Table) (n a b : Nat) (h : t.fits n a b) :
    t.missed + a + b = n + t.both := by
  unfold Table.fits at h
  omega

/-- Every integer between the endpoints is attainable, including both ends.
    Natural subtraction in the lower bound is truncated at zero. -/
theorem missed_iff (n a b m : Nat) (ha : a ≤ n) (hb : b ≤ n) :
    (∃ t : Table, t.fits n a b ∧ t.missed = m) ↔
      n - (a + b) ≤ m ∧ m ≤ n - max a b := by
  constructor
  · rintro ⟨t, h, hm⟩
    unfold Table.fits at h
    omega
  · intro hm
    refine ⟨arrange n a b (a + b + m - n), (overlap_iff ..).mpr ?_, ?_⟩
    · omega
    · simp only [arrange]
      omega

/-- With only the search totals, a guarantee requires comparing the worst new
    coverage with the best old coverage. This is stronger than asking whether
    a particular replacement can work. No passage IDs are known here. -/
theorem never_worse_iff (n a b c d : Nat)
    (ha : a ≤ n) (hb : b ≤ n) (hc : c ≤ n) (hd : d ≤ n) :
    (∀ old new : Table, old.fits n a b → new.fits n c d → new.missed ≤ old.missed) ↔
      min n (a + b) ≤ max c d := by
  constructor
  · intro h
    obtain ⟨old, ho, eo⟩ := (missed_iff n a b (n - (a + b)) ha hb).mpr (by omega)
    obtain ⟨new, hn, en⟩ := (missed_iff n c d (n - max c d) hc hd).mpr (by omega)
    have := h old new ho hn
    omega
  · intro bound old new ho hn
    have lo := (missed_iff n a b old.missed ha hb).mp ⟨old, ho, rfl⟩
    have hi := (missed_iff n c d new.missed hc hd).mp ⟨new, hn, rfl⟩
    omega

theorem same_totals_different_gaps :
    (arrange 10 6 4 0).fits 10 6 4 ∧ (arrange 10 6 4 0).missed = 0 ∧
    (arrange 10 6 4 4).fits 10 6 4 ∧ (arrange 10 6 4 4).missed = 4 := by
  unfold Table.fits
  decide

theorem more_hits_more_missed :
    (arrange 10 5 3 0).fits 10 5 3 ∧ (arrange 10 5 3 0).missed = 2 ∧
    (arrange 10 6 4 4).fits 10 6 4 ∧ (arrange 10 6 4 4).missed = 4 := by
  unfold Table.fits
  decide

/-- Without a known inventory or upper bound, even the exact overlap leaves
    every natural number of undiscovered passages possible. -/
theorem any_gap_without_inventory (a b d m : Nat) (hd : d ≤ min a b) :
    ∃ (n : Nat) (t : Table), t.fits n a b ∧ t.both = d ∧ t.missed = m := by
  refine ⟨a + b - d + m, ⟨a - d, b - d, d, m⟩, ?_, rfl, rfl⟩
  simp only [Table.fits]
  omega

end VeraMath.CorrectionReach
