import {data,plans,aspect,compare,widthGapMM,groups,terrain} from "./fractal-tests.mjs";

const sand="#f7c687", ice="#8ae3dc", light="#ecf1f3", line="#7595a5";
const times=(n,f)=>Array.from({length:n},(_,k)=>f(k)).join("");
const fmt=(i,x,n=2)=>x.toFixed(n).replace(".",i?".":",").replace("-","−");
const txt=(x,y,s,color=light,align="middle",size=13)=>
  `<text x="${x}" y="${y}" fill="${color}" text-anchor="${align}" font-size="${size}">${s}</text>`;
function drawing(h,label,body){
  return `<svg viewBox="0 0 400 ${h}" role="img" aria-label="${label}" font-family="ui-monospace,monospace">
    <g stroke="${line}" opacity=".085">${times(21,k=>`<path d="M${20*k} 0v${h}"/>`)}
      ${times(Math.floor(h/20)+1,k=>`<path d="M0 ${20*k}h400"/>`)}</g>${body}</svg>`;
}
const source=(key,name,page)=>`<a href="${data.sources[key]}${page?"#page="+page:""}">${name} ↗</a>`;
const tr=i=>(d,e)=>i?e:d;
const names={
  casing:["Cheops · Basis","Khufu · base"],queen:["Königinnenkammer","Queen’s Chamber"],
  king:["Königskammer","King’s Chamber"],outer:["Sarg außen","Coffer exterior"],
  inner:["Sarg innen","Coffer interior"],field:["Zentrenrahmen","Centre bounds"],
  vat:["Wanne innen","Vat interior"],block:["Wannenblock","Vat block"],
  floor:["Grubenboden","Pit floor"],rim:["Grubenrand","Pit rim"]
};
const cases=[
  ["pyramiden","Pyramiden","Pyramids"],["kammern","Kammern","Chambers"],
  ["sarg","Sarg bis Anlage","Coffer to site"],["gelaende","Gelände","Terrain"],["lilien","Lilien","Lilies"]
];

function pyramids(i,alt,pair){
  const t=tr(i),f=(x,d=2)=>fmt(i,x,d);
  const {main,small,picked,gap}=groups(alt);
  const label=t("Basislängen in Prozent der jeweils größten Pyramide","Base lengths as percentages of the largest in each set");
  const sets=[[[t("Cheops","Khufu"),t("Chephren","Khafre"),t("Mykerinos","Menkaure")],main,sand],
    [["G I a","G I b","G I c"],small,ice]];
  let marks="";
  for(const [j,[labels,sizes,col]] of sets.entries()){
    const y=95+141*j;
    marks+=txt(5,y-76,j?t("Nebenpyramiden · Cheops","Khufu’s queens"):t("Hauptpyramiden · Gizeh","Main pyramids · Giza"),col,"start");
    marks+=`<path stroke="${line}" d="M3 ${y}h394"/>`;
    for(const [k,v] of sizes.entries()){
      const x=66+134*k,w=v*.59,h=v*.655,excluded=pair&&k===(j?1:2);
      marks+=`<g opacity="${excluded ? .17 : 1}">
      <path d="M${x-w} ${y}l${w} -${h} ${w} ${h}Z" fill="${col}" fill-opacity=".09" stroke="${col}"/>
      <path d="M${x-w} ${y}l${w} -${h} ${w*.28} ${h}Z" fill="${col}" fill-opacity=".41"/>
      <g stroke="${col}" stroke-opacity=".43">${times(15,n=>{
        const a=(n+1)/16;
        return `<path d="M${x-a*w} ${y-h*(1-a)}h${2*w*a}"/>`;
      })}</g>
      ${txt(x,y+18,labels[k])}${txt(x,y+38,(k?f(v):100)+" %",col,"middle",16)}</g>`;
    }
  }
  const result=pair?picked:gap[2];
  return {svg:drawing(284,label+". "+[main,small].map(row=>row.map(n=>f(n)).join(" / ")).join(" · "),marks),
    caption:label+t(". Nur die Basis ist maßgeblich. Höhen und Standorte sind schematisch.",". Only base lengths encode data. Heights and positions are illustrative."),
    value:f(result,pair?3:2),unit:t("Prozentpunkte Abstand","percentage points apart"),
    result:pair?t("Chephren passt fast zu G I c. Dafür vergleichen wir aber Rang zwei mit Rang drei. Schalte alle sechs Bauten ein.","Khafre nearly matches G I c, but we compared second place to third. Show all six buildings."):
    t("Mykerinos misst "+f(main[2])+" % von Cheops. G I c erreicht "+f(small[2])+" % von G I a. Schon die kleinsten Basen schließen eine maßstäbliche Kopie der ganzen Gruppe aus.",
      "Menkaure measures "+f(main[2])+" % of Khufu. G I c reaches "+f(small[2])+" % of G I a. The smallest bases alone rule out a scale copy of the full group.")};
}

