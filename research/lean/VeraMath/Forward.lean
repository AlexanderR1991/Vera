import VeraMath.Selection

/-!
FWD-01 as an executable, conditional planning contract.

A forecast is an assumption about possible futures. A rule is a chosen criterion.
The selector proves neither assumption true: it proves that its output satisfies
the supplied criteria for every supplied future, and minimizes intervention cost
among sufficient candidates. It has no effects outside this calculation.
-/
namespace VeraMath.Forward

/-- A nonempty sequence of future states; the present state is supplied separately. -/
structure Trace (State : Type u) where
  first : State
  later : List State := []
  deriving Repr, DecidableEq

def Trace.states (t : Trace State) : List State := t.first :: t.later

def Trace.last (t : Trace State) : State := t.later.getLast?.getD t.first

theorem Trace.states_nonempty (t : Trace State) : 0 < t.states.length := by
  simp [Trace.states]

/-- Empirical assumptions: a finite forecast and an explicit time horizon.
    Empty forecasts mean missing knowledge, never automatic safety. -/
structure Model (State : Type u) (Action : Type v) where
  horizon : Nat
  predict : State → Action → List (Trace State)

/-- Normative and operational inputs. Permission is a supplied predicate,
    not authentication. Cost measures intervention, not the value of a person. -/
structure Rules (State : Type u) (Action : Type v) where
  permitted : State → Action → Bool
  safe : State → Bool
  sufficient : State → Trace State → Bool
  cost : State → Action → Nat

structure Problem (State : Type u) (Action : Type v) where
  model : Model State Action
  rules : Rules State Action
  candidates : List Action

/-- Keep failures separate instead of turning them into a single moral score. -/
structure Assessment where
  permitted : Bool
  hasForecast : Bool
  horizonMatches : Bool
  boundariesHold : Bool
  sufficient : Bool
  deriving Repr, DecidableEq

def Assessment.passes (c : Assessment) : Bool :=
  c.permitted && (c.hasForecast &&
    (c.horizonMatches && (c.boundariesHold && c.sufficient)))

def assess (p : Problem State Action) (s : State) (a : Action) : Assessment :=
  let futures := p.model.predict s a
  { permitted := p.rules.permitted s a
    hasForecast := decide (0 < futures.length)
    horizonMatches := futures.all (fun t => decide (t.states.length = p.model.horizon))
    boundariesHold := futures.all (fun t => t.states.all p.rules.safe)
    sufficient := futures.all (p.rules.sufficient s) }

def eligible (p : Problem State Action) (s : State) (a : Action) : Bool :=
  (assess p s a).passes

/-- The exact logical meaning of eligibility. The quantifiers range over the
    modeled futures only; coverage of reality is an additional assumption. -/
def Eligible (p : Problem State Action) (s : State) (a : Action) : Prop :=
  p.rules.permitted s a = true ∧
  0 < (p.model.predict s a).length ∧
  (∀ t ∈ p.model.predict s a, t.states.length = p.model.horizon) ∧
  (∀ t ∈ p.model.predict s a, ∀ x ∈ t.states, p.rules.safe x = true) ∧
  (∀ t ∈ p.model.predict s a, p.rules.sufficient s t = true)

theorem eligible_iff (p : Problem State Action) (s : State) (a : Action) :
    eligible p s a = true ↔ Eligible p s a := by
  simp [eligible, assess, Assessment.passes, Eligible, List.all_eq_true]

/-- The least-cost sufficient step. Input order breaks cost ties. -/
def recommend (p : Problem State Action) (s : State) : Option Action :=
  Selection.choose (eligible p s) (p.rules.cost s) p.candidates

/-- The actual algorithm returns only a supplied, eligible action of minimal
    intervention cost among the supplied eligible actions. -/
theorem recommend_spec (p : Problem State Action) (s : State) {a : Action}
    (h : recommend p s = some a) :
    a ∈ p.candidates ∧ Eligible p s a ∧
      ∀ b ∈ p.candidates, Eligible p s b → p.rules.cost s a ≤ p.rules.cost s b := by
  have hs := Selection.choose_spec (eligible p s) (p.rules.cost s) h
  refine ⟨hs.1, (eligible_iff p s a).mp hs.2.1, ?_⟩
  intro b hb he
  exact hs.2.2 b hb ((eligible_iff p s b).mpr he)

