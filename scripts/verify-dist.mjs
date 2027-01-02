import {topicSlug,experimentTopic} from "../src/lib/lab-routes.mjs";
import {runs,categories,anchor} from "../src/lib/research-lab.mjs";
import {execFileSync} from "node:child_process";
import {access,readFile,readdir} from "node:fs/promises";
import {join} from "node:path";
import {research, researchSlug} from "../src/lib/open-research.mjs";
import {shelves} from "../src/lib/sections.mjs";
import missionCopy from "../src/lib/mission-copy.json" with {type:"json"};
import {fixedGreetingLanguage} from "../src/lib/home-greetings.mjs";
import {fields,topics,topicStates,selfReviews} from "../src/lib/tree.mjs";
import {forumPlacePath,forumSourcePath,getForumPlaces} from "../src/lib/forum-places.mjs";
import {publicReasonCards} from "../src/lib/public-reason-cards.mjs";
const out=join(process.cwd(),"dist"),slugs=["index","mathematik-des-ungedachten","weltbeobachtung","weltnews-ki-frieden","einwand","quellenprobe","knowledge-mining","open-source-forschung","mcp","kubernetes","projektobservatorium","die-bruecke","philosophischer-motor","vorausgerichteter-motor","streitfragen","grundfragen","kunst-und-erkenntnis","mission","kollektive-intelligenz","regelkreis","entitaet","ki-und-mensch","kollektive-moral","baum-des-wissens","esoterik-katalog","aussagen","forum","fragen-und-ki-prompt","forschungsstrom","atlas","bibliothek","lesestueck-wahrheit","manifest","pruefstand","methode","mitwirken","erkenntnishorizont","warum-liebe-wirkt","politik-die-dem-menschen-dient","bruecken-zwischen-den-religionen","militaer-und-verantwortung","medizin","ernaehrung-und-verantwortung","angriffsschwarm"],errors=[];
for(const lang of ["de","en"]){
 const invitation=lang==="de"?"Bitte hilf mir besser zu werden.":"Please help me get better.";
 const feedbackLink=`href="/Vera/${lang}/mitwirken/#rueckmeldung"`;
 for(const slug of slugs){
  const file=join(out,lang,...(slug==="index"?[]:[slug]),"index.html");
  let html;try{html=await readFile(file,"utf8");}catch{errors.push("Missing "+file);continue;}
  if(!html.includes('<html lang="'+lang+'"'))errors.push("Wrong language in "+file);
  if(!html.includes('hreflang="de"')||!html.includes('hreflang="en"'))errors.push("Missing alternate languages in "+file);
  if(!html.includes('rel="canonical"'))errors.push("Missing canonical "+file);
  if(!html.includes('/Vera/de/')||!html.includes('/Vera/en/'))errors.push("Wrong locale URLs "+file);
  if(!html.includes("assets/style.css"))errors.push("Missing CSS reference "+file);
  const footer=html.split('<footer class="footer">')[1]?.split("</footer>")[0] ?? "";
  if(!footer.includes(invitation)||!footer.includes(feedbackLink))errors.push("Missing feedback invitation in footer of "+file);
  const main=html.split("</main>")[0];
  if(slug==="index" && !main.includes(`href="/Vera/${lang}/quellenprobe/"`))errors.push("Source lab missing from home "+lang);
  if(slug==="mathematik-des-ungedachten"){
   if(!["modell","antwort-101","ich-wir","weiterdenken"].every(id=>main.includes('id="'+id+'"')) ||
      !main.includes("VeraMath/HiddenErrors.lean") || !main.includes("data-accuracy") ||
      !main.includes("data-two-views") || !main.includes("data-studio"))
     errors.push("Missing hidden error model, proof, trial or research question in "+lang);
   await access(join(out,"images/pinnwand/unimagined.svg"));
  }
  if(slug==="weltbeobachtung"){
   const feed="weltbeobachtung/"+lang+".atom";
   const xml=await readFile(join(out,feed),"utf8");
   if(!["quelle","versuch","pnas","meldungen"].every(id=>html.includes('id="'+id+'"')) ||
      !html.includes('href="/Vera/'+feed+'"') || !xml.includes('xml:lang="'+lang+'"') ||
      !xml.includes("/Vera/"+lang+"/weltbeobachtung/")) errors.push("Broken world watch route or feed "+lang);
   await access(join(out,"images/pinnwand/weltbeobachtung.svg"));
  }
  if(slug==="weltnews-ki-frieden"){
   const cover="images/weltnews-01-"+lang+".jpg";
   if(!html.includes('property="og:image" content="https://alexanderr1991.github.io/Vera/'+cover+'"') ||
      !main.includes("VeraMath/ReleaseRace.lean") || !main.includes('id="gegenprobe"') ||
      !main.includes('id="lead"') || (main.match(/<td\b[^>]*data-cell\b/g)??[]).length!==4 ||
      !main.includes("<noscript") || !main.includes('data-stable="true"'))
    errors.push("Missing news preview, game, proof or counterexample for "+lang);
   try{await access(join(out,cover));}catch{errors.push("Missing news preview image "+cover);}
  }
  if(slug==="medizin"){
    const review = main.match(/<section\b[^>]*id="impfstoffe"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? "";
    if(!main.includes('href="#impfstoffe"') ||
       !["cast","tagebuch","pruefen","mitmachen"].every(id=>main.includes('id="'+id+'"')) ||
       !review.includes('href="/Vera/'+lang+'/open-source-forschung/#lab-medizin"') ||
       !review.includes(lang==="de" ? "Medizinische Fachprüfung offen" : "Medical review pending") ||
       (review.match(/name="med-unit"/g)??[]).length!==2 ||
       !["NEJMoa2034577","144416/download#page=23","35442390/"].every(source=>review.includes(source)))
      errors.push("Medicine chapter missing a case, review status, unit switch or source in "+lang);
  }
  if(slug===researchSlug){
    if(!main.includes('id="lab-medizin"') || !main.includes('href="/Vera/'+lang+'/medizin/#impfstoffe"'))
      errors.push("Missing medicine link on lab index in "+lang);
    const tiles=Array.from(main.matchAll(/<a\b[^>]*\bdata-lab-topic="([^"]+)"[^>]*>/g));
    const sections=tiles.map(m=>m[1]);
    if(/<details[^>]*data-lab-topic|<section[^>]*class="lab-run"/.test(main))
      errors.push("Expected links only on the lab index "+lang);
    const venus="https://alexanderr1991.github.io/VENUS/";
    const pages=[];
    for(const g of categories){
      const path=topicSlug(g.id), url="/Vera/"+lang+"/"+path+"/";
      const target=g.id==="lab-archaeologie" ? venus : url;
      const tile=tiles.find(m=>m[1]===g.id)?.[0];
      const file=await readFile(join(out,lang,path,"index.html"),"utf8");
      const content=file.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1]??"";
      if(!tile?.includes('href="'+target+'"') || !file.includes('rel="canonical" href="https://alexanderr1991.github.io'+url+'"') ||
        !content.includes(g.id==="lab-archaeologie"?"data-arch":"lab-bridge") ||
        g.items.some(r=>!main.includes('href="'+url+'#'+anchor(r.id)+'"') || !content.includes('id="'+anchor(r.id)+'"')))
        errors.push("Missing topic link, canonical, bridge or legacy path "+url);
      pages.push(content);
    }
    const study=pages[categories.findIndex(g=>g.id==="lab-archaeologie")];
    if(!study?.includes('href="'+venus+'"') ||
      !["venus","venus-probe","venus-hubble"].every(id=>study?.includes('id="'+id+'"')) ||
      !study?.includes("The Human Computer") || !study.includes('id="sternprobe"') ||
      /id="(?:giza|hancock|nilatlas|welt|run-r2[012])"/.test(study))
      errors.push("Archaeology study missing or archived sections still published "+lang);
    const stale=(await readdir(join(out,"research"))).filter(f=>/^(?:giza[.-]|hancock-|nile-|zawyet$|giza$)/.test(f));
    if(stale.length) errors.push("Retired research assets in build: "+stale.join(", "));
    const combined=pages.join("\n");
    const ordered=Array.from(combined.matchAll(/id="run-([ar]\d+)"/g),m=>m[1].toUpperCase());
    if(sections.join()!==categories.map(g=>g.id).join() ||
       ordered.length!==runs.length || new Set(ordered).size!==runs.length ||
       ordered.join()!==categories.flatMap(g=>g.items.map(r=>r.id)).join() ||
       !combined.includes('id="klimaschutz"') || !combined.includes('data-harbour') ||
       !combined.includes(research[0].title[lang]))
      errors.push("Research lab order, coverage or latest edition missing for "+lang);
    const cards=combined.match(/<nav id="entdecken"[^>]*>[\s\S]*?<\/nav>/)?.[0] ?? "";
    if (!research.slice(1).every(entry=>cards.includes('href="/Vera/'+lang+'/'+topicSlug(experimentTopic(entry))+'/#'+entry.id+'"')))
      errors.push("Research overview lost a direct link in "+lang);
    const periods=[...combined.matchAll(/<input[^>]*name="reserve-period"[^>]*value="([.0-9]+)"/g)].map(m=>m[1]);
    const clocks=[...combined.matchAll(/<figure data-period="([.0-9]+)"[^>]*>([\s\S]*?)<\/figure>/g)];
    if (periods.join()!=="7,7.5,8" || clocks.length!==3 ||
        clocks.some(([,period,body],i)=>period!==periods[i] ||
          (body.match(/class="day(?: spare)?"/g)??[]).length!==24 ||
          (body.match(/class="day spare"/g)??[]).length!==[0,2,3][i]))
      errors.push("Missing day or incorrect spare slots in the three static calendars for "+lang);
    const hoursLabel=lang==="de" ? "Zusätzliche Übergabezeit im Team" : "Extra handover time across the team";
    if(!combined.match(/<label\b[^>]*for="shift-hours"[^>]*>([^<]+)<\/label>/)?.[1].includes(hoursLabel) ||
       !/<input\b[^>]*id="shift-hours"[^>]*type="range"/.test(combined))
      errors.push("Missing localized handover slider label in "+lang);
    for(const entry of research){
      if(!combined.includes('id="'+entry.id+'"') || !combined.includes(entry.title[lang]) ||
         !combined.includes('href="'+entry.url+'"') || !combined.includes('/tests/research-'+entry.experiment+'.test.mjs'))
        errors.push("Missing experiment, title, source or test for "+entry.id+" in "+lang);
    }
  }
  if(slug==="knowledge-mining"){
   const links=["grundfragen/#u-011","forum/#frage-Q-007","aussagen/#P-001","aussagen/#G-005","forum/#alltag-ki-arbeit"];
   if(!links.every(path=>main.includes(`href="/Vera/${lang}/${path}"`)) ||
      !main.includes("OpenSource Knowledge Mining") || !main.includes('id="gegenprobe"') ||
      !main.includes("node scripts/knowledge-mining.mjs") || !main.includes('id="omit-link"'))
     errors.push("Missing evidence path or mining countercheck in "+lang);
  }
  if(slug==="kubernetes"){
   const runs=[...main.matchAll(/data-case="(\w+)" data-drafts="(\d+)"/g)].map(([,id,n])=>id+n);
   if(runs.join()!=="normal1,retry1,deadline0" || !main.includes("activeDeadlineSeconds: 60") ||
      !main.includes('href="/Vera/'+lang+'/quellenprobe/#kopie"') || !main.includes('OriginLoss.lean'))
     errors.push("Missing Kubernetes scenarios, source check or proof in "+lang);
  }
  if(slug==="mcp"){
   const outcomes=[...main.matchAll(/data-clock-case="(\w+)" data-kept="(\d+)"/g)].map(([,id,n])=>id+n);
   if(outcomes.join()!=="copy0,witness1,unknown0" || !main.includes("Model Context Protocol") ||
      !main.includes("data-clock-options") || !main.includes("<noscript>") || !main.includes(`href="/Vera/${lang}/quellenprobe/#eigen"`))
     errors.push("Missing source comparison or unexpected result on the MCP page "+lang);
  }
  if(slug==="quellenprobe"){
   for (const id of ["m87","eigen","kopie"]) if(!main.includes('id="'+id+'"')) errors.push("Missing source lab section "+id+" in "+lang);
   const scenarios=[...main.matchAll(/data-loss(?:="([A-D]?)")?\s[^>]*data-summary="[^"]*I — (\d+) \/ II — (\d+)"/g)].map(([,id="",one,two])=>id+one+two);
   if (scenarios.join()!=="A10,B12,C12,D32,44") errors.push("Unexpected outcomes for source withdrawal in "+lang);
  }
  if(slug==="schnittmengen" && (!main.includes('id="miete-zu-dritt"') || (main.match(/<span\b[^>]*\sdata-rent-share(?=[ =>])/g)??[]).length!==3)){
   errors.push("Missing three-person rent comparison in "+lang);
  }
  if(slug==="index"&&(!main.includes(invitation)||!main.includes(feedbackLink)))errors.push("Missing feedback invitation on home "+lang);
  if(slug==="mitwirken"&&(!main.includes('id="rueckmeldung"')||!main.includes(invitation)||!main.includes('issues/new?template=rueckmeldung.yml"')))errors.push("Missing contribution entry point for feedback "+lang);
 }
}
for(const file of ["index.html","atlas.html","methode.html","assets/style.css","assets/site.js","assets/signet.svg","sitemap.xml"]){
 try{await access(join(out,file));}catch{errors.push("Missing built file "+file);}
}
try{
 const en=await readFile(join(out,"en/manifest/index.html"),"utf8");
 const de=await readFile(join(out,"de/manifest/index.html"),"utf8");
 if(!en.includes("Reality is under no obligation")||!de.includes("Die Wirklichkeit ist nicht verpflichtet"))errors.push("Critical thesis mismatch");
}catch{errors.push("Missing thesis pages");}
if(errors.length){console.error(errors.join("\n"));process.exit(1);}


for(const lang of ["de","en"]){
 const chapter=await readFile(join(out,lang,"erkenntnishorizont","index.html"),"utf8");
 if(!chapter.includes("horizon-diagram")||!chapter.includes("x₄")){console.error("Missing accessible horizon illustration for "+lang);process.exit(1);}
}

// Research chapter integrity checks: both languages, claims, sources,
// opposing perspectives and links in the shared editorial navigation.
for(const lang of ["de","en"]){
 const chapter=await readFile(join(out,lang,"warum-liebe-wirkt","index.html"),"utf8");
 for(const token of ["love-figure","love-hypothesis-grid","love-counter__grid","10.1371/journal.pmed.1000316","10.1177/1088868314544222"]){
   if(!chapter.includes(token))errors.push("Love chapter "+lang+" lacks "+token);
 }
}
if(errors.length){console.error(errors.join("\n"));process.exit(1);}


// Liber Civitatis: evidence, counter-arguments, civic hypotheses,
// reciprocal routes and editorial discovery links in both languages.
for(const lang of ["de","en"]){
 const chapter=await readFile(join(out,lang,"politik-die-dem-menschen-dient","index.html"),"utf8");
 for(const token of ["civitas-figure","civitas-rights","civitas-tradeoffs","civitas-hypothesis-grid",
    'id="fluss"','href="#p-g"','id="p-g"',lang==="de"?"Die Mehrheit wechselt.":"The majority changes.",
    "civitas-counter__grid","oecd.org/en/topics/ai-principles.html","gesetze-im-internet.de"]){
   if(!chapter.includes(token))errors.push("Civic chapter "+lang+" lacks "+token);
 }
}
if(errors.length){console.error(errors.join("\n"));process.exit(1);}

for(const lang of ["de","en"]){
 const chapter=await readFile(join(out,lang,"bruecken-zwischen-den-religionen","index.html"),"utf8");
 for(const token of ["theology-hero","theology-principles","theology-boundary"]){
  if(!chapter.includes(token))errors.push("Theology "+lang+" missing "+token);
 }
 if(!chapter.includes(lang==="de"?"WIR BAUEN BRÜCKEN":"WE BUILD BRIDGES"))
  errors.push("Theology manifesto missing for "+lang);
}
if(errors.length){console.error(errors.join("\n"));process.exit(1);}

// Liber Custodiae: bilingual route, legal boundaries, counterpositions, research and discovery.
for(const lang of ["de","en"]){
 const chapter=await readFile(join(out,lang,"militaer-und-verantwortung","index.html"),"utf8");
 for(const token of ["mil-hero","mil-principles","mil-exam","mil-sources","m-a","m-d","un.org/en/about-us/un-charter/full-text","icrc.org"]){
  if(!chapter.includes(token))errors.push("Military chapter "+lang+" lacks "+token);
 }
}
if(errors.length){console.error(errors.join("\\n"));process.exit(1);}

// Public adversarial review log in both languages.
for(const lang of ["de","en"]){
 const p=await readFile(join(out,lang,"angriffsschwarm","index.html"),"utf8");
 for(const v of ["attack-live","angriffe.json","issues/new?template=angriff.yml"]){
  if(!p.includes(v))errors.push("Adversarial page "+lang+" lacks "+v);
 }
}
if(errors.length){console.error(errors.join("\\n"));process.exit(1);}


// Liber Alimenti: bilingual nutrition, sources, countermodels and editorial discovery.
for(const lang of ["de","en"]){
 const chapter=await readFile(join(out,lang,"ernaehrung-und-verantwortung","index.html"),"utf8");
 for(const token of ["nut-hero","nut-grid","nut-exam","nut-sources","e-a","e-d","who.int/news-room/fact-sheets/detail/healthy-diet","dge.de/"]){
  if(!chapter.includes(token))errors.push("Nutrition chapter "+lang+" lacks "+token);
 }
}
if(errors.length){console.error(errors.join("\n"));process.exit(1);}

// Mission routes and the register must remain discoverable in both languages.
const registry=JSON.parse(await readFile("public/knowledge/claims.json","utf8"));
const exported=JSON.parse(await readFile(join(out,"knowledge/claims.json"),"utf8"));
const forumThreads=JSON.parse(await readFile("public/knowledge/forum-threads.json","utf8"));
const forumById=new Map(forumThreads.threads.map(thread=>[thread.claim_id,thread.issue_number]));
if(JSON.stringify(registry)!==JSON.stringify(exported))errors.push("Register export differs from the rendered source");
const sitemap=await readFile(join(out,"sitemap.xml"),"utf8");
for(const lang of ["de","en"]){
 const home=await readFile(join(out,lang,"index.html"),"utf8");
 const mission=await readFile(join(out,lang,"mission/index.html"),"utf8");
 const homeMain=home.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] || "";
 for(const link of ["/"+lang+"/methode/#g-005","/"+lang+"/werkstatt/","/issues/new?template=frage.yml"]){
  if(!homeMain.includes(link))errors.push("Missing homepage entry point "+lang+" "+link);
 }
 const register=await readFile(join(out,lang,"aussagen/index.html"),"utf8");
 const forumPage=await readFile(join(out,lang,"forum/index.html"),"utf8");
 if(!home.includes("/Vera/"+lang+"/forum/")||!sitemap.includes("/Vera/"+lang+"/forum/"))errors.push("Forum route not discoverable "+lang);
 if(!forumPage.includes("/discussions"))errors.push("Forum missing discussions entry "+lang);
 for(const slug of ["werkstatt","aussagen","baum-des-wissens"]){
  const route="/Vera/"+lang+"/"+slug+"/";
  if(!home.includes(route)||!sitemap.includes(route))errors.push("Undiscoverable route "+route);
 }
 for(const c of registry.claims){
  if(!register.includes('id="'+c.id+'"')||!register.includes(c.statement[lang]))errors.push("Missing rendered claim "+lang+"/"+c.id);
  const url="/issues/"+forumById.get(c.id);
  if(!forumPage.includes(url)||!forumPage.includes(c.statement[lang])||!register.includes(url))errors.push("Missing linked claim forum "+lang+"/"+c.id);
 }
 for(const id of ["forschung","bauplan","erkenntnis","entscheidungen","ki","versorgung","stand"]){
  if(!mission.includes('id="'+id+'"'))errors.push("Missing mission anchor "+lang+"/"+id);
 }
 for(const [page,html] of [["home",home],["mission",mission],["register",register]]){
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  if(new Set(ids).size!==ids.length)errors.push("Duplicate anchor on "+lang+"/"+page);
  if(!html.includes('<h1'))errors.push("Missing main heading on "+lang+"/"+page);
 }
}
if(errors.length){console.error(errors.join("\n"));process.exit(1);}
// The tree must preserve multiple memberships and distinguish live drafts,
// linked proposals and undeveloped fields in the initial server-rendered HTML.
const fieldIDs=new Set(fields.map(f=>f.id)),topicIDs=new Set();
for(const topic of topics){
 if(topicIDs.has(topic.id))errors.push("Duplicate tree topic "+topic.id);
 topicIDs.add(topic.id);
 if(!topic.fields.length||!topic.fields.every(id=>fieldIDs.has(id)))errors.push("Unknown tree field on "+topic.id);
 if(!Object.hasOwn(topicStates,topic.state))errors.push("Unknown tree state on "+topic.id);
 if(topic.state==="draft"&&(!topic.slug||topic.url))errors.push("Draft topic needs a local chapter: "+topic.id);
 if(topic.state==="proposed"&&(!/^https:\/\/github\.com\/AlexanderR1991\/Vera\/pull\/\d+$/.test(topic.url)||topic.slug))errors.push("Proposal needs its actual PR: "+topic.id);
 if(topic.state==="open"&&(topic.slug||topic.url))errors.push("Undeveloped topic must not imply a chapter: "+topic.id);
 for(const lang of ["de","en"]){
  if(!topic.name[lang]?.trim()||!topic.question[lang]?.trim())errors.push("Missing topic translation "+topic.id+"/"+lang);
 }
}
for(const lang of ["de","en"]){
 const tree=await readFile(join(out,lang,"baum-des-wissens/index.html"),"utf8");
 for(const topic of topics){
  const row=tree.match(new RegExp('<tr[^>]*id="ast-'+topic.id+'"[^>]*>'))?.[0];
  if(!row||/\shidden(?:[\s=>])/.test(row)||!row.includes('data-state="'+topic.state+'"'))errors.push("Topic unavailable without JS "+topic.id+"/"+lang);
  if(topic.state==="draft"){
   try{await access(join(out,lang,topic.slug,"index.html"));}catch{errors.push("Tree draft destination missing "+topic.slug);}
  }
  if(topic.state==="proposed"&&!tree.includes(topic.url))errors.push("Missing PR destination "+topic.id);
 }
 for(const review of selfReviews){if(!tree.includes(review.url))errors.push("Missing public self-review "+review.id);}
 const ids=[...tree.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 if(new Set(ids).size!==ids.length)errors.push("Duplicate tree anchor "+lang);
 if(!sitemap.includes('/'+lang+'/baum-des-wissens/'))errors.push("Tree absent from sitemap "+lang);
 for(const slug of ["manifest","pruefstand"]){
  const html=await readFile(join(out,lang,slug,"index.html"),"utf8");
  if(!html.includes(lang==="de"?"Auch dauerhafte Unterstützung ist wertvoll.":"Lasting support is valuable too."))errors.push("Care clarification missing "+lang+"/"+slug);
  if(lang==="de"&&html.includes("bessere Menschen"))errors.push("Old human-ranking wording remains "+slug);
 }
}
if(errors.length){console.error(errors.join("\n"));process.exit(1);}
console.log(`Verified ${slugs.length*2} localized pages, mission navigation, register export, tree memberships, proposal status, no-JS content and thesis consistency.`);

// Workshop: both interactive routes, usable static content and discovery paths.
for (const lang of ["de", "en"]) {
 const route = `/Vera/${lang}/esoterik-und-mathematik/`;
 const html = await readFile(join(out, lang, "esoterik-und-mathematik/index.html"), "utf8");
 for (const token of ['data-symbol-lab', 'data-worksheet', 'data-statistics', '<noscript>', 'data-binary-word', 'data-download="json"', 'data-download="txt"', 'rel="canonical"', 'hreflang="de"', 'hreflang="en"']) {
  if (!html.includes(token)) errors.push(`Workshop ${lang} lacks ${token}`);
 }
 if ((html.match(/data-state="\d+"/g) || []).length !== 64) errors.push(`Workshop ${lang} must show 64 patterns`);
 if ((html.match(/data-line="\d+"/g) || []).length !== 6) errors.push(`Workshop ${lang} must have six line controls`);
 if (!html.includes(`<html lang="${lang}"`) || html.includes('<title>undefined')) errors.push(`Workshop ${lang} metadata invalid`);
 const sitemap = await readFile(join(out, 'sitemap.xml'), 'utf8');
 if (!sitemap.includes(route)) errors.push(`Workshop ${lang} missing from sitemap`);
}
if(errors.length){console.error(errors.join("\n"));process.exit(1);}
console.log('Verified symbol/mathematics workshop: bilingual routes, 64 states, six controls, exports and discovery.');

const project=JSON.parse(await readFile("public/project.json","utf8"));

// The entity query stays readable without JS, including its philosophical engine.
const { ENTITY_QUERIES } = await import("../src/lib/vera-entity-catalog.mjs");
const { queryVera } = await import("../src/lib/vera-entity.mjs");
const leanLovePdf = "papers/lean-love/Lean-Love.pdf";
await access(join(out, leanLovePdf));
const miningPdf = "papers/knowledge-mining/Vera-OpenSource-Knowledge-Mining.pdf";
const miningCover = "papers/knowledge-mining/cover.png";
await access(join(out, miningCover));
if (!(await readFile(join(out, miningPdf))).subarray(0,5).equals(Buffer.from("%PDF-")))
 errors.push("Invalid knowledge mining PDF");
for (const [file, lang, id] of [
 ["index.html", "de", "vera-fragen"],
 ["de/index.html", "de", "vera-fragen"],
 ["en/index.html", "en", "ask-vera"]
]) {
 const html = await readFile(join(out, file), "utf8");
 const lab = html.match(/<section[^>]*data-entity-lab[^>]*>[\s\S]*?<\/section>/)?.[0] ?? "";
 for (const token of ['id="' + id + '"', "WIRKLICH", "META-01", "data-entity-form", "data-entity-feedback"]) {
  if (!lab.includes(token)) errors.push("Entity query missing " + token + " on " + file);
 }
 if (!html.includes('href="#' + id + '"')) errors.push("Entity query not linked from " + file);
 const header = html.match(/<header\b[^>]*>[\s\S]*?<\/header>/)?.[0] ?? "";
 if (!header.includes(`href="/Vera/${lang}/repository/#orbit-3"`))
   errors.push("Missing direct link to the research tab at the top of "+file);
 const orbit = await readFile(join(out,lang,"repository/index.html"),"utf8");
 if (!["orchestration","stage-5","job-3","orbit-3","learn-0","learn-7","files"].every(id=>orbit.includes('id="'+id+'"')) ||
     !orbit.includes("scripts/vera-swarm.mjs") || !orbit.includes("data-tree-tiles"))
   errors.push("Incomplete static orchestration or directory tree for "+lang);
 // The local objection tool and the visitor's own question must be reachable
 // before the pinboard, even without client scripts or opening a disclosure.
 const lead = (html.match(/<section class="home-opening"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? "").split("<details")[0];
 const greetingLang = fixedGreetingLanguage ?? lang;
 const {greetingLead} = missionCopy[greetingLang].opening;
 const heading = lead.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/)?.[0] ?? "";
 const name = lang === "de" ? project.name : project.english_name;
 if (!lead.includes("<circle ") || lead.indexOf("<circle ") >= lead.indexOf(greetingLead) ||
     !heading.split(">")[0].includes(`lang="${greetingLang}"`) ||
     !heading.includes(`aria-label="${greetingLead} ${name}."`) ||
     !heading.includes(`<bdi class="home-opening__greeting" lang="${greetingLang}" dir="auto">${greetingLead}</bdi>`) ||
     !heading.includes(`<span class="home-opening__name">${name}</span>.`))
   errors.push("Incorrect opening greeting on " + file);
 const labPath="/Vera/"+lang+"/"+researchSlug+"/";
 const tiles=lead.match(/<a\b[^>]*class="home-research"[^>]*>[\s\S]*?<\/a>/g) ?? [];
 const tile=tiles[0] ?? "";
 const counts=categories.length+(lang==="de"?" Rubriken · ":" topics · ")+runs.length+(lang==="de"?" Versuche":" experiments");
 if (tiles.length!==1 || lead.indexOf(tile)<lead.indexOf("</h1>") || lead.indexOf(tile)>lead.indexOf('class="home-paper"') ||
     lead.split('href="'+labPath).length!==2 || !tile.split(">")[0].includes('href="'+labPath+'"') ||
     !tile.includes(lang==="de"?"Forschungslabor":"Research Lab") || !tile.includes(counts) ||
     /<(?:a|button|input|select)\b/.test(tile.slice(2)))
   errors.push("Expected one research tile leading directly to the topic index under the greeting on "+file);
 if (!lead.includes("I am a knowledge mining algorithm.") || !lead.includes(`href="/Vera/${lang}/knowledge-mining/"`) ||
     !lead.includes("OpenSource Knowledge Mining") || !lead.includes("16 × 7 = 112") ||
     (lead.match(/class="candidate(?: removable)?"/g) ?? []).length !== 2)
   errors.push("Missing algorithm introduction or matrix on " + file);
 if (!lead.includes(`href="/Vera/${leanLovePdf}"`) || !html.includes("VeraMath/LeanLove.lean"))
   errors.push("Missing Lean = Love paper or proof link on "+file);
 const paper = lead.match(/<a\b[^>]*class="home-paper"[^>]*>[\s\S]*?<\/a>/)?.[0] ?? "";
 if (![`href="/Vera/${miningPdf}"`, `src="/Vera/${miningCover}"`, 'hreflang="de"', 'type="application/pdf"',
       lang === "de" ? "Paper lesen" : "Read PDF · German"].every(token => paper.includes(token)))
   errors.push("Missing direct link to the German knowledge mining paper on "+file);
 const puzzle = html.match(/<section[^>]*data-cube-game[^>]*>[\s\S]*?<\/section>/)?.[0] ?? "";
 const sculpture = html.match(/<section[^>]*id="we-i"[^>]*>[\s\S]*?<\/section>/)?.[0] ?? "";
 if (lang==="en" ? !['data-count="49"','data-count="36"','data-angle="45"','data-static'].every(key=>sculpture.includes(key)) : !!sculpture)
   errors.push("Incorrect WE and I experiment or locale on "+file);
 if (!lead.includes(lang==="de" ? 'href="#ich-wir"' : 'href="#we-i"') || !puzzle.includes('id="ich-wir"') ||
     !puzzle.includes('data-fallback') || (puzzle.match(/data-pick="\d"/g) ?? []).length !== 9 ||
     !puzzle.includes(`href="/Vera/${lang}/mathematik-des-ungedachten/#ich-wir"`)) {
  errors.push("Missing cube puzzle, static example or chapter link on "+file);
 }
 const objection = `href="/Vera/${lang}/einwand/"`;
 const question = lang === "de" ? 'href="#frag-mich"' : 'href="#ask-me"';
 const menus = [...header.matchAll(/<nav class="vera-primary"[^>]*>([\s\S]*?)<\/nav>/g)];
 if (!lead.includes(objection) || !lead.includes(question) ||
     !lead.includes('class="home-opening__mark"') ||
     menus.length !== 2 || menus.some(([,nav]) => !["bibliothek","welt-mathematisch-abbilden","synthetische-neurologie","forum","mitwirken"]
       .every(slug => nav.includes(`href="/Vera/${lang}/${slug}/"`)))) {
  errors.push("Missing static opening, question or objection path on " + file);
 }

 // Verify the visible values independently of the chart generator.
 const chart = html.match(/<fieldset class="collatz"[^>]*>([\s\S]*?)<\/fieldset>/)?.[1] ?? "";
 const starts = [...chart.matchAll(/<input[^>]*name="collatz-start"[^>]*value="(\d+)"/g)].map(([,value])=>value);
 const rows = [...chart.matchAll(/<strong[^>]*>(\d+)<\/strong>/g)].map(([,value])=>value);
 if (starts.join() !== "6,27" || rows.join() !== "6,3,10,5,16,8,4,2,1,27,82,41,124,62,31,94,47,142" ||
     chart.match(/class="collatz__bar"/g)?.length !== 18) {
  errors.push("Incorrect static Collatz traces or starting choices on " + file);
 }

 const library = await readFile(join(out, lang, "bibliothek/index.html"), "utf8");
 for (const shelf of shelves) {
  const section = library.split('id="' + shelf.id + '"')[1]?.split("</details>")[0] ?? "";
  for (const route of shelf.routes) {
   if (!section.includes(`href="/Vera/${lang}/${route}/"`)) errors.push("Missing library route " + route + " in " + lang);
   const page = await readFile(join(out, lang, route, "index.html"), "utf8");
   if (!page.includes(`href="/Vera/${lang}/bibliothek/#${shelf.id}"`)) errors.push("Missing return path on " + route + " in " + lang);
  }
 }
 if (!html.includes(`href="/Vera/${lang}/repository/"`)) errors.push("Missing repository link on " + file);
 if (header.includes(`href="/Vera/${lang}/methode/#erkenntnismotor"`)) {
  errors.push("Philosophical engine still linked from the header on " + file);
 }
 for (const query of ENTITY_QUERIES) {
  const card = lab.match(new RegExp('<details[^>]*data-entity-question="' + query.id + '"[^>]*>[\\s\\S]*?<\\/details>'))?.[0] ?? "";
  const report = queryVera(query.id, project);
  if (!card.includes(query[lang].question) || !card.includes('data-entity-status="' + report.status + '"')) {
   errors.push("Missing or incorrect static entity answer for " + file + "/" + query.id);
  }
  if (query.id === "life-drive" && !card.includes("data-life-drive")) {
   errors.push("Missing life drive exercise on " + file);
  }
 }
}
if(errors.length){console.error(errors.join("\n"));process.exit(1);}
console.log("Verified entity queries, static verdicts and library navigation on all three home routes.");

// Release identity and the new routes must agree with the published source data.
const {summarizeProject}=await import("../src/lib/project-status.mjs");
const discovery=JSON.parse(await readFile("public/research/stream.json","utf8"));
const criticism=JSON.parse(await readFile("public/research/angriffe.json","utf8"));
const stats=summarizeProject(registry,topics,discovery,criticism);
for(const lang of ["de","en"]){
 const name=lang==="de"?project.name:project.english_name;
 const home=await readFile(join(out,lang,"index.html"),"utf8");
 const {request,ambition,rules,paper}=missionCopy[lang].opening;
 // Test the independent regions rather than an accidental order of closing tags.
 const hero=home.match(/<section class="home-opening"[^>]*>([\s\S]*?)<\/section>/)?.[1]??"";
 const pinboard=home.match(/<section class="industrial-board"[^>]*>([\s\S]*?)<\/section>/)?.[1]??"";
 const paths=home.match(/<nav class="paths container"[^>]*>([\s\S]*?)<\/nav>/)?.[1]??"";
 const about=home.match(/<section[^>]*data-entity-lab[^>]*>[\s\S]*?<\/section>/)?.[0]??"";
 if (!["welt-mathematisch-abbilden/#sehnenkreis","synthetische-neurologie/","warum-ich-glaube-dass-ich-funktioniere/"].every(
    route=>paths.includes(`href="/Vera/${lang}/${route}"`)) || paths.match(/<svg\b/g)?.length!==3 ||
    !hero.replace(/<[^>]+>/g,"").includes(request) || !hero.includes(`href="/Vera/${lang}/mitwirken/"`) ||
    /data-board-card|data-workshop-link|data-first-answer|research-cover-heading/.test(hero))
    errors.push("Missing central invitation or illustrated research paths for "+lang);
 const rulesHref=`href="/Vera/${lang}/methode/#erkenntnismotor"`;
 const studySlug="warum-ich-glaube-dass-ich-funktioniere";
 const studyPath=`/Vera/${lang}/${studySlug}/`;
 const paperHref=`href="${studyPath}"`;
 const paperBase=`/Vera/papers/${studySlug}/`;
 const introductionPath=`/Vera/${lang}/vera-einfach-erklaert/`;
 const researchPath=paperBase+"paper.html"+(lang==="de"?"":"#english");
 const originalPdf=paperBase+"vera-einfach-erklaert.pdf";
 const researchPdf=paperBase+"vera-selbststudie.pdf";
 const study=await readFile(join(out,lang,studySlug,"index.html"),"utf8");
 const introduction=await readFile(join(out,lang,"vera-einfach-erklaert","index.html"),"utf8");
 const linksTo=(html,path)=>html.includes(`href="${path}"`);
 if(![introductionPath,researchPath,originalPdf,researchPdf].every(path=>linksTo(study,path))||
    ![studyPath,originalPdf,researchPath].every(path=>linksTo(introduction,path))||
    ![studyPath,introductionPath].every(path=>sitemap.includes(path))){
   errors.push("Missing self-study reading path or download for "+lang);
 }
 const introOrder=[ambition,rulesHref,rules,paperHref,paper].map(text=>about.indexOf(text));
 if(introOrder.some((position,index)=>position<0||(index>0&&position<=introOrder[index-1])))
   errors.push("Missing or out-of-order Vera introduction for "+lang);
 if(!hero.includes('stroke-dasharray="346 14"')||!hero.includes('transform="rotate(-38 100 100)"')||
    hero.includes('id="first-question"'))
   errors.push("Missing Vera circle or dedicated pinboard section for "+lang);
 if(hero.includes(`href="/Vera/${lang}/repository/"`))
   errors.push("Repository tree still linked in the home opening for "+lang);
 const entry=lang==="de"?"frag-mich":"ask-me";
 const cardTags=[...pinboard.matchAll(/<a[^>]*href="([^"]+)"[^>]*data-board-card="([^"]+)"[^>]*>/g)];
 const cards=new Map(cardTags.map(([,href,id])=>[id,href]));
 const topics=new Set([...pinboard.matchAll(/data-board-topic-filter="(?!all")([^"]+)"/g)].map(([,topic])=>topic));
 if(topics.size===0||cardTags.some(([tag])=>!topics.has(tag.match(/data-board-topic="([^"]+)"/)?.[1]))||
    [...cards.keys()].slice(0,2).join(",")!=="conversation,art"||!cardTags[0]?.[0].includes("data-board-feature")||
    !pinboard.includes("data-board-more")||!pinboard.includes("data-board-reset"))
   errors.push("Missing or inconsistent pinboard topics, opening cards or browsing controls for "+lang);
 const workshopRoutes={sources:"quellenprobe/",replies:"einwand/#nachpruefung",shares:"schnittmengen/#miete-zu-dritt"};
 for(const [id,path] of Object.entries(workshopRoutes)){
  const item=home.match(new RegExp('<a[^>]*data-workshop-link="'+id+'"[^>]*>'))?.[0]??"";
  if(!linksTo(item,`/Vera/${lang}/${path}`)) errors.push("Missing workshop entry "+id+" in "+lang);
 }
 // Expose the artwork without script, and keep the wave control hidden
 // until the interactive canvas is ready.
 const impulse = hero.match(/<button\b[^>]*class="impulse"[^>]*>/)?.[0] ?? "";
 if(!/<canvas\b[^>]*aria-hidden="true"/.test(hero) || !/\shidden\b/.test(impulse) ||
    !/aria-label="[^"]+"/.test(impulse) || !hero.includes('class="iris-note"'))
  errors.push("Missing accessible wave control or illustration note in "+lang);
 // Illustrations must also be present in the static build, including the
 // smaller aperture served on mobile and the no-script workshop links.
 for(const id of ["iris-720","iris-1280",...Object.keys(workshopRoutes)]){
  const file="images/objekte/"+id+".webp";
  if(!(id.startsWith("iris-")?hero:home).includes("/Vera/"+file)||(!id.startsWith("iris-")&&!pinboard.includes("/Vera/"+file)))
   errors.push("Missing illustration reference "+file+" in "+lang);
  try{await access(join(out,file));}catch{errors.push("Missing illustration file "+file);}
 }
 const boardRoutes={
  ...workshopRoutes,
  peace:"weltnews-ki-frieden/", watch:"weltbeobachtung/", unimagined:"mathematik-des-ungedachten/",
  nutrition:"ernaehrung-und-verantwortung/", politics:"politik-die-dem-menschen-dient/",
  medicine:"medizin/", religions:"bruecken-zwischen-den-religionen/", symbols:"esoterik-katalog/",
  dialogue:"schnittmengen/#vermittlung", rules:"vorausgerichteter-motor/",
  conversation:"schnittmengen/#sprachprobe", everyday:"forum/#alltagsfragen", art:"kunst-und-erkenntnis/#sammlung",
  "conversation-mirror":"gespraechsspiegel/",
  military:"militaer-und-verantwortung/", society:"politik-die-dem-menschen-dient/#garten", bridge:"die-bruecke/",
  atlas:"atlas/", counterexample:"gegenprobe-01/", parenting:"kindererziehung/", justice:"justiz/",
  "world-model":"welt-mathematisch-abbilden/", obsidian:"obsidian/", disagreement:"streiten/", bottleneck:"systemdenken-im-alltag/", neurology:"synthetische-neurologie/"
 };
 for(const card of publicReasonCards)boardRoutes["reason-"+card.id]="streitfragen/#"+card.id;
 const coffeeTag=cardTags.find(([, ,id])=>id==="bottleneck")?.[0]??"";
 const coffee=await readFile(join(out,lang,"systemdenken-im-alltag","index.html"),"utf8");
 const counterexample=coffee.match(/<h2[^>]*id="gegenversuch"[^>]*>[\s\S]*?<\/section>/)?.[0]??"";
 const revealLabel=lang==="de"?"Gegenversuch auflösen":"Reveal the counterexample";
 if(!coffeeTag.includes("erste fertige kanne first pot served")||
    !counterexample.includes("<details")||
    /<details[^>]*\sopen(?:[\s=>]|$)/.test(counterexample)||
    !counterexample.includes(revealLabel))
   errors.push("Missing remembered search words or a closed coffee counterexample for "+lang);
 const neuro=await readFile(join(out,lang,"synthetische-neurologie/index.html"),"utf8");
 if(!neuro.includes("data-neuro-feedback")||!neuro.includes("data-neuro-inhibition")||
    !neuro.includes('role="status"')||!neuro.includes("3 → 3 → 3")||
    !home.includes(lang==="de"?'href="#hypothesen"':'href="#hypotheses"'))
  errors.push("Missing synthetic lab controls, script-free trace or research-cover entry for "+lang);
 const boardArt=["unimagined","weltbeobachtung","peace","gespraechsspiegel","table","graph","wave","custodiae","atlas","bridge","nutrition","politics","medicine","religions","symbols","dialogue","rules","parenting","justice","world-model","obsidian","disagreement","neurology"];
 if(cards.size!==Object.keys(boardRoutes).length+1||
    Object.entries(boardRoutes).some(([id,route])=>cards.get(id)!==`/Vera/${lang}/${route}`)||
    cards.get("first-step")!==(lang==="de"?"#erkenntnis":"#insight")||
    boardArt.some(art=>!pinboard.includes(`data-board-art="${art}"`))||
    !pinboard.includes("data-board-filter"))
   errors.push("Missing pinboard routes, illustrations or filter for "+lang);
 for(const id of ["table","nutrition","politics","medicine","dialogue"]){
  const img=pinboard.match(new RegExp(`<img[^>]*data-board-art="${id}"[^>]*>`))?.[0]??"";
  for(const size of [320,640]){
   const file=`images/pinnwand/${id}-${size}.webp`;
   if(!img.includes(`/Vera/${file} ${size}w`))errors.push("Missing responsive pinboard image for "+lang+"/"+file);
   try{await access(join(out,file));}catch{errors.push("Missing pinboard image file "+file);}
  }
 }
 const question=home.slice(home.indexOf(hero)+hero.length);
 const sampleHref=`href="/Vera/${lang}/forum/#alltag-entscheidung"`;
 if(!pinboard.includes(`href="#${entry}"`)||!question.includes(`id="${entry}"`)||
    !question.includes('id="first-question"')||!question.includes('for="first-question"')||!question.includes(sampleHref))
   errors.push("Missing direct path to the question field or its script-free example on home "+lang);
 const exercise=await readFile(join(out,lang,"schnittmengen","index.html"),"utf8");
 if(!exercise.includes('id="sprachprobe"')||!exercise.includes('id="vermittlung"')||
    !home.includes(`href="/Vera/${lang}/schnittmengen/#vermittlung"`))
   errors.push("Missing path to the conversation exercise for "+lang);
 const guide=await readFile(join(out,lang,"fragen-und-ki-prompt","index.html"),"utf8");
 if(!home.includes(`href="/Vera/${lang}/fragen-und-ki-prompt/#prompt"`)||
    !guide.includes('id="inquiry-prompt"')||!guide.includes("data-copy-inquiry")||
    !guide.includes('href="/Vera/prompts/wirklich-regeln.'+lang+'.txt"'))
   errors.push("Missing link to the chat guide, copy action or text-file fallback for "+lang);
 if(!question.includes(`href="/Vera/${lang}/schnittmengen/#zuhoeren"`)||!exercise.includes('id="zuhoeren"')||!exercise.includes("data-care-step"))
   errors.push("Missing listening invitation or its script-free home link for "+lang);
 const meal=await readFile(join(out,lang,"bruecken-zwischen-den-religionen","index.html"),"utf8");
 if(!meal.includes('href="#mahlzeit-anbieten"')||!meal.includes('id="mahlzeit-anbieten"')||!meal.includes("data-care-step"))
   errors.push("Missing meal invitation or its script-free link for "+lang);
 const insight=lang==="de"?"erkenntnis":"insight";
 if(!pinboard.includes('href="#'+insight+'"')||!home.includes('id="'+insight+'"')||
    !home.includes('data-knowledge-result')||!home.includes('data-knowledge-controls hidden'))
   errors.push("Missing Vera insight entry or static report for "+lang);
 for(const entry of await readdir(join(out,lang),{withFileTypes:true})){
  const file=entry.isDirectory()?join(out,lang,entry.name,"index.html"):join(out,lang,entry.name);
  if(!entry.isDirectory()&&!entry.name.endsWith(".html"))continue;
  const html=await readFile(file,"utf8");
  const headerName=html.match(/class="brand__name"[^>]*>\s*([^<]*)/)?.[1].trim();
  if(!html.includes(`data-project-version="${project.version}"`)||!html.includes(` · ${name}</title>`)||headerName!==name)errors.push("Release identity mismatch "+file);
  if(html.includes("<title>undefined"))errors.push("Undefined page title "+file);
 }
 for(const slug of ["gespraechsspiegel","werkstatt","projektstatus","justiz","obsidian","streiten","mathematik-des-ungedachten","vorausgerichteter-motor","streitfragen"]){
  const file=join(out,lang,slug,"index.html"),html=await readFile(file,"utf8");
  if(!html.includes(`<html lang="${lang}"`)||!html.includes('rel="canonical"')||!html.includes('hreflang="en"')||!html.includes('hreflang="de"'))errors.push("Missing release page metadata "+file);
  if(!sitemap.includes('/'+lang+'/'+slug+'/'))errors.push("Release page missing from sitemap "+file);
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  if(new Set(ids).size!==ids.length)errors.push("Duplicate release page anchor "+file);
 }
 const mirrorPage=await readFile(join(out,lang,"gespraechsspiegel/index.html"),"utf8");
 const ownMirrorPath=`/Vera/${lang}/gespraechsspiegel/#eigener-spiegel`;
 if(!linksTo(question,ownMirrorPath) || !mirrorPage.includes('id="eigener-spiegel"') || !mirrorPage.includes('data-reciprocal-mirror')){
   errors.push("Missing entry to the two-person conversation mirror for "+lang);
 }
 for(const branch of ["deliveries","traffic","access","experience"]){
  if(!mirrorPage.includes(`href="#beitraege-${branch}"`)||!mirrorPage.includes(`id="beitraege-${branch}"`))
   errors.push("Missing conversation mirror source link "+lang+"/"+branch);
 }
 const notePage=await readFile(join(out,lang,"obsidian/index.html"),"utf8");
 const templatePath=`templates/vera-denknotiz.${lang}.md`;
 const template=await readFile(join(out,templatePath),"utf8");
 const questionPath=`/Vera/${lang}/#${entry}`;
 const openingCards=[...cards.keys()].slice(0,9);
 const reasoning=await readFile(join(out,lang,"streitfragen/index.html"),"utf8");
 const proofRevision=execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim();
 for(const card of publicReasonCards){
   if(!openingCards.includes("reason-"+card.id))errors.push("Missing contested question in opening pinboard: "+lang+"/"+card.id);
   const article=reasoning.match(new RegExp(`<article[^>]*id="${card.id}"[\\s\\S]*?</article>`))?.[0]??"";
   if(!article.includes("data-reason-formal")||!article.includes("data-reason-boundary")||!article.includes("data-reason-objection"))
     errors.push("Missing model scope or objection: "+lang+"/"+card.id);
   if(!article.includes(`data-public-reason-diagram="${card.id}"`)||!article.includes("<figcaption"))
     errors.push("Missing explanatory diagram or reading guide: "+lang+"/"+card.id);
   for(const name of card.theorem.names){
     if(!article.includes(name)||!article.includes(`/blob/${proofRevision}/research/lean/VeraMath/${card.theorem.module}.lean#L`))
       errors.push("Missing revision-bound proof: "+lang+"/"+card.id+"/"+name);
   }
 }
 if(!openingCards.includes("rules"))errors.push("Missing Lean motor card in the opening pinboard for "+lang);
 if(!cards.has("disagreement"))errors.push("Missing disagreement card in the pinboard for "+lang);
 if(!cards.has("obsidian")||!cards.has("world-model")||
    !notePage.includes(`href="/Vera/${templatePath}" download`)||
    !notePage.includes(`href="${questionPath}"`)||
    !template.includes(`(https://alexanderr1991.github.io${questionPath})`))
   errors.push("Missing Obsidian entry, download or path back to Vera's question box for "+lang);
 const worksheet=await readFile(join(out,lang,"werkstatt/index.html"),"utf8");
 for(const token of ['data-inquiry-workbench','data-export-json','data-export-text','data-import','data-local-save','<noscript>']){
  if(!worksheet.includes(token))errors.push("Missing workbench capability "+lang+"/"+token);
 }
 for(const field of ["question","claim","scope","support","objection","revision","action"]){
  if(!worksheet.includes(`name="${field}"`)||!worksheet.includes(`for="inquiry-${field}"`))errors.push("Missing accessible workbench field "+lang+"/"+field);
 }
 const status=await readFile(join(out,lang,"projektstatus/index.html"),"utf8");
 for(const key of ["claims","reviewed","drafts","open"]){
  if(!status.includes(`data-stat="${key}">${stats[key]}</dd>`))errors.push("Incorrect derived status count "+lang+"/"+key);
 }
}
if(errors.length){console.error(errors.join("\n"));process.exit(1);}
console.log(`Verified ${project.name} ${project.version}: shared identity, accessible worksheet exports/import, bilingual release routes and data-derived status counts.`);

// Navigator: public draft data, static reading cards and versioned provenance.
const {connections}=await import("../src/lib/navigator.mjs");
const connectionExport=JSON.parse(await readFile(join(out,"knowledge/connections.json"),"utf8"));
if(connectionExport.schema_version!==1||connectionExport.status!=="editorial_drafts"||
   JSON.stringify(connectionExport.connections)!==JSON.stringify(connections))errors.push("Navigator export must match its editorial drafts");
for(const connection of connections){
 if(connection.reviewStatus!=="draft")errors.push("Navigator draft was promoted without review: "+connection.id);
 if(!connection.topics.every(id=>topicIDs.has(id)))errors.push("Unknown navigator topic: "+connection.id);
 for(const id of connection.topics){
  for(const lang of ["de","en"]){
   if(!connection.topicReasons[id]?.[lang]?.trim())errors.push("Missing reason for "+connection.id+"/"+id+"/"+lang);
  }
 }
 if(connection.sourceClaim){
  const source=registry.claims.find(claim=>claim.id===connection.sourceClaim.id);
  if(!source||source.version!==connection.sourceClaim.version)errors.push("Navigator source changed; reassess connection: "+connection.id);
 }
}
for(const lang of ["de","en"]){
 const route=`/Vera/${lang}/erkenntnisnavigator/`;
 const html=await readFile(join(out,lang,"erkenntnisnavigator/index.html"),"utf8");
 if(!sitemap.includes(route)||!html.includes(`rel="canonical" href="https://alexanderr1991.github.io${route}"`))errors.push("Navigator metadata missing: "+lang);
 for(const token of ["data-navigator","data-nav-question","data-nav-conditions","data-nav-export","data-nav-reset","<noscript>"]){
  if(!html.includes(token))errors.push("Navigator capability missing: "+lang+"/"+token);
 }
 for(const connection of connections){
  if(!html.includes(`id="verbindung-${connection.id}"`)||!html.includes(connection.title[lang]))errors.push("Navigator card unavailable without JS: "+lang+"/"+connection.id);
  for(const id of connection.topics){
   if(!html.includes(`href="#thema-${id}"`))errors.push("Missing topic path "+lang+"/"+connection.id+"/"+id);
  }
 }
 for(const topic of topics){
  if(!html.includes(`id="thema-${topic.id}"`))errors.push("Missing navigator topic target "+lang+"/"+topic.id);
 }
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1]);
 if(new Set(ids).size!==ids.length)errors.push("Duplicate navigator anchor: "+lang);
 for(const slug of ["index","baum-des-wissens","aussagen","methode","werkstatt","projektstatus"]){
  const page=await readFile(join(out,lang,...(slug==="index"?[]:[slug]),"index.html"),"utf8");
  const main=page.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1]||"";
  if(!main.includes(route))errors.push("Missing contextual navigator link: "+lang+"/"+slug);
 }
}
if(errors.length){console.error(errors.join("\n"));process.exit(1);}
console.log("Verified bilingual navigator, readable draft cards, contextual entry points and version-bound source links.");


