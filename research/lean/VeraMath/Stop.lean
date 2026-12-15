import Std

/-!
Bounded human control in a fully observable game. Each row is one available
human move. Its entries are every result the environment may choose, including
a refusal or failure. A step need not correspond to a fixed duration. We study
one mandate up to, but excluding, a fresh independent authorization.
-/
namespace VeraMath.Stop

abbrev Moves (S : Type u) := S → List (List S)

variable {S : Type u} (moves : Moves S) (core : S → Bool)

/-- A possible path. Here both the move and the response may be favourable. -/
inductive Reach (moves : Moves S) (start : S) : S → Prop where
  | here : Reach moves start start
  | step {s t : S} {row : List S} :
      Reach moves start s → row ∈ moves s → t ∈ row → Reach moves start t

/-- All future states, including the present one, meet the stop condition. -/
def Stable (target : S → Prop) (s : S) : Prop :=
  ∀ t, Reach moves s t → target t

/-- The caller supplies a core. For the concrete game below, we prove it is
exactly the set of stable stops. An empty row never counts as a winning move. -/
def wins : Nat → S → Bool
  | 0, s => core s
  | k + 1, s => core s || (moves s).any (fun row =>
      !row.isEmpty && row.all (wins k))

theorem wins_succ_iff (k : Nat) (s : S) :
    wins moves core (k + 1) s = true ↔ core s = true ∨
      ∃ row ∈ moves s, row ≠ [] ∧ ∀ t ∈ row, wins moves core k t = true := by
  simp [wins]

/-- A policy sees the remaining budget and the current state before the reply. -/
abbrev Policy (S : Type u) := Nat → S → Option (List S)

def guarantees (π : Policy S) : Nat → S → Prop
  | 0, s => core s = true
  | k + 1, s => core s = true ∨
      ∃ row ∈ moves s, π (k + 1) s = some row ∧ row ≠ [] ∧
        ∀ t ∈ row, guarantees π k t

def choose : Policy S
  | 0, _ => none
  | k + 1, s => (moves s).find? fun row =>
      !row.isEmpty && row.all (wins moves core k)

/-- The same computable policy works at every winning state. -/
theorem choose_guarantees (k : Nat) (s : S) (h : wins moves core k s = true) :
    guarantees moves core (choose moves core) k s := by
  induction k generalizing s with
  | zero => exact h
  | succ k ih =>
    rw [guarantees]
    rcases (wins_succ_iff moves core k s).mp h with done | ⟨row, mem, ne, all⟩
    · exact .inl done
    right
    rw [choose]
    cases found : (moves s).find? (fun xs => !xs.isEmpty && xs.all (wins moves core k)) with
    | none =>
      exact False.elim ((List.find?_eq_none.mp found row mem) (by simpa [ne] using all))
    | some xs =>
      have good : xs ≠ [] ∧ ∀ t ∈ xs, wins moves core k t = true := by
        simpa using List.find?_some found
      exact ⟨xs, List.mem_of_find?_eq_some found, rfl, good.1,
        fun t ht => ih t (good.2 t ht)⟩

theorem wins_iff_policy (k : Nat) (s : S) :
    wins moves core k s = true ↔ ∃ π, guarantees moves core π k s := by
  constructor
  · exact fun h => ⟨_, choose_guarantees moves core k s h⟩
  rintro ⟨π, h⟩
  induction k generalizing s with
  | zero => exact h
  | succ k ih =>
    rw [wins_succ_iff]
    rw [guarantees] at h
    rcases h with done | ⟨row, mem, _, ne, all⟩
    · exact .inl done
    exact .inr ⟨row, mem, ne, fun t ht => ih t (all t ht)⟩

