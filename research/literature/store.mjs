// Append source revisions. No provider data is sent to a third party.
// This is an offline-first local index. Only grow() does any I/O over the network.
import {DatabaseSync} from "node:sqlite";
import {createReadStream} from "node:fs";
import {createGunzip} from "node:zlib";
import {createInterface} from "node:readline";
import {setTimeout as delay} from "node:timers/promises";
import {key,revision,unpack} from "./graph.mjs";

export function openIndex(path) {
  const db=new DatabaseSync(path);
  db.exec(`
    PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS history(
      source TEXT NOT NULL, id TEXT NOT NULL, stamp INTEGER NOT NULL, body TEXT NOT NULL,
      PRIMARY KEY(source,id,stamp,body)
    ) WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS active(
      id TEXT PRIMARY KEY, alias TEXT, stamp INTEGER NOT NULL, body TEXT
    );
    CREATE INDEX IF NOT EXISTS by_alias ON active(alias);
    CREATE TABLE IF NOT EXISTS citation(
      src TEXT NOT NULL, dst TEXT NOT NULL, PRIMARY KEY(src,dst)
    ) WITHOUT ROWID;
    CREATE INDEX IF NOT EXISTS reverse_edge ON citation(dst,src);
    CREATE TABLE IF NOT EXISTS pending(
      seq INTEGER PRIMARY KEY, id TEXT UNIQUE NOT NULL, retry INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS part(
      label TEXT PRIMARY KEY, line INTEGER NOT NULL
    );
  `);
  const prepare=sql=>db.prepare(sql);
  const old=prepare("SELECT stamp,body FROM active WHERE id=?");
  const save=prepare("INSERT OR IGNORE INTO history VALUES(?,?,?,?)");
  const set=prepare("INSERT OR REPLACE INTO active VALUES(?,?,?,?)");
  const clear=prepare("DELETE FROM citation WHERE src=?");
  const link=prepare("INSERT OR IGNORE INTO citation VALUES(?,?)");
  const queue=prepare("INSERT OR IGNORE INTO pending(id) SELECT ? WHERE NOT EXISTS (SELECT 1 FROM active WHERE id=?)");
  const dequeue=prepare("DELETE FROM pending WHERE id=?");
  const lookup=prepare("SELECT id,body FROM active WHERE id=? UNION ALL SELECT id,body FROM active WHERE alias=? LIMIT 3");
  const via=prepare("SELECT src FROM citation WHERE dst=? ORDER BY src LIMIT 40");
  const offset=prepare("SELECT line FROM part WHERE label=?");
  const mark=prepare("INSERT OR REPLACE INTO part VALUES(?,?)");

  function enqueue(id) {
    if (/^(W\d+$|doi:)/.test(id) && key(id)===id) queue.run(id,id);
  }
  function put(row) {
    if (!["OpenAlex","Crossref"].includes(row.source) || key(row.id)!==row.id ||
        (row.source==="OpenAlex")!==row.id.startsWith("W"))
      throw Error("Expected a normalized provider observation");
    const id=row.id, body=JSON.stringify(row);
    const stamp=row.stamp ? revision(row) : Number.MIN_SAFE_INTEGER;
    if (!Number.isSafeInteger(stamp)) throw Error("Invalid revision");
    const prev=old.get(id);
    save.run(row.source,id,stamp,body);
    dequeue.run(id);
    if (prev && (prev.stamp>stamp || (prev.stamp===stamp && prev.body===body))) return;
    clear.run(id);
    // Two incompatible observations with one timestamp are quarantined.
    if (prev && prev.stamp===stamp) {
      set.run(id,null,stamp,null);
      return;
    }
    set.run(id,row.alias,stamp,body);
    for(const dst of row.refs) {
      link.run(id,dst);
      enqueue(dst);
    }
  }
  function write(rows,label=null,line=0,seeds=[]) {
    db.exec("BEGIN IMMEDIATE");
    try {
      for (const id of seeds) enqueue(id);
      for (const row of rows) put(row);
      if (label!==null) mark.run(label,line);
      db.exec("COMMIT");
    } catch (e) { db.exec("ROLLBACK"); throw e; }
  }
  function window(ids,contextIds=[]) {
    // Limit incoming works, not their reference lists. Include every candidate
    // for DOI mapping (two are enough to detect an ambiguous OpenAlex alias).
    const loaded=new Map(), conflicts=new Set();
    function load(id) {
      for (const entry of lookup.all(id,id)) {
        const {body}=entry;
        if (body===null) { conflicts.add(entry.id); continue; }
        const row=JSON.parse(body);
        loaded.set(row.id,row);
      }
    }
    const roots=new Set(ids);
    for(const id of ids) load(id);
    for(const row of loaded.values()) {
      roots.add(row.id);
      if (row.alias) roots.add(row.alias);
    }
    for (const row of [...loaded.values()]) for (const dst of row.refs.slice(0,40)) load(dst);
    for (const id of roots) {
      load(id);
      for (const {src} of via.all(id)) load(src);
    }
    // Include curated endpoints even when an index omits the citation.
    for (const id of contextIds) load(id);
    for (const row of [...loaded.values()]) if (row.alias) load(row.alias);
    return {rows:[...loaded.values()],conflicts:[...conflicts]};
  }
  const next=prepare("SELECT id FROM pending WHERE retry<=? ORDER BY seq LIMIT 1");
  const postpone=prepare("UPDATE pending SET retry=? WHERE id=?");
  return {write,window,close:()=>db.close(),
    offset:label=>offset.get(label)?.line||0,
    next:()=>next.get(Date.now())?.id,
    defer:(id,ms)=>postpone.run(Date.now()+ms,id),
    stats:()=>prepare(`SELECT (SELECT count(*) FROM active WHERE body IS NOT NULL) AS records,
      (SELECT count(*) FROM active WHERE body IS NULL) AS conflicts,
      (SELECT count(*) FROM citation) AS provider_links,
      (SELECT count(*) FROM pending) AS pending,
      (SELECT count(*) FROM history) AS revisions`).get()};
}