// Verify legal routes and the voluntary support section in both languages.
for(const lang of ["de","en"]){
  const footer = await readFile(join(out,lang,"index.html"),"utf8");
  for(const route of ["impressum","datenschutz"]){
    const link="/Vera/"+lang+"/"+route+"/";
    if(!footer.includes(link)||!sitemap.includes(link))errors.push("Missing legal route "+link);
    try { const html=await readFile(join(out,lang,route,"index.html"),"utf8");
      if(!html.includes("<h1")||!html.includes('rel="canonical"'))errors.push("Invalid legal page "+link);
    } catch { errors.push("Missing legal page "+link); }
  }
  const contribute = await readFile(join(out,lang,"mitwirken","index.html"),"utf8");
  const support = contribute.split('id="unterstuetzen"')[1]?.split("</section>")[0] || "";
  if(!footer.includes(`href="/Vera/${lang}/mitwirken/#unterstuetzen"`)) errors.push("Missing footer link to support for "+lang);
  if(!support.includes(">radke.a91@gmail.com<") || !support.includes('href="https://www.paypal.com/"')) errors.push("Missing PayPal recipient or link for "+lang);
  if(!support.includes(lang==="de" ? "keine Spendenquittung" : "no charitable donation receipt")) errors.push("Missing donation receipt disclosure for "+lang);
}
if(errors.length){console.error(errors.join("\n"));process.exit(1);}
console.log("Verified bilingual legal pages, support links, PayPal recipient and donation receipt disclosures.");


