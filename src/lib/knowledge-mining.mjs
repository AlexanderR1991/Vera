import {relationTypes} from "./questions.mjs";

function indexById(rows) {
  const index = new Map();
  for (const row of rows) {
    if (typeof row.id !== "string" || !row.id || index.has(row.id)) {
      throw new Error("Missing or duplicate ID: " + row.id);
    }
    index.set(row.id, row);
  }
  return index;
}

function resolve(index, id) {
  if (!index.has(id)) throw new Error("Unknown reference: " + id);
  return index.get(id);
}

// Find possible reading paths in the editorial registers. Following an edge
// backwards is useful for discovery but does not reverse a logical dependency.
export function mineLinks(catalogue, atlas, register) {
  const universals = indexById(catalogue.questions);
  const questions = indexById(atlas.questions);
  const claims = indexById(register.claims);
  for (const q of questions.values()) {
    for (const id of q.claim_ids) resolve(claims, id);
  }
  for (const {from, to, type, reason} of atlas.relations) {
    resolve(questions, from);
    resolve(questions, to);
    if (from === to || !relationTypes.includes(type) ||
        !["de", "en"].every(lang => typeof reason?.[lang] === "string" && reason[lang].trim())) {
      throw new Error(`Invalid or undocumented relation: ${from} → ${to}`);
    }
  }

  const counts = {pairs: universals.size * questions.size, direct: 0, overlap: 0, bridged: 0, novel: 0};
  const candidates = [];
  for (const u of universals.values()) {
    const direct = new Set(u.related_atlas_ids);
    counts.direct += direct.size;
    const known = new Set([...direct].flatMap(id => resolve(questions, id).claim_ids));
    for (const q of questions.values()) {
      if (direct.has(q.id)) continue;
      const topics = [...new Set(q.topics)].filter(topic => u.topics.includes(topic));
      if (topics.length < 2) continue;
      counts.overlap++;
      const bridges = atlas.relations.filter(({from, to}) =>
        (from === q.id && direct.has(to)) || (to === q.id && direct.has(from)));
      if (!bridges.length) continue;
      counts.bridged++;
      const additional = [...new Set(q.claim_ids)].filter(id => !known.has(id));
      if (!additional.length) continue;
      candidates.push({universal: u.id, question: q.id, topics, bridges, claims: additional});
    }
  }
  counts.novel = candidates.length;
  return {status: "ai_draft", counts, candidates};
}
