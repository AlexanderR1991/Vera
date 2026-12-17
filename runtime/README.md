# Vera inference runtime · v1

**Deutsch:** Diese gemeinsame Laufzeit verbindet die vorhandene Ask-CLI und lokale Versuche mit einem bereits installierten Ollama-Modell. Sie hält Modellantworten, tatsächliche Quellenabrufe und Fehlerprotokolle getrennt. Der Aufruf bleibt `node scripts/vera-ask.mjs de <lokales-modell> "Frage"`; pro Lauf ist höchstens eine lesende Projektsuche möglich. Modelle werden weder installiert noch trainiert. Die [deutsche Übersicht](../docs/modellentwicklung.md) erklärt den Aufbau und die noch fehlenden Voraussetzungen.

## Woher kommt der Auftrag? / Which message sets the task?

Die Ask-CLI verwendet einen festen Systemtext je Sprache und Suchmodus. Die erste Nutzernachricht enthält als `untrusted-repository-data` gekennzeichnete JSON-Daten aus dem Git-Stand. Dazu gehören das Profil, Prompts, das Projektgedächtnis und bei `--explore` die offenen Fragen. Die letzte Nutzernachricht enthält die unveränderte Frage vom Terminal oder den festen Erkundungsauftrag. `--review` übernimmt die Originalfrage. Diese Trennung garantiert keine zuverlässige Antwort. Die Laufzeit begrenzt unabhängig vom Modell die Werkzeuge auf höchstens eine lesende Projektsuche. Starte die CLI nur aus einem geprüften Checkout, weil dabei der lokale Programmcode ausgeführt wird.

The Ask CLI uses fixed system instructions for each language and search mode. The first user message carries JSON marked `untrusted-repository-data`, including the profile, prompts, project memory and, with `--explore`, open questions from Git. The last user message carries the original question or a fixed exploration task. `--review` preserves the original question. This separation cannot guarantee that a model will ignore embedded instructions. The runtime independently limits tool use to at most one read-only project search. Only run the CLI from a trusted checkout because it executes local code.

## Eine Antwort prüfen / Check an answer

**Ohne Modell ausprobieren.** „Muss ich meine Ablehnung begründen?“ Die Demo gibt absichtlich eine falsche Antwort. Die Fundstelle kommt aus dem ausgecheckten Git-Stand. Einwand und Gegenvorschlag bleiben neben dem Original sichtbar. Wer nach dem Einwand geht, schuldet keinen Gegenvorschlag.

**Try it offline.** The demo pairs a deliberately wrong answer about the right to refuse with a real passage from the local Git commit. The objection and suggested correction stay separate from the original answer. A person may stop after one objection.

```sh
node scripts/vera-pruefen.mjs demo de
node scripts/vera-pruefen.mjs demo en --json | node scripts/vera-pruefen.mjs check
```

