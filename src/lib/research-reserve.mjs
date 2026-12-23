// One symbol per day. For p=7.5, k=2q+r gives ceil(kp)=15q+8r.
// Thus testing 15 and 8 suffices, even across the seam of a cycle.
export function windows(p) {
  if (![7,7.5,8].includes(p)) throw new RangeError("Expected 7, 7.5 or 8");
  return [["A",2,1],["B",4,1],["C",Math.ceil(p),1],
    ...(p===7.5 ? [["C",15,2]] : [])];
}

export function failure(word,p) {
  if (!/^[ABC-]+$/.test(word)) throw new TypeError("Expected a nonempty cycle");
  const ring=word.repeat(1+Math.ceil(15/word.length));
  for (const [task,width,min] of windows(p)) {
    for(let i=0;i<word.length;i++) {
      const part=ring.slice(i,i+width);
      const count=part.split(task).length-1;
      if(count<min) return {task,width,min,day:i+1,count,part};
    }
  }
  return null;
}

export const trials=[7,7.5,8].map((p,i)=>{
  const unit=["ABAC","ABACABA-ABAC","ABACABA-"][i];
  const word=unit.repeat(24/unit.length);
  const free=word.split("-").length-1;
  return {p,word,free,nominal:24*(1-1/2-1/4-1/p)};
});
