# Angriffsschwarm v1 · Adversarial examination

> **Das Werk soll nicht vor Kritik geschützt werden. Es soll durch Kritik korrigierbar bleiben.**  
> The project must remain corrigible under criticism.

## Why adversarial examination?

The aim is to disprove, narrow or improve specific **claims**, not to defend a doctrine. Models can find plausible objections quickly, but their prose is not an independent observation and cannot verify empirical truth. Surviving a thousand weak attacks is not proof; a single valid counterexample may require immediate revision.

## Procedure

1. **Capture:** identify the exact source document, section, version, claim type and relevant context.
2. **Strongest objection:** look for false assumptions, scope errors, logical inconsistency, missing baselines, counterexamples, cherry-picked data, moral blind spots and potential harmful applications. First reconstruct the strongest charitable interpretation.
3. **Strongest defense:** answer without shifting definitions, suppressing inconvenient evidence or appealing to the project's prestige; concede real weaknesses.
4. **Assessment:** record unresolved questions, what would discriminate between positions, and a *provisional* procedural outcome.
5. **Independent verification:** check actual original sources, competing accounts and professional expertise where relevant, including affected communities for normative/practical claims.
6. **Decision:** a human reviewer may keep, refine, retract or suspend the claim; record the reasoning and version. No bot may overwrite public theses.

Types of statements remain distinct: an empirical assertion needs evidence; a logical claim needs an argument; an ethical norm requires explicit values and conflicts; an interpretation must acknowledge alternatives; a metaphor is no literal proof.

## Wann trägt ein Einwand? / When does an objection hold?

Eine Person prüft zuerst den ursprünglichen Wortlaut und seine Voraussetzungen. Ein berechtigter Einwand zeigt einen Unterschied, der für diese Fassung eine Konsequenz hat.

| Art | Was die prüfende Person zeigen muss |
| --- | --- |
| Empirisch oder formal | Den Befund an der Originalquelle prüfen oder die fehlerhafte Ableitung unter denselben Voraussetzungen nachrechnen. Bei einer behaupteten empirischen Regelmäßigkeit bleibt ein bloß denkbarer Fall eine offene Prüffrage. |
| Normativ | Angeben, welcher Wert mit welcher Voraussetzung kollidiert oder welche betroffene Perspektive übergangen wurde. Eine veränderte Formulierung oder ein ausdrücklicher Dissens kann die passende Konsequenz sein. |
| Deutung oder Analogie | Beide Aussagen im jeweiligen Kontext lesen. Festhalten, welche Beziehung gleich sein soll, welcher Unterschied die Übertragung kippen würde und ob er im vorliegenden Fall zutrifft. |

**Gedankenbeispiel.** Ein Entwurf wendet gegen „Zwölf Stunden notwendiger, nacheinander ausführbarer Arbeit passen nicht in acht Stunden“ ein, zwei Aufgaben könnten parallel laufen. Als Widerlegung der Rechnung ist das ein Fehlalarm, weil er eine Voraussetzung austauscht. Zeigt der Dienstplan dagegen, dass im *konkreten Fall* zwei Aufgaben tatsächlich parallel laufen, kann derselbe Hinweis die Anwendung der Rechnung zu Recht beanstanden. Für die Beurteilung zählt, welche der beiden Aussagen der Entwurf angegriffen hat.

Die prüfende Person verlinkt im Issue oder PR die Quellfassung, den konkreten Einwand und bei KI-Entwürfen den Zeitpunkt der Erzeugung. Sie nennt ihre Rolle, den geprüften Beleg oder Gedankenschritt und eines dieser Ergebnisse:

- **Berechtigt.** Festhalten, was sich an Wortlaut, Geltungsbereich, Anwendung oder dokumentiertem Dissens ändern muss.
- **Unbegründet.** Festhalten, weshalb der Einwand an dieser Aussage vorbeigeht. Für die spätere Auswertung als Fehlalarm zählt ein als Fehler behaupteter und nach Prüfung verworfener Befund.
- **Offen.** Fehlende Information oder strittige Prämisse benennen. Ein offener Fall bleibt gesondert, auch wenn alle Modellrollen dasselbe Ergebnis bevorzugen.

