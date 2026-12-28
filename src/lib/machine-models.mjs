// Synthetic integer volumes (ml) and idealised temperatures (°C).
// Pure bounded experiments. No storage, network, workers or device input.
export const packets = 1024;
export const batch = 8192;
export const version = "vera.machines.v1";

function integer(n,lo,hi) {
  if (!Number.isInteger(n) || n < lo || n > hi) throw RangeError("outside model");
}
export function splitAt(n) {
  integer(n,1,4);
  const sum = order => {
    const totals = [0,0];
    for (let k=0;k<n;k++) totals[order[k]==="A"?0:1] += k%2 ? 105 : 95;
    return totals;
  };
  return [sum("ABAB"),sum("ABBA")];
}
export function shadeAt(pass) {
  integer(pass,0,100);
  return [100-pass,pass];
}

// Test all rotations of the routing wheel, either bowl first. At use k
// a bowl tips base + k*d (k starts at 0). Independent d in {-2,0,2}.
// max |baseGap + u*dL + v*dR| = |baseGap| + 2*(|u|+|v|).
// The signs attaining the bound may differ for different stopping points.
function worstGap(even,odd,u,v) {
  return Math.max(Math.abs(95*even+105*odd), Math.abs(105*even+95*odd))+
    2*(Math.abs(u)+Math.abs(v));
}
export function wheel(plan) {
  if (typeof plan!=="string" || !/^[AB]{4,24}$/.test(plan)) throw TypeError("wheel");
  const n=plan.length;
  let end=0, stop=0, jam=0, switches=0;
  for (let start=0;start<n;start++) {
    if (plan[start]!==plan[(start+1)%n]) switches++;
    let even=0, odd=0, u=0, v=0;
    for (let i=0;i<n;i++) {
      const sign=plan[(start+i)%n]==="A" ? 1 : -1;
      if (i%2) { odd+=sign; v+=sign*(i>>1); }
      else { even+=sign; u+=sign*(i>>1); }
      const gap=worstGap(even,odd,u,v);
      if (i===n-1) end=Math.max(end,gap);
      stop=Math.max(stop,gap);
    }
    // A missed advance after tip j delays all subsequent routes by one.
    // Replace suffixes right-to-left, retaining the actual bowl and use index.
    for (let j=n-1;j>=1;j--) {
      const d=(plan[(start+j-1)%n]==="A" ? 1 : -1)-(plan[(start+j)%n]==="A" ? 1 : -1);
      if (j%2) { odd+=d; v+=d*(j>>1); }
      else { even+=d; u+=d*(j>>1); }
      jam=Math.max(jam,worstGap(even,odd,u,v));
    }
  }
  return {plan,end,stop,jam,switches};
}

export const weather = [
  [18,30,0], [26,26,0], [22,30,1], [26,38,1]
];
export function thermal(sequence) {
  if (typeof sequence!=="string" || !/^[0123]{1,12}$/.test(sequence)) throw TypeError("weather");
  let ref=20, single=0, pair=0;
  for (let k=0;k<sequence.length;k++) {
    const [air,sun,goal]=weather[Number(sequence[k])];
    ref=(ref+air)/2;
    single+=Number(sun>=30)!==goal ? 1 : 0;
    pair+=Number(ref>=22 && sun-ref>=6)!==goal ? 1 : 0;
  }
  return {single,pair};
}
export function size(id) {
  if (id==="regenwaage") return batch;
  if (id==="sonnenfenster") return 2*batch;
  throw RangeError("unknown experiment");
}
export function planAt(index) {
  integer(index,0,2**23-1);
  // Relabelling the two beds preserves every metric. Fix the first outlet.
  return "A"+index.toString(2).padStart(23,"0").replaceAll("0","A").replaceAll("1","B");
}
function better(x,y) {
  return x.jam-y.jam || x.stop-y.stop || x.end-y.end || x.switches-y.switches || x.plan.localeCompare(y.plan);
}
export function* runPacket(id,packet) {
  integer(packet,1,packets);
  const count=size(id), from=(packet-1)*count;
  const meta={version,id,packet,packets,from,count};
  if (id==="regenwaage") {
    const control=wheel("ABBA".repeat(6));
    let best=null;
    for (let k=0;k<count;k++) {
      const x=wheel(planAt(from+k));
      if (!best || better(x,best)<0) best=x;
      if ((k+1)%256===0) yield k+1;
    }
    return {...meta,control,best};
  }
  let wins=0, ties=0, losses=0, singleErrors=0, pairErrors=0, worst=null;
  for (let k=0;k<count;k++) {
    const sequence=(from+k).toString(4).padStart(12,"0");
    const {single,pair}=thermal(sequence);
    singleErrors+=single;
    pairErrors+=pair;
    if (pair<single) wins++;
    else if (pair===single) ties++;
    else {
      losses++;
      if (!worst || pair-single>worst.pair-worst.single) worst={sequence,single,pair};
    }
    if ((k+1)%512===0) yield k+1;
  }
  return {...meta,wins,ties,losses,singleErrors,pairErrors,worst};
}
