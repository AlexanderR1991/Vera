import VeraMath.Forward

/-!
A local, explicit correction loop for the forward planner.

Observations are caller-supplied data, not authenticated measurements. A model
revision may make predictions better or worse. These operations only preserve
the supplied history, invalidate pending proposals, and recompute from the
current problem. They neither execute actions nor authorize external effects.
Session fields are public Lean data: the theorems concern these operations,
not arbitrary edits to a session, durable storage, or resistance to tampering.
-/
namespace VeraMath.Revision

open Forward

/-- Separate coverage, time horizon, boundaries and goals in an observation. -/
structure Observation (State : Type u) (Action : Type v) where
  atRevision : Nat
  prior : State
  action : Action
  forecast : List (Trace State)
  horizon : Nat
  actual : Trace State
  covered : Bool
  horizonMatches : Bool
  boundariesHold : Bool
  sufficient : Bool
  reason : String
  deriving Repr

/-- Coverage, horizon, boundaries and goals must all survive the observation. -/
def Observation.passes (r : Observation State Action) : Bool :=
  r.covered && (r.horizonMatches && (r.boundariesHold && r.sufficient))

/-- Retain both supplied problems and the proposal discarded by revision.
    Problems contain functions; this is a local value, not a serialized log. -/
structure Change (State : Type u) (Action : Type v) where
  atRevision : Nat
  prior : State
  before : Problem State Action
  after : Problem State Action
  discarded : Option Action
  reason : String

inductive Event (State : Type u) (Action : Type v) where
  | observed (record : Observation State Action)
  | revised (record : Change State Action)

structure Session (State : Type u) (Action : Type v) where
  problem : Problem State Action
  current : State
  revision : Nat := 0
  pending : Option Action := none
  needsReview : Bool := false
  history : List (Event State Action) := []

/-- Planning only computes a proposal and may return no action. Repeating it
    recomputes from current inputs, but unresolved observation failures block
    further proposals until an explicit revision/reassessment. -/
def plan (s : Session State Action) : Session State Action :=
  { s with pending := if s.needsReview then none else recommend s.problem s.current }

/-- Adopt an explicitly supplied new problem. This does not certify that the
    new assumptions are true, ethically justified, or an improvement. -/
def revise (s : Session State Action) (next : Problem State Action)
    (reason : String) : Session State Action :=
  { s with
    problem := next
    revision := s.revision + 1
    pending := none
    needsReview := false
    history := s.history ++ [.revised
      { atRevision := s.revision
        prior := s.current
        before := s.problem
        after := next
        discarded := s.pending
        reason := reason }] }

/-- Evaluate a supplied trace against the exact forecast at this revision.
    Being outside the forecast is distinct from violating a boundary. -/
def inspect [DecidableEq State] (s : Session State Action) (a : Action)
    (actual : Trace State) (reason : String) : Observation State Action :=
  { atRevision := s.revision
    prior := s.current
    action := a
    forecast := s.problem.model.predict s.current a
    horizon := s.problem.model.horizon
    actual := actual
    covered := decide (actual ∈ s.problem.model.predict s.current a)
    horizonMatches := decide (actual.states.length = s.problem.model.horizon)
    boundariesHold := actual.states.all s.problem.rules.safe
    sufficient := s.problem.rules.sufficient s.current actual
    reason := reason }

/-- Record observations only when a pending action exists. Success records the
    previous forecast, moves to the supplied final state and clears the proposal.
    Failed checks set a persistent review flag. This function does not establish
    that the pending action was executed or the observation is authentic. -/
def observe [DecidableEq State] (s : Session State Action)
    (actual : Trace State) (reason : String) : Option (Session State Action) :=
  match s.pending with
  | none => none
  | some a =>
      let record := inspect s a actual reason
      some
        { s with
          current := actual.last
          revision := s.revision + 1
          pending := none
          needsReview := s.needsReview || !record.passes
          history := s.history ++ [.observed record] }

theorem plan_matches_selector (s : Session State Action) :
    (plan s).pending =
      (if s.needsReview then none else recommend s.problem s.current) := rfl

theorem plan_ready_matches_selector (s : Session State Action) (h : s.needsReview = false) :
    (plan s).pending = recommend s.problem s.current := by
  simp [plan, h]

theorem review_blocks_plan (s : Session State Action) (h : s.needsReview = true) :
    (plan s).pending = none := by
  simp [plan, h]

theorem plan_preserves_history (s : Session State Action) :
    (plan s).history = s.history := rfl

theorem revise_clears_pending (s : Session State Action)
    (next : Problem State Action) (reason : String) :
    (revise s next reason).pending = none := rfl

theorem revise_increments (s : Session State Action)
    (next : Problem State Action) (reason : String) :
    (revise s next reason).revision = s.revision + 1 := rfl

/-- Explicit reassessment clears the local review flag. The supplied reason
    and replacement problem do not authenticate or validate that reassessment. -/
theorem revise_clears_review (s : Session State Action)
    (next : Problem State Action) (reason : String) :
    (revise s next reason).needsReview = false := rfl

theorem revise_history_prefix (s : Session State Action)
    (next : Problem State Action) (reason : String) :
    ∃ tail, (revise s next reason).history = s.history ++ tail := by
  exact ⟨_, rfl⟩

theorem revise_keeps_event (s : Session State Action)
    (next : Problem State Action) (reason : String) (e : Event State Action)
    (h : e ∈ s.history) : e ∈ (revise s next reason).history := by
  exact List.mem_append_left _ h

