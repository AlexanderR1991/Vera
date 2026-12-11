import VeraMath.Selection

/-!
Small public-reasoning examples, not empirical or moral axioms.

The countermodels below make a limited non-entailment precise: the displayed
information is compatible with two modeled situations requiring different
answers. They do not measure real populations, establish causes of real pay
differences, judge actual speech or replace evidence about an actual event.
Additional justified assumptions can exclude one of the modeled situations.
-/
namespace VeraMath.PublicReason

/-! ## An aggregate does not generally identify a particular person -/

/-- Two fictional people and a fully specified binary property. Neither value
    denotes nationality, a police suspicion, or a judgment about a real person. -/
structure GroupWorld where
  first : Bool
  second : Bool
  deriving DecidableEq, Repr

def GroupWorld.count (w : GroupWorld) : Nat :=
  (if w.first then 1 else 0) + (if w.second then 1 else 0)

def firstHasProperty : GroupWorld := ⟨true, false⟩
def secondHasProperty : GroupWorld := ⟨false, true⟩

/-- The same mixed aggregate, including its denominator, permits opposite
    answers about the first person. All-zero or all-one complete populations
    are not counterexamples of this kind. -/
theorem aggregate_does_not_determine_individual :
    firstHasProperty.count = secondHasProperty.count ∧
      firstHasProperty.first = true ∧ secondHasProperty.first = false := by
  decide

/-- No function of this count alone recovers the first person's property in
    every modeled world. This does not deny probabilistic information in a
    statistic, or the value of additional individual evidence. -/
theorem no_individual_decoder :
    ¬ ∃ decode : Nat → Bool, ∀ w : GroupWorld, decode w.count = w.first := by
  rintro ⟨decode, h⟩
  have ha : decode 1 = true := h firstHasProperty
  have hb : decode 1 = false := h secondHasProperty
  rw [ha] at hb
  contradiction

/-! ## An observed pay pair does not identify a direct deduction -/

/-- A deliberately small pay mechanism. Baselines may themselves need causal
    explanation: zero direct deduction does NOT mean no discrimination in the
    circumstances that produced a role or baseline. Values are fictional. -/
structure PayWorld where
  firstBaseline : Nat
  secondBaseline : Nat
  secondDirectDeduction : Nat
  deriving DecidableEq, Repr

def PayWorld.observed (w : PayWorld) : Nat × Nat :=
  (w.firstBaseline, w.secondBaseline - w.secondDirectDeduction)

def directDeduction : PayWorld := ⟨20, 20, 4⟩
def differentBaselines : PayWorld := ⟨20, 16, 0⟩

/-- Both worlds display 20 and 16. One contains a direct deduction of four;
    the other contains no direct deduction, but different baselines. This is
    non-identification in this model, not an estimate of any real pay gap. -/
theorem same_pay_different_direct_deduction :
    directDeduction.observed = differentBaselines.observed ∧
      0 < directDeduction.secondDirectDeduction ∧
      differentBaselines.secondDirectDeduction = 0 := by
  decide

theorem no_pay_only_deduction_decoder :
    ¬ ∃ decode : Nat × Nat → Bool,
      ∀ w : PayWorld, decode w.observed = decide (0 < w.secondDirectDeduction) := by
  rintro ⟨decode, h⟩
  have ha : decode (20, 16) = true := h directDeduction
  have hb : decode (20, 16) = false := h differentBaselines
  rw [ha] at hb
  contradiction

/-! ## Optimal within the supplied list is not automatically global -/

/-- A genuine computation by the proved selector. All three candidates are
    eligible and use their displayed natural-number cost. The omitted option
    is not found until it is supplied. No real policy cost is asserted. -/
theorem restricted_optimum_misses_better :
    Selection.choose (fun _ : Nat => true) id [10, 20] = some 10 ∧
      Selection.choose (fun _ : Nat => true) id [10, 20, 1] = some 1 ∧
      1 ∉ ([10, 20] : List Nat) ∧ 1 < 10 := by
  decide

/-! ## A chosen label-independent rule is invariant under relabeling -/

/-- The author of a concrete application must justify which facts are relevant.
    Here `camp` is deliberately excluded from the input to the chosen rule. -/
structure LabeledCase (Facts : Type u) where
  relevant : Facts
  camp : Bool

def applyRule (rule : Facts → Bool) (x : LabeledCase Facts) : Bool :=
  rule x.relevant

/-- A conditional consistency result. It does not prove that the chosen rule
    is just, that two actual speech cases have equal relevant facts, or that
    real-world harms and contexts may be ignored. -/
theorem same_rule_same_relevant_facts (rule : Facts → Bool)
    (left right : LabeledCase Facts) (same : left.relevant = right.relevant) :
    applyRule rule left = applyRule rule right := congrArg rule same

theorem camp_swap_preserves_rule (rule : Facts → Bool)
    (facts : Facts) (leftCamp rightCamp : Bool) :
    applyRule rule ⟨facts, leftCamp⟩ = applyRule rule ⟨facts, rightCamp⟩ := rfl

/-- In contrast, the explicit rule "approve my camp" changes its answer when
    only the camp changes. This counterexample is not a diagnosis of a person. -/
theorem camp_only_rule_changes_answer :
    (LabeledCase.camp ⟨(7 : Nat), true⟩) ≠
      (LabeledCase.camp ⟨(7 : Nat), false⟩) := by
  decide

/-! ## Votes alone do not logically entail an external fact -/

/-- `fact` is deliberately unconstrained by the ballots. A statistical model
    of informed voters, reliable testimony, or a rule about legitimate joint
    decisions adds assumptions that this countermodel does not contain. -/
structure BallotWorld where
  ballots : List Bool
  fact : Bool
  deriving DecidableEq, Repr

/-- For any fixed ballot list, including unanimity, two permitted model worlds
    retain exactly those ballots while assigning opposite truth values. -/
theorem votes_do_not_determine_truth (ballots : List Bool) :
    ∃ yes no : BallotWorld,
      yes.ballots = ballots ∧ no.ballots = ballots ∧
      yes.fact = true ∧ no.fact = false := by
  exact ⟨⟨ballots, true⟩, ⟨ballots, false⟩, rfl, rfl, rfl, rfl⟩

/-- There is no universally correct truth decoder from ballots under precisely
    the unrestricted model above. This does not deny evidential value under
    additional assumptions or the legitimacy of a majority decision. -/
theorem no_vote_only_truth_decoder :
    ¬ ∃ decode : List Bool → Bool,
      ∀ w : BallotWorld, decode w.ballots = w.fact := by
  rintro ⟨decode, h⟩
  have ha : decode [true, true, true] = true := h ⟨[true, true, true], true⟩
  have hb : decode [true, true, true] = false := h ⟨[true, true, true], false⟩
  rw [ha] at hb
  contradiction

end VeraMath.PublicReason