function rectangles(i,keys,mode){
  const t=tr(i),f=(x,d=3)=>fmt(i,x,d);
  const row=keys.length>3?74:90, h=row*keys.length+13, boxWidth=152;
  const labels=keys.map(key=>names[key][i]+" "+f(aspect(key)));
  const body=keys.map((key,j)=>{
    const colour=key==="king"?sand:ice;
    const w=boxWidth*(mode==="width"?aspect(key)/aspect("king"):1);
    const height=mode==="width"?boxWidth/aspect("king"):boxWidth/aspect(key);
    const scale=mode==="width"?1:(row-13)/boxWidth;
    const x=106, y=7+row*(j+.5);
    const ww=w*scale,hh=height*scale;
    const ref=mode==="width"?boxWidth:ww/aspect("king");
    const shape=key==="vat"?
      `<ellipse cx="${x}" cy="${y}" rx="${ww/2}" ry="${hh/2}"/>`:
      `<rect x="${x-ww/2}" y="${y-hh/2}" width="${ww}" height="${hh}"/>`;
    let field="";
    if(key==="field"){
      const pts=data.centreBoxInches.westSouth.map(([u,v])=>[x-ww/2+v*ww/plans.field[0],y-hh/2+u*hh/plans.field[1]]);
      field=`<polyline points="${pts.map(a=>a.join(",")).join(" ")}" fill="none" stroke="${ice}"/>${pts.map(([a,b])=>`<circle cx="${a}" cy="${b}" r="3" fill="${ice}"/>`).join("")}`;
    }
    const ratio=f(aspect(key)),delta=compare(key);
    return `<g stroke="${colour}" stroke-width="1.5" fill="${colour}" fill-opacity=".17">${shape}</g>
    ${key==="king"?"":`<rect x="${x-(mode==="width"?ref:ww)/2}" y="${y-(mode==="width"?hh:ref)/2}" width="${mode==="width"?ref:ww}" height="${mode==="width"?hh:ref}" stroke="${sand}" stroke-dasharray="3 3" fill="none"/>`}
    ${field}${txt(206,y-7,names[key][i],light,"start",14)}
    ${txt(206,y+15,ratio,colour,"start",17)}
    ${txt(391,y+15,key==="king"?t("Bezug","Reference"):(delta>0?"+":"")+f(delta,2)+" %",sand,"end",12)}`;
  }).join("");
  const focus=keys[0];
  const title=t("Länge geteilt durch Breite","Length divided by width");
  let value,unit,result;
  if(focus==="casing"){
    value=mode==="width"?f(widthGapMM,1)+" mm":f(aspect("king"),4);
    unit=mode==="width"?t("Unterschied der Kammerbreiten","difference in chamber widths"):t("Seitenverhältnis der Königskammer","aspect ratio of the King’s Chamber");
    result=t("Die Kammern sind rund 5,23 und 5,24 m breit. Ein gemeinsames Baumaß ist denkbar. Ihre Längen unterscheiden sich stark. Keine der beiden Kammern hat den nahezu quadratischen Grundriss der Pyramide.",
      "The widths are about 5.23 and 5.24 m, consistent with a shared target width. The lengths differ sharply. Neither chamber repeats the almost square base of the pyramid.");
  }else if(focus==="vat"){
    value=f(compare("vat"),2)+" %";unit=t("Wannenöffnung zur Königskammer","vat opening vs King’s Chamber");
    result=t("Die Innenmaße der ovalen Wanne von Zawyet el-Aryan kommen dem Verhältnis 2 zu 1 nahe. Der Block und die Grube weichen ab. Ein Oval wird durch Skalieren nie zum Rechteck. Der Vergleich zweier Fundorte ist nachträglich gewählt.",
      "The inner spans of the oval vat at Zawyet el-Aryan come close to two to one. The block and pit differ. Scaling cannot turn an oval into a rectangle. We chose this cross-site comparison after seeing the numbers.");
  }else{
    value="+"+f(compare(focus),2)+" %";unit=t("Sarg zur Königskammer","coffer vs King’s Chamber");
    result=t("Der Sarg ist im Verhältnis zur Breite länger als die Kammer. Der Rahmen um die drei Hauptpyramiden ist viel gedrungener. Er zeigt die Spannweite der Zentren entlang Petries Achsen. Die Nekropole reicht darüber hinaus.",
      "The coffer is more elongated than the chamber. The rectangle spanning the three main pyramid centres along Petrie’s axes is much squatter. The necropolis extends beyond those bounds.");
  }
  const caption=(mode==="width"?t("Gleiche Breite","Equal width"):t("Gleiche Länge","Equal length"))+" · "+title+
    t(". Gold markiert die Königskammer. Die Abweichung berechnet sich aus den Seitenverhältnissen mit (Vergleich ÷ Bezug − 1) × 100.",". Gold marks the King’s Chamber. Percentage differences in aspect ratio use (comparison ÷ reference − 1) × 100.");
  return {svg:drawing(h,title+". "+labels.join(" · "),body),caption,value,unit,result};
}

