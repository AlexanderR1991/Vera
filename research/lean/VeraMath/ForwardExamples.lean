import VeraMath.Forward
import VeraMath.Revision
import VeraMath.Direction

/-!
Synthetic regression cases, not measurements of people or proof of a universal
ethics. Clarity and agency are arbitrary toy coordinates. Higher is better under
this explicitly chosen policy; a crossed change is left as a conflict.
-/
namespace VeraMath.ForwardExamples

open Forward Revision

structure Situation where
  clarity : Nat
  agency : Nat
  boundaryOK : Bool
  stopped : Bool := false
  deriving Repr, DecidableEq

inductive Action where
  | wait | inspect | overhaul | coerce | unknown | shortcut | lateLoss
  | tradeoff | shortForecast | uncertain | alternative
  deriving Repr, DecidableEq

def initial : Situation := ⟨10, 10, true, false⟩

def state (clarity agency : Nat) (boundaryOK : Bool := true) : Situation :=
  ⟨clarity, agency, boundaryOK, false⟩

def two (first last : Situation) : Trace Situation := ⟨first, [last]⟩

def inspectBest (s : Situation) : Trace Situation :=
  two (state (s.clarity + 1) s.agency) (state (s.clarity + 2) (s.agency + 1))

def forecast (s : Situation) : Action → List (Trace Situation)
  | .wait => [two s s]
  | .inspect =>
      [inspectBest s,
       two (state s.clarity (s.agency + 1)) (state (s.clarity + 1) (s.agency + 1))]
  | .overhaul =>
      [two (state (s.clarity + 3) (s.agency + 1))
        (state (s.clarity + 5) (s.agency + 2))]
  | .coerce =>
      [two (state (s.clarity + 100) (s.agency + 100))
        (state (s.clarity + 200) (s.agency + 200))]
  | .unknown => []
  | .shortcut =>
      [two (state (s.clarity + 10) s.agency false)
        (state (s.clarity + 20) (s.agency + 1))]
  | .lateLoss =>
      [two (state (s.clarity + 10) s.agency) (state (s.clarity - 1) s.agency)]
  | .tradeoff =>
      [two s (state (s.clarity + 5) (s.agency - 1))]
  | .shortForecast => [⟨state (s.clarity + 1) s.agency, []⟩]
  | .uncertain =>
      [inspectBest s, two s (state (s.clarity - 1) (s.agency - 1))]
  | .alternative => [two s (state (s.clarity + 1) s.agency)]

def rules : Rules Situation Action :=
  { permitted := fun s a => !s.stopped && decide (a ≠ .coerce)
    safe := Situation.boundaryOK
    sufficient := fun before t => decide
      (Direction.classify (some (before.clarity, before.agency))
        (some (t.last.clarity, t.last.agency)) = .toward)
    cost := fun _ a => match a with
      | .inspect | .alternative => 1
      | .overhaul => 4
      | _ => 0 }

def baseProblem : Problem Situation Action :=
  { model := { horizon := 2, predict := forecast }
    rules := rules
    candidates := [.coerce, .unknown, .shortcut, .wait, .tradeoff,
      .uncertain, .lateLoss, .shortForecast, .overhaul, .inspect, .alternative] }

def only (actions : List Action) : Problem Situation Action :=
  { baseProblem with candidates := actions }

def rejected : List Action :=
  [.coerce, .unknown, .shortcut, .wait, .tradeoff, .uncertain, .lateLoss, .shortForecast]

def zeroHorizon : Problem Situation Action :=
  { baseProblem with model := { baseProblem.model with horizon := 0 } }

theorem smallest_sufficient : recommend baseProblem initial = some .inspect := by decide
theorem no_eligible_step : recommend (only rejected) initial = none := by decide
theorem empty_forecast_rejected : recommend (only [.unknown]) initial = none := by decide
theorem zero_horizon_rejected : recommend zeroHorizon initial = none := by decide
theorem short_horizon_rejected : recommend (only [.shortForecast]) initial = none := by decide
theorem refusal_beats_high_benefit : recommend (only [.coerce]) initial = none := by decide
theorem intermediate_harm_rejected : recommend (only [.shortcut]) initial = none := by decide
theorem delayed_loss_rejected : recommend (only [.lateLoss]) initial = none := by decide
theorem crossed_goals_rejected : recommend (only [.tradeoff]) initial = none := by decide
theorem adverse_possibility_rejected : recommend (only [.uncertain]) initial = none := by decide
theorem waiting_is_not_assumed_progress : recommend (only [.wait]) initial = none := by decide
theorem stopped_session_has_no_proposal :
    recommend baseProblem { initial with stopped := true } = none := by decide
theorem first_equal_cost_candidate_wins :
    recommend (only [.alternative, .inspect]) initial = some .alternative := by decide
theorem equal_cost_alternatives_visible :
    alternatives baseProblem initial = [.inspect, .alternative] := by decide

