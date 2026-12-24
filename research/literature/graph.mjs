// Vera literature graph. Source observations stay separate from the derived view.
export function key(input) {
  if (typeof input !== "string") return null;
  if (input.length > 1024) return null;
  let s = input.trim()
    .replace(/^https?:\/\/(?:www\.|dx\.)?doi\.org\//i,"doi:")
    .replace(/^https?:\/\/(?:www\.)?openalex\.org\//i,"oa:")
    .replace(/^https?:\/\/(?:www\.)?arxiv\.org\/(?:abs|pdf)\//i,"arxiv:");
  if (/^doi:/i.test(s) && !/^doi:10\./i.test(s)) return null;
  if (/^oa:/i.test(s) && !/^oa:w\d+$/i.test(s)) return null;
  if (/^arxiv:/i.test(s) && !/^arxiv:\d{4}\./i.test(s)) return null;
  s = s.replace(/^(?:doi|oa|arxiv):/i, "").toLowerCase();
  if (/^w\d+$/.test(s)) return s.toUpperCase();
  if (/^10\.48550\/arxiv\.\d{4}\.\d{4,5}(v\d+)?$/.test(s)) s = s.slice(15);
  if (/^\d{4}\.\d{4,5}(v\d+)?(?:\.pdf)?$/.test(s)) return "arxiv:" + s.replace(/\.pdf$/, "");
  return /^10\.\d{4,9}\/[^\s\x00-\x1f"<>]+$/.test(s) ? "doi:" + s : null;
}

function clean(s) {
  return typeof s === "string" ? s.replace(/\s+/g," ").trim().slice(0,600) : "";
}

export function record(raw) {
  if (!raw || typeof raw !== "object") throw Error("Object expected");
  const oa = /^W/.test(key(raw.id) || "");
  const id = key(oa ? raw.id : raw.DOI);
  if (!id || (!oa && !/^(doi:|arxiv:)/.test(id))) throw Error("Unknown identifier");
  if (oa && !Object.hasOwn(raw,"referenced_works") && !Object.hasOwn(raw,"title")) throw Error("Not a work");
  const links = oa ? raw.referenced_works : raw.reference;
  if (links != null && !Array.isArray(links)) throw Error("Bad references");
  const refs = new Set();
  let unresolved = 0;
  for (const ref of links || []) {
    const k = key(oa ? ref : ref?.DOI);
    if (!k || k === id || (oa ? !k.startsWith("W") : k.startsWith("W"))) unresolved++;
    else refs.add(k);
  }
  const flags = [];
  if (raw.is_retracted === true) flags.push("retracted");
  if (raw["update-to"]?.length || raw["updated-by"]?.length) flags.push("check-update");
  if (raw.type === "retraction") flags.push("retraction-notice");
  const doi = oa ? key(raw.doi) : null;
  const stamp = clean(oa ? raw.updated_date : raw.indexed?.["date-time"]);
  if (stamp && !Number.isFinite(Date.parse(stamp))) throw Error("Invalid source revision");
  return {source:oa ? "OpenAlex" : "Crossref", id,
    alias:doi && !doi.startsWith("W") ? doi : null,
    title:clean(oa ? raw.title : raw.title?.[0]),
    year:Number(oa ? raw.publication_year : raw.published?.["date-parts"]?.[0]?.[0]) || null,
    type:clean(raw.type), field:clean(raw.primary_topic?.field?.display_name),
    stamp, flags, refs:[...refs].sort(), unresolved, supplied:Array.isArray(links)};
}

export function unpack(json) {
  const x = json?.message ?? json;
  const rows = Array.isArray(x) ? x : x?.results ?? x?.items ?? [x];
  if (!Array.isArray(rows)) throw Error("Expected works");
  return rows.map(record);
}

export function veraStream(items) {
  return items.map(x => {
    const id = key(x.id);
    if (!id || key(x.url) !== id) throw Error("Check stream link: " + x.id);
    return {source:"Vera", id, title:clean(x.title), year:Number(x.date?.slice(0,4))||null,
      field:clean(x.topic), type:"discovery", refs:[], flags:[]};
  });
}

export function mentions(text) {
  // Conservative candidate extraction from project links. Retain the line.
  const found = new Map();
  text.split(/\r?\n/).forEach((line,i) => {
    for (const hit of line.matchAll(/https?:\/\/(?:doi\.org\/10\.\d{4,9}\/[^\s"'<>?#]+|arxiv\.org\/(?:abs|pdf)\/\d{4}\.\d{4,5}(?:v\d+)?)/gi)) {
      let url=hit[0].replace(/[.,]+$/,"");
      // A closing Markdown delimiter is outside the DOI. Keep balanced
      // parentheses inside real journal identifiers. Skip incomplete ones.
      let balance=0;
      for (const [pos,ch] of [...url].entries()) {
        if(ch==="(") balance++;
        if(ch===")" && --balance<0) {
          url=[...url].slice(0,pos).join("");
          balance=0;
          break;
        }
      }
      const id=balance===0 && key(url);
      if (id && !found.has(id)) found.set(id,i+1);
    }
  });
  return [...found];
}

export function revision(row) {
  if (!row.stamp) return -Infinity;
  // OpenAlex timestamps can lack a timezone. Compare them consistently as UTC.
  const s = row.stamp;
  return Date.parse(/^\d{4}-\d\d-\d\dT[0-9:.]+$/.test(s) ? s+"Z" : s);
}

// Never merge by title. Only join an OpenAlex ID to a unique DOI mapping.
// Rebuild from source records so later ambiguous matches split cleanly.
export function graph(rows, passages=[], docs=[], omitText=false) {
  const latest = new Map(), conflicts = new Set();
  for (const r of rows) {
    const k = r.source + "|" + r.id;
    const prev = latest.get(k);
    if (!prev || revision(r)>revision(prev)) {
      latest.set(k,r);
      conflicts.delete(k);
    } else if (revision(r)===revision(prev) && JSON.stringify(prev)!==JSON.stringify(r)) {
      conflicts.add(k);
    }
  }
  for (const k of conflicts) latest.delete(k);
  const aliases = new Map();
  for (const r of latest.values()) if (r.alias) {
    if (!aliases.has(r.alias)) aliases.set(r.alias,new Set());
    aliases.get(r.alias).add(r.id);
  }
  const bind = new Map(), collisions=[];
  for (const [doi,ids] of aliases) {
    if (ids.size === 1) bind.set(doi,[...ids][0]);
    else collisions.push([doi,...ids]);
  }
  const resolve = id => bind.get(id) || id;
  const nodes = new Map(), edges=new Map(), incoming=new Map(), outgoing=new Map();
  function node(id) {
    id = resolve(id);
    if (!nodes.has(id)) {
      nodes.set(id,{id, title:"", rows:[], flags:new Set()});
      incoming.set(id,[]); outgoing.set(id,[]);
    }
    return nodes.get(id);
  }
  function edge(a,b,kind,evidence) {
    const from=node(a).id, to=node(b).id;
    if (from===to) return;
    const k=JSON.stringify([from,to,kind]);
    if (!edges.has(k)) {
      const e={from,to,kind,evidence:[]};
      edges.set(k,e);incoming.get(to).push(e);outgoing.get(from).push(e);
    }
    const e=edges.get(k);
    if (!e.evidence.some(x=>x.source===evidence.source && x.where===evidence.where)) e.evidence.push(evidence);
  }
  let unresolved=0;
  for (const r of latest.values()) {
    const n=node(r.id);
    n.rows.push(r);
    n.title ||= r.title;
    for(const f of r.flags||[]) n.flags.add(f);
    unresolved+=r.unresolved||0;
    for (const target of r.refs) edge(r.id,target,"cites",{source:r.source,where:r.id,stamp:r.stamp});
  }
  for(const [path,refs] of docs) for(const [id,line] of refs) {
    const d=node("vera:"+path);
    d.title=path;
    edge(d.id,id,"mentions",{source:"Vera",where:path+"#L"+line});
  }
  for (const id of nodes.keys()) if (/^arxiv:.*v\d+$/.test(id)) {
    edge(id,id.replace(/v\d+$/,""),"version",{source:"arXiv",where:id});
  }
  if (!omitText) for(const [a,b,where,note,role] of passages) {
    if (!nodes.get(resolve(a))?.rows.length || !nodes.get(resolve(b))?.rows.length) throw Error("Passage endpoint missing");
    edge(a,b,"cites",{source:"Text",where,note,role});
  }
  const works=[...nodes.values()].filter(n=>!n.id.startsWith("vera:"));
  const titled=works.filter(n=>n.title).length;
  const counts={works:works.length,titled,stubs:works.length-titled,documents:nodes.size-works.length,
    unresolved,cites:0,mentions:0,version:0};
  for(const e of edges.values()) counts[e.kind]++;
  return {nodes,edges,incoming,outgoing,counts,resolve,collisions,conflicts};
}

// Citation traversal preserves direction. Matching a shared reference is a reading suggestion only.
function paths(g, start, maxDepth, skip, goal) {
  const found=new Map();
  if (!g.nodes.has(start) || skip.has(start)) return found;
  const queue=[start];
  found.set(start,[]);
  for(let i=0;i<queue.length;i++) {
    const u=queue[i], p=found.get(u);
    if(u===goal) break;
    if(p.length>=maxDepth) continue;
    for (const edge of g.outgoing.get(u)) {
      if(edge.kind!=="cites" || found.has(edge.to) || skip.has(edge.to)) continue;
      found.set(edge.to,[...p,edge]);
      queue.push(edge.to);
    }
  }
  return found;
}

export function route(g, a, b, maxDepth=6, skip=new Set()) {
  const goal=g.resolve(b);
  return paths(g,g.resolve(a),maxDepth,skip,goal).get(goal) ?? null;
}

// Two bounded traversals, no all-pairs comparison. A title can aid reading
// but is never a condition for retaining a common target.
export function shared(g, a, b, maxDepth=3, skip=new Set()) {
  const left=g.resolve(a), right=g.resolve(b);
  if (left===right) return [];
  const first=paths(g,left,maxDepth,skip);
  const second=paths(g,right,maxDepth,skip);
  const matches=[];
  for(const [id,p] of first) {
    const q=second.get(id);
    if(!p.length || !q?.length) continue;
    matches.push({id,left:p,right:q});
  }
  const depth=m=>Math.max(m.left.length,m.right.length);
  const total=m=>m.left.length+m.right.length;
  return matches.sort((x,y)=>depth(x)-depth(y) || total(x)-total(y) || (x.id<y.id?-1:1));
}

export function neighbours(g,id) {
  id=g.resolve(id);
  const hits=new Map();
  for (const e of g.outgoing.get(id)||[]) if(e.kind==="cites")
    for (const back of g.incoming.get(e.to)) if(back.kind==="cites" && back.from!==id) {
      if (!hits.has(back.from)) hits.set(back.from,[]);
      hits.get(back.from).push(e.to);
    }
  return [...hits].sort((a,b)=>b[1].length-a[1].length || (a[0]<b[0]?-1:1));
}