function landscape(i,east){
  const t=tr(i),f=x=>fmt(i,x);
  const a=terrain(east?2:null);
  const title=t("Korrelation r · Gebiet und Messstreifen","Correlation r · domain and transect");
  const values=data.dahshur.r;
  const labels=[t("West","West"),t("Mitte","Middle"),t("Ost","East"),east?"|r| E":"max |r|"];
  let marks=txt(6,22,t("Geb.","Area"),light,"start")+labels.map((s,k)=>txt(83+87*k,22,s,k===3?sand:light)).join("");
  for(const [j,row] of values.entries()){
    const y=54+j*47,chosen=j+1===a.domain;
    if(chosen)marks+=`<rect x="2" y="${y-22}" width="396" height="46" stroke="${sand}" fill="${sand}" fill-opacity=".08"/>`;
    marks+=txt(19,y+5,j+1,chosen?sand:light);
    marks+=[...row,a.scores[j]].map((v,k)=>{
      const x=83+87*k;
      return `<g opacity="${east && k<2 ? .53 : 1}">${txt(x,y,f(v),k===3?sand:light,"middle",15)}
      <path d="M${x-36} ${y+11}h72M${x} ${y+6}v10" stroke="${line}"/>
      <path d="M${x} ${y+11}h${36*v}" stroke="${k===3?sand:ice}" stroke-width="4"/></g>`;
    }).join("");
  }
  const caption=t("Jeder Strich läuft von null nach links (−1) oder rechts (+1). Je näher r an null liegt, desto schwächer ist der lineare Zusammenhang. Gold zeigt die kleinste Zahl der letzten Spalte.",
    "Each bar runs from zero towards −1 on the left or +1 on the right. Values near zero indicate a weak linear relationship. Gold outlines the row with the smallest final value.");
  return {svg:drawing(270,title+". "+values.map(r=>r.map(f).join(", ")).join(" / "),marks),
    caption,value:t("Gebiet ","Area ")+a.domain,unit:(east?"|r|": "max |r|")+" = "+f(a.scores[a.domain-1]),
    result:east?t("Im Osten liegt Gebiet 5 näher an null. Dieser einzelne Ausschnitt hätte uns an einen anderen Ort geführt. Im Westen desselben Gebiets ist die Korrelation sehr stark.",
      "In the east, area 5 comes closest to zero. This single transect would have led us elsewhere. In the west of the same area the relationship is very strong."):
      t("Im Pyramidengebiet 4 ist der Zusammenhang in allen drei Streifen schwach. Grabungen und Bohrkerne belegen am südlichen Talhang der Knickpyramide eine Begradigung für die Hafenmauer.",
      "In pyramid area 4 the relationship is weak across all three transects. A trench and drill cores document the straightening of the valley’s southern slope for the harbour wall at the Bent Pyramid.")};
}