theorem recommend_none_iff (p : Problem State Action) (s : State) :
    recommend p s = none ↔ ∀ a ∈ p.candidates, ¬ Eligible p s a := by
  simpa [recommend, eligible_iff] using
    Selection.choose_none_iff (eligible p s) (p.rules.cost s) p.candidates

theorem recommend_exists (p : Problem State Action) (s : State)
    (h : ∃ a ∈ p.candidates, Eligible p s a) :
    ∃ a, recommend p s = some a := by
  obtain ⟨a, ha, he⟩ := h
  exact Selection.choose_exists (eligible p s) (p.rules.cost s)
    ⟨a, ha, (eligible_iff p s a).mpr he⟩

/-- All equally small sufficient candidates remain inspectable. -/
def alternatives (p : Problem State Action) (s : State) : List Action :=
  match recommend p s with
  | none => []
  | some a => p.candidates.filter fun b =>
      eligible p s b && decide (p.rules.cost s b = p.rules.cost s a)

/-- Exactly the eligible candidates tied with the recommendation remain visible. -/
theorem mem_alternatives_iff (p : Problem State Action) (s : State)
    {chosen a : Action} (h : recommend p s = some chosen) :
    a ∈ alternatives p s ↔
      a ∈ p.candidates ∧ Eligible p s a ∧
        p.rules.cost s a = p.rules.cost s chosen := by
  simp [alternatives, h, List.mem_filter, eligible_iff]

theorem alternatives_eligible (p : Problem State Action) (s : State) {a : Action}
    (h : a ∈ alternatives p s) : a ∈ p.candidates ∧ Eligible p s a := by
  unfold alternatives at h
  split at h
  · simp at h
  · obtain ⟨ha, he⟩ := List.mem_filter.mp h
    simp only [Bool.and_eq_true, decide_eq_true_eq] at he
    exact ⟨ha, (eligible_iff p s a).mp he.1⟩

theorem no_empty_forecast (p : Problem State Action) (s : State) {a : Action}
    (h : recommend p s = some a) : p.model.predict s a ≠ [] := by
  have hn := (recommend_spec p s h).2.1.2.1
  intro he
  simp [he] at hn

theorem recommended_horizon_positive (p : Problem State Action) (s : State)
    {a : Action} (h : recommend p s = some a) : 0 < p.model.horizon := by
  have he := (recommend_spec p s h).2.1
  cases hf : p.model.predict s a with
  | nil => exact False.elim (no_empty_forecast p s h hf)
  | cons t ts =>
      have ht : t ∈ p.model.predict s a := by simp [hf]
      rw [← he.2.2.1 t ht]
      exact t.states_nonempty

/-- Conditional transfer: observed consequences inherit the guarantees only
    when that full trajectory is covered by the forecast. This theorem does not
    assert that real-world observations are covered. -/
theorem observed_guarantee (p : Problem State Action) (s : State) {a : Action}
    (h : recommend p s = some a) (actual : Trace State)
    (covered : actual ∈ p.model.predict s a) :
    actual.states.length = p.model.horizon ∧
    (∀ x ∈ actual.states, p.rules.safe x = true) ∧
    p.rules.sufficient s actual = true := by
  have he := (recommend_spec p s h).2.1
  exact ⟨he.2.2.1 actual covered, he.2.2.2.1 actual covered,
    he.2.2.2.2 actual covered⟩

/-- One modeled unsafe intermediate state blocks that action, even if its final
    state looks good. A claim about omitted states would need more assumptions. -/
theorem unsafe_forecast_blocks (p : Problem State Action) (s : State) (a : Action)
    (t : Trace State) (ht : t ∈ p.model.predict s a) (x : State)
    (hx : x ∈ t.states) (unsafeState : p.rules.safe x = false) :
    recommend p s ≠ some a := by
  intro h
  have hs := (recommend_spec p s h).2.1.2.2.2.1 t ht x hx
  simp [unsafeState] at hs

/-- Refusal at the permission boundary cannot be offset by predicted benefits. -/
theorem not_permitted_blocks (p : Problem State Action) (s : State) (a : Action)
    (refused : p.rules.permitted s a = false) : recommend p s ≠ some a := by
  intro h
  have hp := (recommend_spec p s h).2.1.1
  simp [refused] at hp

end VeraMath.Forward