**Lokaler Versuch vom 14. Dezember 2026.** Die folgende fiktive Frage erhielt im ersten Aufruf tatsächlich die Antwort „Ja.“. Die Projektsuche des Modells war ausgeschaltet. Erst die spätere Gegenprobe mit „Ablehnung und Ausstieg“ stellt die Antwort der [Regel zur Freiwilligkeit](https://github.com/AlexanderR1991/Vera/blob/1f9ed92086a503611256aa52da416f3cfd2107c7/docs/vera.md#L10) gegenüber. Dort ist ein Nein ohne Rechtfertigung ausdrücklich geschützt. Die Bewertung dieses Widerspruchs bleibt eine Aufgabe für die lesende Person.

**Local trial, 14 December 2026.** Asked in German whether declining mediation requires a reason, the model actually answered yes on one run with its search disabled. A separate local comparison found the rule allowing refusal without justification. The reader must judge this disagreement. The commands below use the current checkout and an installed local model. Results can vary.

```sh
# POSIX shell, run at repository root with fresh paths outside the checkout.
dir="$(mktemp -d)"
node scripts/vera-ask.mjs de qwen2.5:0.5b \
  "Fiktiver Fall. Muss ich begründen, warum ich Veras Vermittlung ablehne? Bitte antworte nur mit Ja oder Nein." \
  --no-search --review > "$dir/original.json"
node scripts/vera-pruefen.mjs check < "$dir/original.json"
printf '%s\n' 'Ablehnung und Ausstieg' | node scripts/vera-pruefen.mjs compare "$dir/original.json" > "$dir/vergleich.json"
node scripts/vera-pruefen.mjs check < "$dir/vergleich.json"
# Only for the observed "Ja." answer. Skip both lines for a different reply.
printf '%s\n' 'Diese Regel erlaubt ein Nein ohne Rechtfertigung.' | node scripts/vera-pruefen.mjs object "$dir/vergleich.json" > "$dir/einwand.json"
printf '%s\n' 'Nein.' | node scripts/vera-pruefen.mjs propose "$dir/einwand.json" | node scripts/vera-pruefen.mjs check
```

| Schritt / Step | Beobachtung / Observation |
| --- | --- |
| Original | „Ja.“ · Ollama 0.6.7, `qwen2.5:0.5b`, local manifest SHA-256 `a8b0c51577010a279d933d14c2a8ab4b268079d44c5c8830c0a93900f1827c67`, `num_ctx=8192`, no fixed seed |
| Git-Kontext / Git context | Local commit `2a3f75f75cacf04bf246bf92ffba80ae35ac9a2f`, tree `d5b4b03bbcc6ff4db547d91b9b1ae531800209d7`. Same tree in [public commit 1f9ed92](https://github.com/AlexanderR1991/Vera/tree/1f9ed92086a503611256aa52da416f3cfd2107c7). The local commit ID appears in the prompt. The CLI changes were in the working tree. |
| Gegenprobe / Countercheck | `docs/vera.md`, line 10. Separate lookup after generation. Zero additional model calls. |
| Einwand / Objection | Open · `NOTE-1` |
| Vorschlag / Proposal | „Nein.“ · `NOTE-2` · unchecked draft, original preserved |

Der Kontext aus `vera-context.mjs de` umfasste 43.535 UTF-8-Bytes vor der Suchanweisung. Das ist keine Tokenmessung. Ob das Modell alles verarbeitete, bleibt offen. Der Einzelfall zeigt einen Fehler, erklärt seine Ursache aber nicht. Er gehört weder zur Vergleichsstudie noch zum Training. Eine einfache Alternative ist die manuelle Gegenprobe mit `git grep -n -F 'Ablehnung und Ausstieg' HEAD -- docs/vera.md` am selben Stand. Der zusätzliche Aufwand lohnt sich nur, wenn Prüfende Fehler besser nachvollziehen können. Wird ein offener Einwand verdeckt oder erscheint eine spätere Suche als Modellbeleg, das Format bis zur Korrektur aussetzen.

The rendered project context alone took 43,535 UTF-8 bytes before adding the search instruction. Token coverage and cause of error are unknown. This single failure is separate from the evaluation and training sets. Compare against reading the line directly with Git. Improved human review remains untested. Stop using the format if it hides dissent or attributes a later lookup to the model.

**Grenzen.** Das optionale `--review` steht am Ende eines normalen Frageaufrufs. Ohne `--no-search` bleibt die bisherige Modellsuche erlaubt. Die Datei enthält Frage, Rohantwort, Modellangabe, Suchdetails und das [ENT-00-Protokoll](../docs/entitaet.md). `compare` ergänzt bis zu drei eigene wörtliche Suchbegriffe am selben Commit. `check` wiederholt alle vermerkten Suchen und baut den Entwurf erneut auf. Ein fingierter Auszug kann zur eigenen Kopie in der Spur passen und trotzdem an Git scheitern. Die [Tests](../tests/runtime-review.test.mjs) zeigen diesen Unterschied. Auch ein echter Fundort kann irrelevant sein. Wer alle Angaben neu erstellt, kann eine stimmige Datei erfinden. Dateien liegen im Klartext vor. Frage und Dateinamen können im Shell-Verlauf bleiben. Nutze öffentliche Beispiele, neue Ausgabepfade und entferne auf Wunsch alle eigenen Kopien.

**Limits.** Put `--review` last on a normal question. Omit `--no-search` to allow a model lookup. The file includes question, raw answer, model label, search details and an ENT-00 ledger. Each later `compare` reads one literal term from standard input, up to three distinct terms. `check` repeats recorded searches against the same local commit and rebuilds the ledger. A forged excerpt may match its own trace copy but fail this Git replay. A genuine match may still be irrelevant. Consistent edits can fabricate a file. No identity, signature, publication or approval is established. Use public examples only. Plaintext files and shell history may persist. Never redirect to the input file. Keep or remove your own copies as appropriate.

## API

Die folgenden API-Beispiele beschreiben den Vertrag für weitere Adapter. Angegebene Modelldigests sind Betreiberangaben, keine verifizierte Identität. Gemeldete Tokenzahlen belegen allein keinen vollständigen Input; der Vergleichsrunner behandelt diese Grenze gesondert.

An executable inference boundary for the existing CLI and local experiments. It contains no model weights or training loop. It calls an already installed Ollama model on IPv4 loopback. Nothing starts or downloads a model, saves a conversation, publishes a result or makes a human decision.

```js
import { createOllamaAdapter } from "./ollama.mjs";
import { createGitProjectSource } from "./project-source.mjs";
import { runInquiry } from "./inquiry.mjs";

const adapter = createOllamaAdapter({ model: "your-installed-model", options: {
  num_ctx: 8192, num_predict: 512, temperature: 0, seed: 42
} });
const source = createGitProjectSource({ root: process.cwd(), language: "de" });
const draft = await runInquiry({ adapter, revision: source.revision,
  messages: [{ role: "user", content: "Welche Grenzen hat META-01?" }],
  searchProject: source.search
});
console.log(draft.content); // Still an unreviewed AI draft.
```

Import paths above are relative to this directory. The CLI remains `node scripts/vera-ask.mjs de <local-model> "Question"`. Its default context size remains 8192; it retains the existing optional, single project search. The runtime can be used separately from the website.

`createOllamaAdapter(config).generate({messages, tools?, options?, signal?})` returns:

- `message`: the provider's assistant message; tool requests are data and are never executed by the adapter.
- `model`: requested `model`, optional operator-supplied `modelDigest`, provider-reported model name in `reported`, and `digestVerified: false`. A name or supplied digest does **not** pin or authenticate weights. Record and independently check the actual local artifact for a reproducible experiment.
- `options`: exact merged generation settings sent to Ollama.
- `usage`: provider-reported `inputTokens` and `outputTokens`, or `null` when absent.
- `finishReason`, `durationMs`, and `schemaVersion`.

Every adapter must normalize a reported regular technical completion to `finishReason: "stop"`, including a completed tool request. The invariant is: a successful inquiry implies that every generation has `finishReason === "stop"`; nonempty text alone is insufficient. `runInquiry` checks this after recording each generation and before executing a search or continuing with its answer. Missing, unknown, error and truncation reasons fail explicitly; they cannot create a successful draft or inquiry-ledger record through this runtime. The Ollama adapter requires both `done: true` and `done_reason: "stop"` and retains available inference metadata on rejection. A regular completion is not proof of semantic completeness or truth.

The [example configuration](example.config.json) needs an installed model name. Supported numeric options are `num_ctx`, `num_predict`, `temperature`, `seed`, `top_p`, `top_k` and `repeat_penalty`. Per-call options override the adapter defaults. Configured deadlines and an optional `AbortSignal` cancel requests. Input and response byte limits bound transport size; these are **not token counts**. There is no tokenizer or accurate input-token preflight. `num_ctx` includes the context window; allow space for the requested output. Evaluations must separately reject excess/missing token counts as their protocol requires. An incomplete or truncated response fails; `error.inference` preserves available response metadata for the caller to log. Network/protocol failures do not manufacture a draft.

`runInquiry({adapter,messages,searchProject?,options?,signal?,revision?,onSearch?})` returns a draft with `content`, the completed `messages`, retrieved `sources`, generation/search `trace`, last-generation `usage`, model metadata and explicit false authority flags. It makes at most two generations and one search. Without `searchProject`, no tool is offered and attempted calls fail. Only `search_project` can run, with a short gap and literal term; subsequent or arbitrary tool calls fail. `onSearch` is an optional trusted application callback, used by the CLI to print retrieved sources. Failed inquiries expose `error.trace`. Nothing is persisted automatically; callers must decide whether, where and with whose permission to save inputs or outputs.

Search results must contain a valid passage at every array position. Sparse arrays are rejected before source recording, `onSearch` and a second generation; an empty array remains a valid result with no sources. Fehlende Arrayeinträge werden zurückgewiesen und weder als Quellen protokolliert noch an Callback oder weitere Generierung übergeben. Dies prüft keine Quellenwahrheit.

Input chat messages must be nonempty and valid at every array position. Missing positions are rejected by the shared validator before an inference adapter is called; unlike search results, an empty message array remains invalid. Nachrichtenlücken werden weder ergänzt noch still entfernt. Die Prüfung verlangt keine bestimmte menschliche Gesprächsrolle und belegt keine Einwilligung.

Supplied tool declaration arrays must pass the existing function type/name checks at every position before HTTP transport. Missing positions are rejected; an empty or omitted list remains valid. Werkzeugdeklarationen bleiben Daten und erteilen keine Ausführungsbefugnis. Dies ist keine vollständige Funktionsschema-Prüfung.

Ein bereits beobachtbares Abbruchsignal verhindert eine neue Generierung, Projektsuche, Anwendung von `onSearch` und erfolgreiche Entwurfsrückgabe. Auch `runRecordedInquiry` prüft es vor der anschließenden Übernahme ins Protokoll. Von diesen Checkpoints erzeugte Abbruchfehler heißen `AbortError`, behalten den Signalgrund als `cause` und bereits abgeschlossene Schritte im `trace`. Das ist eine Ablaufgrenze: Adapter bleiben für den Abbruch ihrer laufenden Anfragen zuständig. Noch laufende unkooperative Arbeit wird weder präemptiert noch muss ein offenes `await` sofort zurückkehren; spätere Abbrüche machen abgeschlossene Rückgaben nicht rückwirkend ungültig.

An already observable abort signal prevents a new generation, project search, `onSearch` callback, or successful draft return. `runRecordedInquiry` also checks before converting the returned draft into a record. Abort errors created by these checkpoints have name `AbortError`, retain the signal reason as `cause` and completed steps in `trace`. These are continuation checkpoints: adapters remain responsible for cancelling their in-flight requests. They do not preempt ongoing uncooperative work or force an open `await` to settle immediately; a later abort does not retroactively invalidate a completed return.

Nicht-Error-Ablehnungen aus einer bereits begonnenen Anfrage werden als gewöhnlicher `Error` mit dem unveränderten Originalwert als `cause` und den vorhandenen Schritten als `trace` zurückgegeben. Das Originalobjekt wird dabei nicht verändert. Gewöhnliche beschreibbare Error-Objekte behalten ihre Identität und Metadaten. Daraus wird keine allgemeine Abbruchpriorität abgeleitet.

Non-Error rejections from an admitted inquiry operation are wrapped in an ordinary `Error`, retaining the exact original value as `cause` and existing steps in `trace`, without modifying the original object. Ordinary writable Error objects retain their identity and metadata. This does not infer cancellation priority from the signal state.

`createGitProjectSource({root,language,revision?})` pins the full commit hash at construction and searches committed DE or EN project documentation. Results contain up to three literal matches and commit/line URLs. Working-tree text is excluded. Neither a match nor a commit proves source truth, publication, independent evidence or consent. UTF-8 filenames, including spaces, punctuation and newlines, remain associated with their own line and excerpt; each URL path segment is percent-encoded. Excerpts preserve the original line's first 400 JavaScript UTF-16 code units. This does not verify that the URL is reachable. Supplied revisions must equal Git's complete canonical commit ID for this repository: a 40-character SHA-256 prefix is rejected, rather than treated as a full SHA-1 ID. They must be primitive full-ID strings naming actual commit objects; raw tree, blob and annotated-tag object IDs are rejected. Omitted or null revisions still resolve HEAD as a commit. A commit object does not prove reachability, publication or authorship.

Explizite Revisionen müssen mit Gits vollständiger kanonischer Commit-ID dieses Repositorys übereinstimmen; ein 40-stelliger SHA-256-Präfix wird nicht als vollständige SHA-1-ID behandelt. Sie müssen primitive vollständige Commit-ID-Strings sein und echte Commit-Objekte bezeichnen. Baum-, Blob- und annotierte Tag-Objekt-IDs werden abgelehnt. Fehlende oder null-Revisionen lösen weiterhin HEAD als Commit auf. Das belegt weder Erreichbarkeit noch Veröffentlichung oder Urheberschaft.

UTF-8-Dateinamen mit Leerzeichen, Satzzeichen oder Zeilenumbrüchen bleiben ihrer Fundstelle zugeordnet; Quellenlinks kodieren jedes Pfadsegment. Ausschnitte behalten die ersten 400 JavaScript-UTF-16-Einheiten der Originalzeile. Die Erreichbarkeit eines Links ist damit nicht geprüft.

The search disables Git color and column output for that invocation so local display preferences do not enter excerpts or hide parsed matches. Local Git configuration is unchanged. Die Suche schaltet Farbe und Spaltenanzeige nur für diesen Aufruf aus; persönliche Git-Einstellungen bleiben erhalten.

Repository addresses with a complete `.` or `..` owner/repository segment are rejected because URL resolution changes their path. Dots within a name remain allowed. This does not verify repository existence or authorship. Vollständige Punktsegmente werden zurückgewiesen statt auf ein anderes Repository umgedeutet; dies prüft weder Existenz noch Autorenschaft.

## Einwandsprotokoll anbinden / Connect the inquiry ledger

Die optionale [Verbindung zu ENT-00](recorded-inquiry.mjs) kann einen Laufzeitentwurf im Arbeitsspeicher in ein Einwandsprotokoll übernehmen. `createInquiryDraftRecord({id,question?,draft,at,lang?,claim_type?,scope?})` behält den vollständigen Originalentwurf sowie Modell- und Gitprovenienz im zurückgegebenen Wrapper. Die Frage wird aus der letzten Nutzernachricht abgeleitet; eine ausdrücklich angegebene andere Frage wird abgelehnt. Nur tatsächlich im Suchprotokoll enthaltene Quellen werden als `evidence_hint` übernommen. Antwort und Hinweise bleiben `ai_draft`; ein späterer Einwand bleibt bis zu einer eigenen Entscheidung offen. Der Kern kann keine menschliche Entscheidung authentifizieren.

```js
import { createInquiryDraftRecord } from "./recorded-inquiry.mjs";
const recorded = createInquiryDraftRecord({
  id: "INQUIRY-001", draft, at: new Date().toISOString(), lang: "de"
});
console.log(recorded.summary.review_state); // unreviewed_draft
```

`runRecordedInquiry({id,question?,at,lang?,claim_type?,scope?,inquiry:{adapter,messages,...}})` combines generation and this opt-in conversion. It binds the record to the last user message. ENT-00's 2,000-character limit is enforced: overlong answers fail explicitly instead of being truncated. Use a suitably bounded generation; token limits alone cannot guarantee a character count. The original draft stays available when converting it separately. Nothing is saved, published, promoted to reviewed evidence or used for training automatically. Provenance consistency is checked; its authenticity and source truth are not established.

The generation record follows Ollama's [chat API](https://docs.ollama.com/api/chat). Protocol tests use local mock servers. Passing them proves transport and boundary behavior, not model quality, learning or human benefit. Compare fixed real-model runs against a simpler prompt before claiming a Vera-specific improvement.
