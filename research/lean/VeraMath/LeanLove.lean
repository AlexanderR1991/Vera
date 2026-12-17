/-
  Vera · Liber Amoris                         Lean = Love
  Begleitdatei zum Essay vom 17. Dezember 2026
  Prüfung mit Lean 4.19.0 im Ordner dieser Datei: lean LeanLove.lean
  Nur die Standardumgebung von Lean wird benötigt.

  Die Aussagen betreffen Funktionen auf den zugelassenen Fällen.
  Welche Fälle zugelassen sind, wer was sieht und was jemand tun soll,
  entscheiden Menschen. Das Modell kennt keine Wahrscheinlichkeiten.
-/

namespace VeraMath.LeanLove

variable {W O S A : Type}

/-- Für jeden Fall gibt es einen mit derselben sichtbaren Information
    und einem anderen Wert der verborgenen Ja/Nein-Aussage. -/
def KeepsOpen (view : W → O) (hidden : W → Bool) : Prop :=
  ∀ x, ∃ y, view y = view x ∧ hidden y ≠ hidden x

/-- Nur ausgesprochene Urteile müssen stimmen. 'none' lässt die Frage offen. -/
def Sound (view : W → O) (hidden : W → Bool) (judge : O → Option Bool) : Prop :=
  ∀ x b, judge (view x) = some b → hidden x = b

/-- Satz I. Eine sichere Teilantwort muss sich am mehrdeutigen Fall enthalten.
    Hier genügt ein einziges Paar. Andere Fälle dürfen eindeutig sein. -/
theorem must_abstain {view : W → O} {hidden : W → Bool}
    {judge : O → Option Bool} (ok : Sound view hidden judge)
    {x y : W} (same : view y = view x) (apart : hidden y ≠ hidden x) :
    judge (view x) = none := by
  cases h : judge (view x) with
  | none => rfl
  | some b =>
    have hy : judge (view y) = some b := (congrArg judge same).trans h
    exact (apart ((ok y b hy).trans (ok x b h).symm)).elim

/-- Wenn schon die Antwort zusammen mit dem Vorwissen beide Werte offenlässt,
    gilt das auch für jede daraus exakt bestimmte Handlung. -/
theorem action_open {view : W → O} {hidden : W → Bool} {act : W → A}
    (reply : W → S) (choose : O → S → A)
    (correct : ∀ x, choose (view x) (reply x) = act x)
    (safe : KeepsOpen (fun x => (view x, reply x)) hidden) :
    KeepsOpen (fun x => (view x, act x)) hidden := by
  intro x
  obtain ⟨y, eq, diff⟩ := safe x
  have v : view y = view x := congrArg Prod.fst eq
  have r : reply y = reply x := congrArg Prod.snd eq
  have e : act y = act x := by rw [← correct y, ← correct x, v, r]
  exact ⟨y, Prod.ext v e, diff⟩

/-- Satz II. Kriterium für eine ausreichende Antwort, die beide Werte offenlässt.
    Die Rückrichtung erlaubt als Antwort direkt die verlangte Handlung.
    Ob man diese Antwort tatsächlich erhalten kann, ist eine zusätzliche Frage. -/
theorem disclosure_iff (view : W → O) (hidden : W → Bool) (act : W → A) :
    (∃ (S : Type) (reply : W → S) (choose : O → S → A),
      (∀ x, choose (view x) (reply x) = act x) ∧
      KeepsOpen (fun x => (view x, reply x)) hidden) ↔
    KeepsOpen (fun x => (view x, act x)) hidden := by
  constructor
  · intro h
    obtain ⟨S, reply, choose, correct, safe⟩ := h
    exact action_open reply choose correct safe
  · intro h
    exact ⟨A, act, fun _ a => a, fun _ => rfl, h⟩

/- Die drei Sonntage. Alle vier Kombinationen sind per Modellannahme möglich.
   important ist der Wahrheitswert eines Satzes, keine Skala für ein Gefühl.
   confirmed bedeutet eine ausdrückliche, rechtzeitige Zusage. -/
structure Sunday where
  important : Bool
  confirmed : Bool

def absences (_ : Sunday) : Nat := 3

theorem three_sundays (judge : Nat → Option Bool)
    (ok : Sound absences Sunday.important judge) : judge 3 = none :=
  must_abstain ok (x := ⟨true, false⟩) (y := ⟨false, false⟩) rfl (by decide)

/-- Platz genau bei Zusage. Zu jeder Zeile gibt es die jeweils andere Zeile
    derselben Spalte in der Abbildung des Essays. -/
theorem seat_open :
    KeepsOpen (fun w : Sunday => (absences w, w.confirmed)) Sunday.important := by
  intro w
  refine ⟨⟨!w.important, w.confirmed⟩, rfl, ?_⟩
  change (!w.important) ≠ w.important
  cases w.important <;> decide

/-- Mehr Vorwissen kann die Mehrdeutigkeit aufheben. Im eingeschränkten
    Modell 'Zusage nur bei Wichtigkeit' verrät eine Zusage den Wert true. -/
def Linked := {w : Sunday // w.confirmed = true → w.important = true}

theorem extra_assumption :
    ¬ KeepsOpen (fun w : Linked => (absences w.val, w.val.confirmed))
      (fun w => w.val.important) := by
  intro h
  obtain ⟨y, eq, diff⟩ := h ⟨⟨true, true⟩, fun _ => rfl⟩
  have hy : y.val.confirmed = true := congrArg Prod.snd eq
  exact diff (y.property hy)

/-- Für das Essen am Tisch: Eine sichtbare Markierung, die exakt die
    Finanzierung anzeigt, lässt keine alternative Finanzierung offen. -/
theorem revealing_mark {W O : Type} (x : W) (view : W → O) (funded : W → Bool) :
    ¬ KeepsOpen (fun w => (view w, funded w)) funded := by
  intro h
  obtain ⟨_, eq, diff⟩ := h x
  exact diff (congrArg Prod.snd eq)

-- Hängt ein Beweis von Axiomen ab? Der Lean-Befehl listet sie einzeln auf.
#print axioms must_abstain
#print axioms action_open
#print axioms disclosure_iff
#print axioms three_sundays
#print axioms seat_open
#print axioms extra_assumption
#print axioms revealing_mark

end VeraMath.LeanLove
