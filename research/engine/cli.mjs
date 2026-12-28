import { lstatSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { assemble, inbox, packet } from "./engine.mjs";
import { report } from "./examples.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const en = args.includes("--en");
const [command, ...params] = args.filter(arg => arg !== "--en");
const t = (de, english) => en ? english : de;
const print = data => console.log(JSON.stringify(data, null, 2));
const help = [
  "node research/engine/cli.mjs [--en]",
  "  check [file.json ...]  " + t("Bestand und neue Runden gemeinsam prüfen", "Validate the lab and optional new rounds together"),
  "  next [N]               " + t("1 bis 24 Arbeitspakete, Standard 6", "1 to 24 work packets, default 6"),
  "  inbox [N]              " + t("Bis zu 24 Leseaufträge aus lokalen Metadaten, Standard 6", "Up to 24 reading tasks from local metadata, default 6"),
  "  show <question-id>     " + t("Vollständiges Arbeitspaket", "Full work packet"),
  "  draft <question-id>    " + t("Leere Vorlage zum Ausfüllen", "Blank round template"),
  "  replay                 " + t("Modellfälle neu berechnen", "Recompute model cases"),
  "  add <file.json>        " + t("Eine Runde prüfen und lokal hinzufügen", "Validate and add one round locally")
].join("\n");

function readJSON(file) {
  try {
    if (!lstatSync(file).isFile()) throw Error(t("Keine reguläre Datei", "Not a regular file"));
    const text = new TextDecoder("utf-8", { fatal: true }).decode(readFileSync(file));
    return JSON.parse(text);
  } catch (error) {
    throw Error(t("JSON nicht lesbar", "Cannot read JSON") + " " + file + " · " + error.message);
  }
}

// Only the checked round id, never a submitted path, determines the output name.
function roundName(round) {
  const id = round?.id;
  if (typeof id !== "string" || !/^[a-z][a-z0-9-]{2,55}$/.test(id) ||
      /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/.test(id)) {
    throw Error(t("Ungültige Runden-ID", "Invalid round id"));
  }
  return id + ".json";
}

function collection(folder) {
  const dir = join(here, folder);
  if (!lstatSync(dir).isDirectory()) throw Error(t("Kein lokales Verzeichnis", "Not a local directory") + " " + dir);
  return readdirSync(dir).filter(name => name.endsWith(".json")).sort().map(name => {
    const data = readJSON(join(dir, name));
    if (folder === "rounds" && name !== roundName(data)) {
      throw Error(t("Dateiname passt nicht zur Runden-ID", "Filename does not match round id") + " " + name);
    }
    return data;
  });
}

function warnDuplicates(rows) {
  for (const [i, language] of ["DE", "EN"].entries()) {
    const seen = new Map();
    for (const { id, question } of rows) {
      const key = question[i].normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
      if (seen.has(key)) console.warn(t("Gleicher Fragetext", "Matching question text"), language, seen.get(key), id);
      else seen.set(key, id);
    }
  }
}

function main() {
  if (args.includes("--help") || !command) return console.log(help);
  const [arg] = params;
  const count = arg ?? "6";
  if (command === "replay" && !params.length) return print(report());
  if (command === "next" || command === "inbox") {
    if (params.length > 1 || !/^(?:[1-9]|1\d|2[0-4])$/.test(count)) {
      throw Error(command + t(" erwartet eine ganze Zahl von 1 bis 24", " expects an integer from 1 to 24"));
    }
  } else if (command !== "check" && (!["add", "show", "draft"].includes(command) || params.length !== 1)) {
    throw Error(t("Ungültiger Aufruf", "Invalid invocation") + "\n" + help);
  }

  const runs = readJSON(join(here, "../../src/lib/lab-runs.json"));
  const decks = collection("sources");
  const rounds = collection("rounds");
  const extra = ["add", "check"].includes(command) ? params.map(readJSON) : [];
  for (const round of extra) roundName(round);
  const lab = assemble(runs, decks, [...rounds, ...extra]);
  const get = id => packet(lab, runs, id, Number(en));
  switch (command) {
    case "check":
      warnDuplicates(lab.rows);
      return console.log("OK ·", lab.rows.length, t("Fragen", "questions"), "·",
        rounds.length + extra.length, t("Runden", "rounds"), "·", lab.order.length, t("offen", "open"));
    case "next":
      return print(lab.order.slice(0, Number(count)).map(get));
    case "inbox": {
      const stream = readJSON(join(here, "../../public/research/stream.json"));
      return print(inbox(lab, runs, stream, Number(en), Number(count)));
    }
    case "show":
      return print(get(arg));
    case "draft":
      return print(get(arg).draft);
    case "add": {
      const name = roundName(extra[0]);
      writeFileSync(join(here, "rounds", name), JSON.stringify(extra[0], null, 2) + "\n", { flag: "wx" });
      return console.log(t("Lokal hinzugefügt", "Added locally"), "rounds/" + name);
    }
  }
}

try {
  main();
} catch (error) {
  console.error(t("Fehler", "Error"), "·", error.message);
  process.exitCode = 1;
}
