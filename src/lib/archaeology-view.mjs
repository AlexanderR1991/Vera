import {renderSky,mountSky} from "./giza-sky-view.mjs";
import {renderGiza} from "./giza-view.mjs";
import {mountGiza} from "./giza-tools.mjs";
import {finds,bridges,matchingPairs,seked,corridor,weights} from "./archaeology.mjs";

function num(i,n,k=2){return n.toFixed(k).replace(".",i?".":",")}

function diff(i,n,k=2){return (n>0?"+":"")+num(i,n,k)+" %"}

function giza(i,n){
 const {a,h,s,p,g,angle,ep,eg}=seked(n),r=a/2, L=186-r,R=186+r;
 const f=(v,d=2)=>num(i,v,d), PI=Math.PI, PHI=(1+Math.sqrt(5))/2;
 const Ls=i?"cubits":"Ellen",u=i?"P":"U";
 const delta=8*a-2*PI*h;
 const line=(x,y,x2,y2,c,w=1)=>`<path d="M${x} ${y}L${x2} ${y2}" stroke="${c}" stroke-width="${w}"/>`;
 const contour=Array.from({length:27},(_,j)=>{
   const f=(j+1)/28;
   return line(186-f*r,36+140*f,186+f*r,36+140*f,"#fbca782b");
 }).join("");
 const data=[[i?"Perimeter":"Umfang",u+" / (2h)",p,PI,"π",ep],[i?"Slant height":"Seitenhöhe","s / a",g,PHI,"φ",eg]];
 return `<div class="geo">
 <svg viewBox="0 0 372 238" role="img" aria-label="${i?"Section through opposite side midpoints":"Schnitt durch gegenüberliegende Seitenmitten"}">
 <defs>
 <linearGradient id="kh-g" x2="1" y2="1"><stop stop-color="#f8be74" stop-opacity=".5"/><stop offset="1" stop-color="#c7803e" stop-opacity=".06"/></linearGradient>
 <pattern id="grid-k" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0 14V0H14" stroke="#709eb41c" fill="none"/></pattern>
 </defs>
 <rect width="372" height="238" fill="url(#grid-k)"/>
 <path d="M76 176L186 36 296 176Z" fill="none" stroke="#e0e4e6" stroke-dasharray="2 4" opacity=".58"/>
 <path d="M${L} 176L186 36V176Z" fill="url(#kh-g)"/><path d="M186 36L${R} 176H186Z" fill="#80bfe827"/>
 ${contour}
 <path d="M${L} 176L186 36 ${R} 176Z" stroke="#f8cb8f" stroke-width="1.45" fill="none"/>
 ${line(186,36,186,176,"#9be9e4",1.3)}${line(186,176,R,176,"#9be9e4",2)}
 <path d="M186 166h10v10M${R-32} 176A32 32 0 0 1 ${R-32*a/s} ${176-32*h/s}" stroke="#a2e3e3" fill="none"/>
 <circle cx="186" cy="36" r="3" fill="#ffe1ae"/>
 <g font-size="12" font-family="monospace" text-anchor="middle" fill="#f3d09a">
 <text x="186" y="21">${f(angle)}°</text>
 <text x="${181-r/2}" y="97" transform="rotate(${-angle} ${181-r/2} 97)">s = ${f(s,1)}</text>
 <text x="199" y="131" transform="rotate(-90 199 131)" fill="#a6e8e4">h = 280</text>
 <text x="${186+r/2}" y="194" fill="#a6e8e4">a = ${a}</text>
 <path d="M${L} 202v8m0-4H${R}m0-4v8" stroke="#f4d0a6" opacity=".65"/>
 <text x="186" y="225">2a = ${2*a} ${Ls}</text></g></svg>
 <div class="geo-stats">${data.map(([label,form,v,ref,k,e])=>`<div>
 <small>${label} · ${form}</small><strong>${f(v,6)}</strong>
 <span>${k} ≈ ${f(ref,6)}</span> <b>${diff(i,e,4)}</b>
 </div>`).join("")}</div></div>
 <div class="read"><b>${n} ${i?"fingers":"Finger"} · ${f(n/4,2)} ${i?"palms":"Handbreit"}</b> <span>${u} = ${8*a} ${Ls}</span></div>
 <div class="ruler">${[[u,8*a],["2πh",2*PI*h]].map(([k,v])=>`<div><span>${k}</span><b style="width:${100*v/2560}%"></b><span>${f(v,2)}</span></div>`).join("")}</div>
 <p>${i?"Wrap a cord around the base. Make a circle whose radius equals the pyramid’s height. The cord is":"Leg eine Schnur um die Basis. Zeichne einen Kreis mit der Pyramidenhöhe als Radius. Der Unterschied zwischen Schnur und Kreisumfang beträgt"} <strong>${f(Math.abs(delta),3)} ${Ls}</strong>${i?(delta>0?" too long.":" too short."):(delta>0?". So viel Schnur bleibt übrig.":". So viel Schnur fehlt.")}</p>`;
}

function angleView(i,alpha){
 const ok=corridor(alpha),x=n=>177+n*14;
 return `<svg viewBox="0 0 358 135" role="img" aria-label="${i?"Slope compared to published ranges":"Neigung und publizierte Bereiche"}">
 <g font-family="monospace" font-size="11.5" fill="#dbeaf2">
 ${[[-1.8,1.2,"Nagoya"],[-6.6,5.3,"CEA"]].map(([l,r,k],j)=>`<text x="8" y="${16+45*j}">${k}  ${num(i,l,1)}° … ${num(i,r,1)}°</text><rect x="${x(l)}" y="${24+45*j}" width="${14*(r-l)}" height="7" rx="3" fill="${ok[j]?"#8bdfcd":"#899caf"}"/>`).join("")}
 <path d="M37 99h280" stroke="#8da7b7"/>${[-10,-5,0,5,10].map(v=>`<text x="${x(v)}" text-anchor="middle" y="118">${v}°</text>`).join("")}
 <path d="M${x(alpha)} 21v83" stroke="#ffba66" stroke-width="2"/></g></svg>
 <div class="read"><b>α = ${num(i,alpha,1)}°</b>${i?"Inside the ranges":"Innerhalb der Bereiche"} · ${ok.filter(Boolean).length}/2</div>`;
}

function weightView(i,c){
 const m=weights(c);
 return `<div class="read"><b>${c} × ${num(i,m.unit)} g</b>${i?"Prediction":"Vorhersage"} · ${num(i,m.target)} g</div>
 ${m.series.map(r=>`<p>${r.name} · n = ${r.count}<br/><b>${num(i,r.observed)} g</b>　${diff(i,r.error)}</p><div class="weigh"><span style="width:${r.observed*80/m.target}%"></span></div>`).join("")}`;
}

function esc(x){
 return String(x).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
}

function ref(url,label){return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`}

function item(id){return finds.find(f=>f.id===id)}

