import additions from "../../public/research/world-questions.v1.json" with {type:"json"};
import river from "../../public/research/nile-sites.v1.json" with {type:"json"};
import {worldRecords} from "./world-records.mjs";
import {nilePrompts} from "./nile-prompts.mjs";

export const themes={
  stone:["Baukunst","Building"], sky:["Himmel","Sky"], water:["Wasser","Water"],
  signs:["Zeichen","Signs"], traces:["Spuren","Traces"], nile:["Nil","Nile"]
};
export const worldSites=[...additions,...worldRecords];
export const riverSites=river.sites.map(s=>({
  ...s,theme:"nile",known:s.note,question:nilePrompts[s.id],href:"#nilort-"+s.id
}));
export const atlasSites=[...worldSites,...riverSites];