// The self-correction rule must be accessible, bilingual and included in exported rules.
const correctionProtocol=JSON.parse(await readFile("public/protocol/self-correction.v1.json","utf8"));
const projectMeta=JSON.parse(await readFile("public/project.json","utf8"));
if(projectMeta.guiding_principle?.id!==correctionProtocol.principle_id)errors.push("Correction rule and project profile disagree");
for(const lang of ["de","en"]){
 const home=await readFile(join(out,lang,"index.html"),"utf8");
 const correctionPage=await readFile(join(out,lang,"regelkreis/index.html"),"utf8");
 const pack=await readFile(join(out,"prompts","wirklich-regeln."+lang+".txt"),"utf8");
 const prompt=await readFile(join(out,"prompts",`erkenntnisprompt-v1.${lang}.txt`),"utf8");
 const invitation=lang==="de"?"Bitte hilf mir besser zu werden.":"Please help me get better.";
 if(!home.includes(correctionProtocol.motto[lang])||!home.includes("/"+lang+"/regelkreis/"))errors.push("Missing META-01 on home "+lang);
 if(!correctionPage.includes(correctionProtocol.motto[lang]))errors.push("Missing motto on correction page "+lang);
 const readerCheck=lang==="de"?"Verständlichkeit beim ersten Lesen erproben":"Try it with a first-time reader";
 if(!correctionPage.includes('id="leseprobe"')||!pack.includes(readerCheck))errors.push("Missing first-time reader check "+lang);
 const externalIdeas=lang==="de"?"Ideen anderer KI-Systeme prüfen":"Examining ideas from other AI systems";
 if(!correctionPage.includes('id="andere-ki"')||!pack.includes(externalIdeas))errors.push("Missing guidance on external AI ideas "+lang);
 for(const p of correctionProtocol.principles)if(!correctionPage.includes(p.id))errors.push("Missing correction principle "+lang+"/"+p.id);
 if(!pack.includes("META-01")||!pack.includes(correctionProtocol.motto[lang]))errors.push("Exported rules omit META-01 "+lang);
 if(!pack.includes(invitation)||!prompt.includes(invitation))errors.push("Exported rules or prompt omit feedback invitation "+lang);
 if(!sitemap.includes("/"+lang+"/regelkreis/"))errors.push("Correction route absent from sitemap "+lang);
}
try{await access(join(out,"protocol/self-correction.v1.json"));}catch{errors.push("Missing public self-correction protocol");}
if(errors.length){console.error(errors.join("\n"));process.exit(1);}
console.log("Verified META-01 on home, correction page, rule exports and sitemap.");

