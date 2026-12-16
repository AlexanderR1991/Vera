import { readFileSync } from "node:fs";
import { appendRecord, asOf, manifestAt, probe, readArchive } from "../data/archive.mjs";

const usage = "node scripts/vera-archiv.mjs [list [YYYY-MM-DD] | find TEXT | show ID [VERSION] | probe ID [SOURCE] | check [COMMIT] | add FILE]";
const [cmd = "list", a, b, ...extra] = process.argv.slice(2);
const output = data => console.log(JSON.stringify(data, null, 2));
try {
  if (extra.length || (b !== undefined && !["show", "probe"].includes(cmd))) throw Error(usage);
  if (cmd === "add" && a) {
    const bytes = new TextDecoder("utf-8", {fatal: true}).decode(readFileSync(a));
    output({sha256: appendRecord(JSON.parse(bytes))});
  } else {
    const {history, latest, fingerprint} = readArchive(undefined, cmd === "check" && a ? manifestAt(a) : "");
    if (!history.length) throw Error("Empty archive");
    if (cmd === "check") {
      output({cases: latest.size, versions: history.length, sha256: fingerprint, base: a ?? null});
    } else if (cmd === "list" || (cmd === "find" && a)) {
      const index = cmd === "list" && a !== undefined ? asOf(history, a) : latest;
      for (const {record} of cmd === "find" ? history : index.values()) {
        if (cmd === "find" && !JSON.stringify(record).toLowerCase().includes(a.toLowerCase())) continue;
        const old = record.version !== latest.get(record.id).record.version;
        console.log(record.recorded_at, record.id, "v" + record.version, record.status,
          old ? "[historical]" : "", record.question);
      }
    } else if (["show", "probe"].includes(cmd) && a) {
      const entry = cmd === "show" && b !== undefined
        ? history.find(({record}) => record.id === a && String(record.version) === b) : latest.get(a);
      if (!entry) throw Error("Unknown case or version");
      if (cmd === "show") output({...entry, latest_version: latest.get(a).record.version});
      else output(probe(entry.record, b));
    } else throw Error(usage);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
