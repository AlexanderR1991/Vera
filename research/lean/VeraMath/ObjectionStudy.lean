import Std

/-!
Count sensitivity for docs/einwand-studie.md. Every arm has n assigned pairs.
A match is a recognised objection AND a verified passage. Observed nonmatches
stay fixed. Each missing outcome can independently be a match or a nonmatch
in the arithmetic exercise. This is no assumption of statistical independence.
These are absolute counts, with no causal interpretation or power to continue
a stopped study.
-/
namespace VeraMath.ObjectionStudy

structure Arm (n : Nat) where
  matchesFound : Nat
  missing : Nat
  fits : matchesFound + missing ≤ n

structure Row (n : Nat) where
  plain : Arm n
  vera : Arm n

variable {n : Nat}

def Row.delta (r : Row n) : Int :=
  (r.vera.matchesFound : Int) - r.plain.matchesFound

def Row.low (r : Row n) : Int := r.delta - r.plain.missing
def Row.high (r : Row n) : Int := r.delta + r.vera.missing

def Row.possible (r : Row n) (gain : Int) : Prop :=
  ∃ x y : Nat, x ≤ r.plain.missing ∧ y ≤ r.vera.missing ∧
    gain = ((r.vera.matchesFound : Int) + y) - ((r.plain.matchesFound : Int) + x)

/-- Every integer between the two extremes has a completion. -/
theorem possible_iff (r : Row n) (gain : Int) :
    r.possible gain ↔ r.low ≤ gain ∧ gain ≤ r.high := by
  unfold Row.low Row.high Row.delta
  constructor
  · rintro ⟨x, y, hx, hy, eq⟩
    omega
  · intro h
    refine ⟨(r.delta - gain).toNat, (gain - r.delta).toNat, ?_⟩
    unfold Row.delta
    omega

private theorem endpoints (r : Row n) : r.possible r.low ∧ r.possible r.high := by
  rw [possible_iff, possible_iff]
  unfold Row.low Row.high
  omega

/-- Both contexts meet the target in every completion. -/
theorem guaranteed_iff (s r : Row n) (target : Int) :
    (∀ x y, s.possible x → r.possible y → target ≤ x ∧ target ≤ y) ↔
      target ≤ s.low ∧ target ≤ r.low := by
  constructor
  · exact fun h => h _ _ (endpoints s).1 (endpoints r).1
  · intro h x y hx hy
    exact ⟨Int.le_trans h.1 ((possible_iff s x).mp hx).1,
      Int.le_trans h.2 ((possible_iff r y).mp hy).1⟩

/-- If either upper bound fails, no assignment of missing outcomes can help. -/
theorem feasible_iff (s r : Row n) (target : Int) :
    (∃ x y, s.possible x ∧ r.possible y ∧ target ≤ x ∧ target ≤ y) ↔
      target ≤ s.high ∧ target ≤ r.high := by
  constructor
  · rintro ⟨x, y, hx, hy, sx, ry⟩
    exact ⟨Int.le_trans sx ((possible_iff s x).mp hx).2,
      Int.le_trans ry ((possible_iff r y).mp hy).2⟩
  · exact fun h => ⟨_, _, (endpoints s).2, (endpoints r).2, h⟩

/-- Even filling every missing Vera outcome with a match cannot take the
    number of matches above n. The control's observed count is a floor. -/
theorem ceiling (r : Row n) : r.high ≤ (n : Int) - r.plain.matchesFound := by
  have h := r.vera.fits
  unfold Row.high Row.delta
  omega

theorem pilot_ceiling (r : Row 10) (h : 9 ≤ r.plain.matchesFound) : r.high < 2 := by
  have := ceiling r
  omega

/-- The two fictional rows in the illustrated pilot. -/
def single : Row 10 := ⟨⟨7, 1, by decide⟩, ⟨5, 1, by decide⟩⟩
def repeated : Row 10 := ⟨⟨3, 1, by decide⟩, ⟨10, 0, by decide⟩⟩

theorem pooled_gain_hides_loss (x y : Int) (hx : single.possible x) (hy : repeated.possible y) :
    (-3 ≤ x ∧ x ≤ -1) ∧ (6 ≤ y ∧ y ≤ 7) ∧ (3 ≤ x + y ∧ x + y ≤ 6) := by
  have hs : -3 ≤ x ∧ x ≤ -1 := (possible_iff single x).mp hx
  have hr : 6 ≤ y ∧ y ≤ 7 := (possible_iff repeated y).mp hy
  exact ⟨hs, hr, by omega⟩

end VeraMath.ObjectionStudy
