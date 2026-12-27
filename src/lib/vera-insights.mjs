import {costOf,horizon,plan} from "./vera-space.mjs";

// A budget drag changes no text. Avoid rescanning up to 36 × 48,000 characters
// per input event. Weak keys let a discarded note and its count disappear.
const wordCounts=new WeakMap();
function countWords(note) {
  const text=note.note??"";
  const previous=wordCounts.get(note);
  if(previous?.text===text) return previous.count;
  // Keep accents, contractions and hyphenated compounds together.
  const word=/[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:[-'’‐‑][\p{L}\p{N}][\p{L}\p{M}\p{N}]*)*/gu;
  let count=0;
  while(word.test(text)) count++;
  wordCounts.set(note,{text,count});
  return count;
}

function nextChange(items,budget,current) {
  if(current.shortfall) {
    // At exactly the reserved duration, all pins fit and nothing else can.
    return current.minutes>horizon?null:{
      budget:current.minutes,delta:current.shortfall,add:[],drop:[]
    };
  }
  // Every feasible selection remains possible with more time. The optimal
  // score therefore never decreases. Locate its first strict rise.
  let low=budget+1,high=horizon,next=null;
  while(low<=high) {
    const middle=Math.floor((low+high)/2);
    const candidate=plan(items,middle);
    if(candidate.score>current.score) {
      next=candidate;
      high=middle-1;
    } else low=middle+1;
  }
  if(!next) return null;
  return {
    budget:low,delta:low-budget,
    add:next.ids.filter(id=>!current.ids.includes(id)),
    drop:current.ids.filter(id=>!next.ids.includes(id))
  };
}

// Only the current space contributes. Timings are estimates in whole minutes,
// never a measure of how long the user has worked or how productive they are.
export function insights(items,budget) {
  const current=plan(items,budget);
  const {ids,minutes:selected,shortfall:shortage}=current;
  let total=0,required=0,words=0;
  const parts=[];
  items.forEach((note,id)=>{
    words+=countWords(note);
    if(note.done) return;
    const minutes=costOf(note);
    const kind=note.pinned?"fixed":ids.includes(id)?"picked":"later";
    parts.push({id,minutes,kind,weight:note.weight});
    total+=minutes;
    if(note.pinned) required+=minutes;
  });
  const later=total-selected;
  const next=shortage || later?nextChange(items,budget,current):null;
  return {
    total,pending:parts.length,done:items.length-parts.length,required,selected,
    free:Math.max(0,budget-selected),later,shortage,ids,next,parts,words
  };
}
