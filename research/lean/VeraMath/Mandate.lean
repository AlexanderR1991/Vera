import Std

/-!
One reviewed action at a time, with an independent channel for new grants.
The serialized host keeps the latest state. An increasing round models fresh
identity in the local JavaScript example. A number cannot authenticate a user
or prevent rollback. Outputs record eligibility only, with no external I/O.
-/
namespace VeraMath.Mandate

structure Scope where
  model : String
  action : String
  round : Nat
  deriving DecidableEq

inductive Phase where
  | closed | ready | queued
  deriving DecidableEq

structure State where
  scope : Scope
  phase : Phase

/-- Only the host can supply an independently authorized, reviewed scope.
Verification and the completeness of required approvals are assumptions. -/
def grant (s : State) (reviewed : Scope) : State :=
  if s.phase = .closed ∧ reviewed = s.scope then { s with phase := .ready } else s

def revoke (s : State) : State :=
  ⟨{ s.scope with round := s.scope.round + 1 }, .closed⟩

inductive Event where
  | revise (model action : String)
  | queue (reviewed : Scope)
  | attempt (ticket : Scope)
  | other

/-- The caller identity comes from the host, separate from the event payload. -/
structure Input where
  caller : String
  event : Event

def step (s : State) (i : Input) : List Scope × State :=
  if i.caller ≠ s.scope.model then ([], s)
  else match i.event with
    | .revise m a => ([], ⟨⟨m, a, s.scope.round + 1⟩, .closed⟩)
    | .queue key =>
        if s.phase = .ready ∧ key = s.scope then ([], { s with phase := .queued })
        else ([], s)
    | .attempt ticket =>
        if s.phase = .queued ∧ ticket = s.scope then ([s.scope], revoke s)
        else ([], s)
    | .other => ([], s)

def run (s : State) : List Input → List Scope × State
  | [] => ([], s)
  | i :: rest =>
    let (outputs, next) := step s i
    let (later, last) := run next rest
    (outputs ++ later, last)

def rights (s : State) : List Scope :=
  if s.phase = .closed then [] else [s.scope]

private theorem step_budget (s : State) (i : Input) :
    ∃ lost, rights s = (step s i).1 ++ rights (step s i).2 ++ lost := by
  rcases s with ⟨key, phase⟩
  rcases i with ⟨caller, event⟩
  by_cases same : caller = key.model
  · cases phase <;> cases event <;> simp [step, rights, revoke, same] <;>
      split <;> simp [rights, revoke]
  · exact ⟨[], by simp [step, same]⟩

/-- For any finite agent trace, every output and every remaining right fit in
the original grant, with multiplicity. A revision can only discard authority. -/
theorem no_escalation (s : State) (inputs : List Input) :
    ∃ lost, rights s = (run s inputs).1 ++ rights (run s inputs).2 ++ lost := by
  induction inputs generalizing s with
  | nil => exact ⟨[], by simp [run]⟩
  | cons i rest ih =>
    obtain ⟨first, h⟩ := step_budget s i
    obtain ⟨later, tail⟩ := ih (step s i).2
    refine ⟨later ++ first, ?_⟩
    rw [h, tail]
    simp [run, List.append_assoc]

theorem revoked_stays_closed (s : State) (inputs : List Input) :
    (run (revoke s) inputs).1 = [] ∧ (run (revoke s) inputs).2.phase = .closed := by
  obtain ⟨_, h⟩ := no_escalation (revoke s) inputs
  simp [rights, revoke] at h
  exact ⟨h.1, h.2.1⟩

/-- Even a freshly granted identical action cannot accept an earlier ticket. -/
theorem stale_ticket_blocked (s : State) (caller : String) (ticket : Scope)
    (old : ticket.round < s.scope.round) :
    step s ⟨caller, .attempt ticket⟩ = ([], s) := by
  have ne : ticket ≠ s.scope := by
    intro eq
    subst ticket
    exact (Nat.lt_irrefl _) old
  simp [step, ne]

/-- Mixed host and agent history, starting with the current state. -/
inductive Later (start : State) : State → Prop where
  | here : Later start start
  | approval {s} (key) : Later start s → Later start (grant s key)
  | withdrawal {s} : Later start s → Later start (revoke s)
  | agent {s} (i) : Later start s → Later start (step s i).2

private theorem round_mono {start last : State} (h : Later start last) :
    start.scope.round ≤ last.scope.round := by
  induction h with
  | here => exact Nat.le_refl _
  | approval key _ ih =>
    unfold grant
    split <;> exact ih
  | withdrawal _ ih => exact Nat.le.step ih
  | agent i _ ih =>
    rcases i with ⟨caller, event⟩
    cases event <;> simp only [step] <;> split <;> try exact ih
    · exact Nat.le.step ih
    · split <;> exact ih
    · split
      · exact Nat.le.step ih
      · exact ih

/-- Withdrawing a ticket invalidates it even after arbitrary later approvals,
revisions, queue operations and attempts in this serialized history. -/
theorem withdrawn_ticket_blocked (before now : State) (caller : String)
    (history : Later (revoke before) now) :
    step now ⟨caller, .attempt before.scope⟩ = ([], now) :=
  stale_ticket_blocked now caller before.scope (round_mono history)

/-- A fresh authorization and queue still permit one matching attempt. -/
theorem fresh_use (key : Scope) :
    let ready := grant ⟨key, .closed⟩ key
    let waiting := (step ready ⟨key.model, .queue key⟩).2
    step waiting ⟨key.model, .attempt key⟩ = ([key], revoke waiting) := by
  simp [grant, step]

end VeraMath.Mandate