function lilies(i,second){
  const t=tr(i),rows=data.lilies.tiers[Number(second)];
  const title=t("Blütenmotive je Reihe","Flower motifs per tier");
  let marks="";
  for(const [k,n] of rows.entries()){
    const y=[9,117,185][k],w=335/n,c=[sand,ice,light][k];
    marks+=txt(372,y+w*.39+6,n,c,"middle",19);
    marks+=times(n,j=>`<g transform="translate(${6+w*j} ${y}) scale(${w/100})" fill="${c}" stroke="${c}">
    <path d="M50 4C24 5 0 15 3 35C6 51 24 38 14 29C9 25 6 36 13 34
    M50 4C76 5 100 15 97 35C94 51 76 38 86 29C91 25 94 36 87 34
    M5 25Q50 11 95 25Q58 27 50 91Q42 27 5 25Z" fill-opacity=".22" stroke-width="2.2"/>
    <path d="M50 90V23M20 20Q42 33 50 90M80 20Q58 33 50 90M50 4Q29 19 50 23Q71 19 50 4" stroke-width="1.5" fill-opacity=".45"/></g>`);
    if(k<2)marks+=times(n,j=>`<path d="M${6+w*(j+.25)} ${[117,185][k]-3}L${6+w*(j+.5)} ${y+w*.95}L${6+w*(j+.75)} ${[117,185][k]-3}" stroke="${line}" fill="none" stroke-dasharray="2 3"/>`);
  }
  return {svg:drawing(218,title+" · "+rows.join(", "),marks),
    caption:t("Abgerollte Reihen, schematisch. Wir halbieren die Breite im Bild, damit die Motive in jede Reihe passen. Belegt ist die Zahl je Reihe, kein exakter Faktor für die Breite.",
    "Unrolled tiers, schematic. We halve the width to fit each row. The counts come from the source. The precise reduction in width is illustrative."),
    value:rows.join(" → "),unit:title,result:t("Das gleiche Motiv erscheint kleiner und doppelt so oft. Franck Monnier beschreibt diese endliche Selbstähnlichkeit an Säulenkapitellen der griechisch-römischen Zeit in Ägypten, lange nach Cheops.",
    "The same motif returns at a smaller size, twice as often. Franck Monnier describes this finite self-similarity on Egyptian column capitals of the Greco-Roman period, long after Khufu.")};
}

function stage(i,key,v=0,w=0){
  const figure={
    pyramiden:()=>pyramids(i,v,w),
    kammern:()=>rectangles(i,["casing","queen","king"],v?"width":"length"),
    sarg:()=>rectangles(i,v===2?["vat","block","floor","rim","king"]:[v?"inner":"outer","king","casing","field"],"length"),
    gelaende:()=>landscape(i,v),
    lilien:()=>lilies(i,v)
  }[key]();
  return `<figure>${figure.svg}<figcaption>${figure.caption}</figcaption></figure>
  <div class="fx-reading"><strong>${figure.value}</strong><small>${figure.unit}</small><p>${figure.result}</p></div>`;
}

