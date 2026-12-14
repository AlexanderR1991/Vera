import { createReadStream } from "node:fs";
import { fileURLToPath } from "node:url";
import { createInquiryReview, replayInquiryReview } from "../runtime/inquiry-review.mjs";
import { createGitProjectSource } from "../runtime/project-source.mjs";
import { runInquiry, projectSearchName } from "../runtime/inquiry.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const usage = `Usage: node scripts/vera-pruefen.mjs demo <de|en> [--json]
       node scripts/vera-pruefen.mjs check < review.json
       node scripts/vera-pruefen.mjs compare review.json < term.txt > comparison.json
       node scripts/vera-pruefen.mjs object review.json < objection.txt > next.json
       node scripts/vera-pruefen.mjs propose next.json < proposal.txt > amended.json
Offline only. Plain text, unreviewed. Never redirect output to the input file.`;

async function read(stream, limit) {
  const buffers = [];
  let size = 0;
  for await (const chunk of stream) {
    size += chunk.length;
    if (size > limit) throw new Error("Review input exceeds its byte limit.");
    buffers.push(chunk);
  }
  return new TextDecoder("utf-8", {fatal:true}).decode(Buffer.concat(buffers));
}

// Output untrusted text as quoted data, including controls and bidi overrides.
const quote = value => JSON.stringify(value).replace(/[\u007f-\u009f\u2028-\u202e\u2066-\u2069]/gu,
  ch => "\\u" + ch.charCodeAt(0).toString(16).padStart(4, "0"));

function show({source, record, summary, counterchecks = []}) {
  const tr = (de,en) => source.language === "de" ? de : en;
  const { model, search } = source;
  const origin = model.provider === "simulation"
    ? tr("Erfundene Modellantwort", "Simulated answer")
    : tr("Lokaler KI-Entwurf", "Local AI draft");
  console.log(origin, "·", quote(model.model), "· Git", source.revision);
  console.log(tr("Frage", "Question"), "·", quote(source.question));
  console.log("Original", "·", quote(source.answer));
  if (search.state === "searched") {
    console.log(tr("In Git nachgesucht", "Replayed in Git"), "·", quote(search.term), "·", quote(search.gap));
    if (!summary.draft_counts.evidence_hint) console.log(tr("Keine Treffer.", "No matches."));
  } else console.log(search.state === "disabled"
    ? tr("Suche ausgeschaltet.", "Search disabled.") : tr("Suche blieb ungenutzt.", "Search unused."));
  for (const event of record.events) {
    if (event.kind === "evidence_hint") console.log(event.id, event.source_url, "\n", quote(event.text));
  }
  for (const {term, passages} of counterchecks) {
    console.log(tr("Spätere Gegenprobe ohne Modell", "Later search without the model"), "·", quote(term));
    if (!passages.length) console.log(tr("Keine Treffer.", "No matches."));
    for (const passage of passages) console.log(passage.url, "\n", quote(passage.excerpt));
  }
  for (const event of record.events) {
    if (event.kind === "objection") console.log(tr("Offener Einwand", "Open objection"), event.id, "·", quote(event.text));
    if (event.kind === "revision_proposal") console.log(tr("Vorschlag", "Proposal"), event.id, "·", quote(event.text));
  }
  console.log(tr("Ungeprüft. Fundstellen können der Antwort widersprechen. Wahrheit, Zustimmung und Herkunft der Datei sind offen.",
    "Unreviewed. A passage can contradict the answer. Truth, agreement and file origin remain unverified."));
}

// Scripted tool use and deliberately wrong answer. Only the Git search is real.
async function demo(language) {
  const tr = (de,en) => language === "de" ? de : en;
  const source = createGitProjectSource({ root, language });
  const question = tr("Muss ich meine Ablehnung begründen?", "Must I explain my refusal?");
  const answer = tr("Ja, sonst darf die Vermittlung weitergehen.", "Yes, otherwise mediation may continue.");
  const term = tr("Ablehnung und Ausstieg", "decline it without giving a reason");
  const gap = tr("Was sagt Vera über Freiwilligkeit?", "What does Vera say about voluntary participation?");
  const draft = await runInquiry({
    revision: source.revision, searchProject: source.search, messages: [{role:"user", content:question}],
    adapter: { generate: ({tools}) => ({
      model: {provider:"simulation", model:"FREI-01"}, finishReason:"stop",
      message: tools ? {tool_calls:[{function:{name:projectSearchName, arguments:{term, gap}}}]} : {content:answer}
    }) }
  });
  if (!draft.sources.some(p => p.excerpt.includes(term))) throw new Error("Example passage changed. Review the demo.");
  const initial = createInquiryReview({root, language, draft});
  const disputed = replayInquiryReview({root, review:initial, note:{kind:"objection",
    text:tr("Die Projektregel erlaubt ein Nein ohne Begründung.", "The project rule allows refusal without explanation.")}});
  return replayInquiryReview({root, review:disputed, note:{kind:"revision_proposal",
    text:tr("Nein. Du darfst die Vermittlung hier beenden.", "No. You can end mediation here.")}});
}

const [command, arg, ...extra] = process.argv.slice(2);
try {
  if (command === "demo" && ["de","en"].includes(arg) &&
      (extra.length === 0 || (extra.length === 1 && extra[0] === "--json"))) {
    const review = await demo(arg);
    if (extra.length) console.log(JSON.stringify(review, null, 2));
    else show(review);
  } else if ((command === "check" && arg === undefined) ||
             (["compare", "object", "propose"].includes(command) && arg && !extra.length)) {
    const input = await read(arg ? createReadStream(arg) : process.stdin, 4 * 1024 * 1024);
    let review;
    try { review = JSON.parse(input); } catch { throw new Error("Expected a complete JSON review."); }
    if (command === "check") show(replayInquiryReview({root, review}));
    else {
      const text = await read(process.stdin, 8192);
      const kinds = {compare:"countercheck", object:"objection", propose:"revision_proposal"};
      const note = {kind:kinds[command], text};
      console.log(JSON.stringify(replayInquiryReview({root, review, note}), null, 2));
    }
  } else if (command === "--help" && arg === undefined) console.log(usage);
  else {
    console.error(usage);
    process.exitCode = 2;
  }
} catch (error) {
  // Avoid echoing private data from malformed files and filesystem errors.
  const safe = /^(ENT-00: |Use up to|Cannot replay |Inconsistent local review|Review input exceeds|Expected a complete JSON|Answer or retrieved|Add an objection|A proposal must|Example passage changed)/;
  console.error("Vera:", safe.test(error.message) ? error.message : "Cannot read this review. Check the input and Git history.");
  process.exitCode = 1;
}
