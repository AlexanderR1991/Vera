import {mkdirSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {openIndex,grow,ingestFile} from "./store.mjs";
import {key,graph,neighbours,route,shared} from "./graph.mjs";
import {project} from "./project.mjs";

const [action,...args] = process.argv.slice(2);
const work=new URL("../../work/",import.meta.url);
mkdirSync(work,{recursive:true});
const db=openIndex(fileURLToPath(new URL("literature.sqlite",work)));
const print=x=>console.log(JSON.stringify(x,null,2));

try {
  if(action==="seed" && (!args.length || args.join()==="--scan")) {
    const {rows,docs}=project(args.length===1);
    const seeds=[...docs.flatMap(([,refs])=>refs.map(([id])=>id)),
      ...rows.filter(r=>r.source==="Vera").map(r=>r.id)];
    db.write(rows.filter(r=>["OpenAlex","Crossref"].includes(r.source)),null,0,seeds);
  } else if(action==="load" && args.length===2) {
    print({lines:await ingestFile(db,args[1],args[0])});
  } else if(action==="grow" && args.length===1) {
    print(await grow(db,Number(args[0])));
  } else if(action==="queue" && args.length && args.every(x=>/^(W\d+$|doi:)/.test(key(x)||""))) {
    db.write([],null,0,args.map(key));
  } else if(action==="show" && [1,2].includes(args.length) && args.every(key)) {
    const ids=args.map(key);
    const local=project();
    const context=new Set(local.passages.flatMap(([a,b])=>[a,b]));
    const {rows,conflicts}=db.window(ids,context);
    // Only the provider revisions selected by the database are current.
    const extra=local.rows.filter(r=>r.source==="arXiv" || r.source==="Vera");
    const present=new Set([...rows,...extra].map(r=>r.id));
    const text=local.passages.filter(([a,b])=>present.has(a)&&present.has(b));
    const g=graph([...rows,...extra],text,local.docs);
    const [a,b]=ids.map(g.resolve);
    const node=g.nodes.get(a);
    print({status:"partial_window",conflicts,alias_conflicts:g.collisions,
      id:a,title:node?.title||null,flags:[...node?.flags||[]],
      sources:node?.rows.map(({source,stamp})=>({source,stamp})),
      outgoing:g.outgoing.get(a)||[],incoming:g.incoming.get(a)||[],
      candidates:neighbours(g,a),path:b ? route(g,a,b) : undefined,
      common_targets:b ? shared(g,a,b) : undefined});
  } else if(action!=="stats" || args.length) {
    throw Error("Use seed [--scan], load LABEL FILE, queue ID..., grow COUNT, show ID [ID] or stats");
  }
  if(action!=="show") print(db.stats());
} finally {db.close();}
