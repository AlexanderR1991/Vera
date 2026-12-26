// Time and weights belong to the visitor. No tracking or inferred priorities.
export const limit=36, horizon=180, pageSize=6;
export const motifs=["earth","signal","layers","dialogue","night","type"];
export function examples(lang) {
  const de=lang==="de";
  return [
    ["earth",10,2,"Die Elbe lesen","Read the Elbe",
     "Wo treffen Wasser und Land aufeinander? Beschreibe im Bild eine Grenze, die du klar erkennst, und eine, bei der du unsicher bist.",
     "Where do land and water meet? Find one boundary in the image you can see clearly, and one you are unsure about."],
    ["layers",30,3,"Den Bauplan prüfen","Inspect the blueprint",
     "Was müsste beim ersten Start funktionieren, damit du dir einen Wechsel zutraust? Schreibe einen Test dafür auf.",
     "What would have to work on first boot for you to feel ready to switch? Write down one way to test it."],
    ["dialogue",15,3,"Ein Gespräch vorbereiten","Plan a conversation",
     "Wem möchte ich heute zuhören? Welche Frage könnte ich stellen, ohne die Antwort vorwegzunehmen?",
     "Who would I like to listen to today? What could I ask without assuming the answer?"],
    ["night",20,2,"Ein Bild beschreiben","Describe an image",
     "Schreibe einen Bildtext für jemanden, der die Aufnahme nicht sehen kann. Was ist im Vordergrund? Wo beginnt der Horizont?",
     "Write an image description for someone who cannot see the photograph. What is in the foreground? Where does the horizon begin?"],
    ["signal",5,1,"Eine Idee festhalten","Capture an idea",
     "Welchen Handgriff könnte mir mein Computer morgen ersparen?",
     "Which small task could my computer save me tomorrow?"]
  ].map(([art,minutes,weight,title,en,note,translation])=>({
    art,minutes,weight,title:de?title:en,note:de?note:translation,pinned:false,done:false
  }));
}

// A paused note reserves only the minutes still needed, rounded up.
export const costOf=n=>n.left===undefined?n.minutes:Math.ceil(n.left/60000);

// Exact 0/1 knapsack. Reserve required work first. Downward iteration means
// even the shortest item can be selected at most once. Leave ties in input order.
export function plan(items,budget) {
  const pinned=[], choices=[];
  let used=0, score=0;
  items.forEach((v,i)=>{
    if(v.done) return;
    if(v.pinned) {pinned.push(i); used+=costOf(v); score+=v.weight;}
    else choices.push(i);
  });
  const room=budget-used;
  if(room<0) return {ids:pinned,minutes:used,score,shortfall:-room};
  const best=Array(room+1).fill(null);
  best[0]={score:0,ids:[]};
  for(const id of choices) {
    const minutes=costOf(items[id]), weight=items[id].weight;
    for(let b=room;b>=minutes;b--) {
      const prev=best[b-minutes];
      if(prev && (!best[b] || best[b].score<prev.score+weight))
        best[b]={ids:[...prev.ids,id],score:prev.score+weight};
    }
  }
  let pick=0;
  for(let b=1;b<=room;b++) if(best[b] && best[b].score>best[pick].score) pick=b;
  return {ids:[...pinned,...best[pick].ids],minutes:used+pick,score:score+best[pick].score,shortfall:0};
}

export const snapshot=(items,budget)=>JSON.stringify({format:"vera-space-1",budget,items},null,2);
const within=(n,max)=>Number.isInteger(n) && n>=1 && n<=max;
export function readSpace(text) {
  const {format,items,budget}=JSON.parse(text);
  if(format!=="vera-space-1" || !within(budget,horizon) || !Array.isArray(items) || items.length>limit)
    throw new TypeError("Invalid workspace");
  return {budget,items:items.map(({title,note,art,minutes,weight,pinned,done,left})=>{
    if(typeof title!=="string" || !title.trim() || title.length>90 || typeof note!=="string" ||
      note.length>48000 || !motifs.includes(art) || !within(minutes,horizon) ||
      !within(weight,3) || (left!==undefined && (done || !within(left,minutes*60000))) || typeof pinned!=="boolean" || typeof done!=="boolean")
      throw new TypeError("Invalid page");
    return {title,note,art,minutes,weight,pinned,done,...(left===undefined?{}:{left})};
  })};
}

export function remaining(clock,now) {
  if(!clock) return 0;
  const elapsed=clock.since===null?0:Math.max(0,now-clock.since);
  return Math.max(0,clock.left-elapsed);
}