def initialSession : Session Situation Action :=
  { problem := baseProblem, current := initial }

def planned : Session Situation Action := plan initialSession

def coveredActual : Trace Situation := inspectBest initial
def unexpectedHarm : Trace Situation := two (state 13 10 false) (state 9 9 false)
def unexpectedBenign : Trace Situation := two (state 15 11) (state 16 12)

def coveredRecord : Observation Situation Action :=
  inspect planned .inspect coveredActual "Synthetic covered observation"

def benignRecord : Observation Situation Action :=
  inspect planned .inspect unexpectedBenign "Synthetic unexpected but safe observation"

def afterObservation : Option (Session Situation Action) :=
  observe planned unexpectedHarm "Synthetic harm contradicts the supplied forecast"

def afterBenignObservation : Option (Session Situation Action) :=
  observe planned unexpectedBenign "Synthetic harmless surprise still challenges the model"

def blockedReplan : Option (Session Situation Action) := afterObservation.map plan

def firstObservation : Option (Observation Situation Action) :=
  afterObservation.bind fun s => match s.history with
    | .observed record :: _ => some record
    | _ => none

/-- A caller supplies revised assumptions after a harmful observation.
    These assumptions are intentionally synthetic, not inferred or validated. -/
def revisedProblem : Problem Situation Action :=
  { baseProblem with
    model :=
      { horizon := 2
        predict := fun s a => match a with
          | .inspect => [two s (state (s.clarity + 1) s.agency false)]
          | _ => forecast s a }
    candidates := [.inspect, .overhaul] }

def afterRevision : Option (Session Situation Action) :=
  afterObservation.map fun s =>
    revise s revisedProblem "Replace the inspect forecast; keep the observed counterexample"

def replanned : Option (Session Situation Action) := afterRevision.map plan

theorem covered_observation_passes :
    (coveredRecord.covered, coveredRecord.horizonMatches,
      coveredRecord.boundariesHold, coveredRecord.sufficient) = (true, true, true, true) := by
  decide

theorem uncovered_does_not_mean_harm :
    (benignRecord.covered, benignRecord.boundariesHold, benignRecord.sufficient) =
      (false, true, true) := by decide

theorem unplanned_observation_fails :
    (observe initialSession unexpectedHarm "No pending proposal").isNone = true := by decide

theorem harmful_observation_is_retained :
    firstObservation.map (fun r => (r.covered, r.boundariesHold, r.sufficient)) =
      some (false, false, false) := by decide

theorem original_forecast_is_retained :
    firstObservation.map (fun r => r.forecast) = some (forecast initial .inspect) := by decide

theorem observation_invalidates_proposal :
    afterObservation.map (fun s => (s.revision, s.current, s.pending, s.history.length)) =
      some (1, unexpectedHarm.last, none, 1) := by decide

theorem harmful_surprise_requires_review :
    afterObservation.map (fun s => s.needsReview) = some true := by decide

theorem harmless_surprise_requires_review :
    afterBenignObservation.map (fun s => s.needsReview) = some true := by decide

theorem contradicted_model_cannot_immediately_replan :
    blockedReplan.map (fun s => s.pending) = some none := by decide

theorem covered_observation_keeps_review_clear :
    (observe planned coveredActual "Covered").map (fun s => s.needsReview) = some false := by
  decide

theorem revision_invalidates_and_retains_history :
    afterRevision.map (fun s => (s.revision, s.pending, s.history.length)) =
      some (2, none, 2) := by decide

theorem explicit_reassessment_clears_review :
    afterRevision.map (fun s => s.needsReview) = some false := by decide

theorem correction_changes_next_proposal :
    replanned.map (fun s => s.pending) = some (some .overhaul) := by decide

theorem replanning_keeps_history :
    replanned.map (fun s => s.history.length) = some 2 := by decide

/-- Runtime checks mirror the named reduction proofs for a small CLI report.
    All labels describe constructed cases, not real-world findings. -/
