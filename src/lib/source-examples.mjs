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