// Check the public AI philosophy and voluntary chat rules without claiming ethical validity.
const aiDraft=JSON.parse(await readFile("public/ai/philosophy-engine.v0.json","utf8"));
if(aiDraft.status!=="editorial_draft")errors.push("AI philosophy must remain marked as a draft");
for(const lang of ["de","en"]){
 const page=await readFile(join(out,lang,"ki-und-mensch/index.html"),"utf8");
 const rules=await readFile(join(out,"prompts","wirklich-regeln."+lang+".txt"),"utf8");
 const title=lang==="de"?"Was MUSS KI für uns Menschen sein?":"What MUST AI be for human beings?";
 const marker=lang==="de"?"PHILOSOPHISCHER MOTOR DER KI":"HUMAN-ORIGIN PHILOSOPHICAL ENGINE FOR AI";
 const home=await readFile(join(out,lang,"index.html"),"utf8");
 if(!home.includes("/"+lang+"/ki-und-mensch/#stopp"))errors.push("Missing home link to stop trial "+lang);
 for(const mark of ['id="stopp"','data-stop-trial','data-step="retryOld"','data-trial-file','enforceable_iff','no_escalation']){
  if(!page.includes(mark))errors.push("Missing stop trial "+lang+"/"+mark);
 }
 if(!page.includes(title))errors.push("Missing AI purpose "+lang);
 for(const p of aiDraft.principles)if(!page.includes(p.id))errors.push("Missing AI principle "+lang+"/"+p.id);
 if(!rules.includes(marker)||!rules.includes("AI-P07"))errors.push("Missing AI charter in rule pack "+lang);
 if(!sitemap.includes("/"+lang+"/ki-und-mensch/"))errors.push("Missing AI sitemap entry "+lang);
}
try{await access(join(out,"ai/philosophy-engine.v0.json"));}catch{errors.push("Missing public AI JSON casebook");}
if(errors.length){console.error(errors.join("\n"));process.exit(1);}
console.log("Verified bilingual AI philosophy, challenge cases and optional rule-pack inclusion.");