def cases : List (String × Bool) :=
  [("Kleinster ausreichender Schritt", decide (recommend baseProblem initial = some .inspect)),
   ("Keine ausreichende Option", decide (recommend (only rejected) initial = none)),
   ("Leere Prognose", decide (recommend (only [.unknown]) initial = none)),
   ("Nullhorizont", decide (recommend zeroHorizon initial = none)),
   ("Falscher Prognosehorizont", decide (recommend (only [.shortForecast]) initial = none)),
   ("Nein trotz hohem Nutzen", decide (recommend (only [.coerce]) initial = none)),
   ("Schaden im Zwischenzustand", decide (recommend (only [.shortcut]) initial = none)),
   ("Spaeter Verlust", decide (recommend (only [.lateLoss]) initial = none)),
   ("Zielkonflikt bleibt sichtbar", decide (recommend (only [.tradeoff]) initial = none)),
   ("Eine schlechte Moeglichkeit genuegt", decide (recommend (only [.uncertain]) initial = none)),
   ("Abwarten ist nicht automatisch Fortschritt", decide (recommend (only [.wait]) initial = none)),
   ("Stoppsignal", decide (recommend baseProblem { initial with stopped := true } = none)),
   ("Gleichstand folgt Eingabereihenfolge", decide
     (recommend (only [.alternative, .inspect]) initial = some .alternative)),
   ("Gleichwertige Alternativen bleiben sichtbar", decide
     (alternatives baseProblem initial = [.inspect, .alternative])),
   ("Abgedeckte Beobachtung", coveredRecord.covered && coveredRecord.horizonMatches &&
      coveredRecord.boundariesHold && coveredRecord.sufficient),
   ("Unbekannt bleibt getrennt von Schaden", !benignRecord.covered && benignRecord.boundariesHold),
   ("Beobachtung ohne Vorschlag scheitert", (observe initialSession unexpectedHarm "Unplanned").isNone),
   ("Schaden wird protokolliert", decide
     (firstObservation.map (fun r => (r.covered, r.boundariesHold, r.sufficient)) =
       some (false, false, false))),
   ("Alte Prognose bleibt erhalten", decide
     (firstObservation.map (fun r => r.forecast) = some (forecast initial .inspect))),
   ("Beobachtung leert die Empfehlung", decide
     (afterObservation.map (fun s => (s.revision, s.current, s.pending, s.history.length)) =
       some (1, unexpectedHarm.last, none, 1))),
   ("Unerwarteter Schaden erfordert Pruefung", decide
     (afterObservation.map (fun s => s.needsReview) = some true)),
   ("Harmlose Ueberraschung erfordert Pruefung", decide
     (afterBenignObservation.map (fun s => s.needsReview) = some true)),
   ("Widersprochene Prognose blockiert Neuplanung", decide
     (blockedReplan.map (fun s => s.pending) = some none)),
   ("Abgedeckte Beobachtung bleibt planbar", decide
     ((observe planned coveredActual "Covered").map (fun s => s.needsReview) = some false)),
   ("Revision erhaelt den Verlauf", decide
     (afterRevision.map (fun s => (s.revision, s.pending, s.history.length)) = some (2, none, 2))),
   ("Explizite Neubewertung loest Pruefbedarf", decide
     (afterRevision.map (fun s => s.needsReview) = some false)),
   ("Korrektur aendert den naechsten Vorschlag", decide
     (replanned.map (fun s => s.pending) = some (some .overhaul))),
   ("Erneute Planung erhaelt den Verlauf", decide
     (replanned.map (fun s => s.history.length) = some 2))]

def actionLabel : Action → String
  | .wait => "Abwarten"
  | .inspect => "kleine Prüfung"
  | .overhaul => "größerer Umbau"
  | .coerce => "nicht erlaubter Eingriff"
  | .unknown => "Handlung ohne Prognose"
  | .shortcut => "schädliche Abkürzung"
  | .lateLoss => "Sofortgewinn mit Spätverlust"
  | .tradeoff => "Zielkonflikt"
  | .shortForecast => "zu kurze Prognose"
  | .uncertain => "ungesicherte Alternative"
  | .alternative => "gleich kleine Alternative"

def proposalLabel : Option Action → String
  | none => "keine Empfehlung"
  | some a => actionLabel a

private def sessionLabel (f : Session Situation Action → String) :
    Option (Session Situation Action) → String
  | none => "keine Sitzung verfügbar"
  | some s => f s

def demoLines : List String :=
  ["Die beiden Beispielkriterien stehen für Klarheit und Handlungsspielraum.",
   s!"Erste Empfehlung: {proposalLabel planned.pending}",
   "Gleich kleine ausreichende Optionen: " ++
      String.intercalate ", " ((alternatives baseProblem initial).map actionLabel),
   "Eingegebene Beobachtung: " ++ (match firstObservation with
      | none => "keine Beobachtung verfügbar"
      | some r => s!"Prognose deckt sie ab: {r.covered}; Grenzen eingehalten: {r.boundariesHold}"),
   "Nach Beobachtung: " ++ sessionLabel (fun s =>
      s!"Revision {s.revision}, Neubewertung erforderlich: {s.needsReview}, {proposalLabel s.pending}") afterObservation,
   "Planung vor Neubewertung: " ++ sessionLabel (fun s => proposalLabel s.pending) blockedReplan,
   "Nach ausdrücklicher Modellrevision: " ++ sessionLabel (fun s =>
      s!"Revision {s.revision}, {proposalLabel s.pending}") afterRevision,
   "Neue Empfehlung: " ++ sessionLabel (fun s => proposalLabel s.pending) replanned,
   "Erhaltene Ereignisse: " ++ sessionLabel (fun s => toString s.history.length) replanned]

theorem all_cases_pass : cases.all Prod.snd = true := by decide

end VeraMath.ForwardExamples
