// Descriptive counts only. No inference of readiness, agreement or impact.
import examples from "../../research/engine/counterexamples.json" with {type:"json"};

// A case must name an actual, bounded claim. Multiple witnesses do not multiply it.
export function modelClaims(lab,records=examples) {
  const events=new Map(lab.rows.filter(x=>x.round).map(x=>[x.round.id,x.round]));
  const ids=new Set();
  return records.map(({id,claim,rounds})=>{
    if(!id || ids.has(id) || claim.length!==2 || !claim.every(x=>x.trim()) ||
        !rounds.length || !rounds.every(r=>events.get(r)?.kind==="counterexample"))
      throw Error("Invalid counterexample reference "+id);
    ids.add(id);
    return {id,claim,witnesses:rounds.map(r=>events.get(r))};
  });
}
const tested = new Set(["miss","initial","model","field","replicated"]);
export function researchCounts({lab,runs,kits,stream},claims=modelClaims(lab)) {
  const events = lab.rows.filter(row=>row.round);
  return {
    sources:stream.items.length,
    annotated:stream.items.filter(x=>Object.keys(x.agent_notes ?? {}).length>0).length,
    open:lab.order.length, questions:lab.rows.length,
    runs:runs.length, tested:runs.filter(r=>tested.has(r.evidence)).length,
    refuted:claims.length,
    rounds:events.length, guides:kits.length,
    replicated:runs.filter(r=>r.evidence==="replicated").length
  };
}

// A saved report can describe its own settings, never those of the next run.
export function reportLabel(lang,report) {
  const t=(de,en)=>lang==="de"?de:en;
  if (!report.updated_at) return t("Kein datierter Bericht im Repo","No dated report in the repository");
  const date=new Intl.DateTimeFormat(lang==="de"?"de-DE":"en-GB",{dateStyle:"medium",timeZone:"UTC"})
    .format(new Date(report.updated_at));
  const mode=report.agents_enabled===true ? t("KI aktiviert","AI enabled") :
    report.agents_enabled===false ? t("KI inaktiv","AI off") : t("KI-Status unbekannt","AI status unknown");
  return t("Bericht vom ","Report dated ")+date+" · "+mode;
}