function cite(id){const f=item(id);return ref(f.url,f.credit)}

function pairMap(i,selected){
 const color=["#ffd294","#97e7de"],X=x=>2*x+360,Y=y=>168-y*2;
 const land=["-168,65 -153,72 -124,70 -96,74 -85,64 -92,55 -80,52 -69,63 -52,48 -70,42 -82,23 -88,30 -97,29 -92,18 -80,9 -88,12 -104,20 -124,45 -125,53 -150,61 -166,55","-81,9 -63,11 -48,1 -35,-6 -42,-22 -54,-31 -65,-55 -74,-48 -71,-21 -81,-6","-54,60 -68,79 -24,83 -19,70","-17,15 -8,33 11,37 33,31 44,12 51,12 43,-6 38,-18 30,-34 19,-35 12,-15 8,4 -3,5","-9,36 -9,44 1,47 12,55 5,60 26,72 41,67 59,70 96,77 127,72 172,67 158,59 140,49 130,42 120,39 122,29 109,20 106,9 98,16 91,22 79,8 68,24 58,26 44,12 35,31 29,40 22,38 15,45 10,43 5,42","112,-22 125,-14 136,-16 143,-11 153,-27 148,-38 134,-33 116,-35","-7,50 -3,59 2,51","130,31 143,44 141,35","94,5 108,-6 125,-8 108,-8","145,-40 149,-41 147,-44","47,-13 50,-18 45,-26","166,-47 178,-36 173,-42"];
 const xy=k=>{const [x,y]=k.split(",").map(Number);return X(x)+","+Y(y)};
 const [a,b]=selected.map(item);
 return `<svg viewBox="0 0 720 296" aria-hidden="true">
 <defs><pattern id="a-meridian" width="60" height="60" y="48" patternUnits="userSpaceOnUse"><path d="M60 0H0V60" fill="none" stroke="#9ccbe125"/></pattern></defs>
 <rect width="720" height="296" fill="#081820"/><rect width="720" height="296" fill="url(#a-meridian)"/>
 <g fill="#183443" stroke="#365766">${land.map(d=>`<polygon points="${d.split(" ").map(xy).join(" ")}"/>`).join("")}</g>
 <path d="M0 168H720" stroke="#80b3c5" opacity=".44" stroke-dasharray="2 5"/>
 ${finds.map(f=>`<circle cx="${X(f.x)}" cy="${Y(f.y)}" r="3" fill="#87baca"/>`).join("")}
 ${[a,b].map((p,j)=>{
   const x=X(p.x),y=Y(p.y),dx=(x>570?-1:x<120?1:j?1:-1)*36,dy=(y<90?1:-1)*35;
   const label=p.name[i].split(" · ")[0];
   return `<g stroke="${color[j]}" fill="none"><circle cx="${x}" cy="${y}" r="9"/><circle cx="${x}" cy="${y}" r="4" fill="${color[j]}"/><path d="M${x} ${y}l${dx} ${dy}"/></g><text x="${Math.min(613,Math.max(98,x+dx))}" y="${y+dy+(dy<0?-5:17)}" fill="${color[j]}" text-anchor="middle" font-family="monospace" font-size="16" stroke="#061820" stroke-width="4" paint-order="stroke">${esc(label)}</text>`;
 }).join("")}</svg>`;
}

function comparison(i,selected){
 const t=(de,en)=>i?en:de;
 return `${pairMap(i,selected)}<div class="archive-grid">${selected.map(id=>{
 const f=item(id);
 return `<article><small>${esc(f.kind[i])} · ${esc(f.date[i])}</small><h4>${esc(f.name[i])}</h4><p>${esc(f.text[i])}</p>${cite(id)}</article>`;
 }).join("")}</div><small>${t("Schematische Karte. Punkte markieren Regionen, auch bei unbekanntem Fundort. Die Farben unterscheiden die beiden Beispiele.","Schematic map. Dots mark regions even when the findspot is unknown. Colours distinguish the two examples.")}</small>`;
}

