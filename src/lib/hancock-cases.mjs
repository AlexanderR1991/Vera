import giza from "../../public/research/hancock-giza.v1.json" with {type:"json"};
import ice from "../../public/research/hancock-ice.v1.json" with {type:"json"};
import maps from "../../public/research/hancock-maps.v1.json" with {type:"json"};
import world from "../../public/research/hancock-world.v1.json" with {type:"json"};

export const sections=[
 ["Gizeh und der Himmel","Giza and the sky",giza.filter(c=>c.id.startsWith("giza-"))],
 ["Eiszeit und Flut","Ice Age and floods",ice],
 ["Karten und Seefahrt","Maps and navigation",maps],
 ["Baukunst und Wissen","Building and knowledge",world],
 ["Bilder und Bewusstsein","Images and consciousness",giza.filter(c=>c.id.startsWith("mind-"))]
];
export const records=sections.flatMap(([, ,items])=>items);
export const video=sec=>"https://www.youtube.com/watch?v=Xs94KBeIiAo&t="+sec+"s";
export function time(sec){
  return [Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60].slice(sec<3600?1:0)
    .map((x,j)=>j?String(x).padStart(2,"0"):x).join(":");
}