function readings(i,keys){
  const t=tr(i);
  return `<table><thead><tr><th>${t("Umriss","Outline")}</th><th>${t("Länge × Breite","Length × width")}</th><th>${t("L / B","L / W")}</th></tr></thead>
  <tbody>${keys.map(k=>`<tr><th scope="row">${names[k][i]}</th><td>${plans[k].map(a=>fmt(i,a,k==="king"?3:2)).join(" × ")} ${["vat","block","floor","rim"].includes(k)?"m":t("Zoll","in")}</td><td>${fmt(i,aspect(k),4)}</td></tr>`).join("")}</tbody></table>`;
}

function stations(i){
  const t=tr(i);
  return {
    pyramiden:{
      title:t("Sind die drei kleinen Pyramiden eine Kopie der drei großen?","Do the three small pyramids copy the three large ones?"),
      controls:[[t("Maße","Survey"),"Hawass","Maragioglio & Rinaldi"],[t("Auswahl","Selection"),t("Alle sechs","All six"),t("Passendes Paar","Selected pair")]],
      note:t("Bei den Seitenflächen gibt es eine Gemeinsamkeit. Für Cheops, G I a und G I b nennen Maragioglio und Rinaldi rund 51°50′. Bei G I a stützt sich der Wert auf einen einzigen Stein. Ein gemeinsamer Böschungswinkel genügt dafür. Für die Anordnung fehlen eindeutig bestimmte Mittelpunkte der kleinen Bauten.",
        "The slopes really are similar. Maragioglio and Rinaldi give about 51°50′ for Khufu and G I a and b. For G I a they relied on a single stone. A common slope can explain this. The centres of the smaller structures are too uncertain for a precise layout test."),
      method:t("Ordne jede Gruppe nach der Basislänge. Teile jede Länge durch die größte ihrer Gruppe und multipliziere mit 100. Ein einziger Maßstab müsste alle drei Ränge treffen. Die Reihen unten zeigen die Zahlen vor der Umrechnung.",
        "Rank each group by base length. Divide each length by its group maximum and multiply by 100. One scale factor would have to match every rank. The rows below show the original inputs.")+
        [t("Cheops, Chephren, Mykerinos · Zoll","Khufu, Khafre, Menkaure · inches"),"G I a, b, c · Hawass · m","G I a, b, c · M&R · "+t("Ellen","cubits")].map((s,k)=>`<p>${s}<br><b>${[data.pyramids.mainInches,data.pyramids.hawassMetres,data.pyramids.mrCubits][k].map(n=>fmt(i,n,[1,2,0][k])).join(" / ")}</b></p>`).join("")+
        t("Der ausgewählte Vergleich stellt Chephren zu Cheops neben G I c zu G I a. Die Differenz von rund 0,017 Prozentpunkten nach Hawass ist reine Rechengenauigkeit. Mit der horizontalen Bezugsebene durch die jeweilige Nordwestecke nach M&R wird daraus rund ein Prozentpunkt. Die Fundamente liegen auf geneigtem Grund.",
        "The selected comparison pits Khafre over Khufu against G I c over G I a. The gap of about 0.017 percentage points using Hawass is only arithmetic precision. Using the horizontal plane through each northwestern corner in M&R increases it to about one point. The foundations sit on slopes."),
      links:[source("legon","Petrie · Legon I"),source("hawass","Hawass · 142–144"),source("mr","M&R IV · 80–92"),source("lehner","Lehner · 51–52")]
    },
    kammern:{
      title:t("Steckt der Grundriss von Cheops in seinen Kammern?","Do Khufu’s chambers repeat the pyramid’s footprint?"),
      controls:[[t("Ausrichten","Align"),t("Gleiche Länge","Equal length"),t("Gleiche Breite","Equal width")]],
      note:t("Bei einer maßstäblichen Kopie bleibt Länge geteilt durch Breite gleich. Drehung und Größe spielen dabei keine Rolle. Wir prüfen die Grundrisse. Eine Seitenansicht wäre ein anderer Test.",
        "A scale copy preserves length divided by width, regardless of rotation or size. We compare floor plans. A side elevation would test a different claim."),
      method:t("Petries Verkleidungsbasis in Zoll, Mittel der Gegenseiten aus Nord 9069,4 und Süd 9069,5 sowie Ost 9067,7 und West 9068,6. Für die Königskammer nutzen wir die untere Wandbasis mit 412,78 und 412,53 sowie 206,43 und 206,16. Bei der Königinnenkammer hat Petrie Salzablagerungen berücksichtigt. Ein Zoll entspricht 25,4 mm. Messstreuung und Korrekturen können einen Teil des kleinen Unterschieds erklären. Aus den Nachkommastellen lässt sich keine Bautoleranz ableiten.",
        "Petrie’s casing base in inches averages north 9069.4 with south 9069.5, east 9067.7 with west 9068.6. For the King’s Chamber we average the wall base values 412.78 and 412.53, then 206.43 and 206.16. Petrie allowed for salt deposits in the Queen’s Chamber. One inch equals 25.4 mm. Measurement variation and corrections could account for part of the small difference. Decimal places do not establish a building tolerance.")+readings(i,["casing","queen","king"]),
      links:[source("petrie","Petrie · 11",24),source("petrie","Petrie · 23",36),source("petrie","Petrie · 27",40)]
    },
    sarg:{
      title:t("Vom Sarkophag bis zum Gräberfeld. Bleibt die Proportion?","From coffer to cemetery, do the proportions hold?"),
      controls:[[t("Maß wählen","Compare"),t("Außen","Outside"),t("Innen","Inside"),"Zawyet el-Aryan"]],
      note:t("Die gemeinsame Proportion hält weder für das Außenmaß noch für das Innenmaß des Sarkophags. Ein anderer Teil der Nekropole könnte andere Ergebnisse liefern. Für einen unabhängigen Test müssten wir seine Grenzen vor der Auswertung festlegen.",
        "Neither the exterior nor the interior of the coffer preserves the chamber ratio. A different part of the cemetery could yield different results. An independent test would require defining its boundaries in advance."),
      method:t("Der Zentrenrahmen ist ein Hilfsrechteck um drei Punkte. Von Cheops aus in Zoll nach Westen und Süden liegen Chephren bei (13165,8 / 13931,6) und Mykerinos bei (22616 / 29102). Petries Achsen sind um fünf Bogenminuten gedreht. Die jeweils größte Koordinatendifferenz bestimmt die Seitenlänge. Die Abbildung legt die lange Seite waagerecht. In Zawyet vergleichen wir die größten Spannweiten. Die Wanne ist schematisch oval. Maße aus der Planauswertung im Pyramid Explorer, unabhängig von unserer Illustration.",
        "The centre bounds enclose three points. In inches west and south from Khufu, Khafre is at (13165.8 / 13931.6) and Menkaure at (22616 / 29102). Petrie’s axes are rotated by five arcminutes. Each side is the range of one coordinate. We draw the long side horizontally. At Zawyet we compare maximum spans. The oval is schematic. Measurements come from the plan synthesis in Pyramid Explorer, independent of our illustration.")+
        readings(i,["inner","outer","king","casing","field","vat","block","floor","rim"]),
      links:[source("petrie","Petrie · 27",40),source("petrie","Petrie · 30",43),source("centres","Petrie · § 92"),source("zawyet","Pyramid Explorer · Zawyet VII")]
    },
    gelaende:{
      title:t("Wo verliert sich das Muster der Wasserläufe?","Where does the drainage pattern break down?"),
      controls:[[t("Dahschur","Dahshur"),t("Alle Messstreifen","All transects"),t("Nur Osten","East only")]],
      note:t("Ramisch und sein Team verglichen, wie sich Rinnennetze und Gelände beim Wechsel des Maßstabs verzweigen und gliedern. Ein schwacher Zusammenhang kann auf Erdarbeiten hinweisen. Auch eine Bahntrasse erschien in der Analyse als Rinne. Für Zawyet fehlt uns ein vergleichbares historisches Geländemodell. Aus diesen Daten lässt sich kein neuer Hohlraum lokalisieren.",
      "Ramisch and colleagues compared how drainage networks and terrain vary across scales. A weak relationship may suggest earthworks. Even a railway appeared as a channel in the analysis. We lack a comparable historical terrain model for Zawyet. These data cannot locate a new underground cavity."),
      method:t("Die 15 Zahlen sind veröffentlichte Pearson-Korrelationen zwischen fraktalen Dimensionen von Rinnennetz und Gelände. Untersuchte Größenordnungen etwa 15 bis 190 m, Rasterweite 5 m. Die Spalten sind Orte. Pro Zeile nehmen wir den größten Betrag von r und suchen dann den kleinsten dieser fünf Werte. So fällt ein Gebiet nur dann auf, wenn der Zusammenhang überall schwach bleibt. Das ist unsere nachträgliche Auswertung von Tabelle 1. Wir haben die Geländeaufnahme und die Dimensionsschätzung nicht wiederholt. Fünf Gebiete liefern keine allgemeine Entscheidungsgrenze. Ein neuer Verdacht bräuchte unabhängige Karten, Datierung und eine Prüfung vor Ort.",
      "The 15 entries are published Pearson correlations between fractal dimensions of channel networks and terrain. Scales are about 15 to 190 m on a 5 m grid. Columns are locations. Take the largest absolute r per row, then the smallest of those five values. This highlights relationships that remain weak across transects. This is our exploratory reading of table 1. We did not repeat the survey or dimension estimates. Five domains cannot establish a general threshold. A new candidate would require independent maps, dating and fieldwork."),
      links:[source("ramisch","Ramisch et al. · 2012"),source("table",t("Tabelle 1 · Abb. 9","Table 1 · Fig. 9")),source("harbour","Alexanian & Arnold · 4")]
    },
    lilien:{
      title:t("Wie sieht echte Wiederholung über mehrere Größenstufen aus?","What does repetition across scales look like?"),
      controls:[[t("Oberste Reihe","Top tier"),t("Vier Motive","Four motifs"),t("Acht Motive","Eight motifs")]],
      note:t("Ein Tonmodell im Metropolitan Museum zeigt ähnliche Blütenformen. Die Zahlen im Bild stammen aus Monniers Beschreibung verschiedener Säulentypen. Eine allgemeine Fraktaltheorie der Pyramidenbauer lässt sich daraus nicht ableiten.",
      "A terracotta model at The Met shows similar flowers. The counts in this diagram come from Monnier’s account of different capital types. They give no evidence of a general fractal theory among the pyramid builders."),
      method:t("Die Anzahl verdoppelt sich in jeder Reihe. Entscheidend für die Selbstähnlichkeit ist, dass auch das Motiv in kleinerem Maßstab wiederkehrt. Eine bloße Verdopplung von Zahlen genügt dafür nicht. Moderne Forschende haben außerdem die Verteilung der Gräber in Abydos und die Linien in 28 Umzeichnungen von Reliefs mit unterschiedlich feinen Rastern untersucht. Solche Analysen messen die Verteilung von Details über Maßstäbe. Sie verraten uns nicht, mit welcher Absicht die Werke entstanden.",
      "Each tier doubles the count. What makes it self-similar is the return of the motif at a smaller scale. Doubling a number alone is insufficient. Modern researchers have also examined grave locations at Abydos and line drawings of 28 reliefs using grids of different sizes. These analyses measure detail across scales. They do not establish the makers’ intentions."),
      links:[source("met","The Met · 29.2.1"),source("monnier","Monnier · " + t("Anm. 32–34","notes 32–34")),source("abydos","Muñoz Herrera · Abydos"),source("reliefs","Robkin · 2012")]
    }
  };
}
export function renderFractals(i,base=""){
  const t=tr(i),pages=stations(i);
  return `<section id="fraktale" class="ak-unit fx-lab">
  <small>${t("Fraktale · Ägypten","Fractals · Egypt")}</small>
  <h2>${t("Steckt im Kleinen <em>dieselbe Form?</em>","Does the same shape <em>reappear at smaller scales?</em>")}</h2>
  <p>${t("Vergleiche Pyramiden, Kammern und den Steinsarg von Cheops. In Dahschur prüfen wir Muster im Gelände. Bei den Lilien kehrt eine Blüte in mehreren Größen wieder.",
    "Compare pyramids, chambers and Khufu’s stone coffer. Look for patterns in the terrain at Dahshur, then see how a lily motif repeats at several scales.")}</p>
  <nav class="fx-index" aria-label="${t("Maßstäbe vergleichen","Compare scales")}">${cases.map(([key,de,en])=>
    `<a href="#fraktale-${key}">${t(de,en)}</a>`).join("")}</nav>
  ${cases.map(([key])=>{
    const a=pages[key];
    return `<article id="fraktale-${key}" data-fx="${key}">
      <h3>${a.title}</h3>
      <div class="fx-controls" hidden>${a.controls.map(([name,...options],j)=>
        `<div role="group" aria-label="${name}">${options.map((option,k)=>`<button type="button" data-choice="${j}" value="${k}" aria-pressed="${k===0}">${option}</button>`).join("")}</div>`).join("")}</div>
      <div class="fx-stage" aria-live="polite" aria-atomic="true">${stage(i,key)}</div>
      <p>${a.note}</p>
      ${key==="sarg"?`<a data-visit href="${base}research/zawyet/viewer.html?lang=${i?"en":"de"}#wanne">${t("Die Granitwanne von Zawyet in 3D ansehen","Explore the Zawyet granite vat in 3D")} →</a>`:""}
      <details><summary>${t("Rechenweg und Grenzen","Method and limits")}</summary><div>${a.method}</div></details>
      <div class="fx-refs">${a.links.join(" ")}</div>
    </article>`;
  }).join("")}
  <div class="fx-end"><small>${t("Offene Frage · Gemeinsame Maße sind noch kein Beleg für einen fraktalen Bauplan.",
    "Open question · Shared measurements alone do not establish a fractal design.")}</small>
    <a data-fx-json href="${base}research/giza-scales.v1.json" download>${t("Alle Ausgangswerte","All inputs")} ↓ JSON</a></div>
  </section>`;
}

