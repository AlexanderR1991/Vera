// Fixed, invented examples. A leaf denotes an editorial assumption, not independence.
export const papers = ["A", "B", "C", "D"];
export const exhibits = {
  left: ["ABCD", "AB", "AC", "BC"],
  right: ["ABCD", "AB", "AC", "AD"]
};
export function attribution(side) {
  if (!Object.hasOwn(exhibits, side)) throw new TypeError("Unknown exhibit");
  const target = {subject:"drawing", predicate:"by-Mira", slot:"catalogue-1"};
  return {
    version: 1, target,
    nodes: [...papers.map(id => ({id, needs:[]})),
      ...exhibits[side].map((row, i) => ({id:"R"+(i+1), needs:[...row]}))],
    notes: exhibits[side].map((_, i) => ({...target, id:"R"+(i+1), issuer:"reader-"+(i+1), polarity:"supports"}))
  };
}

// A notice and two copies. A later correction supersedes the first notice.
// A challenge from a second origin is retained separately, even against three reports.
export function timetable(corrected = false) {
  const target = {subject:"last-bus", predicate:"after-reading", slot:"Wednesday"};
  const reports = [
    ["notice", [], "operator", "supports"],
    ["paper", ["notice"], "press", "supports"],
    ["board", ["paper"], "hall", "supports"],
    ["driver", [], "witness", "challenges"],
    ["archive", [], "archive", "supports"]
  ];
  if (corrected) reports.push(["revision", [], "operator", "challenges"]);
  return {
    version:1, target,
    nodes: reports.map(([id, needs]) => ({id, needs})),
    notes: reports.map(([id, , issuer, polarity]) => ({
      ...target, id, issuer, polarity,
      ...(id === "archive" ? {slot:"Tuesday"} : {}),
      ...(id === "revision" ? {corrects:"notice"} : {})
    }))
  };
}

// Three papers report the same claim. Only the evening paper's source varies.
// An unreported source must never be treated as a new observation.
export function clockReports(evening) {
  const sources = {copy:["release"], witness:["observation"], unknown:null};
  if (!Object.hasOwn(sources, evening)) throw new TypeError("Unknown evening source");
  const target = {subject:"tower-clock", predicate:"running", slot:"this-morning"};
  const papers = ["morning", "local", "evening"];
  return {
    version:1, target,
    nodes:[
      {id:"release", needs:[]},
      ...(evening === "witness" ? [{id:"observation", needs:[]}] : []),
      ...papers.map(id => ({id, needs:id === "evening" ? sources[evening] : ["release"]}))
    ],
    notes:papers.map(id => ({...target, id, issuer:id, polarity:"supports"}))
  };
}
