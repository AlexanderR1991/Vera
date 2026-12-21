import {mineLinks} from "./knowledge-mining.mjs";
import catalogue from "../../public/knowledge/universal-questions.v1.json" with {type:"json"};
import atlas from "../../public/knowledge/questions.json" with {type:"json"};
import register from "../../public/knowledge/claims.json" with {type:"json"};

// Both views use the same local inputs as the CLI. Keep this computation at build time.
export const pilot = mineLinks(catalogue, atlas, register);
export const comparison = mineLinks(catalogue, {
  ...atlas, relations: atlas.relations.filter(r => !(r.from === "Q-007" && r.to === "Q-005"))
}, register);

export const columns = catalogue.questions;
export const rows = atlas.questions;
export const cells = rows.flatMap((q, y) => columns.map((u, x) => {
  const match = c => c.universal === u.id && c.question === q.id;
  const direct = u.related_atlas_ids.includes(q.id);
  const proposed = pilot.candidates.some(match);
  const lost = proposed && !comparison.candidates.some(match);
  return {x, y, direct, proposed, lost};
}));