// Every article is present without scripts. Only known internal fragments
// select a view. Keep the controls stable while the diagram changes.
export function mountFractals(root,i){
  const area=root.querySelector("#fraktale");
  if(!area)return;
  const items=[...area.querySelectorAll("[data-fx]")];
  const links=[...area.querySelectorAll(".fx-index a")];
  for(const item of items){
    const controls=item.querySelector(".fx-controls");
    controls.hidden=false;
    const state=[0,0];
    controls.onclick=e=>{
      const btn=e.target.closest("button");
      if(!btn)return;
      const group=Number(btn.dataset.choice);
      state[group]=Number(btn.value);
      for(const b of btn.parentElement.querySelectorAll("button"))b.setAttribute("aria-pressed",String(b===btn));
      item.querySelector(".fx-stage").innerHTML=stage(i,item.dataset.fx,...state);
    };
  }
  function show(k){
    items.forEach((item,j)=>{
      item.hidden=k!==j;
      if(j===k)links[j].setAttribute("aria-current","location");
      else links[j].removeAttribute("aria-current");
    });
  }
  const sync=()=>{
    const k=links.findIndex(a=>a.hash===location.hash);
    if(k>=0)show(k);
    else if(location.hash==="#fraktale")show(0);
  };
  links.forEach((a,k)=>a.onclick=e=>{
    if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||e.button)return;
    e.preventDefault();
    show(k);
    if(location.hash!==a.hash){
      history.replaceState(history.state,"",a.hash);
      for(const link of document.querySelectorAll(".vera-languages a"))link.hash=a.hash;
    }
  });
  show(0);
  sync();
  window.addEventListener("hashchange",sync);
  return ()=>window.removeEventListener("hashchange",sync);
}
