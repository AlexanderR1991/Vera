// Build-time only. Both the lab and the repository orbit use the same history.
import {assemble} from "../../research/engine/engine.mjs";
import {runs} from "./research-lab.mjs";
import kits from "../../research/engine/kits.json" with {type:"json"};
import stream from "../../public/research/stream.json" with {type:"json"};

const seeds = import.meta.glob("../../research/engine/sources/*.json",{eager:true,import:"default"});
const rounds = import.meta.glob("../../research/engine/rounds/*.json",{eager:true,import:"default"});
export const lab = assemble(runs,Object.values(seeds),Object.values(rounds));
export {runs, kits, stream};