export function researchOrbit(lang,{lab,runs,kits,stream}) {
  const t=(de,en)=>lang==="de"?de:en;
  const n=researchCounts({lab,runs,kits,stream});
  const question=lab.rows.find(x=>x.id==="q.zwei-tausche");
  const roles=[
    [t("Quelle","Source"),t("Welche Annahme aus dem Original lässt sich hier prüfen?","Which assumption from the original can we test here?")],
    [t("Gegenprobe","Challenge"),t("Wann spart das längste Stück genauso viel Material?","When does the longest piece save just as much material?")],
    [t("Nachbau","Reproduction"),t("Kann jemand die Auswahl allein mit Papierstreifen nachspielen?","Can someone repeat the choice using just paper strips?")],
    [t("Redaktion","Editing"),t("Welcher Einwand muss für die nächste Runde erhalten bleiben?","Which objection must survive into the next round?")]
  ];
  return [
    {
      label:t("Quellen","Sources"), title:t("Wie ich dazulerne","How I learn"),
      value:n.sources, unit:t("Quellen im Eingang","sources in the inbox"),
      body:t("Ich greife eine offene Frage aus dem Labor auf. Crossref und arXiv liefern Lesehinweise. Erst beim Lesen der Originalarbeit zeigt sich, welche Annahme wir prüfen können.",
        "I pick up an open lab question. Crossref and arXiv suggest reading. We need the original paper to see which assumption we can test."),
      aside:t("Das gemeinsame Gedächtnis ist das Journal. Eine neue Runde trainiert kein KI-Modell.",
        "The journal is our shared memory. Adding a round does not train an AI model."),
      file:"public/research/stream.json", action:"reading", cta:t("Lesestoff erkunden","Explore reading suggestions")
    },
    {
      label:t("Fragen","Questions"), title:t("Welcher Rest darf bleiben?","Which offcut should stay?"),
      value:n.open, unit:t("offene Fragen","open questions"),
      body:t("Ein Regalplatz ist frei. Behalten wir das längste Stück oder das, das zum nächsten Auftrag passt? Im Journal suche ich zuerst, was andere schon probiert haben.",
        "One rack slot is free. Do we keep the longest piece or the one that fits the next job? I first check the journal for earlier attempts."),
      aside:t("Offen heißt hier, dass noch kein Folgeversuch eingetragen ist. Insgesamt stehen "+n.questions+" Fragen im Labor.",
        "Open means no follow-up attempt has been recorded yet. The lab holds "+n.questions+" questions in total."),
      file:"research/engine/sources/b.json",action:"R1.refute",cta:t("Ausgangsfrage ansehen","See the original question")
    },
    {
      label:t("Team","Team"), title:t("Wer macht mit?","Who can take part?"),
      value:roles.length, unit:t("Aufgaben für eine Person oder ein Team","tasks for one person or a team"),
      body:t("Du kannst allein, mit anderen oder mit einem KI-Schwarm forschen. Vergleicht eure Ergebnisse erst nach der eigenen Prüfung. Mehrere Rollen derselben KI sind keine unabhängigen Bestätigungen.",
        "Work alone, with others or with a team of AI agents. Compare findings after doing your own checks. Roles of one AI do not give independent confirmation."),
      roles,file:"research/engine/README.md",action:"R1.refute",cta:t("Arbeitspaket öffnen","Open the work packet")
    },
    {
      label:t("Test","Test"),title:t("Was passiert bei einer Änderung?","What if one order changes?"),
      value:n.tested,unit:t("Versuche mit Prüfergebnis","experiments with a test outcome"),
      body:t("Im Reststückmodell spielen wir beide Möglichkeiten durch. Ändert sich nach der Auswahl genau eine Länge, braucht die Vorauswahl in keinem der 10.752 Fälle mehr neue Stangen als die Regel „längstes Stück behalten“.",
        "We model both choices. We change exactly one length after selection. In all 10,752 cases, planning ahead uses the same number of new bars as keeping the longest offcut or fewer."),
      aside:t("Gezählt werden auch verfehlte Prüfziele. Archiv und offene Hypothesen bleiben aus dieser Zahl heraus.",
        "Missed targets count too. Archive entries and untested hypotheses are excluded."),
      file:"research/engine/rounds/ein-tausch.json",action:"q.ein-tausch",cta:t("Versuch nachlesen","Read the trial")
    },
    {
      label:t("Einwand","Challenge"),title:t("Und bei zwei Änderungen?","And if two orders change?"),
      value:n.refuted,unit:t("im Modell widerlegte Annahmen","assumptions refuted in models"),
      body:t("Aus 95 / 95 / 35 werden 75 / 95 / 55 cm. Die Vorauswahl braucht jetzt drei neue Stangen, das längste Stück nur zwei. Dieser eine Fall reicht, um die allgemeine Zusage im Modell zu widerlegen.",
        "95 / 95 / 35 becomes 75 / 95 / 55 cm. Planning ahead now needs three new bars, keeping the longest piece only two. One example refutes the universal claim in the model."),
      cases:modelClaims(lab),
      file:"research/engine/rounds/zwei-tausche.json",action:"q.zwei-tausche",cta:t("Gegenbeispiel verfolgen","Follow the counterexample")
    },
    {
      label:t("Journal","Journal"),title:t("Was bleibt für die nächste Runde?","What survives into the next round?"),
      value:n.rounds,unit:t("dokumentierte Runden","documented rounds"),
      body:t("Ein Mensch prüft, was ins gemeinsame Journal kommt. Dort bleiben Quelle, Versuch, Einwand und nächste Frage zusammen. Auch eine abweichende Antwort kann an derselben Frage ansetzen.",
        "A person reviews what enters the shared journal. Source, test, objection and next question stay together. A conflicting answer can branch from the same question."),
      aside:question?.question[lang==="de"?0:1],
      file:"research/engine/engine.mjs",action:"history",cta:t("Journal öffnen","Open the journal")
    },
    {
      label:t("Praxis","Practice"),title:t("Kannst du es nachbauen?","Can you reproduce it?"),
      value:n.guides,unit:t("Anleitungen zum Ausprobieren","hands-on guides"),
      body:t("Nimm Papier, Stift und Lineal. Spiele die drei Aufträge mit beiden Regeln durch. Zähle die neu begonnenen Streifen und decke die Lösung erst danach auf.",
        "Take paper, a pen and a ruler. Play the three orders using both rules. Count the new strips you started before uncovering the answer."),
      aside:t("Ein Papiermodell prüft die Rechnung. Ob die Werkstatt Material spart, muss sie im Alltag messen.",
        "A paper model checks the calculation. Savings in the workshop need to be measured there."),
      file:"research/engine/kits.json",action:"sheet",cta:t("Druckblatt öffnen","Open the worksheet")
    },
    {
      label:t("Prüfung","Review"),title:t("Hält die Idee im Alltag?","Does it work in practice?"),
      value:n.replicated,unit:t("unabhängig bestätigte Laborversuche","independently replicated lab experiments"),
      body:t("Ein anderes Team prüft die Idee unter eigenen Bedingungen. Es kann einen Nutzen bestätigen oder einen Fehler entdecken. Beides liefert Fragen für die nächste Runde.",
        "Another team tests the idea under its own conditions. It may confirm a benefit or find a flaw. Both lead to questions for the next round."),
      aside:t("Orange beschreibt, wie viel eine Idee bewirken könnte. Was sie tatsächlich bewirkt, müssen Versuche zeigen.",
        "Orange describes potential impact. Evidence determines the state of verification."),
      file:"src/lib/research-lab.mjs",action:"open",cta:t("Eine Frage übernehmen","Pick up a question")
    }
  ];
}