// Use a different label for every immutable input part. The checkpoint and
// the associated work records commit together. Replay skips committed lines.
export async function ingest(index,stream,label,batchSize=200) {
  if(!label) throw Error("Missing partition label");
  const skip=index.offset(label);
  let line=0, batch=[];
  for await (const s of stream) {
    if (++line<=skip) continue;
    if (s.trim()) {
      try {batch.push(...unpack(JSON.parse(s)));}
      catch(e) {throw Error("Invalid input at line "+line+": "+e.message);}
    }
    if(line%batchSize===0) {index.write(batch,label,line);batch=[];}
  }
  if(line<skip) throw Error("Partition shorter than checkpoint");
  if(line>skip && line%batchSize!==0) index.write(batch,label,line);
  return line;
}

export async function ingestFile(index,path,label) {
  const file=createReadStream(path);
  let input=file;
  if (path.endsWith(".gz")) {
    input=createGunzip();
    file.on("error",e=>input.destroy(e));
    file.pipe(input);
  }
  try {return await ingest(index,createInterface({input,crlfDelay:Infinity}),label);}
  finally {input.destroy();file.destroy();}
}

export async function grow(index,limit,request=fetch,pause=delay) {
  if (!Number.isInteger(limit) || limit<1 || limit>100) throw Error("Budget must be 1..100");
  let added=0, missing=0;
  for(let i=0;i<limit;i++) {
    const id=index.next();
    if(!id) break;
    if (i) await pause(1100);
    if (key(id)!==id || !/^(W\d+$|doi:)/.test(id) || id.split("/").some(part=>part===".." || part===".")) throw Error("Invalid pending ID");
    const url=id.startsWith("W") ? "https://api.openalex.org/works/"+id :
      "https://api.crossref.org/works/"+id.slice(4).split("/").map(encodeURIComponent).join("/");
    const res=await request(url,{signal:AbortSignal.timeout(20000),redirect:"error",
      headers:{accept:"application/json","user-agent":"VeraLiterature/0.1 (https://github.com/AlexanderR1991/Vera)"}});
    if (res.status===404) {index.defer(id,7*86400000);missing++;continue;}
    if (!res.ok) throw Error("Paused on HTTP "+res.status+" for "+id+
      ". Check provider limits before resuming. Retry-After "+(res.headers.get("retry-after")||"unknown"));
    const rows=unpack(await res.json());
    if (rows.length!==1 || rows[0].id!==id) throw Error("Identifier mismatch for "+id);
    index.write(rows);
    added++;
  }
  return {added,missing};
}
