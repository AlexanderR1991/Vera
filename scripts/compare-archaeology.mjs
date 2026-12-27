import {finds,matchingPairs} from "../src/lib/archaeology.mjs";

const min=Number(process.argv[2]??2);
if(!Number.isSafeInteger(min)||min<1)throw Error("Expected a positive feature count");
const pairs=matchingPairs(finds,min);
const byId=new Map(finds.map(f=>[f.id,f]));
console.log(JSON.stringify({
  min,records:finds.length,compared:finds.length*(finds.length-1)/2,
  pairs:pairs.map(p=>({...p,sources:p.ids.map(id=>byId.get(id).url)}))
},null,2));