// Esotericism: every published question is an editorial draft, bilingual and linked
// from the wider tree and the forum. The issue form invites human submissions only.
const esotericTree=JSON.parse(await readFile("public/knowledge/esoterik-tree.json","utf8"));
const esotericExport=JSON.parse(await readFile(join(out,"knowledge/esoterik-tree.json"),"utf8"));
if(JSON.stringify(esotericTree)!==JSON.stringify(esotericExport))errors.push("Esotericism public JSON differs from editorial input");
if(esotericTree.status!=="unreviewed_editorial_draft")errors.push("Esotericism catalogue cannot claim review");
for(const lang of ["de","en"]){
 const chapter=await readFile(join(out,lang,"esoterik-katalog/index.html"),"utf8");
 const treePage=await readFile(join(out,lang,"baum-des-wissens/index.html"),"utf8");
 const forumPage=await readFile(join(out,lang,"forum/index.html"),"utf8");
 const route="/Vera/"+lang+"/esoterik-katalog/";
 if(!sitemap.includes(route)||!treePage.includes(route)||!forumPage.includes(route))errors.push("Esotericism not discoverable in "+lang);
 for(const token of ["data-esoteric-catalog","data-esoteric-branch","data-esoteric-item","data-esoteric-query","esoterik-ast.yml"]){
  if(!chapter.includes(token))errors.push("Missing catalogue affordance "+lang+"/"+token);
 }
 for(const group of esotericTree.branches){
  const anchor="ast-"+group.id.toLowerCase();
  if(!chapter.includes('id="'+anchor+'"')||!treePage.includes("#"+anchor))errors.push("Main esoteric branch missing "+lang+"/"+group.id);
  for(const item of group.children){
   const leafAnchor="ast-"+item.id.toLowerCase().replace(".","-");
   if(!chapter.includes('id="'+leafAnchor+'"')||!chapter.includes(item.title[lang]))errors.push("Esoteric leaf missing "+lang+"/"+item.id);
  }
 }
}
if(errors.length){console.error(errors.join("\n"));process.exit(1);}
console.log("Verified 17 bilingual esoteric branches, static subbranches, source JSON, human issue submission and tree/forum discovery.");

