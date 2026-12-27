import {graph,key,neighbours,route,shared} from "./graph.mjs";
import {project} from "./project.mjs";

const args=process.argv.slice(2);
const {rows,passages,docs}=project(args.includes("--scan"));
const g=graph(rows,passages,docs,args.includes("--index-only"));
const positional=args.filter(s=>!["--scan","--index-only"].includes(s));
const [a,b]=positional.length ? positional.map(id=>g.resolve(key(id))) : ["W2963341956","W1686810756"];
if (positional.length && (positional.length!==2 || !g.nodes.has(a) || !g.nodes.has(b)))
  throw Error("Expected two known work IDs. Options: --scan --index-only");
const right=positional.length ? b : "arxiv:2209.07071";
const matches=shared(g,a,right);
const describe=id=>({id,title:g.nodes.get(id).title||null,flags:[...g.nodes.get(id).flags]});
function path(start,goal) {
  const result=route(g,start,goal);
  return result && result.map(e=>({from:describe(e.from),to:describe(e.to),sources:e.evidence}));
}
console.log(JSON.stringify({status:"ai_draft",counts:g.counts,alias_conflicts:g.collisions,
  record_conflicts:[...g.conflicts],start:describe(a),goal:describe(b),directed_path:path(a,b),
  common_targets:{left:describe(a),right:describe(right),depth:3,count:matches.length,
    results:matches.map(m=>({work:describe(m.id),left:m.left,right:m.right}))},
  reading_candidates:neighbours(g,a).slice(0,5).map(([id,via])=>({work:describe(id),shared_references:via})),
  project_mentions:[...g.incoming.get(a),...g.incoming.get(b)].filter(e=>e.kind==="mentions")
},null,2));
