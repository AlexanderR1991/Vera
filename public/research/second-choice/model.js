// Vera · R18 follow-up. 1 slot = 15 min. 1 load unit = 1 kW.
// Prices are integer euro cents per MWh. Cost unit = 1/4000 of one cent.
export const slots = s => [s,s+3,s+4];
const seq = n=>Array.from({length:n},(_,i)=>i);
const inc = (array,ix,n)=>{for(const t of ix) array[t]+=n;};
function rand(seed){
  let x=seed>>>0;
  return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};
}
function options(prices,lo,hi,cap){
  const at=t=>prices[Math.floor(t/4)];
  const all=seq(hi-lo+1).map(j=>{
    const s=lo+j, a=at(s)+at(s+3), b=at(s)+at(s+4);
    return {s,a,b,c:a+b,ix:slots(s)};
  }).sort((u,v)=>u.c-v.c||u.s-v.s);
  const ref=all[0];
  for(const z of all)z.regret=Math.max(z.a-ref.a,z.b-ref.b);
  return all.filter(z=>z.regret<=Math.round(cap*4000));
}
function initialPlan(base,people){
  const load=base.slice();
  const order=people.slice().sort((a,b)=>a.opts.length-b.opts.length||a.tie-b.tie);
  // Moving one impulse triplet. Comparing sorted loads on its three cells
  // suffices: after cancellation, the largest occupation that changes wins.
  function assign(h){
    const was=h.first;
    if(was)inc(load,was.ix,-1);
    let best=null,low=Infinity;
    for(const z of h.opts){
      const a=load[z.s], b=load[z.s+3], c=load[z.s+4];
      const m=Math.max(a,b,c), l=Math.min(a,b,c), key=m*4096+(a+b+c-m-l)*64+l;
      if(key<low){low=key;best=z;}
    }
    h.first=best;
    inc(load,best.ix,1);
    return best!==was;
  }
  for(const h of order)assign(h);
  for(let k=0;k<8;k++){
    let changes=0;
    for(const h of order)if(assign(h))changes++;
    if(!changes)break;
  }
  return load;
}
export function hull(base,people,choices,delays=[3,4]){
  const profile=base.slice();
  for(const h of people){
    const s=h.first.s,z=choices?.[h.id];
    const ix=new Set([s,...delays.map(d=>s+d)]);
    if(z){ix.add(z.s);for(const d of delays)ix.add(z.s+d);}
    for(const i of ix) if(i<base.length)profile[i]++;
  }
  return profile;
}
function allocate(people,load,limit,seed){
  const cap=load.map(v=>limit-v), n=people.length;
  const pool=people.map(h=>h.alt.map(o=>({o,need:o.ix.filter(t=>!h.first.ix.includes(t))}))
    .filter(x=>x.need.every(t=>cap[t]>0)));
  const ids=seq(n).filter(i=>pool[i].length);
  let champion=null;
  const pressure=basePressure(pool);
  for(let pass=0;pass<16;pass++){
    let steps=ids.slice(),remaining=cap.slice(),take=Array(n).fill(null),size=0,cost=0;
    const random=rand(seed+pass*8771);
    const tie=people.map(h=>pass<2?h.tie:random());
    if(pass<2) steps.sort((i,j)=>pool[i].length-pool[j].length||tie[i]-tie[j]);
    else if(pass%3===0)steps.sort((i,j)=>tie[i]-tie[j]);
    else steps.sort((i,j)=>pool[i].length*(1+tie[i]*3)-pool[j].length*(1+tie[j]*3));
    for(const i of steps){
      let pick=null,score=Infinity;
      for(const row of pool[i]){
        let tCost=0;
        for(const t of row.need){
          if(!remaining[t]){tCost=Infinity;break;}
          tCost+=(pass%3===1?pressure[t]+0.01:1)/remaining[t];
        }
        if(!Number.isFinite(tCost))continue;
        if(pass>=2)tCost*=1+0.45*random();
        if(tCost<score){pick=row;score=tCost;}
        if(!pass)break; // B: first affordable and feasible offer
      }
      if(pick){inc(remaining,pick.need,-1);size++;take[i]=pick.o;cost+=pick.o.c-people[i].opts[0].c;}
    }
    const plan={take,size,cost};
    if(!champion||size>champion.size||size===champion.size&&cost<champion.cost)champion=plan;
  }
  return champion;
  function basePressure(p){
    let out=Array(32).fill(0);
    for(const group of p)for(const r of group)for(const t of r.need)out[t]+=1/group.length;
    return out;
  }
}
// The first starts are fixed by the same seeded planner on every visit.
// A stored alternative is an offer, never a choice made for a household.
export function evening(date,[prices,second]) {
  const seed=Number(date.replaceAll("-",""));
  const random=rand(seed);
  const base=seq(32).map(t=>[8,10,12,14,13,11,9,8][t>>2]);
  const people=seq(24).map(id=>{
    const g=id>>3;
    const lo=[0,4,8][g]+Math.floor(4*random());
    const hi=[20,28,32][g]-5-Math.floor(4*random());
    return {id,lo,hi,opts:options(prices,lo,hi,1),tie:random(),first:null};
  });
  const load=initialPlan(base,people);
  const limit=Math.max(...load);
  const first=people.map(h=>{
    h.alt=h.opts.filter(o=>Math.abs(h.first.s-o.s)>=4);
    if(second[h.id]===-1)return null;
    const offer=h.alt.find(o=>o.s===second[h.id]);
    if(!offer)throw Error("Invalid second offer for "+date);
    return offer;
  });
  const bound=hull(base,people,first);
  if(Math.max(...bound)>limit)throw Error("First round exceeds the cap");
  return {date,seed,base,prices,people,load,limit,first,bound};
}

// Responses: -1 is open, 0 retains the original start, 1 takes the alternative.
// A household reserves at most one unit per slot, even if both options touch it.
export function preview(q,answers) {
  const live=q.bound.slice();
  let replied=0;
  for(const [i,offer] of q.first.entries()){
    if(!offer || ![0,1].includes(answers[i]))continue;
    replied++;
    const original=q.people[i].first;
    const [keep,release]=answers[i]===1?[offer,original]:[original,offer];
    inc(live,release.ix.filter(t=>!keep.ix.includes(t)),-1);
  }
  const eligible=q.people.map(h=>q.first[h.id]?{...h,alt:[]}:h);
  const chosen=allocate(eligible,live,q.limit,q.seed+3481*2);
  const available=live.slice();
  chosen.take.forEach((offer,i)=>{
    if(offer)inc(available,offer.ix.filter(t=>!q.people[i].first.ix.includes(t)),1);
  });
  if(Math.max(...available)>q.limit)throw Error("Second round exceeds the cap");
  return {live,available,replied,chosen};
}

export function answersForMask(q,mask){
  let j=0;
  return q.first.map(o=>o?(mask>>j++)&1:-1);
}