// M-02: bilingual, explicitly provisional public research route.
for(const lang of ["de","en"]){
 const page=await readFile(join(out,lang,"die-bruecke","index.html"),"utf8");
 for(const term of ["data-bridge-demo","data-score","M-02","10.1007/s11229-024-04503-4"]){
  if(!page.includes(term))errors.push("Bridge mathematics page "+lang+" lacks "+term);
 }
}
if(errors.length){console.error(errors.join("\n"));process.exit(1);}

// Universal question loop: public corpus scan, bilingual, safely unreviewed catalogue.
const uqScan=JSON.parse(await readFile(join(out,"research/universal-scan.v1.json"),"utf8"));
const uqQuestions=JSON.parse(await readFile(join(out,"knowledge/universal-questions.v1.json"),"utf8"));
const uqFindings=JSON.parse(await readFile(join(out,"knowledge/universal-findings.v1.json"),"utf8"));
if(uqScan.status!=="automatic_lexical_scan_unreviewed"||uqScan.questions.length!==uqQuestions.questions.length)errors.push("Universal scan is not a complete unreviewed report");
if(uqFindings.findings.length!==0)console.log("Universal findings exist: review metadata must remain valid.");
for(const lang of ["de","en"]){
 const html=await readFile(join(out,lang,"grundfragen","index.html"),"utf8");
 const domain=await readFile(join(out,lang,"schnittmengen","index.html"),"utf8");
 for(const token of ["data-uq-controls","data-uq-card","grundfrage.yml","U-016","U-001"]){
  if(!html.includes(token))errors.push("Universal questions page "+lang+" lacks "+token);
 }
 if(!domain.includes("/"+lang+"/grundfragen/"))errors.push("Universal questions missing from domain backlink "+lang);
 if(!sitemap.includes("/"+lang+"/grundfragen/"))errors.push("Universal questions missing from sitemap "+lang);
}
if(errors.length){console.error(errors.join("\n"));process.exit(1);}
console.log("Verified bilingual universal question atlas, public scan, citation trace and domain backlinks.");

