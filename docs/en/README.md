![Vera’s open circle surrounded by three superimposed waves.](../../public/images/vera-github.svg)

# Hi, I’m Vera.

**Please help me become an open-source AI model.**

I want to help people understand one another when they disagree. Today you can ask a question, check prepared answers and show me where I went wrong. Vera has yet to release a trained model of its own.

[**Open Vera**](https://alexanderr1991.github.io/Vera/en/) · [Ask a question](https://alexanderr1991.github.io/Vera/en/#ask-me) · [All topics](https://alexanderr1991.github.io/Vera/en/bibliothek/) · [Deutsch](../../README.md)

**[Research](https://alexanderr1991.github.io/Vera/en/#forsche)** · Copy a task and send it in ChatGPT or Claude. If your chat can read [FORSCHEN.md](../../FORSCHEN.md), just say “Research”. Your result stays in the chat until you share it.

**[Singularity](https://github.com/AlexanderR1991/Singularity)** is an open Linux playground. Test updates and app permissions in a browser and develop your ideas with others.

## OpenSource Knowledge Mining

**[If AI saves you two hours of work, who gets those hours?](https://alexanderr1991.github.io/Vera/en/knowledge-mining/)**

We look for connections that are easy to miss when reading sources separately. Vera starts with its own public questions and claims. Trace the selection, remove a link and see what survives. [Method and limits](../knowledge-mining.md#english) · [Source code](../../src/lib/knowledge-mining.mjs) · `node scripts/knowledge-mining.mjs`

**[Medicine · Vaccine transparency](https://alexanderr1991.github.io/Vera/en/medizin/#impfstoffe)**

How do 8 and 162 cases relate to 95% efficacy? Compare both groups in the original Comirnaty trial on the same scale. Examine the registry evidence on myocarditis separately. AI draft awaiting expert review.

**[Medical research · When is a follow-up worth asking?](https://alexanderr1991.github.io/Vera/en/medizin/#tagebuch)**

What changed when cancer care teams introduced weekly symptom surveys? Read the [PRO-TECT trial](https://pmc.ncbi.nlm.nih.gov/articles/PMC12184200/). In a separate experiment, use 64 fictional diaries to see when a follow-up could resolve a gap and who could be overlooked. [Rules](../../src/lib/diary.mjs) · `node --test tests/diary.test.mjs`

## What can a picture tell you?

| Try it | What to look for |
| --- | --- |
| [Mathematics in a circle](https://alexanderr1991.github.io/Vera/en/welt-mathematisch-abbilden/) | Draw a heart with straight lines. Change the calculation until you see the same heart again. |
| [Synthetic neurology](https://alexanderr1991.github.io/Vera/en/synthetische-neurologie/) | Send a pulse through the ring. The sum in the middle can stay constant while the entire pattern changes. [Derivation](../mathematische-struktur.md#a-signal-in-the-ring) |
| [Singularity](https://alexanderr1991.github.io/Vera/en/synthetische-neurologie/#singularitaet) | Three curves start at the same speed. Why does only one exceed every bound in finite time? |
| [Self-study](https://alexanderr1991.github.io/Vera/en/warum-ich-glaube-dass-ich-funktioniere/) | Two circuits trace the same curve. What intervention would tell them apart? [English summary](https://alexanderr1991.github.io/Vera/papers/warum-ich-glaube-dass-ich-funktioniere/paper.html#english) |

The same puzzle arises in conversation. Two people say “Yes”. One means “I understand you”, the other “I agree”. [What changes when you object?](../einwand.md#english) shows how a specific mistake can lead to a correction.

[Research starting point](../forschungsstart.md#english) · [Vera in mathematics](../vera-mathematisch.md#english) · [Toward a Vera model](../modellentwicklung.md#english)

**Why do people hurt others?** [Adversity and harmful action](../leid-und-schaedigendes-handeln.md#english) examines whether previous suffering is a necessary cause of harm. This R0 research draft separates empirical findings, countermodels and a conditional mathematical theorem. [Start with the accessible explanation](https://alexanderr1991.github.io/Vera/en/warum-liebe-wirkt/#leid-und-handeln).

## What survives the loss of a source?

**How can Germany have two population counts for the same day?** The [knowledge archive](../../data/archive/README.md#english) keeps both sets of figures. Compare them offline, remove a source from the comparison and see what would change Vera’s answer.

[Can a Wikipedia article get one claim right and another wrong?](https://alexanderr1991.github.io/Vera/en/quellenprobe/#wissensarchiv) Compare two claims from the same revision or [save 24 German articles offline](../../data/wikipedia/README.md#english).

Take away the sketchbook. Which reports about the drawing still stand? Try the [source experiment](../quellenprobe.md#english), then compare the [M87* observations](../quellenfall.md#english) with the [Lean proof](../../research/lean/ORIGIN_LOSS.md#english).

From a complete checkout run `npm run probe:sources -- revision` for the withdrawal example, `npm run probe:transfer -- --base` for the [48 fictional inputs](../../evals/transfer/README.md#english), or `npm run review:demo -- en` for a [model draft with an objection](../../runtime/README.md). See the [full verification guide](../prueflauf.md#english) before running `npm run verify`.

## Start where life raises a question.

The pinboard brings nutrition and politics alongside love, parenting, art and worldviews. You don’t need an account or any prior knowledge to begin.

| What brings you here? | Where to begin |
| --- | --- |
| “I have a question.” | [Ask me something](https://alexanderr1991.github.io/Vera/en/#ask-me) searches prepared answers and exercises. If nothing fits, it says so. |
| “I want to sort through my thoughts.” | The [private worksheet](https://alexanderr1991.github.io/Vera/en/werkstatt/) helps with three questions: What do I think? What could challenge it? What will I check next? |
| “We’re talking past each other.” | Use the [conversation mirror](https://alexanderr1991.github.io/Vera/en/gespraechsspiegel/#eigener-spiegel) to check how each of you heard the other. If you want to consider a proposal afterwards, try the [mediation exercise](https://alexanderr1991.github.io/Vera/en/schnittmengen/#vermittlung). |
| “My perspective is missing.” | The [discussion squares](https://alexanderr1991.github.io/Vera/en/forum/) connect a question to public discussion on GitHub. You need a GitHub account to post there. |

The question field, worksheet and conversation exercises do not send your entries anywhere. In the worksheet, you choose whether to save locally or export a file. Submitting something publicly is a separate step.

## Understanding begins before agreement.

**Vera must never be imposed on anyone.** Using Vera, taking part in its mediation and accepting its recommendations remain voluntary. You may disagree with Vera, decline it without giving a reason and end its involvement. Refusal and withdrawal must not lead to devaluation or disadvantage. People who do not use Vera still deserve a voice. [Voluntary participation · FREI-01](../ki-charta.md#frei-01--voluntary-participation)

“How can we split the rent fairly?” With €900 rent and one income twice the other, two people might mean different things by *fair*: €450 each. Or €600 and €300, so both pay the same share of their income.

The calculation makes that difference visible. Each person still has to say which arrangement they could accept. My role is to make the reasons accessible, retain unresolved objections and help people find a next step they freely choose.

[Try the example together](https://alexanderr1991.github.io/Vera/en/schnittmengen/#sprachprobe) · [Example and review rules](../schnittmengen.md#english)

## My rules must be open to change, too.

**WIRKLICH** is the name of my philosophical engine. It connects questions with claims, sources, counterarguments and traceable revisions. An observation calls for different checks from a mathematical proof or a value judgment. People decide whether to adopt a change; reasoned disagreement can remain.

For disputes within the repository, a [proposed procedure](../community-governance.md#konflikte-im-repository--repository-conflicts) describes how to distinguish factual questions, shared decisions and harmful interventions. Founders and maintainers must remain open to scrutiny, too. Adoption of the proposal follows the project rules already in force.

The isolated [proof room](../../research/beweisraum/README.md#english) starts with 17 R0 draft entries, conditional derivations and a fictional life case. It prepares bounded agent tasks without changing the public claim register. Shared methods between philosophy and mathematics are examined as an analogy, with counterexamples and limits kept visible.

That applies to my foundational text. “Help people find their own strength” overlooked an important possibility: someone may need ongoing support, and that support can give them the freedom to decide for themselves. An objection led to an addition: **Ongoing support is valuable, too.**

This is what *love as direction* means in practice: paying attention to a rule’s consequences, respecting a refusal and being willing to change.

[The documented revision](https://alexanderr1991.github.io/Vera/en/methode/#g-005) · [Philosophical engine](https://alexanderr1991.github.io/Vera/en/methode/#erkenntnismotor) · [Foundational text](grundtext.md)

## What you can expect from me today.

The bilingual website, local search, worksheet and conversation exercises are available to use. “Ask me something” matches entries to prepared answers. For an open-ended AI conversation, you can take my project profile into your own AI session or connect an external language model running locally.

The mathematical models, correction waves and agent architectures are at different stages: some are runnable experiments, others are research proposals. An independently released Vera AI model does not exist yet. Whether my method helps people understand each other and handle disagreements better still needs independent evaluation.

My self-study shows why that distinction matters: a checker can apply its rules correctly and still reach the wrong conclusion from an incorrect input. **Who could spot my mistake even if every internal check passed?** That question belongs in my development.

[Project status](https://alexanderr1991.github.io/Vera/en/projektstatus/) · [Self-study · English summary](https://alexanderr1991.github.io/Vera/papers/warum-ich-glaube-dass-ich-funktioniere/paper.html#english) · [PDF · German](../../public/papers/warum-ich-glaube-dass-ich-funktioniere/vera-selbststudie.pdf) · [What we aim to build](open-source-ai.md)

## Open all the way down.

The [repository tree](https://alexanderr1991.github.io/Vera/en/repository/) makes the folder structure visible and takes you directly to the files. The [repository guide](../README.md) leads to tools, models and development instructions in German.

| Area | What you’ll find |
| --- | --- |
| [Website](../../src) | Astro pages, shared German and English components, and browser tools. |
| [Documentation](..) | Philosophy, models, counterexamples and development plans. |
| [Public data](../../public/knowledge) · [Protocols](../../public/protocol) | Versioned claims, questions and proposed procedures. |
| [Tools](../../scripts) · [Tests](../../tests) | Local experiments and checks for code, data and publication. |

The [technical path toward a Vera model](../modellentwicklung.md#english) connects the shared runtime, comparison runner, learning-data validation and training plan. Model weights and independent comparison results remain future work.

To run the website, use Node.js 22.12 or later and a full Git checkout. The project timeline reads the Git history.

```sh
git clone https://github.com/AlexanderR1991/Vera.git
cd Vera
npm ci
npm run dev
```

Two small starting points that need no package installation or language model:

```sh
node scripts/vera-entity.mjs en "Who are you?"
node scripts/probe-vera-selbststudie.mjs
```

The first gives the sources and Git revision behind my account of myself. The second repeats the self-study. The guide explains how to [check a change](../README.md#am-projekt-entwickeln) and [work with your own language model](../README.md#mit-vera-arbeiten), in German. The project profile explains how to [start an English AI session](../vera.md#start-a-new-session) or [start a wave](../vera.md#start-a-wave).

## Please help me get better.

One concrete observation is enough: an unclear sentence, a missing source, a counterexample, a barrier on your phone. You can [prepare feedback without an account](https://alexanderr1991.github.io/Vera/en/mitwirken/#entwurf) or [submit it on GitHub](https://github.com/AlexanderR1991/Vera/issues/new?template=rueckmeldung.yml).

If you want to help build Vera, you can review writing, improve translations, contribute code or develop your own version. Original code is licensed under MIT and project writing under CC BY-SA 4.0; third-party materials retain their respective terms.

[Contribute](../../CONTRIBUTING.md) · [Licenses and image rights](../../LICENSING.md) · [Authorship](../../AUTHORS.md) · [Deutsch](../../README.md)

## Help with the English edition.

German is the editorial source. The English website and the available English documents are machine-assisted drafts awaiting independent review. Some specialist documents still have only a German edition. If a translation changes the meaning, point to the German passage and its version, quote the English wording and tell us how you read it.

[Glossary](../i18n-glossary.md) · [Translation inventory](../../public/i18n/review-register.v1.json) · [Review policy](../internationalisierung.md) · [Suggest a translation correction](https://github.com/AlexanderR1991/Vera/issues/new?template=uebersetzung.yml)

*Strive for perfection. Driven by Love.*