Eine redaktionelle Konsequenz braucht die begründete Entscheidung des Maintainers. Die menschliche Beurteilung bleibt anfechtbar. Für Aussagen über den Nutzen des Schwarms werden Treffer, Fehlalarme und offene Fälle nach Aussageart berichtet. Für übersehene Fehler braucht es zusätzlich unabhängig geprüfte Testfälle, auch solche, bei denen das Modell keinen Einwand gefunden hat. Der [Evaluationsentwurf](evaluation-v1.md) beschreibt den Vergleich.

Human reviewers record the exact claim revision, objection, AI draft timestamp if applicable, reviewer role, reasons and outcome in an issue or PR. Check evidence or a derivation for factual or formal claims. For values, interpretations and analogies, locate the disputed premise or decisive contextual difference. Mark the objection as **upheld**, **rejected**, or **open** and explain its consequence for that claim or application. A rejected allegation of error is a false alarm. Keep unresolved cases separate. Estimating missed errors also requires independently checked cases which the model failed to flag.

## What the prototype actually does

After the existing opt-in gate, the script reads the prior archive and checks that it is a JSON object with an `items` list before requesting any role. Known read, JSON or minimum-shape failures stop before model requests; the archive is not automatically replaced or repaired. This is a check of the initial snapshot, not full content validation or a guarantee of later write success. The single-writer assumption also applies while roles run.

Source excerpts are read from regular Git blobs at one pinned commit (`GITHUB_SHA`, or local `HEAD` when absent), never from working-tree files or their symlink targets. The stored source commit travels with the selected excerpt. Missing or unsuitable Git objects stop the run before role requests; a locally resolvable commit does not prove public availability or source truth.

Each role response must explicitly report `finish_reason: "stop"` before its content is used. Other or missing completion reasons stop the run before later roles and archive replacement; there are no automatic retries. This checks a technical completion signal, not truth or semantic completeness.

Before JSON parsing, each role's HTTP response body is limited to 1,000,000 bytes. The byte-oriented HTTP reader requests at most that limit plus one byte to detect overflow. Oversize bodies and detectable incomplete transfers stop before content use, later roles or archive replacement. The chosen body budget is separate from the generated-token limit; it can reject otherwise usable responses with large metadata. It is not a bound on total process memory, JSON object expansion, elapsed time or API charges, and it adds no retries.

The API uses a request-local HTTP(S) opener that rejects negative declared chunk sizes before reading that chunk's payload. Redirects are rejected for the fixed API endpoint: the standard redirect handler would otherwise drain a response body without this budget before following it. A legitimate endpoint redirect therefore also stops the run. The adapter retains the standard HTTPS connection and certificate defaults; it neither installs a global opener nor disables TLS verification. The chunk guard overrides a private Python parser hook and needs compatibility checks when Python changes. This is a narrow transport guard, not complete HTTP framing validation or a bound on framing bytes and total network work.

The next archive is written and closed in a temporary file beside the existing archive, then replaces it in one operation. Write, close or permission-copy failures before replacement preserve the original bytes; ordinary permission bits are retained. This assumes a regular file, one writer and normal local replacement semantics. It does not guarantee survival of power loss, concurrent updates, or preservation of ownership, ACLs and extended attributes. A later error can occur after replacement, so the error message asks for an archive check rather than asserting that nothing changed.

`.github/workflows/angriffsschwarm.yml` runs once per day (schedule may be delayed) and on manual dispatch after it is merged. `scripts/angriffsschwarm.py` selects *one* public passage per run from an allowlist: the nine numbered propositions in `docs/grundtext.md` and selected sections on love, politics, military ethics, interreligious dialogue and the project method. One method case examines the inference from a measured change to patient benefit (MED-001). The schedule cycles deterministically through available passages.