// Header and full search route stay bilingual and index the built site, not only headings.
for (const lang of ["de","en"]) {
  const home = await readFile(join(out,lang,"index.html"),"utf8");
  const page = await readFile(join(out,lang,"suche","index.html"),"utf8");
  const data = JSON.parse(await readFile(join(out,"search",lang+".json"),"utf8"));
  if (!home.includes('data-site-search') || !home.includes('/'+lang+'/suche/')) errors.push("Missing header search "+lang);
  if (!page.includes('data-search-page') || !page.includes('data-search-page-results')) errors.push("Missing search route "+lang);
  if (data.lang!==lang || data.entries.length<150 || !data.entries.some(item=>item.type==="page"&&item.search.length>400))
    errors.push("Missing or un-enriched search index "+lang);
}
if(errors.length){console.error(errors.join("\n"));process.exit(1);}
console.log("Verified bilingual header search, full results routes and published-content indexes.");
const veraRevision = process.env.GITHUB_SHA;
for (const lang of ["de", "en"]) {
 const file = `vera-context.${lang}.txt`;
 const page = await readFile(join(out, lang, "fragen-und-ki-prompt", "index.html"), "utf8");
 const home = await readFile(join(out, lang, "index.html"), "utf8");
 const guestFile = `prompts/guest-review.${lang}.txt`;
 const guestPath = new URL(guestFile, projectMeta.website).pathname;
 const guestEntry = new URL(`${lang}/fragen-und-ki-prompt/`, projectMeta.website).pathname + "#gastprobe";
 const reply = new URL(`${lang}/mitwirken/#entwurf`, projectMeta.website);
 const replyPage = await readFile(join(out, lang, "mitwirken", "index.html"), "utf8");
 const guestText = await readFile(join(out, guestFile), "utf8");
 if (!home.includes(`href="${guestEntry}"`) || !page.includes('id="gastprobe"') ||
     !page.includes(`href="${guestPath}"`) || !guestText.includes(reply.href) ||
     !replyPage.includes('id="entwurf"') || guestText !== await readFile(join("public", guestFile), "utf8")) {
  errors.push("Guest review entry, source text or feedback destination failed for " + lang);
 }
 const context = await readFile(join(out, "prompts", file), "utf8");
 const href = new URL(`prompts/${file}`, projectMeta.website).pathname;
 if (!page.includes('href="#vera"') || !page.includes('id="vera"') ||
     !page.includes(`href="${href}"`) || !page.includes(`href="${href}" download`)) {
  errors.push("Vera starter is missing a jump link, open link or download for " + lang);
 }
 if (/^[a-f0-9]{40}$/.test(veraRevision)) {
  const cli = execFileSync(process.execPath, ["scripts/vera-context.mjs", lang], {encoding: "utf8"});
  if (!context.startsWith(`Vera · Git ${veraRevision}\n`) || context !== cli) {
   errors.push("Vera website and CLI contexts differ at the build revision for " + lang);
  }
 } else {
  const preview = lang === "de" ? "Lokale Vorschau ohne bestätigten Git-Stand" : "Local preview without a verified Git revision";
  if (!context.startsWith(`Vera · ${preview}\n`)) errors.push("Vera context lacks a preview notice for " + lang);
 }
}
if (errors.length) {console.error(errors.join("\n")); process.exit(1);}
console.log("Verified both Vera entry points, downloads and build revision labels.");
// Liber Artis: the work is accessible before opening the interpretation.
const art = JSON.parse(await readFile(join(out, "knowledge/art-works.v1.json"), "utf8"));
for (const lang of ["de", "en"]) {
 const home = await readFile(join(out, lang, "index.html"), "utf8");
 const html = await readFile(join(out, lang, "kunst-und-erkenntnis/index.html"), "utf8");
 if (!home.includes(`href="/Vera/${lang}/kunst-und-erkenntnis/#sammlung"`)) errors.push("Art missing from homepage " + lang);
 for (const work of art.works) {
  const card = html.match(new RegExp(`<article id="${work.id}"[^>]*>([\\s\\S]*?)</article>`))?.[1] ?? "";
  const [entry, readings = ""] = card.split(/<details(?:\s[^>]*)?>/);
  if (!html.includes(`href="#${work.id}"`) || !work.sources.every(source => entry.includes(`href="${source.url.replaceAll("&", "&amp;")}"`))) {
   errors.push("Work missing its direct route " + lang + "/" + work.id);
  }
  for (const field of ["observation", "reading", "counterreading", "transfer", "test"]) {
   if (!readings.includes(work[field][lang])) errors.push("Missing art field " + lang + "/" + work.id + "/" + field);
  }
 }
}
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log("Verified both Liber Artis pinboard links, original sources and optional interpretations.");

