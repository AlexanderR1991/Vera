import VeraMath

/-!
Inspect the logical dependencies of the engine's central guarantees.
Run with `lake env lean Audit.lean`. Standard logical axioms are distinct from
assumptions supplied as theorem parameters; no world model is asserted here.
-/
#print axioms VeraMath.Selection.choose_spec
#print axioms VeraMath.Selection.choose_none_iff
#print axioms VeraMath.Selection.choose_exists
#print axioms VeraMath.Selection.choose_head_of_minimal
#print axioms VeraMath.Direction.classify_toward_iff
#print axioms VeraMath.Direction.classify_conflict_iff
#print axioms VeraMath.Pareto.no_exact_total_score
#print axioms VeraMath.Pareto.sum_preserves_dominance
#print axioms VeraMath.Forward.eligible_iff
#print axioms VeraMath.Forward.recommend_spec
#print axioms VeraMath.Forward.recommend_none_iff
#print axioms VeraMath.Forward.recommend_exists
#print axioms VeraMath.Forward.mem_alternatives_iff
#print axioms VeraMath.Forward.no_empty_forecast
#print axioms VeraMath.Forward.recommended_horizon_positive
#print axioms VeraMath.Forward.observed_guarantee
#print axioms VeraMath.Forward.unsafe_forecast_blocks
#print axioms VeraMath.Forward.not_permitted_blocks
#print axioms VeraMath.Revision.review_blocks_plan
#print axioms VeraMath.Revision.revise_clears_pending
#print axioms VeraMath.Revision.revise_history_prefix
#print axioms VeraMath.Revision.observe_spec
#print axioms VeraMath.Revision.observe_clears_pending
#print axioms VeraMath.Revision.observe_history_prefix
#print axioms VeraMath.Revision.observe_failed_check_requires_review
#print axioms VeraMath.Revision.observe_miss_blocks_replan
#print axioms VeraMath.Revision.planned_covered_guarantee
#print axioms VeraMath.ForwardExamples.all_cases_pass
#print axioms VeraMath.ForwardExamples.correction_changes_next_proposal
#print axioms VeraMath.PublicReason.aggregate_does_not_determine_individual
#print axioms VeraMath.PublicReason.no_individual_decoder
#print axioms VeraMath.PublicReason.same_pay_different_direct_deduction
#print axioms VeraMath.PublicReason.no_pay_only_deduction_decoder
#print axioms VeraMath.PublicReason.restricted_optimum_misses_better
#print axioms VeraMath.PublicReason.same_rule_same_relevant_facts
#print axioms VeraMath.PublicReason.camp_swap_preserves_rule
#print axioms VeraMath.PublicReason.camp_only_rule_changes_answer
#print axioms VeraMath.PublicReason.votes_do_not_determine_truth
#print axioms VeraMath.PublicReason.no_vote_only_truth_decoder
#print axioms VeraMath.CorrectionReach.overlap_iff
#print axioms VeraMath.CorrectionReach.balance
#print axioms VeraMath.CorrectionReach.missed_iff
#print axioms VeraMath.CorrectionReach.never_worse_iff
#print axioms VeraMath.CorrectionReach.same_totals_different_gaps
#print axioms VeraMath.CorrectionReach.more_hits_more_missed
#print axioms VeraMath.CorrectionReach.any_gap_without_inventory
#print axioms VeraMath.ObjectionStudy.possible_iff
#print axioms VeraMath.ObjectionStudy.guaranteed_iff
#print axioms VeraMath.ObjectionStudy.feasible_iff
#print axioms VeraMath.ObjectionStudy.ceiling
#print axioms VeraMath.ObjectionStudy.pilot_ceiling
#print axioms VeraMath.ObjectionStudy.pooled_gain_hides_loss
#print axioms VeraMath.OriginLoss.survives_iff
#print axioms VeraMath.OriginLoss.critical_iff
#print axioms VeraMath.OriginLoss.critical_iff_frequency
#print axioms VeraMath.OriginLoss.robust_iff_no_common
#print axioms VeraMath.OriginLoss.robust_iff_survives
#print axioms VeraMath.OriginLoss.duplicate_iff
#print axioms VeraMath.OriginLoss.duplicate_robust
#print axioms VeraMath.OriginLoss.robust_mono
#print axioms VeraMath.OriginLoss.disjoint_pair_suffices
#print axioms VeraMath.OriginLoss.triangle_example
#print axioms VeraMath.OriginLoss.same_pair_counts
#print axioms VeraMath.OriginLoss.no_profile_decoder
