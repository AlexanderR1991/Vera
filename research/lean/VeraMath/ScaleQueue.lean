import Std

/-! A serialized, abstract receipt counter. The proof does not model storage,
authentication, semantic review, availability, or concurrent workers. -/
namespace VeraMath.ScaleQueue

structure Counts where
  accepted : Nat
  pending : Nat
  reviewing : Nat
  completed : Nat

def balanced (s : Counts) : Prop :=
  s.accepted = s.pending + s.reviewing + s.completed

inductive Event where
  | admit
  | assign
  | complete
  | appeal
  | retry

def step (s : Counts) (capacity workers : Nat) : Event → Counts
  | .admit =>
      if s.accepted < capacity then
        { s with accepted := s.accepted + 1, pending := s.pending + 1 }
      else s
  | .assign =>
      if 0 < s.pending ∧ s.reviewing < workers then
        { s with pending := s.pending - 1, reviewing := s.reviewing + 1 }
      else s
  | .complete =>
      if 0 < s.reviewing then
        { s with reviewing := s.reviewing - 1, completed := s.completed + 1 }
      else s
  | .appeal =>
      if 0 < s.completed then
        { s with completed := s.completed - 1, pending := s.pending + 1 }
      else s
  | .retry =>
      if 0 < s.reviewing then
        { s with reviewing := s.reviewing - 1, pending := s.pending + 1 }
      else s

/-- Each abstract transition preserves receipt accounting, including rejection. -/
theorem step_balanced (s : Counts) (capacity workers : Nat) (e : Event)
    (h : balanced s) : balanced (step s capacity workers e) := by
  cases e <;> simp only [step] <;> split <;> simp_all [balanced] <;> omega

def run (s : Counts) (capacity workers : Nat) : List Event → Counts
  | [] => s
  | e :: rest => run (step s capacity workers e) capacity workers rest

theorem history_balanced (s : Counts) (capacity workers : Nat) (events : List Event)
    (h : balanced s) : balanced (run s capacity workers events) := by
  induction events generalizing s with
  | nil => exact h
  | cons e rest ih =>
      exact ih (step s capacity workers e) (step_balanced s capacity workers e h)

/-- The host decides whether a particular receipt is reviewing. The reply
number is not an authentication credential. -/
def accepts (reviewing : Bool) (current reply : Nat) : Bool :=
  if reviewing = true ∧ current = reply then true else false

theorem stale_round_rejected (reviewing : Bool) (current reply : Nat)
    (old : reply < current) : accepts reviewing current reply = false := by
  have ne : current ≠ reply := by omega
  simp [accepts, ne]

theorem fresh_round_allowed (round : Nat) : accepts true round round = true := by
  simp [accepts]

end VeraMath.ScaleQueue