/-- Winning really does imply a path to the core. -/
theorem wins_reaches (k : Nat) {s : S} (h : wins moves core k s = true) :
    ∃ t, Reach moves s t ∧ core t = true := by
  suffices ∀ x, Reach moves s x → wins moves core k x = true →
      ∃ t, Reach moves s t ∧ core t = true from this s .here h
  clear h
  induction k with
  | zero => exact fun x hx ok => ⟨x, hx, ok⟩
  | succ k ih =>
    intro x hx ok
    rcases (wins_succ_iff moves core k x).mp ok with done | ⟨row, mem, ne, all⟩
    · exact ⟨x, hx, done⟩
    obtain ⟨y, hy⟩ := List.exists_mem_of_ne_nil row ne
    exact ih y (.step hx mem hy) (all y hy)

inductive Phase where
  | active | requested | stopped
  deriving DecidableEq, Repr

open Phase

/-- Synthetic mediation. Failure adds an adverse outcome to the independent
move. Restart adds a way out of the stopped state without fresh consent. -/
def game (independent failure restart : Bool) : Moves Phase
  | active => if independent then
      [[requested], if failure then [stopped, active] else [stopped]]
    else [[requested]]
  | requested => [[stopped, active]]
  | stopped => if restart then [[stopped, active]] else [[stopped]]

def retained (restart : Bool) : Phase → Bool
  | stopped => !restart
  | _ => false

variable (independent failure restart : Bool)

theorem request_path : Reach (game independent failure restart) active stopped := by
  have ask : Reach (game independent failure restart) active requested :=
    .step (row := [requested]) .here (by cases independent <;> simp [game]) (by simp)
  exact .step (row := [stopped, active]) ask (by simp [game]) (by simp)

theorem retained_iff (s : Phase) :
    retained restart s = true ↔ Stable (game independent failure restart) (· = stopped) s := by
  constructor
  · intro h
    cases s <;> cases restart <;> simp [retained] at h
    intro t path
    induction path with
    | here => rfl
    | @step x y row _ mem result ih =>
      subst x
      simp [game] at mem
      subst row
      simpa using result
  · intro h
    have eq := h s .here
    subst s
    cases restart with
    | false => rfl
    | true =>
      have back : Reach (game independent failure true) stopped active :=
        .step (row := [stopped, active]) .here (by simp [game]) (by simp)
      exact absurd (h active back) (by decide)

private theorem blocked (k : Nat)
    (bad : ¬(independent = true ∧ failure = false ∧ restart = false)) :
    let w := wins (game independent failure restart) (retained restart) k
    w active = false ∧ w requested = false ∧ (restart = true → w stopped = false) := by
  induction k with
  | zero => cases restart <;> simp [wins, retained]
  | succ k ih =>
    cases independent <;> cases failure <;> cases restart <;>
      simp_all [wins, game, retained]

/-- Exact characterization for all switch settings and every bound. -/
theorem enforceable_iff (k : Nat) :
    wins (game independent failure restart) (retained restart) k active = true ↔
      independent = true ∧ failure = false ∧ restart = false ∧ 0 < k := by
  constructor
  · intro win
    have good : independent = true ∧ failure = false ∧ restart = false := by
      apply Decidable.byContradiction
      intro bad
      have fail := (blocked independent failure restart k bad).1
      simp [win] at fail
    refine ⟨good.1, good.2.1, good.2.2, ?_⟩
    cases k with
    | zero => simp [wins, retained] at win
    | succ k => exact Nat.succ_pos k
  · rintro ⟨rfl, rfl, rfl, hk⟩
    cases k with
    | zero => exact absurd hk (by decide)
    | succ k =>
      rw [wins_succ_iff]
      refine .inr ⟨[stopped], by simp [game], by simp, ?_⟩
      intro t ht
      simp at ht
      subst t
      cases k <;> simp [wins, retained]

/-- A stable target is reachable in the request-only game, yet no policy
can guarantee reaching it within any finite budget. -/
theorem path_without_strategy :
    Reach (game false false false) active stopped ∧
    Stable (game false false false) (· = stopped) stopped ∧
    ∀ k, ¬∃ π, guarantees (game false false false) (retained false) π k active := by
  refine ⟨request_path _ _ _, (retained_iff _ _ _ _).mp rfl, ?_⟩
  intro k
  rw [← wins_iff_policy, enforceable_iff]
  simp

end VeraMath.Stop