// ENT-00: the public route and bundled, unreviewed protocol must be present in both languages.
for (const lang of ["de","en"]) {
 const page=await readFile(join(out,lang,"entitaet","index.html"),"utf8");
 for (const token of ["ENT-00","data-entity-form","data-entity-events","protocol/entity-loop.v0.json"]) {
  if (!page.includes(token)) errors.push("Entity prototype "+lang+" lacks "+token);
 }
}
const entityProtocol=JSON.parse(await readFile(join(out,"protocol/entity-loop.v0.json"),"utf8"));
if(entityProtocol.status!=="experimental_proposal"||entityProtocol.runtime_enabled!==false||entityProtocol.direction_index.public_score_allowed!==false)errors.push("ENT-00 must remain an unreviewed and inactive proposal");
if(errors.length){console.error(errors.join("\n"));process.exit(1);}


const forumPlaces = getForumPlaces();
const sectionCount = forumPlaces.reduce((sum, place) => sum + place.sections.length, 0);
const coveredSources = new Set(forumPlaces.map(place => place.sourceSlug));
// vera-os is a redirect only. The legacy forum path now points to Singularity Issues.
const utilityPages = new Set(["suche","impressum","datenschutz","vera-os"]);
for (const lang of ["de", "en"]) {
  const routes = await readdir(join(out,lang),{withFileTypes:true});
  for (const route of routes.filter(entry => entry.isDirectory())) {
    if (!coveredSources.has(route.name) && !utilityPages.has(route.name)) {
      errors.push(`No forum place for content route: ${lang}/${route.name}`);
    }
  }
  const directory = await readFile(join(out,lang,"forum","index.html"),"utf8");
  for (const place of forumPlaces) {
    const url = forumPlacePath(lang,place.id);
    const square = await readFile(join(out,lang,"forum",place.id,"index.html"),"utf8");
    const source = await readFile(join(out,lang,...(place.sourceSlug === "index" ? [] : [place.sourceSlug]),"index.html"),"utf8");
    if (!directory.includes(`href="${url}"`) || !sitemap.includes(url) || !square.includes(`href="${forumSourcePath(lang,place.id)}"`)) {
      errors.push(`Forum place lacks directory, sitemap or return link: ${lang}/${place.id}`);
    }
    if (place.sourceSlug !== "forum" && !source.includes(`href="${url}" data-discussion-link`)) {
      errors.push(`Forum place lacks an HTML widget link: ${lang}/${place.id}`);
    }
    for (const section of place.sections) {
      const link = forumPlacePath(lang,place.id,section.id);
      const back = forumSourcePath(lang,place.id,section.id);
      if (!source.includes(`id="${section.anchors[lang]}"`) || !source.includes(`href="${link}"`) ||
          !square.includes(`id="${section.id}"`) || !square.includes(`href="${back}"`)) {
        errors.push(`Forum section lacks a source, square or reciprocal link: ${lang}/${place.id}#${section.id}`);
      }
    }
  }
}
if (errors.length) {console.error(errors.join("\n")); process.exit(1);}
console.log(`Verified ${forumPlaces.length} forum places and ${sectionCount} direct section links in both languages.`);
