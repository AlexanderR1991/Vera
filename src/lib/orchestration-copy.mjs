// A worked example, not a run log. Each reference opens the version used for the build.
export function orchestrationCopy(lang) {
  const t = (de,en) => lang === "de" ? de : en;
  const steps = [
    {
      label:t("Auftrag","Request"), kind:t("Mensch","Human"),
      title:t("„Vera, Welle.“","“Vera, wave.”"),
      body:t("Du fragst mich, ob deine Korrektur schon auf der Website zu sehen ist. In einer KI-Sitzung beginnt damit eine Welle. Folge den Punkten, um den Prüflauf nachzuvollziehen.",
        "You ask me whether visitors can see your correction yet. In an AI session, that starts a single review, called a wave. Follow the points to explore this example."),
      files:["docs/vera.md"]
    },
    {
      label:t("Kontext","Context"), kind:t("Projektgedächtnis","Project memory"),
      title:t("Welche Fassung?","Which version?"),
      body:t("Ich lese Profil, frühere Befunde und die betroffenen Dateien zum selben Git-Stand. Eine Änderung im Entwurf und der Text auf der Website können noch voneinander abweichen.",
        "I read the profile, earlier findings and relevant files at the same Git revision. A draft can still differ from the text visitors see."),
      files:["scripts/vera-context.mjs", "docs/vera-memory.v1.json"]
    },
    {
      label:t("Rollen","Roles"), kind:t("Optional · lokales Modell","Optional · local model"),
      title:t("Drei Blickwinkel","Three perspectives"),
      body:t("Für das Modell „Erkenntnis“ kann ein Skript die Frage aufteilen. Wähle eine Rolle. Alle drei können dasselbe lokale KI-Modell nutzen. Ihre Antworten bleiben Entwürfe.",
        "For the insight model, a script can split the review into three roles. Pick a role. All three can use the same local AI model. Their answers remain drafts."),
      roles:[
        [t("Philosophie","Philosophy"),t("Was versteht ein Besucher unter „online“?","What does “online” mean to a visitor?")],
        [t("Mathematik","Mathematics"),t("Welche Zustände passen noch zu einem erfolgreichen Build?","Which states are consistent with a successful build?")],
        [t("Technik","Engineering"),t("Liefert die öffentliche Adresse schon die neue Fassung?","Does the public URL serve the new version yet?")]
      ],
      files:["scripts/vera-swarm.mjs"]
    },
    {
      label:t("Gegenprobe","Test"), kind:t("Mathematisches Beispiel","Mathematical example"),
      title:t("Schon online?","Built means live?"),
      body:t("Vier Zustände sind denkbar. Ein erfolgreicher Build schließt nur einen aus. Die Seite könnte noch auf die Veröffentlichung warten. Erst ein Blick auf die öffentliche Seite klärt, was dort ankommt.",
        "There are four possible states. A successful build rules out just one. The page could still be waiting for deployment. Checking the public page reveals what visitors actually get."),
      files:["src/lib/erkenntnis.mjs","tests/erkenntnis.test.mjs"]
    },
    {
      label:t("Übergabe","Handoff"), kind:t("Ende der Welle","End of the wave"),
      title:t("Was bleibt offen?","What’s still open?"),
      body:t("Ich gebe dir Befund, Fundstelle und die offene Prüfung privat zurück. Fehlt der Zugriff auf die Website, bleibt die Sichtbarkeit ungeklärt. Mit „Weiter“ kannst du hier wieder ansetzen. Im Labor kann daraus nach menschlicher Prüfung ein Journaleintrag werden.",
        "I return the finding, source and remaining check to you privately. If the website is unreachable, visibility stays unresolved. Say “Continue” to pick up from this handoff. In the lab, human review can turn it into a journal entry."),
      files:["docs/vera.md",".github/agents/vera.agent.md"]
    },
    {
      label:t("Freigabe","Approval"), kind:t("Separat · Mensch und GitHub","Separate · human and GitHub"),
      title:t("Wer entscheidet?","Who decides?"),
      body:t("Ein Mensch entscheidet über die Änderung. GitHub testet den Pull Request. Nach der Übernahme in main baut und veröffentlicht GitHub die Seite und prüft den Einstieg. Den geänderten Satz prüfst du am Ziel selbst.",
        "A person decides whether to accept the change. GitHub tests the pull request. After merge into main, GitHub builds and publishes the site and checks the entry path. Verify the changed sentence on the page itself."),
      files:[".github/workflows/pages.yml","scripts/check_vera_entry.py"]
    }
  ];
  const schedules = {
    wahrheitsschwarm: {
      title:t("Wahrheitsschwarm","Research stream"),
      body:t("Das Skript sucht Quellen. Nur bei aktivierter KI mit Zugangsschlüssel entstehen auch Fragen. GitHub hält neue Entwürfe sieben Tage zur Prüfung bereit. Die Übernahme ins Projekt erfolgt von Hand.",
        "The script looks for sources. Generating questions also requires enabled AI and an access key. GitHub keeps new drafts for seven days. A person decides what to include."),
      file:"scripts/wahrheitsschwarm.py"
    },
    angriffsschwarm: {
      title:t("Angriffsschwarm","Adversarial review"),
      body:t("Das Skript prüft zuerst die Textsammlung. Nur bei aktivierter KI mit Zugangsschlüssel wählt es eine Passage aus und entwirft Einwand, Verteidigung und Einschätzung. Ein Mensch prüft das Ergebnis.",
        "The script checks its source texts first. Only with AI enabled and an access key does it select a passage and draft an objection, a defence and an assessment for human review."),
      file:"scripts/angriffsschwarm.py"
    },
    weltbeobachtung: {
      title:t("Weltbeobachtung","World watch"),
      body:t("Das Skript vergleicht unter anderem sächsische Wohngeldseiten. Nennt die Anleitung ein Portal oder das erforderliche Konto? Die Hinweise landen in einem Prüfbericht.",
        "The script compares public sources, including housing benefit pages in Saxony. Does a page name a portal or the required account? A report collects the findings for review."),
      file:"scripts/weltbeobachtung/watch.py"
    },
    pages: {
      title:t("Website","Website"),
      body:t("GitHub baut und veröffentlicht die Website regelmäßig aus main. Auch eine Übernahme in main löst den Ablauf aus. Bei Pull Requests laufen die Prüfungen ohne Veröffentlichung.",
        "GitHub regularly builds and deploys the site from main. A merge into main also triggers the workflow. Pull requests run checks without publishing."),
      file:"scripts/check_vera_entry.py"
    }
  };
  const directories = {
    src:t("Hier liegen die Seiten, ihr Aussehen und die Mathematik hinter den interaktiven Versuchen.","The pages, their styling and the mathematics behind interactive experiments live here."),
    tests:t("Beispiele und Gegenbeispiele prüfen, ob der Code das hält, was die Beschreibung verspricht.","Examples and counterexamples test whether the code behaves as described."),
    public:t("Fragen, Aussagen, Bilder und Forschungsdaten gelangen von hier auf die Website.","Questions, claims, images and research data reach the website from here."),
    docs:t("Hier findest du mein Profil, die Arbeitsregeln und frühere Korrekturen.","Here you’ll find my profile, working rules and previous corrections."),
    scripts:t("Diese Programme durchsuchen Quellen, bereiten Inhalte auf und prüfen die Website.","These programs search sources, prepare content and check the website."),
    research:t("In research/engine liegen Fragen, Versuche, Journal und Anleitungen des Forschungsmotors. Daneben findest du Gegenmodelle und formale Beweise in Lean.","In research/engine you can find questions, experiments, journal entries and guides for the research engine. This folder also holds countermodels and formal proofs in Lean."),
    ".github":t("Hier stehen die Zeitpläne für GitHub Actions und die Vorlagen für Beiträge.","GitHub Actions schedules and contribution templates live here."),
    data:t("Hier sind Formate und Prüfungen für mögliche Lerndaten festgelegt.","These files specify formats and checks for potential learning data."),
    training:t("Dieser Bereich plant Trainingsläufe. Ein fertiges Vera-Modell gibt es noch nicht.","These files plan training runs. There is no finished Vera model yet."),
    runtime:t("Hier liegt Code für die lokale Ausführung und Prüfung von Modellanfragen.","This code handles and checks local model requests."),
    evals:t("Hier stehen Testfälle und Auswertungen für Modellvergleiche.","Test cases and scoring tools for model comparisons live here."),
    assets:t("Hier liegen die Basisdateien für die Darstellung der Website.","These are base assets used to present the site."),
    "":t("Direkt im Stamm liegen README, Lizenzen und die Konfiguration des Projekts.","The root contains the README, licences and project configuration.")
  };
  return {steps,schedules,directories};
}
