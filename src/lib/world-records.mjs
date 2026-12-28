import {finds} from "./archaeology.mjs";
import cases from "../../public/research/hancock-world.v1.json" with {type:"json"};

// Map prompts are editorial. Share the observations, dates and citations with
// the comparison chapter. Giza and Karnak have their own Nile entries.
const prompts={
  harappa:{
    theme:"traces",
    question:["Wie schwer müsste das nächste Gewicht in Harappa sein?",
      "How much should the next weight at Harappa weigh?"],
    test:["Leite die Einheit aus den vier kleinsten Klassen ab. Wie gut trifft sie die großen Gewichte in einer zweiten Stadt?",
      "Infer the unit from the four smallest classes. How well does it predict the large weights in a second city?"]
  },
  bells:{
    theme:"signs",
    question:["Verrät die Inschrift, wo man die Glocke anschlagen muss?",
      "Can an inscription tell us where to strike the bell?"],
    test:["Ordne die Tonnamen den Anschlagstellen zu und prüfe die Zuordnung an Tonaufnahmen weiterer Glocken.",
      "Match pitch names to striking points and check the match against recordings of other bells."]
  },
  peru:{
    theme:"sky",
    question:["Kann ein Sonnenaufgang zwei verschiedene Tage anzeigen?",
      "Can one sunrise position give two different dates?"],
    test:["Bestimme das Datum aus der Position der Sonne an den Türmen. Hebt eine zweite Messung nach einer Woche die Mehrdeutigkeit auf?",
      "Estimate the date from the Sun’s position among the towers. Does a second observation a week later resolve the ambiguity?"]
  },
  stone:{
    theme:"sky",
    question:["Zählte hier der längste Tag oder die längste Nacht?",
      "Was it the longest day or the longest night that mattered?"],
    test:["Verrät das Schlachtalter von Tieren in zeitgleichen Siedlungen, zu welcher Jahreszeit sich hier Menschen versammelten?",
      "Can the age at slaughter of animals from settlements of the same period reveal the season when people gathered here?"]
  },
  belize:{
    theme:"water",
    question:["Bei welchem Pegel wird ein Kanal zur Fischfalle?",
      "At what water level does a canal turn into a fish trap?"],
    test:["Lass in einem Geländemodell das Wasser sinken. Wo entstehen isolierte Becken, und liegen dort besonders viele Fischreste?",
      "Lower the water level in a terrain model. Where do pools become isolated? Do those pools hold more fish remains?"]
  },
  bud:{
    theme:"water",
    question:["Welcher Kanal hält bei Trockenheit den letzten Teich am Leben?",
      "Which channel keeps the last pond alive in a drought?"],
    test:["Entferne im Modell jeweils einen Kanal. Wie lange bleibt in einem trockenen Jahr noch Wasser in den Becken?",
      "Remove one channel at a time in a model. How long do the ponds retain water in a dry year?"]
  },
  merer:{
    theme:"water",
    question:["Wo verlor Merers Mannschaft auf dem Weg nach Gizeh Zeit?",
      "Where did Merer’s crew lose time on the way to Giza?"],
    test:["Vergleiche wiederholte Etappen im Tagebuch. Trenne Fahrten mit Stein von Rückfahrten und kennzeichne Textlücken.",
      "Compare repeated legs in the log. Separate stone deliveries from return trips and flag gaps in the text."]
  },
  mound:{
    theme:"traces",
    question:["Wie viele Hände brauchte es, um Hügel A aufzuschütten?",
      "How many hands did it take to build Mound A?"],
    test:["Variiere im Modell Traglast, Weglänge und Bautage. Welche Gruppengrößen reichen für das geschätzte Erdvolumen?",
      "Vary load per person, walking distance and days of work. Which crew sizes could move the estimated volume of soil?"]
  },
  // The tablet and the cone are associated with Mesopotamia, not with
  // individual excavations at these regional coordinates.
  ybc:{
    name:["Mesopotamien · Tafel","Mesopotamia · Tablet"],theme:"signs",
    question:["Wie kam √2 so genau auf eine Tontafel?",
      "How did such a precise value for √2 get onto a clay tablet?"],
    test:["Welche Rechenwege liefern alle überlieferten Stellen? Suche Zwischenschritte auf anderen Tafeln derselben Zeit.",
      "Which methods reproduce every recorded digit? Look for intermediate steps on other tablets from the same period."]
  },
  blom:{
    theme:"signs",
    question:["Ging die Zeichnung hinter der Bruchkante weiter?",
      "Did the drawing continue beyond the broken edge?"],
    test:["Suche Splitter aus derselben Schicht, bei denen Bruchkante, Strichbreite und Richtung zugleich passen.",
      "Look for fragments in the same layer that match the broken edge, stroke width and line direction at once."]
  },
  cone:{
    name:["Mesopotamien · Kegel","Mesopotamia · Cone"],theme:"signs",
    question:["Warum lässt ein König seine eigenen Worte einmauern?",
      "Why would a king seal his own words inside a wall?"],
    test:["Vergleiche verborgene und sichtbare Inschriften aus derselben Zeit. Welche sprechen häufiger künftige Leser an?",
      "Compare hidden and visible inscriptions from the same period. Which more often address future readers?"]
  }
};