theorem inspect_covered_iff [DecidableEq State] (s : Session State Action)
    (a : Action) (actual : Trace State) (reason : String) :
    (inspect s a actual reason).covered = true ↔
      actual ∈ s.problem.model.predict s.current a := by
  simp [inspect]

/-- A successful observation has these exact effects, regardless of whether
    its reported outcome agrees with the model or with the chosen goals. -/
theorem observe_spec [DecidableEq State] (s : Session State Action)
    (actual : Trace State) (reason : String) {next : Session State Action}
    (h : observe s actual reason = some next) :
    ∃ a, s.pending = some a ∧ next.problem = s.problem ∧
      next.current = actual.last ∧ next.revision = s.revision + 1 ∧
      next.pending = none ∧
      next.needsReview = (s.needsReview || !(inspect s a actual reason).passes) ∧
      next.history = s.history ++ [.observed (inspect s a actual reason)] := by
  unfold observe at h
  cases hp : s.pending with
  | none => simp [hp] at h
  | some a =>
      simp only [hp, Option.some.injEq] at h
      subst next
      exact ⟨a, rfl, rfl, rfl, rfl, rfl, rfl, rfl⟩

theorem observe_requires_pending [DecidableEq State] (s : Session State Action)
    (actual : Trace State) (reason : String) (h : s.pending = none) :
    observe s actual reason = none := by
  simp [observe, h]

theorem observe_clears_pending [DecidableEq State] (s : Session State Action)
    (actual : Trace State) (reason : String) {next : Session State Action}
    (h : observe s actual reason = some next) : next.pending = none := by
  obtain ⟨_, _, _, _, _, hp, _, _⟩ := observe_spec s actual reason h
  exact hp

theorem observe_increments [DecidableEq State] (s : Session State Action)
    (actual : Trace State) (reason : String) {next : Session State Action}
    (h : observe s actual reason = some next) : next.revision = s.revision + 1 := by
  obtain ⟨_, _, _, _, hv, _, _, _⟩ := observe_spec s actual reason h
  exact hv

theorem observe_history_prefix [DecidableEq State] (s : Session State Action)
    (actual : Trace State) (reason : String) {next : Session State Action}
    (h : observe s actual reason = some next) :
    ∃ tail, next.history = s.history ++ tail := by
  obtain ⟨a, _, _, _, _, _, _, hh⟩ := observe_spec s actual reason h
  exact ⟨[.observed (inspect s a actual reason)], hh⟩

theorem observe_keeps_event [DecidableEq State] (s : Session State Action)
    (actual : Trace State) (reason : String) {next : Session State Action}
    (h : observe s actual reason = some next) (e : Event State Action)
    (he : e ∈ s.history) : e ∈ next.history := by
  obtain ⟨tail, hh⟩ := observe_history_prefix s actual reason h
  rw [hh]
  exact List.mem_append_left _ he

/-- Any failed observation check blocks continued planning until an explicit
    reassessment. This includes coverage, horizon, boundary or goal failures. -/
theorem observe_failed_check_requires_review [DecidableEq State]
    (s : Session State Action) {a : Action} (hp : s.pending = some a)
    (actual : Trace State) (reason : String) {next : Session State Action}
    (h : observe s actual reason = some next)
    (failed : (inspect s a actual reason).passes = false) :
    next.needsReview = true := by
  simp only [observe, hp, Option.some.injEq] at h
  subst next
  simp [failed]

theorem observe_miss_requires_review [DecidableEq State]
    (s : Session State Action) {a : Action} (hp : s.pending = some a)
    (actual : Trace State) (reason : String) {next : Session State Action}
    (h : observe s actual reason = some next)
    (miss : (inspect s a actual reason).covered = false) :
    next.needsReview = true := by
  apply observe_failed_check_requires_review s hp actual reason h
  simp [Observation.passes, miss]

theorem observe_miss_blocks_replan [DecidableEq State]
    (s : Session State Action) {a : Action} (hp : s.pending = some a)
    (actual : Trace State) (reason : String) {next : Session State Action}
    (h : observe s actual reason = some next)
    (miss : (inspect s a actual reason).covered = false) :
    (plan next).pending = none :=
  review_blocks_plan next (observe_miss_requires_review s hp actual reason h miss)

theorem observe_preserves_review [DecidableEq State] (s : Session State Action)
    (actual : Trace State) (reason : String) {next : Session State Action}
    (h : observe s actual reason = some next) (review : s.needsReview = true) :
    next.needsReview = true := by
  obtain ⟨a, _, _, _, _, _, hr, _⟩ := observe_spec s actual reason h
  simpa [review] using hr

/-- Conditional transfer for a planner-produced proposal. If the supplied
    observation is covered, all three reported checks hold. Coverage itself
    remains an assumption; this does not authenticate the observation. -/
theorem planned_covered_guarantee [DecidableEq State] (s : Session State Action)
    {a : Action} (hp : (plan s).pending = some a)
    (actual : Trace State) (reason : String)
    (covered : (inspect (plan s) a actual reason).covered = true) :
    (inspect (plan s) a actual reason).horizonMatches = true ∧
    (inspect (plan s) a actual reason).boundariesHold = true ∧
    (inspect (plan s) a actual reason).sufficient = true := by
  have hr : recommend s.problem s.current = some a := by
    by_cases review : s.needsReview = true
    · simp [plan, review] at hp
    · simpa [plan, review] using hp
  have hc : actual ∈ s.problem.model.predict s.current a :=
    (inspect_covered_iff (plan s) a actual reason).mp covered
  have hg := observed_guarantee s.problem s.current hr actual hc
  simp only [inspect, plan, decide_eq_true_eq, List.all_eq_true]
  exact hg

end VeraMath.Revision
