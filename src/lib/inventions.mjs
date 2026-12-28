import {ranks} from "./research-lab.mjs";

// A project connects a mechanism to a journal entry. Impact is an editorial
// judgement. Its order must never alter evidence or mark a result as reviewed.
const records=[
  {
    id:"regenwaage", code:"M01", impact:"blue",
    name:["Regenwaage","Rain balance"],
    question:["Kann eine Maschine ihren Fehler ausgleichen, ohne ihn zu kennen?",
      "Can a machine cancel an error it cannot measure?"],
    aim:["Zwei Beete, zwei ungleiche Kippschalen. Die Reihenfolge entscheidet, wer wie viel Regen bekommt.",
      "Two garden beds, two unequal tipping buckets. The order decides which bed gets how much rain."],
    result:["Vier Portionen teilen sich exakt. Nach drei gewinnt die einfache Weiche.",
      "Four tips split evenly. After three, the simpler diverter wins."],
    proof:["Viererfolge bewiesen · Mechanik offen","Four-tip identity proved · Mechanism untested"],
    why:["Eine passende Reihenfolge könnte auch beim Dosieren und bei Messreihen systematische Unterschiede ausgleichen. Bei häufigen Abbrüchen würde ich den Nutzen niedriger einschätzen.",
      "Changing the order could also cancel systematic differences in dispensing and measurement. Frequent interruptions would lower my assessment."],
    request:["Findest du ein Schaltrad, das bei einem Klemmer weniger Wasser falsch verteilt?",
      "Can you find a wheel that splits water more evenly when it sticks once?"],
    keywords:["Wasser Garten Verteiler Dosieren Regen Weiche", "water garden irrigation dosing diverter"]
  },
  {
    id:"sonnenfenster", code:"M02", impact:"green",
    name:["Sonnenfenster","Sun window"],
    question:["Kann ein Fenster Frühling und Herbst unterscheiden?",
      "Can a window tell spring from autumn?"],
    aim:["Die Sonne steht gleich hoch und in derselben Richtung. Im kalten Zimmer soll sie herein, im heißen draußen bleiben.",
      "Same solar altitude and direction. A cold room wants the sun, a hot room needs shade."],
    result:["Eine starre Blende verfehlt die beiden Ziele im Mittel um 50 Prozentpunkte.",
      "A fixed screen misses the two targets by 50 percentage points on average."],
    proof:["Grenze bewiesen · Fühler im Modell","Limit proved · Sensors simulated"],
    why:["Verschattung ohne Strom könnte Räume im Alltag angenehmer machen. Wenn die Lamellen bei raschem Wetterwechsel falsch stehen, bleibt ein Handgriff einfacher.",
      "Shade without power could make rooms more comfortable. If the slats react poorly to changing weather, a manual adjustment is simpler."],
    request:["Bei welchem Wetter schließt mein Fenster zu spät? Lass deinen Rechner nach dem stärksten Gegenbeispiel suchen.",
      "When does my window close too late? Lend a little computing time to find the strongest counterexample."],
    keywords:["Sonnenschutz Fühler Temperatur Lamellen Schatten Energie", "solar shade sensors temperature slats energy"]
  }
];
export function byPotential(rows) {
  const scale=Object.keys(ranks);
  if (new Set(rows.map(p=>p.id)).size!==rows.length) throw Error("Duplicate project");
  for (const p of rows) {
    if (!scale.includes(p.impact)) throw Error("Unknown colour");
    for (const k of ["name","question","aim","result","proof","why","request","keywords"])
      if (!Array.isArray(p[k]) || p[k].length!==2 || !p[k].every(s=>typeof s==="string" && s.trim()))
        throw Error(p.id+" needs bilingual "+k);
  }
  return [...rows].sort((a,b)=>scale.indexOf(a.impact)-scale.indexOf(b.impact));
}
export const inventions=byPotential(records);