// Approximate site markers, independently of any proposed interpretation.
// Las Shicras marks a documented example of the technique. The Brazilian
// survey is represented by its Rio Branco region, never individual earthworks.
// Location references beyond the linked case studies:
// Göbekli Tepe / Caral / Uruk: https://whc.unesco.org/en/list/1572/maps/
// https://whc.unesco.org/en/list/1269/maps/ and https://whc.unesco.org/en/list/1481/maps/
// Las Shicras: https://chancayhoy.com/chancay/atractivos/r2200-sitio-arqueologico-las-shicras/
// Gunung Padang: https://mapcarta.com/W502699242
// Serpent Mound: https://tile.loc.gov/storage-services/master/pnp/habshaer/oh/oh2000/oh2016/data/oh2016data.pdf
// Yonaguni: https://en.wikipedia.org/wiki/Yonaguni_Monument
const places={
  "world-gobekli":["Göbekli Tepe",37.22,38.92,"sky",["9600–8200 v. Chr.","9600–8200 BCE"]],
  "world-caral":["Caral",-10.89,-77.52,"water",["2627–1977 v. Chr.","2627–1977 BCE"]],
  "world-shicras":["Las Shicras",-11.47,-77.11,"stone",["vor rund 5000 Jahren","about 5,000 years ago"]],
  "world-apkallu":["Uruk",31.32,45.64,"signs",["Tafel von 165 v. Chr.","Tablet from 165 BCE"]],
  "world-amazonia":["Acre · Amazonas",-10,-67.9,"traces",["Vorkoloniale Erdwerke","Precolonial earthworks"]],
  "world-gunung":["Gunung Padang",-6.99,107.06,"stone",["Bauzeit offen","Construction date open"],1],
  "world-serpent":["Serpent Mound",39.03,-83.43,"traces",["Bauzeit umstritten","Construction date disputed"],1],
  "world-yonaguni":["Yonaguni",24.44,123.01,"stone",["Bearbeitung ungeklärt","Human intervention uncertain"],1]
};

export const worldRecords=[
  ...finds.filter(f=>prompts[f.id]).map(f=>{
    const {name,theme,question,test}=prompts[f.id];
    return {id:f.id,name:name??f.name.map(s=>s.split(" · ")[0]),lat:f.y,lon:f.x,
      era:f.date,theme,question,known:f.text,test,source:f.url,credit:f.credit,href:"#find-"+f.id};
  }),
  ...cases.filter(c=>places[c.id]).map(c=>{
    const [label,lat,lon,theme,era,index=0]=places[c.id];
    const {name:credit,url:source}=c.sources[index];
    return {id:c.id,name:[label,label],lat,lon,era,theme,question:c.title,
      known:c.finding,test:c.test,source,credit,href:"#hc-"+c.id};
  })
];
