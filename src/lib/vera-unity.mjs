import {desktops} from "./vera-os.mjs";

// A bit means that the person accepts this desktop in the example. No match
// means "outside the model", never permission to substitute a different UI.
export const options=[...desktops,"other"];
export const people=["Mina","Leon",null,"Noa","Jan"];
export const inks=["#93dbff","#94ebcf","#ffc197","#cfacff","#88a7ff"];
export const namesFor=mask=>desktops.filter((_,i)=>mask & (1<<i));

export function compare(own=1) {
  if(!Number.isInteger(own)||own<0||own>=options.length) throw RangeError("Unknown desktop");
  const accepts=[1,3,own===3?0:1<<own,6,4];
  const trials=[];
  for(let mask=1;mask<8;mask++){
    // The first accepted interface provides a concrete witness for each row.
    const paths=accepts.map(a=>desktops.findIndex((_,i)=>Boolean(a & mask & 1<<i)));
    const count=paths.filter(i=>i>=0).length;
    trials.push({mask,count,paths,size:namesFor(mask).length});
  }
  // Maximise the number of people with an option, then minimise the number
  // of interfaces. Ascending bit masks provide a deterministic last tie break.
  const best=rows=>rows.reduce((a,b)=>b.count>a.count ||
    (b.count===a.count && b.size<a.size)?b:a);
  return {accepts,trials,one:best(trials.filter(t=>t.size===1)),many:best(trials)};
}

// Each path is one person's bundle. Align the five sources and three joins
// with HTML labels so changes in font size cannot distort their text.
export const joins=[18,50,82];
export function strand(row,desktop) {
  const y=30+row*60;
  if(desktop<0) return "M200 "+y+"h108";
  const j=3*joins[desktop];
  return Array.from({length:23},(_,n)=>{
    const u=n-11, w=Math.sin(u*.39+row)*5;
    return "M200 "+y+" C305 "+(y+u*2.7)+" 348 "+(j-u*3.1+w)+" 490 "+j+
      " M490 "+j+" C627 "+(j+u*3.4+w)+" 681 "+(150-u*3+13*(row-2))+" 844 150";
  }).join("");
}

export function verdict(lang,result) {
  const de=lang==="de";
  const missed=people.flatMap((name,i)=>result.paths[i]<0?[name??(de?"du":"you")]:[]);
  if(missed.length) return (de?"Noch ohne passende Oberfläche · ":"Still without a match · ")+missed.join(", ");
  return de?"Alle fünf können eine passende Oberfläche wählen.":"All five have a desktop they can use.";
}
