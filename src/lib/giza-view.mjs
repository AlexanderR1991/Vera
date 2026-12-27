import catalogue from "../../public/research/giza.v1.json" with {type:"json"};
import {slices,sun,survey} from "./giza-tools.mjs";

const {cases,access,groups}=catalogue;
const number=n=>String(n+1).padStart(2,"0");
const escape=value=>String(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
function sources(record){
 return record.sources.map(({ref,url})=>`<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(ref)} ↗</a>`).join("");
}

function bench(i){
 const t=(de,en)=>i?en:de;
 const tools=[["laufzeit",t("Bodenradar","Ground radar")],["norden",t("Nordachsen","North axes")],["horizont",t("Sonnenwende","Solstice")]];
 const controls=(name,labels,selected)=>`<div class="ak-choices" data-gz-controls hidden>${labels.map((label,j)=>`<button type="button" data-gz-chart="${name}" aria-pressed="${selected===j}">${label}</button>`).join("")}</div>`;
 const refs=id=>`<div class="gz-links">${sources(cases.find(c=>c.id===id))}<a href="#gz-${id}">${t("Zum Befund","View the evidence")} ↓</a></div>`;

 return `<section class="ak-unit gz" id="spuren">
 <small>02　/　${t("Gizeh · Drei Gegenproben","Giza · Three cross-checks")}</small>
 <nav class="ak-choices gz-switch" aria-label="${t("Gegenprobe auswählen","Choose a cross-check")}" data-gz-controls hidden>
 ${tools.map(([id,label],j)=>`<button type="button" data-gz-target="${id}" aria-pressed="${j===0}">${label}</button>`).join("")}
 </nav>
 <article data-gz-panel id="laufzeit">
 <h2>${t("Dasselbe Bild.<br><em>Zwei verschiedene Tiefen.</em>","One image.<br><em>Two different depths.</em>")}</h2>
 <p class="lead">${t("Im Westfriedhof neben der Cheopspyramide zeichnet sich im Boden ein L ab. Im selben Aufsatz liegt Bild 14b einmal 96 Zentimeter tief und einmal 1,56 Meter. Was ergibt die Laufzeit des Radars?","West of Khufu’s pyramid an L appears in the ground. One paper places image 14b at both 96 centimetres and 1.56 metres. What does the radar travel time tell us?")}</p>
 <div class="gz-bench">
 <div class="gz-machine">
 <small>${t("Westfriedhof · Tiefenvergleich in Metern","Western Cemetery · depths in metres")}</small>
 <div data-gz-plot="radar" aria-live="polite">${slices(i)}</div>
 <div data-gz-controls hidden>
 <label for="gz-epsilon">${t("Wie stark bremst der Sand die Welle? Relative Permittivität εᵣ","How much does sand slow the wave? Relative permittivity εᵣ")}</label>
 <input id="gz-epsilon" type="range" min="2" max="10" step=".05" value="6">
 <div class="ak-choices">
 <button type="button" data-gz-e="6" aria-pressed="true">${t("Studie · 6","Study · 6")}</button>
 <button type="button" data-gz-e="2.25" aria-pressed="false">${t("Gegenprobe · 2,25","Test · 2.25")}</button>
 </div></div></div>
 <div><h3>${t("Folge dem Echo.","Follow the echo.")}</h3>
 <p>${t("Der Impuls läuft hin und zurück. Wir halbieren die Laufzeit und multiplizieren sie mit der Geschwindigkeit im Sand. Die Punkte zeigen die Rechnung. Die Linien bleiben bei den Angaben der Abschnitte 6 und 7.","The pulse travels out and back. Halve the time and multiply it by the speed in sand. The dots show the result. The lines stay at the depths given in sections 6 and 7.")}</p>
 <div class="ak-equation">d = c · t / (2√εᵣ)<br>c ≈ ${t("0,2998","0.2998")} m/ns</div>
 <p>${t("Mit εᵣ = 6 erhalten wir rund 45 und 95,5 cm. Das passt näherungsweise zu Abschnitt 6. Für 74 und 156 cm aus Abschnitt 7 müsste εᵣ bei etwa 2,25 liegen. Dieser Wert ist aus den Angaben zurückgerechnet. Die Ursache des Unterschieds bleibt offen.","At εᵣ = 6 we get about 45 and 95.5 cm, close to section 6. The 74 and 156 cm in section 7 would require εᵣ near 2.25. We inferred that number from the depths. The reason for the discrepancy remains unclear.")}</p>
 <small>${t("Modell mit gleichförmigem Sand. Die Grafik vergleicht veröffentlichte Zahlen. Die Originalbilder findest du in Abb. 14 und 17.","Uniform sand model. This graphic compares published numbers. See figures 14 and 17 for the original images.")}</small>
 ${refs("radar")}</div></div></article>

 <article data-gz-panel id="norden">
 <h2>${t("Wie viel Norden steckt <em>in drei Zentimetern?</em>","How much north fits <em>in three centimetres?</em>")}</h2>
 <p class="lead">${t("Lege die Nordachsen von Cheops und Chephren gedanklich an denselben Startpunkt. Wie weit laufen sie auf 230 Metern auseinander? Welche Zeile der Studie du liest, verändert die Antwort.","Start the north axes of Khufu and Khafre at the same point. How far apart are they after 230 metres? The answer changes with the row you read in the study.")}</p>
 <div class="gz-bench"><div class="gz-machine">
 <small>${t("Abweichung von Norden · Bogenminuten","Deviation from north · arcminutes")}</small>
 <div data-gz-plot="survey" aria-live="polite">${survey(i)}</div>
 ${controls("survey",[t("Eigene Messung","Authors’ survey"),t("Tabelle 11","Table 11"),t("Nachtrag","Addendum")],0)}</div>
 <div><h3>${t("Blättere bis Seite 48.","Turn to page 48.")}</h3>
 <p>${t("Aus der eigenen Vermessung ergibt sich eine Differenz von 0,5′. Tabelle 11 fasst mehrere Vermessungen zusammen und ergibt 1,3′. Im Nachtrag ändert sich der Wert für Cheops von −4,0′ auf −3,7′. Damit wächst die Differenz zu Chephren auf 1,6′.","The authors’ own survey gives a difference of 0.5′. Table 11 combines surveys and gives 1.3′. A late note changes Khufu’s figure from −4.0′ to −3.7′. That brings the difference from Khafre to 1.6′.")}</p>
 <div class="ak-equation">Δ = |α − β|<br>d = 230 m · tan(Δ · π / 10800)</div>
 <p>${t("Das entspricht 3,35, 8,70 oder 10,70 cm auf derselben gedachten Strecke. Die Rechnung vergleicht Richtungen. Sie sagt wenig darüber aus, wie genau die Steinmetze einen Block platzierten.","That gives 3.35, 8.70 or 10.70 cm over the same hypothetical baseline. The calculation compares directions. It tells us little about the precision of setting a single block.")}</p>
 ${refs("achsen")}</div></div></article>

 <article data-gz-panel id="horizont">
 <h2>${t("Die Sonne trifft die Mitte. <em>In welchem Jahr?</em>","The sun hits the middle. <em>In which year?</em>")}</h2>
 <p class="lead">${t("Wir stehen gedanklich auf dem Sphinxtempel, am Punkt OP1. Wir behalten den Blick zwischen die Pyramiden bei und wechseln nur den Himmel.","Imagine standing on the Sphinx Temple at point OP1. Keep looking between the pyramids and change only the sky.")}</p>
 <div class="gz-bench"><div class="gz-machine">
 <small>${t("Ausschnitt · Winkel im Uhrzeigersinn ab Nord","Detail · angles clockwise from north")}</small>
 <div data-gz-plot="sun" aria-live="polite">${sun(i)}</div>
 ${controls("sun",["2011",t("Um 2500 v. Chr.","Around 2500 BCE")],1)}
 <small>${t("Der Punkt markiert eine Richtung. Seine Größe ist frei gewählt.","The dot marks a direction. Its size is illustrative.")}</small></div>
 <div><h3>${t("Darf der Beobachter wandern?","Can the observer move?")}</h3>
 <p>${t("Am selben Standpunkt verfehlt der Sonnenuntergang zur Sommersonnenwende die Winkelmitte von 294,7° im Modell für 2011 um 0,2°. Um 2500 v. Chr. beträgt der Abstand 0,8°. Die Erdachse war damals anders geneigt.","At the same viewpoint the modelled summer solstice sunset misses the midpoint of 294.7° by 0.2° in 2011. Around 2500 BCE the gap is 0.8°. Earth’s axial tilt was different then.")}</p>
 <p>${t("Ein anderer Standpunkt verbessert den antiken Treffer. Welche Orte hätten wir vor der Rechnung gewählt, allein anhand der Architektur?","A different position improves the ancient alignment. Which positions would we have picked from architecture alone before doing the calculation?")}</p>
 ${refs("sonne")}</div></div></article>
 <a class="gz-more" href="#befunde">${t("Alle "+cases.length+" Fragen erkunden","Explore all "+cases.length+" questions")} ↓</a>
 </section>`;
}

const related={
 radar:"laufzeit",achsen:"norden",sonne:"horizont",kreis:"gizeh",phi:"gizeh",
 nordgang:"korridor",orion:"stimmen",merer:"stimmen",chephren:"thesen"
};
function entry(record,i){
 const t=(de,en)=>i?en:de;
 const {id,group,see,q,fact,limit,test}=record;
 const other=cases.find(c=>c.id===see);
 const caption=access[record.access][i];
 return `<section id="gz-${id}" data-gz-case="${group}" data-gz-access="${record.access}" data-gz-keywords="${escape(q[1-i])}"><details class="gz-card">
 <summary><span>${number(cases.indexOf(record))}</span><b>${escape(q[i])}</b></summary>
 <div class="gz-body"><small>${t("Befund","Observation")}</small><p class="lead">${escape(fact[i])}</p>
 <div class="gz-sides"><div><small>${t("Was bleibt offen?","What’s still open?")}</small><p>${escape(limit[i])}</p></div>
 <div><small>${t("So würden wir es prüfen","How we would test it")}</small><p>${escape(test[i])}</p></div></div>
 <div class="gz-links"><small>${t("Fundstelle","Source")} · ${caption}</small>${sources(record)}</div>
 <div class="gz-next"><a href="#gz-${id}">${t("Direktlink","Permalink")} #${number(cases.indexOf(record))}</a>
 ${related[id]?`<a href="#${related[id]}">${t("Im Labor ansehen","View in the lab")} →</a>`:""}
 <a href="#gz-${see}" aria-label="${t("Vergleiche","Compare")} #${number(cases.indexOf(other))} · ${escape(other.q[i])}">${t("Vergleiche","Compare")} #${number(cases.indexOf(other))} →</a>
 <a href="#befunde">${t("Zur Suche","Back to search")} ↑</a></div></div>
 </details></section>`;
}

export function renderGiza(i,base="/"){
 const t=(de,en)=>i?en:de;
 const opts=sets=>Object.entries(sets).map(([id,label])=>`<option value="${id}">${escape(label[i])}</option>`).join("");
 return bench(i)+`<section class="ak-unit gz" id="befunde">
 <small>03　/　${t("Gizeh · Offenes Register","Giza · Open register")}</small>
 <h2>${t("Was fehlt uns <em>zum Beweis?</em>","What would it take <em>to know?</em>")}</h2>
 <p class="lead">${t("Die Ausgräber heben einen Sarkophagdeckel. Darunter liegt nichts. Ein Abfluss endet am Graben der Sphinx. Hinter Granit antwortet ein Echo. Wähle eine Spur und prüfe, woher die Geschichte stammt.","Excavators lift the lid of an empty sarcophagus. A drain ends at the Sphinx enclosure. An echo returns from behind granite. Pick a trail and trace the story to its source.")}</p>
 <details class="gz-note"><summary>${t("Welche Daten können wir selbst prüfen?","Which data can we check ourselves?")}</summary>
 <p>${t("Bei der Radiokarbondatierung kannst du einzelne Laborwerte herunterladen. Für die Radardaten vom Westfriedhof nennt das Team eine begründete Anfrage. Bei NW9 kommt die Genehmigung des ägyptischen Ministeriums für Tourismus und Altertümer hinzu.","You can download individual radiocarbon measurements. For the Western Cemetery radar data, the team specifies a reasonable request. For NW9, permission from the Egyptian Ministry of Tourism and Antiquities is also required.")}</p>
 <p>${t("Der Filter beschreibt den Zugang laut verlinkter Quelle. Hier wurde keine Datenanfrage gestellt. Wer eine Einschränkung untersuchen will, kann Datensatz, zuständige Stelle, Datum, Antwort und Begründung dokumentieren. Eine fehlende Datei allein belegt keine Absicht.","The filter describes access as stated by the linked source. No data request was sent here. To investigate a restriction, record the dataset, authority, date, response and reason. A missing file alone cannot establish intent.")}</p>
 <div class="gz-next"><a href="#gz-kohle">¹⁴C ↓</a><a href="#gz-radar">${t("Westfriedhof","Western Cemetery")} ↓</a><a href="#gz-nw9">NW9 ↓</a></div>
 </details>
 <div class="gz-filters" data-gz-controls hidden>
 <label>${t("In den Befunden suchen","Search the records")}<input type="search" id="gz-search" placeholder="${t("z. B. Silber, Orion, NW9","e.g. silver, Orion, NW9")}"></label>
 <label>${t("Thema","Topic")}<select id="gz-group"><option value="">${t("Alle Themen","All topics")}</option>${opts(groups)}</select></label>
 <label>${t("Quellenzugang","Source access")}<select id="gz-access"><option value="">${t("Alle Zugänge","All access types")}</option>${opts(access)}</select></label>
 </div>
 <div class="gz-next" data-gz-controls hidden>
 <small data-gz-count role="status"></small><button type="button" data-gz-clear>${t("Filter löschen","Clear filters")}</button>
 <a href="#gizeh">${t("Weiter zur Mathematik","Skip to the maths")} ↓</a></div>
 <p data-gz-empty hidden>${t("Keine passende Spur. Lösche einen Filter oder kürze den Suchbegriff.","No matches. Clear a filter or shorten your query.")}</p>
 ${Object.entries(groups).map(([key,title])=>`<section data-gz-set><h3>${escape(title[i])}</h3>
 ${cases.filter(c=>c.group===key).map(c=>entry(c,i)).join("")}</section>`).join("")}
 <div class="gz-end"><p>${t("Diese Auswahl entstand mit KI-Unterstützung. Die Gegenproben sind Vorschläge, soweit sie hier nicht vorgerechnet werden. Das Register enthält unsere Lesart und die Fundstellen. Die Messdaten liegen bei den jeweiligen Forschungsgruppen.","This selection was prepared with AI assistance. Checks beyond the calculations shown here are proposals. The register contains our reading and source locations. The research teams hold the measurements.")}</p>
 <a href="${escape(base)}research/giza.v1.json" download>${t("Register herunterladen","Download the register")} · DE / EN · JSON ↓</a></div>
 </section>`;
}