function tetra(i,deg){
 const a=deg*Math.PI/180, ca=Math.cos(a),sa=Math.sin(a);
 const project=([x,y,z])=>[96+43*x,91+43*(y*ca-z*sa),y*sa+z*ca];
 const dots=[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]].map(project);
 const pt=(d,j)=>`<g transform="translate(${d[0]} ${d[1]})"><circle r="13" fill="${j?"#875db7":"#243f55"}" stroke="${j?"#eed3fa":"#9de2ed"}"/><text y="4" font-size="12" text-anchor="middle" fill="#fff">${j?"Si":"O"}</text></g>`;
 const path=(p,q,stroke)=>`<path d="M${p[0]} ${p[1]}L${q[0]} ${q[1]}" stroke="${stroke}"/>`;
 return `<svg viewBox="0 0 384 188" role="img" aria-label="${i?"Silicate tetrahedron and square pyramid":"Silikattetraeder und quadratische Pyramide"}">
 ${dots.map((p,j)=>path(p,[96,91],"#b988ed")+dots.slice(j+1).map(q=>path(p,q,"#49677b")).join("")).join("")}
 ${dots.concat([[96,91,0]]).sort((a,b)=>a[2]-b[2]).map(p=>pt(p,p[2]===0&&p[0]===96)).join("")}
 <path d="M223 129L273 99 359 124 308 158Z M223 129L290 31 359 124M290 31L308 158" stroke="#f6c780" stroke-width="1.2" fill="#c8996333"/><path d="M290 31L273 99" stroke="#f6c780" stroke-dasharray="3 4"/>
 ${[[223,129],[273,99],[359,124],[308,158],[290,31]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="#ffdb9a"/>`).join("")}
 <g text-anchor="middle" font-size="12" font-family="monospace" fill="#e1d8ce"><text x="96" y="183">4 ${i?"vertices":"Ecken"}</text><text x="290" y="183">5 ${i?"vertices":"Ecken"}</text></g></svg>`;
}

function opening(i,base){
 const t=(de,en)=>i?en:de;
 return `<header class="ak-horizon">
 <canvas aria-hidden="true" data-desert></canvas>
 <div><small>${t("Archäologie · Gizeh","Archaeology · Giza")}</small>
 <h2>${t("Was passt hier<br><em>nicht zusammen?</em>","What doesn’t<br><em>add up?</em>")}</h2>
 <p>${t("Ein Schacht zeigt fast auf Orion. Ein Radarbild hat zwei Tiefen. Wir gehen jeder Spur bis zur Quelle nach.","A shaft points close to Orion. One radar image has two depths. Follow each clue to its source.")}</p></div>
 <span>${t("Illustration · Ansicht wechseln","Illustration · Change view")} <button type="button" data-scene>☾ ${t("Nacht","Night")}</button></span></header>
 <nav class="ak-index" aria-label="${t("Stationen","Chapters")}">${[["sternhimmel",t("Sternhimmel","Night sky")],["spuren",t("Gegenproben","Cross-checks")],["befunde",t("Befunde","Evidence")],["gizeh",t("Mathematik","Maths")],["stimmen",t("Stimmen","Voices")],["welt",t("Weltatlas","World atlas")],["thesen",t("Wilde Thesen","Wild ideas")],["fragen",t("Fragen","Questions")]].map(([k,v],j)=>`<a href="#${k}"><small>0${j+1}</small> ${v}</a>`).join("")}</nav>
 ${renderSky(i,base)}
 ${renderGiza(i,base)}
 <section id="gizeh" class="ak-unit">
 <small>04　/　${t("Die Mathematik von Gizeh","The mathematics of Giza")}</small>
 <h2>${t("Ein Fingerbreit bis π.","One finger from π.")}</h2>
 <p class="lead">${t("Stell dir vor, du baust die Cheopspyramide. Mit jeder Elle Höhe rückst du die Außenkante um fünfeinhalb Handbreit nach innen. Dieser eine Handgriff bringt dich erstaunlich nah an zwei berühmte Zahlen.","Imagine building Khufu’s pyramid. For every cubit of height you move the edge inward by five and a half palms. This single operation brings you remarkably close to two famous numbers.")}</p>
 <div class="ak-plate">
 <small>${t("Mittelschnitt · Modell mit 280 Ellen Höhe","Central section · model with a height of 280 cubits")}</small>
 <div data-geometry aria-live="polite">${giza(i,22)}</div>
 <label for="seked">${t("Rücksprung pro Elle · Seked","Horizontal run per cubit · seked")}</label>
 <input id="seked" type="range" min="16" max="32" step="1" value="22"/>
 <div class="ak-choices">${[21,22,23].map(n=>`<button type="button" data-finger="${n}" aria-pressed="${n===22}">${n} ${n===22?t("· Cheops","· Khufu"):t("Finger","fingers")}</button>`).join("")}</div></div>
 <h3>${t("Zwei Treffer. Wie viele Entscheidungen?","Two matches. How many decisions?")}</h3>
 <p>${t("Die Höhe h und die halbe Grundseite a bilden einen rechten Winkel. Die Seitenhöhe s läuft von der Spitze zur Mitte einer Basiskante. Damit steht sie bereits fest. Die Annäherungen an π und φ hängen also voneinander ab.","The height h and the half-base a meet at a right angle. The slant height s runs from the apex to the midpoint of a base edge. Its length is already fixed. The approximations to π and φ therefore depend on each other.")}</p>
 <div class="ak-equation">${t("U","P")} = 8a　　 s² = h² + a²<br>p = 4a/h　　 (s/a)² = 1 + (4/p)²</div>
 <p>${t("Für a = 220 und h = 280 wird p exakt 22/7 und s/a exakt √317/11. Beide Abweichungen liegen unter 0,05 %. Bei einem Finger weniger oder mehr verschwindet die doppelte Nähe. Selbst eine perfekte Annäherung würde noch offenlassen, was die Baumeister beabsichtigten.","For a = 220 and h = 280, p is exactly 22/7 and s/a exactly √317/11. Both errors fall below 0.05%. Move one finger either way and the double match vanishes. Even a perfect match would leave the builders’ intent open.")}</p>
 <details><summary>${t("Woher stammen die Maße?","Where do the dimensions come from?")}</summary>
 <p>${t("440 und 280 Ellen sind rekonstruierte Sollmaße. Die gestrichelte Kontur zeigt dieses Ausgangsmodell. Eine Elle hat sieben Handbreit zu je vier Fingern. Die überlieferten Seked-Aufgaben stammen aus späterer Zeit. Für Cheops fehlt uns die entsprechende Bauanweisung.","440 and 280 cubits are reconstructed nominal dimensions. The dashed outline marks this baseline. A cubit contains seven palms of four fingers each. Surviving seked problems are later. We lack a corresponding building instruction from Khufu’s reign.")}</p>
 ${cite("giza")}　${ref("https://www.ucl.ac.uk/museums-static/digitalegypt/pyramids/angle.html","UCL · Seked")}</details>
 <div class="ak-aside"><svg viewBox="0 0 145 145" aria-hidden="true"><circle cx="72" cy="72" r="68" fill="#604534" stroke="#997655"/><path d="M72 12L132 72 72 132 12 72Z M12 72H132 M72 12V132" stroke="#efc49a" stroke-width="1.5" fill="#3c3028"/><text x="72" y="64" text-anchor="middle" fill="#ffe1b7" font-size="12">1 24 51 10</text></svg>
 <div><small>${t("Gegenprobe · Babylonien","Cross-check · Babylonia")}</small>
 <h3>${t("Hier steht die Zahl auf Ton.","Here the number is on clay.")}</h3>
 <p>${t("Auf YBC 7289 steht im Quadrat eine Folge von vier Zahlengruppen. Lies sie zur Basis 60.","On YBC 7289 four groups of digits sit inside a square. Read them in base sixty.")}</p>
 <div class="ak-equation">1 + 24/60 + 51/60² + 10/60³<br>≈ ${num(i,1+24/60+51/3600+10/216000,9)}</div>
 <p>${t("Nur rund 0,0000006 fehlen zu √2. Die Skizze zeigt die Lesung vereinfacht. Der Rechenweg bleibt offen.","It is only about 0.0000006 short of √2. The sketch simplifies the reading. The procedure remains open.")}</p>${cite("ybc")}</div></div></section>`;
}

function voices(i){
 const t=(de,en)=>i?en:de;
 return `<section id="stimmen" class="ak-unit">
 <small>05　/　${t("Was Menschen uns hinterließen","What people left us")}</small>
 <h2>${t("„… die darüber reden <em>und nachforschen werden“</em>","“... those who will speak of it <em>and investigate it”</em>")}</h2>
 <p class="lead">${t("Hatschepsut stellt sich vor, dass Menschen in ferner Zukunft vor ihrem Obelisken in Karnak stehen und Fragen stellen. Mit diesem Satz sind wir tatsächlich gemeint.","Hatshepsut imagines people in a distant future standing before her obelisk at Karnak and asking questions. Here we really are among the intended readers.")}</p>
 <small>${t("15. Jh. v. Chr. · Auszug nach J. Assmann","15th century BCE · our rendering after J. Assmann")}</small>　${cite("karnak")}
 <div class="ak-voices"><article>
 <small>${t("Zur Zeit des Cheops · Arbeitsalltag","Khufu’s reign · daily work")}</small><h3>${t("Ein Tag auf dem Wasser","A day on the water")}</h3>
 <p>${t("Tag 26. Merers Mannschaft bricht mit Stein aus Tura auf und übernachtet bei Sche-Chufu. Tag 27. Die Fahrt geht nach Achet-Chufu, dem „Horizont des Cheops“. So lässt sich ein Teil des Transportwegs aus seinem Tagebuch lesen.","Day 26. Merer’s crew leaves Tura with stone and spends the night at She-Khufu. Day 27. They sail towards Akhet-Khufu, the Horizon of Khufu. His log lets us follow one leg of a supply route.")}</p>${cite("merer")}</article>
 <article><small>${t("Später · Pepi I. · Sakkara","Later · Pepi I · Saqqara")}</small>
 <h3>${t("Mit Orion","With Orion")}</h3>
 <span class="ak-glyphs" aria-hidden="true">𓎛𓈖𓂝　𓋴𓎛𓃃𓇼</span>
 <p><b>ḥnꜥ</b> · ${t("mit","with")}　<b>S(ꜣ)ḥ</b> · Orion</p>
 <p>${t("Sinngemäß steigt der angesprochene König mit Orion im Osten hinauf und im Westen hinab. Die Zeichenfolge ist für die Anzeige neu gesetzt. Dieser Spruch steht in der Pyramide Pepis I. in Sakkara, Generationen nach Cheops.","In paraphrase, the king rises with Orion in the east and descends in the west. The glyphs are recomposed for display. This utterance occurs in Pepi I’s pyramid at Saqqara, generations after Khufu.")}</p>
 ${ref("https://thesaurus-linguae-aegyptiae.de/text/QSZ4TXYGKJBQBBZ4V6MZEVDFG4/sentences","TLA · PT 442 §821b–c")}</article>
 <article><small>${t("Mesopotamien · ca. 1930 v. Chr.","Mesopotamia · c. 1930 BCE")}</small><h3>${t("Eine Nachricht in der Mauer","A message in the wall")}</h3><p>${esc(item("cone").text[i])}</p>${cite("cone")}</article></div>
 <p>${t("Drei ganz verschiedene Wünsche lassen sich erkennen. Die Lieferung soll ankommen, der König am Himmel weiterleben und ein Name in Erinnerung bleiben. Für eine gemeinsame Botschaft aller Kulturen reicht das Material nicht.","Different aims emerge. A shipment should arrive, a king should live on in the sky and a name should be remembered. This evidence cannot establish one message shared by all cultures.")}</p></section>`;
}

function world(i,link){
 const t=(de,en)=>i?en:de;
 const topics={sensorik:t("Zeit & Sensorik","Time & sensing"),klima:t("Klima & Umwelt","Climate & environment"),energie:t("Energie & Fertigung","Energy & manufacturing"),mobilitaet:t("Mobilität & Zugang","Mobility & access"),logik:t("Logik & Entscheidungen","Logic & decisions"),kultur:t("Sprache & Kultur","Language & culture")};
 const tags={mass:["Maß","measure"],proportion:["Proportion","proportion"],quadrat:["Quadrat","square"],bau:["Bau","building"],norm:["Norm","standard"],schrift:["Schrift","writing"],klang:["Klang","sound"],achse:["Achse","axis"],sonne:["Sonne","Sun"],kalender:["Kalender","calendar"],wasser:["Wasser","water"],fang:["Fischfang","fishing"],zyklus:["Zyklus","cycle"],transport:["Transport","transport"],zeit:["Zeit","time"],linien:["Linien","lines"],fragment:["Fragment","fragment"],zeichen:["Zeichen","mark"]};
 const pairs=matchingPairs(), names=ids=>ids.map(k=>esc(item(k).name[i].split(" · ")[0])).join(" × ");
 const keywords=ids=>ids.map(k=>tags[k][i]).join(" · ");
 const first=bridges[0];
 return `<section id="welt" class="ak-unit"><small>06　/　${t("Vergleichende Archäologie","Comparative archaeology")}</small>
 <h2>${t("Was hat Peru mit <em>Stonehenge</em> zu tun?","What links Peru to <em>Stonehenge?</em>")}</h2>
 <p class="lead">${t("Die Sonne wandert für alle Menschen über den Himmel. Aus derselben Beobachtung entstehen ganz verschiedene Instrumente. Wähle ein Paar und prüfe, wo der Vergleich trägt.","We all see the Sun move across the sky. The same observation gives rise to different instruments. Choose a pair and test where the comparison holds.")}</p>
 <div class="ak-choices">${bridges.map((b,k)=>`<button data-compare="${b.topic}" type="button" aria-pressed="${!k}">${names([b.left,b.right])}</button>`).join("")}</div>
 <div data-map aria-live="polite">${comparison(i,[first.left,first.right])}</div>
 <div class="ak-pairs">${bridges.map((b,k)=>`<article id="pair-${b.topic}" data-pair="${b.topic}"><small>${topics[b.topic]} · ${names([b.left,b.right])}</small>
 <h3>${esc(b.q[i])}</h3><p>${esc(b.test[i])}</p>
 <a href="${esc(link(b.topic,"querfrage"))}">${topics[b.topic]} →</a></article>`).join("")}</div>
 <details><summary>${t("Wie hat Vera die Paare gefunden?","How did Vera find the pairs?")}</summary>
 <p>${t("Die Recherchen liefen parallel. Wir haben die Funde von Hand verschlagwortet. Der Code prüft jedes mögliche Paar und zeigt alle mit mindestens zwei gemeinsamen Merkmalen. Aus diesen Vorschlägen haben wir sechs Fragen entwickelt.","The searches ran in parallel. We tagged the finds by hand. The code checks every possible pair, retaining all with at least two shared features. We developed six questions from these candidates.")}</p>
 <div class="ak-equation">${finds.length} ${t("Einträge","records")} → ${finds.length*(finds.length-1)/2} ${t("Paare","pairs")} → ${pairs.length} ${t("Treffer","matches")}</div>
 ${pairs.map(p=>`<p><b>${names(p.ids)}</b><br>${keywords(p.same)}</p>`).join("")}
 <p>${t("Blombos bleibt hier ohne Partner. Das sagt mehr über unsere Auswahl als über den Fund. Ähnliche Lösungen entstehen unabhängig. Für einen Austausch bräuchten wir datierbare Zwischenstationen und einen möglichen Übertragungsweg.","Blombos has no partner here. That says more about our sample than the find. Similar solutions can arise independently. Exchange would require dated intermediaries and a plausible route.")}</p></details>
 <details><summary>${t("Fundregister und Quellen","Register and sources")} · ${finds.length}</summary>
 ${finds.map(f=>`<article id="find-${f.id}"><small>${esc(f.date[i])} · ${keywords(f.tags)}</small><h3>${esc(f.name[i])}</h3><p>${esc(f.text[i])}</p>${cite(f.id)}</article>`).join("")}</details>
 <div class="ak-plate" id="indus"><small>${t("Ein Versuch im Industal","An Indus experiment")} · R22</small>
 <h3>${t("Wie schwer ist die nächste Stufe?","What does the next step weigh?")}</h3><p>${t("Teile die vier leichtesten hier gewählten Klassenmittel aus Harappa durch 1, 2, 4 und 8. Der Median der vier Ergebnisse wird unser Grundgewicht. Prüfe, wie gut es die nächsten drei Zweierpotenzen trifft.","Divide the first four selected Harappa means by 1, 2, 4 and 8. The median of these results becomes our base weight. Test it against the next three powers of two.")}</p>
 <div class="ak-choices">${[16,32,64].map(c=>`<button type="button" data-weight="${c}" aria-pressed="${c===64}">× ${c}</button>`).join("")}</div><div data-weigh aria-live="polite">${weightView(i,64)}</div>
 <p>${t("Der Strich markiert die Vorhersage. Die Balken zeigen publizierte Mittelwerte. Die Klassen stehen schon in der Tabelle, auch andere Verhältnisse kommen vor.","The line marks the prediction. Bars show published means. The original table already groups the objects and contains other ratios too.")}</p>
 <details><summary>${t("Messreihe ansehen","View series")}</summary>
 <table><thead><tr><th>×</th><th>Harappa · g (n)</th><th>Mohenjo-Daro · g (n)</th></tr></thead><tbody>${[1,2,4,8,16,32,64].map((k,j)=>`<tr><th>${k}</th>${weights().series.map(r=>`<td>${num(i,r.g[j])} (${r.n[j]})</td>`).join("")}</tr>`).join("")}</tbody></table>
 ${cite("harappa")}</details></div></section>`;
}

function theories(i){
 const t=(de,en)=>i?en:de;
 return `<section id="thesen" class="ak-unit">
 <small>07　/　${t("Hypothesen und Gegenproben","Hypotheses and checks")}</small>
 <h2>${t("Und wenn es doch <em>eine Startrampe war?</em>","What if it really was <em>a launch ramp?</em>")}</h2>
 <p class="lead">${t("Teti findet seinen Sitz im goldenen Schiff des Re leer vor. Das Motiv der Himmelsreise ist alt. Die Idee einer goldenen Raumkapsel auf der Spitze von Cheops ist eine moderne Lesart. Was müsste sich im Stein zeigen?","Teti finds his seat empty in the golden ship of Re. The motif of a celestial journey is ancient. A golden space capsule atop Khufu’s pyramid is a modern reading. What would we expect in the stone?")}</p>
 ${ref("https://oraec.github.io/corpus/oraec1661-17.html","Teti · PT 359")}　${ref("https://egymonuments.gov.eg/en/monuments/the-great-pyramid/",t("Ägyptische Antikenverwaltung","Egyptian antiquities ministry"))}
 <div class="ak-plate" id="korridor"><small>R20 · ScanPyramids</small><h3>${t("Wie steil dürfte der Nordkorridor sein?","How steep could the north corridor be?")}</h3>
 <p>${t("Wir prüfen eine enge Variante der Idee. Angenommen, die Längsachse dieses Hohlraums wäre die Rampe. Lege ihre Neigung fest und vergleiche sie mit zwei Auswertungen von Myonenmessungen.","Test one narrow version of the idea. Suppose the long axis of this cavity was the ramp. Choose its inclination and compare it with two analyses of muon data.")}</p>
 <div data-angle aria-live="polite">${angleView(i,5)}</div><label for="alpha">${t("Angenommene Neigung in Grad","Proposed slope in degrees")}</label>
 <input id="alpha" type="range" min="-10" max="10" step=".1" value="5">
 <p>${t("Eine annähernd waagerechte Achse passt zu beiden Angaben. Bei +10° verfehlt das Modell beide veröffentlichten Fehlerbereiche. Ein Treffer belegt keine Funktion. Die Messung erfasst weder eine Kapsel noch den einstigen Abschluss der Pyramide.","A roughly horizontal axis fits both estimates. At +10° the model misses both reported uncertainty ranges. Agreement does not establish a function. Neither the capsule nor the original apex is measured here.")}</p>
 ${ref("https://www.nature.com/articles/s41467-023-36351-0","Nature Communications · 2023 · Table 1")}</div>
 <details open><summary>${t("Silizium · Das Quadrat im Tetraeder","Silicon · The square in a tetrahedron")}</summary>
 <p>${t("Das Bild mit vier Sauerstoffatomen enthält eine echte geometrische Überraschung. Ein regelmäßiger Tetraeder sieht aus einer bestimmten Richtung wie ein Quadrat aus. Dreh ihn und beobachte, was aus den Ecken wird.","The image with four oxygen atoms holds a real geometric surprise. From one direction a regular tetrahedron looks like a square. Rotate it to see what happens to the corners.")}</p>
 <div data-tetra>${tetra(i,0)}</div><label for="turn-si">${t("Tetraeder drehen","Rotate the tetrahedron")}</label><input id="turn-si" type="range" min="0" max="90" value="0">
 <p>${t("Silizium sitzt im Inneren. Für ein isoliertes [SiO₄]⁴⁻ ergibt die formale Rechnung +4 + 4 × (−2) = −4. Der ideale O–Si–O-Winkel beträgt arccos(−⅓) ≈ 109,47°. In Quarz teilen sich benachbarte Tetraeder Sauerstoff. Daraus ergibt sich SiO₂.","Silicon sits inside. For an isolated [SiO₄]⁴⁻ the formal sum is +4 + 4 × (−2) = −4. Its ideal O–Si–O angle is arccos(−⅓) ≈ 109.47°. In quartz adjacent tetrahedra share oxygen, giving SiO₂.")}</p>
 <p>${t("Die Cheopspyramide hat fünf Ecken und besteht überwiegend aus Kalkstein. Eine absichtliche Siliziumbotschaft würde eine unabhängige Spur brauchen, etwa eine zeitgenössische Darstellung mit eindeutig zugeordneten Stoffen.","Khufu’s pyramid has five vertices and consists primarily of limestone. An intentional silicon message would need an independent clue such as a contemporary diagram that unambiguously identifies the substances.")}</p>
 ${ref("https://opentextbc.ca/physicalgeology2ed/chapter/2-4-silicate-minerals/","Physical Geology · 2.4")}</details>
 <details><summary>${t("Orion · Drei Sterne, drei Pyramiden","Orion · Three stars, three pyramids")}</summary>
 <p>${t("Die Pyramidentexte verbinden den König mit Orion. Eine eigene Frage ist, ob der Grundriss von Gizeh dessen Gürtel abbildet. Eine astronomische Analyse hält einen Vergleich bei Beobachtung mit bloßem Auge für möglich. Wie viele andere Dreiergruppen passen ebenso gut?","The Pyramid Texts associate the king with Orion. Whether Giza’s plan maps his belt is a separate question. One astronomical analysis finds the comparison compatible with naked-eye observation. How many other triples fit just as well?")}</p>
 <p>${t("Vor der Suche Epoche, Helligkeitsgrenze, erlaubte Drehung und Spiegelung festlegen. Das mittlere Objekt anhand der beiden äußeren vorhersagen und den Abstand zur tatsächlichen Lage für alle Kandidaten messen.","Set epoch, brightness limit and allowed rotations and reflections before searching. Predict the middle point from the two outer ones and measure the residual for every candidate.")}</p>
 <a href="#sternhimmel">${t("Den Gürtel vergleichen","Test the belt")} ↑</a>　${ref("https://arxiv.org/abs/1109.6266","V. Orofino · 2011")}</details>
 <details><summary>${t("Resonanzraum, Wasserbau oder Kraftwerk?","Resonator, hydraulic structure or power plant?")}</summary>
 <p>${t("Stell dir vor, wir hören in der Königskammer einen Ton, der lange nachklingt. Ab wann wäre das ein Hinweis auf eine geplante Funktion? Wir würden vorab eine Frequenz aus den Maßen vorhersagen und die Nachhallzeit mit ähnlich großen Kammern aus demselben Material vergleichen.","Imagine a note lingering in the King’s Chamber. When would that point to an intended function? We would predict a frequency from the dimensions first, then compare decay times in rooms of similar size and material.")}</p>
 <p>${t("Für ein hydraulisches System zeichnen wir Zulauf, Gefälle und Auslass ein. Sind alle drei in derselben Bauphase vorhanden? Ein Wasserstand zur Zeit der Ausgrabung reicht dafür kaum aus.","For a hydraulic system we would trace the inlet, gradient and outlet. Did all three exist in the same phase? A water level recorded during excavation can tell us very little about that.")}</p>
 <p>${t("Für ein Kraftwerk müsste eine konkrete Energiequelle über einen nachvollziehbaren Weg einen Verbraucher versorgen. Welche Spur davon müsste selbst nach dem Ausbau der Technik noch zu finden sein? Für diese drei Nutzungen fehlt uns bisher ein belastbarer Nachweis.","A power plant would need an identifiable energy source and a path to a load. What trace should survive even if the equipment were removed? We have yet to find firm evidence of these three uses.")}</p>
 <div class="gz-next"><a href="#gz-nw9">${t("Ultraschall an der Nordwand","Ultrasound at the north wall")} →</a><a href="#gz-osiris">${t("Wasser im Osiris-Schacht","Water in the Osiris Shaft")} →</a></div></details>
 <details><summary>${t("Was würde für eine unbekannte Hochkultur sprechen?","What would point to an unknown civilisation?")}</summary>
 <p>${t("Welche Funde würde diese Erklärung zusätzlich erwarten lassen? Denk an eine zeitlich passende Werkstatt, Werkzeuge mit zugehörigen Bearbeitungsspuren, Abfall und eine Lieferkette. Lässt sich die ganze Folge unabhängig datieren? Ein ungeklärter Bauabschnitt trägt weder die Behauptung einer verlorenen Hochkultur noch die eines außerirdischen Ursprungs.","What extra finds would this explanation predict? Consider a workshop of the right period, tools matching the marks, waste and a supply chain. Can the whole sequence be dated independently? An unexplained phase of construction alone cannot establish a lost civilisation or an extraterrestrial origin.")}</p>
 <div class="gz-next"><a href="#gz-zeichen">${t("Bauzeichen","Builders’ marks")} →</a><a href="#gz-kohle">${t("Datierung","Dating")} →</a><a href="#gz-merer">${t("Lieferwege","Supply routes")} →</a></div></details>
 <details><summary>${t("Auge und Pyramide · 1776","Eye and pyramid · 1776")}</summary>
 <p>${t("MDCCLXXVI bedeutet 1776. Die Jahreszahl auf dem US-Siegel verweist auf die Unabhängigkeitserklärung. Die unfertige Pyramide steht für Stärke und Dauer, das Auge für Vorsehung. 1782 wurde der Entwurf angenommen. 1776 gründete Adam Weishaupt in Ingolstadt den Illuminatenorden. Aus der Jahresgleichheit folgt keine Urheberschaft.","MDCCLXXVI means 1776. On the US seal this dates the Declaration of Independence. The unfinished pyramid represents strength and duration, the eye Providence. The design was adopted in 1782. In 1776 Adam Weishaupt founded the Bavarian Illuminati in Ingolstadt. A shared year cannot establish authorship.")}</p>
 ${ref("https://diplomacy.state.gov/wp-content/uploads/2022/10/Great-Seal-PDF.pdf#page=7","U.S. Department of State")}　${ref("https://schloesserblog.bayern.de/residenz-muenchen/karl-theodor-vs-dan-brown-die-illuminaten","Bayerische Schlösserverwaltung")}</details>
 <details><summary>${t("Ley-Linien, Esoterik und Pinnwände","Ley lines, esotericism and pinboards")}</summary>
 <p>${t("Eine Linie auf einer Karte kann eine Entdeckung oder das Ergebnis vieler Versuche sein. Lege zuerst Zeitfenster, Korridorbreite und Projektion fest. Wie viele Treffer liefern zufällige Linien bei gleicher Denkmaldichte? Eine messbare Energie bräuchte zusätzlich eine eigene Messgröße.","A line on a map can be a discovery or the result of many attempts. First fix the period, corridor width and projection. How many matches do random lines yield at the same monument density? Energy would also need an independently measurable quantity.")}</p>
 <p>${t("Ein Blog zeigt die heutige Deutung. Eine Bildersuche kann uns auf ein Objekt bringen. Erst nach Rückverfolgung zu Inventarnummer, Datierung und Fundort kommt ein Bild als Fund ins Register. Hier ließ sich keine passende Pinterest-Pinnwand verifizieren.","The blog documents a modern interpretation. An image search may lead to an object. We would trace it to an accession number, date and context before adding it. We could not verify a suitable Pinterest board for this sample.")}</p>
 ${ref("https://blog.stonehenge-stone-circle.co.uk/2021/02/22/stonehenge-leylines-alignments-of-mystery/","Stonehenge Circle · Blog")}　${ref("https://www.pinterest.com/search/pins/?q=pyramidion%20museum",t("Pinnwände durchsuchen","Search Pinterest"))}</details></section>`;
}

function desert(c,w,h,mode,en){
 const tau=2*Math.PI, night=mode===1,wire=mode===2,m=w<=700,sky=m?Math.min(h*.57,Math.max(300,w*.7)):h,
 B=h-sky*.205,X=w*(m?.57:.744),H=Math.min(sky*(m?.59:.56),w*(m?.337:.235)),Y=B-H,starH=h-sky
 let seed=79
 const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296)
 function field(){const g=c.createLinearGradient(0,starH,0,h)
 ;(wire?['#081a25','#102a39','#194456','#102c3c','#0a1f2d','#06131f']:night?['#03111d','#082032','#143b52','#416777','#9b9380','#071421']:['#061724','#0f3045','#47616b','#be8860','#fdcc89','#231f27']).forEach((col,i)=>g.addColorStop([0,.27,.5,.677,.776,1][i],col))
 c.fillStyle=g;c.fillRect(0,0,w,h)}
 const stroke=(x,y,x2,y2,f,d=1)=>{c.strokeStyle=f;c.lineWidth=d;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()}
 const path=p=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}
 const fill=(p,f)=>{path(p);c.fillStyle=f;c.fill()}
 const circ=(x,y,r,f,s,d=.7)=>{c.beginPath();c.arc(x,y,r,0,tau);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=d;c.stroke()}}
 function glow(x,y,r,cols){const g=c.createRadialGradient(x,y,0,x,y,r);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
 function star(x,y,r,col){if(r>1.3){glow(x,y,r*7,[col,'#91d5f31a','#91d5f300']);stroke(x-r*3,y,x+r*3,y,'#ffffff8a',.6);stroke(x,y-4*r,x,y+4*r,'#ffffff99',.7)}circ(x,y,r,col)}
 field()
 if(!wire){
 for(let i=0;i<Math.floor(w*sky/290);i++){let px=rand()*w,py=starH+sky*rand()*.65,k=rand();c.globalAlpha=(1-(py-starH)/sky/.7)*(.48+rand()*.53);star(px,py,k**9*1.35+.19,rand()>.21?'#e7f6fb':'#ffce94')}
 c.globalAlpha=1
 const cx=X-H*.64,cy=B-H*.47
 glow(cx,cy,H*1.52,night?['#accdeb5c','#bde3fc12','#c9e6f100']:['#ffefb9cb','#f6923c40','#f1b16200'])
 circ(cx,cy,H*.255,night?'#f2ede1':'#fff2c8')
 for(let j=0;j<90;j++){const x=rand()*w,y=starH+sky*(.46+rand()*.33),sz=w*(.04+rand()*.55);let g=c.createLinearGradient(x-sz*.5,y,x+sz*.5,y);g.addColorStop(0,'#e7c29600');g.addColorStop(.5,night?'#bce3f10e':'#ffebc11b');g.addColorStop(1,'#e7c29600');c.fillStyle=g;c.fillRect(x-sz*.5,y,sz,rand()*2.5+.2)}
 }else{for(let x=X%26;x<w;x+=26)stroke(x,starH,x,h,'#8fd4da18',.6);for(let y=starH;y<h;y+=26)stroke(0,y,w,y,'#8fd4da18',.6)}
 const orbitR=H*(m?.78:.76)
 c.save()
 for(let r of [orbitR*.945,orbitR,orbitR*1.39]){
 circ(X,B-H*.52,r,null,wire?'#9ae8e25c':'#ffe6b452',.7)
 }
 for(let i=0;i<144;i++){let a=tau*i/144,f=i%6===0?10:4,x=Math.cos(a),y=Math.sin(a)
 stroke(X+orbitR*x,B-H*.52+orbitR*y,X+(orbitR+f)*x,B-H*.52+(orbitR+f)*y,'#fae2ad87',.65)}
 c.restore()
 const cities=Array.from({length:190},()=>[rand()*w,rand(),rand()*4])
 function ridge(idx,y0,amp,color){let u=0,p=[[0,h]];for(let i=0;i<=w+3;i+=3){u=.81*u+(rand()-.5)*.8;p.push([i,y0+amp*(.58*Math.sin(i/79+idx)+.24*Math.sin(i/24-idx)+.17*u)])}p.push([w,h]);fill(p,color)}
 if(!wire){
 ridge(10,B-H*.078,sky*.034,night?'#344e5a':'#b48160')
 ridge(3,B-H*.037,sky*.019,night?'#253844':'#85604d')
 for(let [a,q,b] of cities){c.fillStyle=night?'#263948':'#936b52';c.fillRect(a,B-H*.04-b,1+q*12,6+b)}
 ridge(0,B-H*.009,sky*.018,night?'#182e3d':'#694e44')
 }
 function pyramid(cx,by,ht,sl,front,far,missing=false){
 const ay=by-ht,l=[cx-ht*sl,by],r=[cx+ht*sl,by],t=[cx,ay],f=[cx+ht*front,by+ht*.144],tint=night||wire
 let layers=Math.min(170,Math.max(25,Math.round(ht*.51)))
 function face(side,dark){
 const vx=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]
 let top=missing?.048:0
 let A=vx(t,side,top),D=vx(t,f,top)
 let facePoints=[A,side,f,D];path(facePoints)
 let g=c.createLinearGradient(cx,ay,cx+ht*.18,by)
 let cl=wire?(dark?['#0b2233','#0e2331','#071724']:['#204254','#123343','#0a1a25']):night?(dark?['#133043','#091d32','#040d19']:['#b4c5c7','#53768b','#102a3e']):(dark?['#87563b','#4a3330','#211e23']:['#ffdfa1','#d49862','#6e4236'])
 cl.forEach((x,i)=>g.addColorStop(i*.5,x))
 c.fillStyle=g;c.fill();c.save();c.clip()
 if(!wire){
 for(let i=Math.floor(layers*top);i<layers;i++){
 let k=i/layers,j=(i+1)/layers
 let a=vx(t,side,k),b=vx(t,f,k),d=vx(t,side,j),e=vx(t,f,j),n=Math.max(2,Math.floor(Math.abs(b[0]-a[0])/(3+rand()*5)))
 fill([a,b,e,d],rand()>.42?'#230f0b1c':'#fff4c813')
 for(let z=0;z<n;z++){
 const p=z/n,s=(z+1)/n,rr=rand()
 let m1=vx(a,b,p),m2=vx(d,e,p)
 fill([m1,vx(a,b,s),vx(d,e,s),m2],rr>.47?'rgba(246,219,169,'+((rr-.45)*.34)+')':'rgba(7,15,20,'+(.34*rr)+')')
 if(z%2===0)stroke(...m1,...m2,'#0c18213d',.5)
 }
 stroke(...a,...b,dark?'#020e1875':'#39242168',.56)
 }
 let grad=c.createLinearGradient(cx,ay,cx,by+ht*.07);grad.addColorStop(0,'#020a1100');grad.addColorStop(.73,'#020a1104');grad.addColorStop(1,night?'#06111c7a':'#2e191654');c.fillStyle=grad;c.fillRect(cx-ht*sl,ay,ht*2*sl,ht*1.2)
 }else{
 for(let j=1;j<=20;j++){let v=j/20;stroke(...vx(t,side,v),...vx(t,f,v),'#72c7d780',.7);stroke(...t,...vx(side,f,v),'#92dce344',.6)}
 }
 if(far&&!wire){c.fillStyle=night?'#2a44557a':'#dea17253';c.fillRect(cx-ht*sl,ay,ht*2*sl,ht*1.2)}
 c.restore()
 stroke(...A,...side,wire?'#bfeaf2da':dark?'#512f2866':'#ffe1a2cd',wire?1:.7)
 stroke(...D,...f,wire?'#b6f0f3':'#fff1c04d',.9)
 if(missing){stroke(...A,...D,'#f6d69d',1.3);c.setLineDash([2,3]);stroke(...A,...t,'#ffdea4',.9);stroke(...D,...t,'#ffdea4',.9);c.setLineDash([])}
 if(wire)stroke(...side,...f,'#9de2ed',.9)
 }
 face(l,false);face(r,true)
 }
 pyramid(X-H*1.24,B-H*.017,H*.38,1.14,-.33,true)
 pyramid(X+H*.97,B-H*.053,H*.55,1.06,.22,true)
 pyramid(X,B,H,1.09,.24,false,true)
 if(!wire){
 for(let j=0;j<5;j++){
 const y0=B+H*(.065+.055*j);let pathpts=[[0,h]]
 for(let i=0;i<=w+5;i+=4){let y=y0+Math.sin(i/(88+j*11)+j*2)*H*.04+Math.cos(i/36+j)*H*.006+rand()*1.8;pathpts.push([i,y])}pathpts.push([w,h])
 let g=c.createLinearGradient(0,y0-H*.05,0,y0+H*.12)
 g.addColorStop(0,(night?['#395562','#2a4353','#1a3346','#152c3a','#0d202e']:['#c68b59','#805141','#5c3c36','#3a2a2a','#211f29'])[j]);g.addColorStop(1,night?'#061220':'#170f19')
 fill(pathpts,g)
 for(let z=0;z<w/3;z++){let [x,y]=pathpts[1+Math.floor(rand()*(pathpts.length-2))];c.fillStyle=rand()>.37?'#ebbf7b2c':'#04152252';c.fillRect(x,y+rand()**3*16,rand()*4,.8)}
 }
 }else{
 stroke(X,Y,X,B+H*.145,'#b3f3eea8',.8)
 const xp=X-.76*H,yp=B-.107*H
 stroke(xp,yp,xp+.13*H,yp,'#ffcc7b',4)
 circ(xp+.07*H,yp,H*.095,null,'#ffdfa6',1)
 }
 const pts=[[.12,-.22],[.26,-.176],[.39,-.142]]
 pts.forEach(([a,b],i)=>{if(i<2)stroke(X+a*H,Y+b*H,X+pts[i+1][0]*H,Y+pts[i+1][1]*H,'#fcf2dba1',.8);star(X+a*H,Y+b*H,i===1?2.45:1.75,'#fffada')})
 glow(X,Y,25,['#ffdf9aab','#e9b46b1c','#edc78800']);star(X,Y,2,'#ffedcd')
 if(!m){
 let g=c.createLinearGradient(0,0,w,0);g.addColorStop(0,'#06131efa');g.addColorStop(.26,'#06151eea');g.addColorStop(.43,'#091823a5');g.addColorStop(.61,'#08162400')
 c.fillStyle=g;c.fillRect(0,0,w,h)
 }else{
 let g=c.createLinearGradient(0,starH,0,Y);g.addColorStop(0,'#071722');g.addColorStop(1,'#07172200');c.fillStyle='#071722';c.fillRect(0,0,w,Math.max(0,starH));c.fillStyle=g;c.fillRect(0,starH,w,Y-starH)
 }
 let shadow=c.createLinearGradient(0,h-82,0,h);shadow.addColorStop(0,'#07151e00');shadow.addColorStop(1,'#07151ef7');c.fillStyle=shadow;c.fillRect(0,h-82,w,82)
 if(w>480&&H>=122){
 c.font='12px monospace';c.textAlign='left';c.fillStyle='#fcdfad';let lx=X+H*.23,ly=Y+H*.11
 stroke(X+4,Y+2,lx,ly,'#ffe4b68f',.8)
 if(lx+135<w)c.fillText(en?'Missing apex':'Spitze fehlt',lx+5,ly+4)
 }
}

export function renderArchaeology(lang,link,base){
 const i=Number(lang==="en");
 return opening(i,base)+voices(i)+world(i,link)+theories(i);
}

export function mountArchaeology(root){
 if(!root || root.dataset.ready) return;
 root.dataset.ready="1";
 const one=s=>root.querySelector(s),all=s=>[...root.querySelectorAll(s)];
 const i=Number(root.dataset.arch==="en"),c=one("[data-desert]");
 mountSky(root,i);
 const unmountGiza=mountGiza(root,i);
 let mode=0;
 const paint=()=>{
   const w=c.clientWidth,h=c.clientHeight,scale=Math.min(window.devicePixelRatio||1,2);
   if(w<16||h<16) return;
   c.width=Math.floor(w*scale);c.height=Math.floor(h*scale);
   const ctx=c.getContext("2d");
   if(ctx){ctx.scale(scale,scale);desert(ctx,w,h,mode,i)}
 };
 one("[data-scene]").onclick=e=>{
   mode=(mode+1)%3;
   e.currentTarget.textContent=(i?["☾ Night","△ Geometry","☼ Evening"]:["☾ Nacht","△ Geometrie","☼ Abend"])[mode];
   paint();
 };
 const geo=()=>{
   const n=Number(one("#seked").value);
   one("[data-geometry]").innerHTML=giza(i,n);
   one("#seked").setAttribute("aria-valuetext",n+(i?" fingers":" Finger"));
   for(const b of all("[data-finger]"))b.setAttribute("aria-pressed",String(n===+b.dataset.finger));
 };
 one("#seked").oninput=geo;
 for(const b of all("[data-finger]"))b.onclick=()=>{one("#seked").value=b.dataset.finger;geo()};
 one("#alpha").oninput=e=>one("[data-angle]").innerHTML=angleView(i,+e.target.value);
 one("#turn-si").oninput=e=>one("[data-tetra]").innerHTML=tetra(i,+e.target.value);
 for(const b of all("[data-weight]"))b.onclick=()=>{
   for(const el of all("[data-weight]"))el.setAttribute("aria-pressed",String(el===b));
   one("[data-weigh]").innerHTML=weightView(i,+b.dataset.weight);
 };
 function choose(topic){
   const b=bridges.find(x=>x.topic===topic);
   if(!b)return;
   for(const el of all("[data-compare]")) el.setAttribute("aria-pressed",String(el.dataset.compare===topic));
   for(const el of all("[data-pair]")) el.hidden=el.dataset.pair!==topic;
   one("[data-map]").innerHTML=comparison(i,[b.left,b.right]);
 }
 const sync=()=>{
   const hash=location.hash.split("/").pop().replace(/^#/,"");
   if(hash.startsWith("pair-"))choose(hash.slice(5));
 };
 for(const b of all("[data-compare]"))b.onclick=()=>choose(b.dataset.compare);
 choose(bridges[0].topic);
 sync();
 window.addEventListener("hashchange",sync);
 const observer=typeof ResizeObserver==="function"?new ResizeObserver(paint):null;
 if(observer)observer.observe(c);
 paint();
 return ()=>{unmountGiza();observer?.disconnect();window.removeEventListener("hashchange",sync)};
}