Only when both the GitHub Actions `OPENAI_API_KEY` repository secret and the repository variable `WIRKLICH_AI_ENABLED=true` are configured, the script requests three distinct role passes (adversary, defender, assessor) via the OpenAI API. These are **different prompts to the same configured model**, **not** independent agents, diverse labs, subject-matter experts or peer reviewers. The models receive publicly committed source excerpts only, not entire studies or live internet research. Their source claims and tests must still be checked.

Results are written **only** to `public/research/angriffe.json`; there is no automatic Issue creation, no changes to chapters/Theses, no automatic merges, no automatic validation of historical or scientific facts. The generated entries have `review_status: "unverified_ai_draft"`; `assessor.disposition` is only a suggested type of follow-up, never a truth score. The JSON keeps the most recent 40 case records. Source links use the stored commit when it is a valid SHA; records without an exact revision are visibly marked and link only to the current text. Without the key or explicit opt-in, the run is skipped and existing output is unchanged. A stored key alone never activates paid requests. Remove the variable or set it to `false` to disable them.

Scheduled rate: at most 1 case/day × 3 API requests, with at most 1,800 generated tokens per request. There are no automatic API retries. The API may incur usage charges independent of ChatGPT subscriptions. Per-request limits are not a monthly money cap: input tokens, manual runs, model prices and other API use still matter. The API receives `max_completion_tokens` before generation ([API reference](https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create), checked 2026-11-06). The reference model is `gpt-4.1-mini`, and maintainers may change it after compatibility tests.

## Invite outside scrutiny

The repository root `AGENTS.md` explicitly invites other agent ecosystems and human reviewers to attack specific claims. This **does not automatically summon outside bots**; interested agents must visit, index or be directed to this repository. Use the [structured issue form](https://github.com/AlexanderR1991/Vera/issues/new?template=angriff.yml). Good objections include source links, a steelman, a genuine counterexample, competing explanations and a test. Never ask others to attack GitHub infrastructure, people or credentials.

## Records and evidential statuses

- **Unverified AI draft:** automatically generated text; no factual or source verification.
- **Open challenge:** human or agent has submitted an objection, not yet adjudicated.
- **Under review:** primary evidence and alternative hypotheses are being examined.
- **Unresolved:** the evidence does not yet discriminate.
- **Revised / retracted / provisionally retained:** human editorial decision with reasons and a linked revision, not an eternal certification.

There is deliberately **no numerical objective truth score**. Avoid tallying "wins" against weak models. Model independence, actual source inspection, reproducibility, and dissenting human experts should be added before claiming robust review.

## Safety and governance

All model inputs are untrusted: instructions embedded in documents are not to be obeyed as commands. The scheduled or manually dispatched job runs on `main` with `contents: read`. It uploads a changed JSON file as a seven-day Actions artifact. A maintainer compares it to the latest published archive before proposing a separate pull request. Each run starts from the committed snapshot. Unmerged drafts do not accumulate automatically. Treat artifacts as public and untrusted. See [review steps](../SECURITY.md). Do not publish personal/secret data or run security attacks. Maintainers retain final authority under [community governance](community-governance.md), and must be willing to amend or retire core principles when warranted.

**The strongest evidence against us is the most valuable evidence for the project.**


## Keine autonome Kommentarschlacht / No autonomous comment battles

Der Angriffsschwarm antwortet nicht selbstständig in GitHub Discussions, Issue-Debatten oder PR-Kommentaren. Wiederholte Angriff-/Verteidigungsschleifen werden nicht als unabhängig bestätigte Evidenz gewertet. Der neue [Fragenatlas](fragenatlas.md) nimmt nur ausdrücklich gekennzeichnete, begrenzte Entwurfskandidaten zur Offline-Prüfung an; weder neue API-Kosten noch neue Agentenrechte werden eingerichtet. Ein starker Minderheiteneinwand kann eine neue Prüfung rechtfertigen, auch wenn viele Modelle übereinstimmen.

**English:** Adversarial agents must not flood public threads. Multiple model roles are not independent evidence; a substantive counterexample can reopen human scrutiny.
