# M-03 · Mathematics of the Philosophical Engine

**WIRKLICH / REALLY? · Research specification 0.1 · 7 November 2026 · Unvalidated; no independent peer review. English translation draft.**

[Move the weight](https://alexanderr1991.github.io/Vera/en/philosophischer-motor/#gewicht) · [Where a bound can mislead](#joint-effects) · [Deutsch](../philosophischer-motor-mathematik.md)

> **Which assumption would change our judgement?**
>
> "Unresolved", "incomparable", "blocked", and "reasoned disagreement" are legitimate outputs.

This specification unifies the existing [M-01 multi-criteria challenge](../mathematischer-pruefstand.md), [M-02 mathematics between minds](../mathematik-des-dazwischen.md), [META-01 correction rule](../selbstkorrektur.md), [R0–R4 review maturity](../erkenntnisreife.md), [fundamental-question loop](../grundfragen-kreislauf.md), [scoped agreements](../schnittmengen.md) and [AI charter](../ki-charta.md). The [direction index](collective-morality.md) and [expert-agent network](atlas-specialist-agents.md) are documented in this repository as **unvalidated research proposals**. Their inclusion does not establish effectiveness or activate them. M-03 does not change that status.

[The mathematics of the paths we see](../mathematik-innerer-wege.md#english) adds five fictional cases about speaking up, conversation order, care, lost futures and conflicting assumptions.

## 1. Typed output, not a universal score

For a question $q$, context $c$, evidence $E$, value profiles $Z$, objections $O$, and version $t$, the proposed output is:

$$
\mathcal M(q,c,E,Z,O,t) =
(\text{claim type},\,\text{findings},\,\text{objections},\,\text{uncertainty},\,
\text{review maturity},\,\text{dissent},\,\text{direction?},\,
\text{next test},\,\text{revision}).
$$

**In words:** report the claim kind, supporting reasons, strongest countercase, limitations, maturity of review, recorded disagreement, optional context-dependent direction, next falsification attempt and traceable version **as separate fields**.

Empirical claims require evidence and causal scrutiny; formal claims require proofs or countermodels; normative propositions require disclosed value premises and affected perspectives; interpretations demand contextual examination; metaphors suggest questions rather than measurements. R0–R4 is a **record of review**, not the probability of truth. Recorded agreement is **not** evidence of truth.

### Findings, agreement and decisions

**Formal clarification · 10 November 2026 · Definition and design rule, not an empirically validated decision engine.** Voting can govern a collective decision. Whether an alleged effect is supported requires a different examination. A scientific finding alone does not establish a public obligation.

For a specific empirical question $q$, scope $c$, available evidence $E$ and declared examination and modelling assumptions $M$, write:

$$
B=F(q,c,E,M).
$$

$B$ is a **reasoned finding with uncertainty and limits**, not a truth bit. $E$ includes relevant observations, prior knowledge and counterevidence with provenance; $M$ identifies measurement, comparison, analysis and assumptions for causal interpretation. Possession of data alone does not determine $B$. An effect without adequate support stays open. One person can present a sound finding or communicate an already examined result; its justification rests on inspectable examination.

For a claim or proposed action $x$, its exact version $v$ and a named, nonempty participant set $P$, record separately:

$$
C(x,v,P)=\{(i,r_i):i\in P\},\qquad
r_i\in\{\mathrm{yes},\mathrm{no},\mathrm{open}\}.
$$

**In words:** who supports this exact version? Missing or outdated responses stay open. The record establishes neither voluntariness nor completeness of representation. A majority decision, a unanimous agreement and the consent of everyone affected are different claims.

An accountable action decision also depends on options $\mathcal A$, findings $B$, justified value premises $Z$ and an explicitly identified procedure $R$:

$$
D=G_R(\mathcal A,B,Z,C).
$$

$R$ identifies authority, decision rules, rights, safeguards and routes to correction. $G_R$ is a **placeholder for an accountable procedure**, not an implemented optimiser or proof of legitimacy. Outcomes may include a decision under stated uncertainty, deferral or unresolved disagreement. Political decisions do not necessarily require every affected person's individual consent; an agreement described as voluntary cannot convert a refusal into consent.

**Separation rule.** Holding options $\mathcal A$, values $Z$ and procedure $R$ fixed, define the report $\mathcal S(q,c,E,M,C)=(B,C,D)$ using the rules above. For fixed $q,c,E,M$ and arbitrary agreement records $C_1,C_2$:

$$
\pi_B\mathcal S(q,c,E,M,C_1)=\pi_B\mathcal S(q,c,E,M,C_2)=F(q,c,E,M).
$$

$\pi_B$ reads only the finding field. **Reason:** $C$ is not an argument of $F$; recounting agreement cannot change the finding while its grounds remain unchanged. This is a chosen interface rule, not a claim of statistical independence between politics and science. If discussion supplies new observations, a reasoned objection or a corrected analysis, $E$ or $M$ changes and $B$ needs re-examination. Expert testimony can also be justified evidence, but its sources, methods and dependencies require scrutiny rather than a headcount.

**Counterchecks within the design:**

**Scope boundary:** if $q$ asks about agreement itself, recorded responses are relevant observations in $E$. Changing them violates the fixed-evidence premise. The rule prohibits treating mere vote counts as a substitute for examining an effect; it does not prohibit studying agreement scientifically.

- A million yes responses without adequate evidence leave an effect open. Agreement can still be recorded as agreement.
- A supported finding can coexist with no consent to a proposed intervention. $B$ entails neither $C$ nor a unique decision $D$ without additional value and procedural premises.
- The same finding can inform different decisions under different justified goals. This does not make the finding relative to a vote.
- One person demonstrates an analysis error. Revise $M$, then $B$, and re-examine decisions that depend on it. Agreement to a changed proposal must be sought again, not automatically transferred.

**Application and revision boundary.** “Investigate effectiveness / decide on an obligation” requires a precise outcome, population, comparison and uncertainty, alongside a separate justification of the obligation. This example makes no claim about any particular vaccine or the appropriateness of a mandate. Refine the separation rule if it excludes relevant testimony as mere votes or prevents decisions under explicitly stated uncertainty. Scientific examination and democratic legitimacy remain distinct tasks; public criticism and participation can improve conditions for inquiry without guaranteeing correct findings.

This clarifies the existing type separation. It introduces no review grade, changes no claim-register entries and implements no automatic evidence assessment. [Plain-language application](../methode.md#english) · [Methodological background on transparency and reproducibility](https://www.nationalacademies.org/read/25303/chapter/3).

## 2. Typed, revision-aware knowledge graph

$$
G_t=(V_t,E_t,\tau_V,\tau_E,\pi_t).
$$

**In words:** nodes hold questions, versioned claims, sources, objections, people affected in aggregate, options and value premises. Typed edges represent support, attack, dependency or analogy, and provenance records the exact source and version. Analogy **does not establish proof**. The current question and claim registers are not a complete live semantic graph.

One hundred AI agents citing the same study under the same ID yield **one source ID**, not one hundred independent studies or human endorsements. Actual independence cannot be established by declaring different IDs.

When a validated statistical model exists, Bayes' theorem may update probabilistic hypotheses:

$$
P(H\mid E)=\frac{P(E\mid H)P(H)}{P(E)},\qquad P(H)>0,\ P(E)>0.
$$

This requires justified priors, likelihoods, treatment of correlated evidence, and calibration. No generic "probability that this moral claim is true" follows.

## 3. M-01: Incomplete multi-criteria order

For explicitly selected criteria $g:X\to\mathbb R^k$, weak Pareto dominance is

$$
x\succeq_P y\iff\forall j:\ g_j(x)\ge g_j(y).
$$

**In words:** x is no worse than y on every chosen dimension. Vectors (1,0) and (0,1) are incomparable, so no universal +1/−1 ranking follows. The relation is a partial order on criterion vectors, generally only a preorder on actions. Rights and protections may constrain choices **without being compensable by an aggregate benefit**; the legitimacy of those protections remains a normative public question.

## 4. M-02: Accurate understanding and agreement differ

On $m>0$ agreed 0–4 items, let

$$
d(x,y)=\frac{1}{4m}\sum_j|x_j-y_j|,
\quad V(B\rightarrow A)=1-d(a,\widehat a_B),
\quad K(A,B)=1-d(a,b).
$$

**In words:** directed accuracy V tests how correctly B restates A's *expressed* answers; K reports the similarity between A's and B's own answers. Perfect accuracy may coexist with complete disagreement, and agreement may coexist with inaccurate restatement. These implications follow from definitions, not an empirical law. See the [two-item diagram](../vera-mathematisch.md#english). Ordinal scale assumptions, coercion, lived experience and the [untested H-M02 hypothesis](../mathematik-des-dazwischen.md) are separate.

## 5. M-03: Context-dependent direction with bounds

For an option $a$ compared with a baseline $b$, affected population, time horizon, and disclosed evidence assumptions, suppose **hypothetical** normalized effect dimensions

$$
d_j\in[\ell_j,u_j]\subseteq[-1,1],
\qquad w_j(z)\ge0,\quad \sum_jw_j(z)=1.
$$

For each **normative** value profile $z$, define

$$
I_z=\sum_jw_j(z)d_j,\qquad
I_z\in\left[\sum_jw_j(z)\ell_j,\ \sum_jw_j(z)u_j\right].
$$

**In words:** a conditional directional score is a weighted sum of assumed effects. The lower and upper bounds follow by multiplying the effect inequalities by nonnegative weights and adding. This is elementary interval arithmetic, **not a validation of the effects, weights, normalization, or ethical criteria**. Toy intervals are **not statistical confidence intervals**.

### Joint effects

Let $S$ be the nonempty set of jointly feasible effect vectors within the stated intervals, and let $Z$ be a nonempty set of profiles. A strictly positive lower bound $L_z=\sum_j w_j(z)\ell_j$ for each profile **suffices** for a positive score throughout $S$. The interval inequality gives $I_z(d)\ge L_z>0$. When each profile can attain its lower bound within $S$, the condition is also **necessary**, since at that point $I_z(d)=L_z$. This holds in particular for the full Cartesian product of the intervals. The negative case follows by using the upper bounds and reversing the signs.

**Correction, 15 December 2026.** The [previous draft](https://github.com/AlexanderR1991/Vera/blob/a2ba047402ecaa675e78ab6636a879093cff1abc/docs/en/philosophical-motor-mathematics.md) omitted the feasibility condition for the converse. The [mathematical review](../mathematischer-pruefstand.md#9-modellprüfung-vom-8-november-2026--model-review) already contained a counterexample.

![All feasible pairs lie on a diagonal and have mean +0.1. The cross at the two separate minima lies off that line.](../../public/images/m03-coupling.svg)

In this fictional example, $-0.5\le x\le 0.5$ and $y=0.2-x$. Every point on the bright line has mean $(x+y)/2=0.1$. The cross combines the individual minima. They would average $-0.4$, but they occur at opposite ends of the line. The prototype receives only the individual intervals and cannot infer this coupling.

### When does the result flip?

A fictional group considers adding a support programme for adults. We assume these normalised effects over one year compared with using no additional programme. All values in [SYN-M03-01](../../public/research/philosophical-motor-examples.v0.json) are invented.

| Effect | Lower | Estimate | Upper |
| --- | ---: | ---: | ---: |
| Agency | +0.1 | +0.2 | +0.3 |
| Care | +0.4 | +0.5 | +0.6 |
| Available resources | −0.6 | −0.4 | −0.2 |

How much weight $r$ should resources receive? Agency and care share the rest equally. The effect assumptions stay fixed.

![The white line crosses zero at r = 7/15. At B, the hatched band still extends above zero.](../../public/images/m03-weights.svg)

Read $r$ from 0 to 1 along the horizontal axis. The white line follows the weighted estimates. The hatched area shows the range between the lower and upper bounds.

$$
\begin{aligned}
L(r)&=0.25-0.85r,\\
I(r)&=\tfrac{1-r}{2}(0.2+0.5)-0.4r=0.35-0.75r,\\
U(r)&=0.45-0.65r.
\end{aligned}
$$

| Profile | Weights in table order | Lower | Estimate | Upper |
| --- | --- | ---: | ---: | ---: |
| A | 40%, 40%, 20% | +0.08 | +0.20 | +0.32 |
| B | 20%, 20%, 60% | −0.26 | −0.10 | +0.06 |

The estimate changes sign at $r=7/15$. At B, the estimate is negative while the upper bound remains positive. The whole band lies below zero only for $r>9/13$ and above zero only for $r<5/17$. Choosing the weights remains a value judgement.

[Move the weight](https://alexanderr1991.github.io/Vera/en/philosophischer-motor/#gewicht) · [Counterchecks](../../tests/motor-figures.test.mjs)

### What the prototype returns

| Case | Computation | Direction | Safeguards |
| --- | --- | --- | --- |
| SYN-M03-01 | `illustrative_only` | `profile_sensitive` | `declared_pass` |
| SYN-M03-02 | `illustrative_only` | `positive_across_profiles` | `blocked` |
| SYN-M03-03 | `missing_data` | `undetermined` | `pending` |

With complete valid synthetic effects, the prototype computes profiles even when a safeguard has failed or remains unresolved. It reports the safeguard separately. In case 03 one effect is missing, so the profile list stays empty. Invalid synthetic inputs return `invalid_input`.

The code requires at least two distinct weight vectors and accepts weight sums within $10^{-9}$ of one. The exact bounds above assume exact normalisation. For $k$ dimensions it tests signs against a margin of $2k$ times `Number.EPSILON`. It checks whether all lower bounds exceed the margin or all upper bounds fall below its negative. Otherwise it reports `profile_sensitive` when estimates have opposite signs outside the margin, and `undetermined` for the remaining cases. This numerical precaution cannot remove uncertainty in the assumed effects.

### Hard publication boundary

The code at [src/lib/philosophical-motor.mjs](../../src/lib/philosophical-motor.mjs) only scores records explicitly marked `kind: "synthetic"`. Inputs without this label return `not_scored`. The label alone cannot verify the origin of the data. **Every** result has `public_score_allowed: false`. Self-declared review flags cannot open the gate. No live moral index, calibration study, independent effect validation, human authorization or production AI service exists.

Any future public index needs a separate human-approved policy, context-specific and independently validated evidence, meaningful uncertainty, plural value profiles, genuine calibration, noncompensatory rights constraints, auditability, and appeal. The still-open KM-0.1 proposal suggests R3+ as a necessary evidential gate, **not** a sufficient certification.

## 6. Exact scoped agreement, not a vote

Whether A and B want to talk now is a separate question. Each chooses to take part. Either can end mediation even if they support the proposal. [Participation rule and worked example](../vermittlung.md#who-can-end-the-conversation)

For a particular proposal version $P^v$, distinguish

$$
F(P^v)\in\{\text{feasible},\text{infeasible},\text{unknown}\}
$$
from each person's response
$$
C_i(P^v)\in\{\text{yes},\text{no},\text{abstain},\text{pending}\}.
$$

**In words:** the commitments must be simultaneously feasible **and** the named participants must explicitly consent to the **same version**. Silence is not assent. Revising a clause requires renewed approval. Nor does agreeing on a plan establish a contested empirical fact or broad social consensus. The prototype requires an explicit `pass` for safeguards, `yes` for feasibility and a current yes from every named party. Unknown safeguards leave the case open. The function checks version keys. The [encounter wrapper](../../src/lib/vera-encounter.mjs) includes the wording in the key. If a caller passes only an unchanged version number, a rewrite may go unnoticed. Real consent, rights and feasibility require people.

## 7. Revision and collective intelligence

For explicitly recorded `depends_on` edges, a changed claim $x$ defines a review queue of reachable dependents:

$$
\operatorname{Impact}(x)=
\{y\in V\setminus\{x\}:x\leadsto_D y\}.
$$

Follow only dependency edges $D$ from a premise to a dependent. Exclude the changed node even if a cycle leads back to it.

**In words:** mark downstream claims for further examination; **never** automatically alter truth, R-levels or recorded consensus. Cycles must not create infinite review loops.

The current six atlas fields and 23 specialist topics could guide future agent roles. Their outputs are drafts, **not votes**: count generated answers, independent observations and human endorsements separately. The counts may happen to coincide. Knowing the first cannot determine the others. Leave unverified counts open. A synthesis must preserve a supported core, qualified objections, missing evidence, competing normative premises, and a route back to exact Q-/U-/claim versions.

**No convergence guarantee:** a fallible revision can make a system worse. Even for a pre-defined measurable error $L_t$, we cannot assume $L_{t+1}\le L_t$. Better correction is an empirical hypothesis to be tested against credible alternatives, not a mathematical consequence of repeated revision.

## 8. Evaluation, falsification and unresolved work

The proposed evaluation vector separately tracks true errors found, false alarms, correction quality, visibility of disagreement, harm, time/cost and later independent transfer. Better-looking agreement alone is not a good outcome.

**H-M03 (untested):** For pre-registered synthetic and later independently checkable scenarios, typed multi-output reasoning might identify conflicts, missing information and hard safeguards more reliably than a one-number response without unacceptable increases in false alarms or burden. Null results, worse performance, reduced accessibility or harms would limit or refute the usefulness claim.

Open issues include arbitrary scale choice, causal identification, statistical dependency, representation and legitimacy of value weights, rights conflicts, Goodhart effects, minority suppression, external validity, and privacy.

## 9. What is actually implemented

The new prototype also reads the current public claim register through a **read-only adapter**, keeping original R0–R4 and consensus states intact and never inferring a direction. It contains deterministic functions for toy interval aggregation, weight validation, noncompensatory safeguarding, exact-version hypothetical consent, provenance-ID audit and a dependency-review queue. [Synthetic cases](../../public/research/philosophical-motor-examples.v0.json) and [Node tests](../../tests/philosophical-motor.test.mjs) exercise these invariants. The published claims and fundamental-question registers remain unchanged. **There is no automatic cross-domain inference, autonomous expert swarm, real scoring, social-vote engine or AI proof of moral truth.**

A correct outcome can be **"not comparable under the disclosed assumptions."** This is a productive limit rather than a failure.

*German primary draft: [Mathematik des philosophischen Motors](../philosophischer-motor-mathematik.md).*
