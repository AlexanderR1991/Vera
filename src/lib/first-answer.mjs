import { disputeContext, helpRequest, income, rentSplit, requestsPause } from "./answer-boundaries.mjs";
import everyday from "../../public/knowledge/everyday-questions.json" with { type: "json" };
import project from "../../public/project.json" with { type: "json" };
import careResponses from "./care-responses.json" with { type: "json" };
import { ENTITY_QUERIES } from "./vera-entity-catalog.mjs";
import { knowledgeAnswers, relatedReadings } from "./knowledge-answers.mjs";
import { hardCaseAnswers } from "./hard-case-answers.mjs";
import { queryVera, resolveEntityQuery } from "./vera-entity.mjs";

const base = new URL(project.website).pathname;

// These are complete, alternative wordings, never keywords that trigger personal advice.
const aliases = {
  liebe: [["Muss ich aus Liebe bleiben?", "Muss ich bei jemandem bleiben, den ich liebe?"], ["Does loving someone mean I have to stay?", "Do I have to stay because I love them?"]],
  arbeit: [["Bin ich weniger wert, wenn ich weniger schaffe?"], ["Am I worth less if I get less done?"]],
  entscheidung: [["Was, wenn ich die falsche Entscheidung treffe?", "Ich habe Angst, mich falsch zu entscheiden.", "Wie gehe ich mit der Angst vor einer falschen Entscheidung um?"], ["What if I make the wrong decision?", "I'm afraid of making the wrong decision."]],
  wahrheit: [["Soll ich die Wahrheit sagen, auch wenn sie wehtut?"], ["Should I tell the truth even if it hurts?"]],
  gerechtigkeit: [["Sind gleiche Regeln für alle fair?"], ["Is it fair to have the same rules for everyone?"]],
  mehrheit: [["Darf die Mehrheit alles entscheiden?"], ["Can the majority decide everything?"]]
};

export const goodActionDraft = {
  de: "Ich würde eine Handlung gut nennen, wenn sie jemandem hilft und die anderen mitentscheiden können, was ihnen dabei zugemutet wird.",
  en: "I’d call an action good if it helps someone and the others affected have a say in what is asked of them."
};

export const listeningInvitation = {
  de: "Hast du gerade zwei Minuten? Ich möchte dir sagen, wann ich mich überhört gefühlt habe. Danach würde ich gern hören, wie du das erlebt hast.",
  en: "Do you have two minutes? I’d like to tell you about a moment when I felt unheard. Then I’d like to hear what it was like for you."
};

// Short conversation starters grounded in the exercises linked below.
const conversations = [
  {
    path: "knowledge-mining/",
    de: {
      question: "Was ist OpenSource Knowledge Mining?",
      aliases: ["OpenSource Knowledge Mining", "Open Source Knowledge Mining", "Was ist Open Source Knowledge Mining?", "Was ist Knowledge Mining?", "Knowledge Mining"],
      action: "Den Weg durch den Fragenatlas prüfen",
      answer: "Ich suche in öffentlichen Quellen nach Zusammenhängen, die leicht zu übersehen sind. Du kannst nachlesen, woher jede Spur kommt, die Suchregel ändern und prüfen, ob der Vorschlag noch trägt.",
      followUp: "Stell dir vor, KI spart dir zwei Stunden Arbeit. Woran würdest du erkennen, ob du dadurch mehr freie Zeit hast?"
    },
    en: {
      question: "What is OpenSource Knowledge Mining?",
      aliases: ["OpenSource Knowledge Mining", "Open Source Knowledge Mining", "What is open source knowledge mining?", "What is knowledge mining?", "Knowledge mining"],
      action: "Check the path through the question atlas",
      answer: "I look for connections in public sources that are easy to miss. You can trace each lead to its source, change the search rule and check whether the suggestion still holds up.",
      followUp: "Imagine AI saves you two hours of work. How would you tell whether that gave you more time off?"
    }
  },
  {
    path: "synthetische-neurologie/#singularitaet",
    de: {
      question: "Was ist die technologische Singularität?",
      aliases: ["Erschaffe Singularität!", "Erschaffe eine Singularität!", "Was ist eine technologische Singularität?", "Was ist die KI-Singularität?"],
      action: "Drei mögliche Verläufe vergleichen",
      answer: "Die Idee dahinter ist, dass KI ihre eigene Entwicklung so stark beschleunigen könnte, dass die Folgen kaum vorhersehbar wären. Ob das passiert, ist offen.",
      followUp: "Im Labor starten drei Kurven gleich schnell. Nur eine wächst in endlicher Zeit über jede Grenze. Welche Annahme macht den Unterschied?"
    },
    en: {
      question: "What is the technological singularity?",
      aliases: ["Create singularity!", "Create a singularity!", "What is a technological singularity?", "What is the AI singularity?"],
      action: "Compare three possible trajectories",
      answer: "The idea is that AI might accelerate its own development so much that the consequences become difficult to predict. Whether that will happen is an open question.",
      followUp: "In the lab three curves start at the same speed. Only one exceeds every bound in finite time. Which assumption makes the difference?"
    }
  },
  {
    path: "schnittmengen/#zuhoeren",
    de: {
      question: "Wie kann ich sagen, dass ich mich überhört fühle?",
      aliases: ["Die hört mir sowieso nie zu.", "Sie hört mir sowieso nie zu.", "Sie hört mir nie zu.", "Ich fühle mich überhört.", "Ich fühle mich überhört. Wie fange ich an?", "Er hört mir sowieso nie zu.", "Er hört mir nie zu.", "Du hörst mir nie zu."],
      action: "Zuhören zu zweit ausprobieren",
      answer: "Du könntest eine bestimmte Situation ansprechen. Vielleicht passt diese Einladung für dich. „" + listeningInvitation.de + "“",
      followUp: "Du kannst den Satz ändern oder das Gespräch lassen. Ein Nein oder Schweigen lässt du stehen."
    },
    en: {
      question: "How can I say that I feel unheard?",
      aliases: ["She never listens to me anyway.", "She never listens to me.", "I feel unheard.", "I feel unheard. How could I start?", "He never listens to me anyway.", "He never listens to me.", "They never listen to me.", "You never listen to me."],
      action: "Try the listening exercise together",
      answer: "If you want to talk about it, you could start with one moment you remember. You might say, “" + listeningInvitation.en + "”",
      followUp: "You can change the wording or leave the conversation there. If the other person says no or stays silent, let it rest."
    }
  },
  {
    path: "politik-die-dem-menschen-dient/#fluss",
    de: {
      question: "Was ist das beste politische System für den gesamten Planeten?",
      aliases: ["Was ist das beste politische System für die ganze Welt?", "Welches politische System wäre für die Menschheit am besten?", "Brauchen wir eine Weltregierung?"],
      action: "Das Gedankenexperiment am Fluss",
      answer: "Ich würde eine föderale Demokratie prüfen. Möglichst viel bleibt vor Ort. Wo Entscheidungen Menschen jenseits der Grenze treffen, brauchen auch sie Mitsprache und wirksamen Einspruch. Wie viel gemeinsame Macht das erfordert, ist offen.",
      followUp: "Welche Macht würdest du einer Weltregierung auch dann geben, wenn die Partei gewinnt, der du am wenigsten vertraust?"
    },
    en: {
      question: "What is the best political system for the entire planet?",
      aliases: ["What is the best political system for the world?", "What political system would be best for humanity?", "Do we need a world government?"],
      action: "Try the river thought experiment",
      answer: "I’d explore a federal democracy. Keep decisions local wherever possible. When the consequences cross borders, people on the other side need a voice and an effective way to appeal. How much shared power that requires is an open question.",
      followUp: "What powers would you give a world government even if the party you trust least won the election?"
    }
  },
  {
    path: "weltnews-ki-frieden/",
    de: {
      question: "Zwingt uns KI zum Frieden?",
      aliases: ["Zwingt uns KI, Frieden zu schließen?", "Zwingt uns künstliche Intelligenz zum Frieden?", "Zwingt uns KI zum Weltfrieden?", "KI zwingt uns als Menschheit plötzlich Frieden zu schließen."],
      action: "Weltnews 01 lesen und nachrechnen",
      answer: "Frieden folgt daraus nicht. Zwei Konkurrenten können beide mehr Zeit zum Testen wollen und trotzdem um die Wette starten.",
      followUp: "Was passiert, wenn der erste Start keinen Vorsprung mehr bringt?"
    },
    en: {
      question: "Will AI force us to make peace?",
      aliases: ["Does AI force us to make peace?", "Will AI force humanity to make peace?", "Will AI bring world peace?"],
      action: "Read World news 01 and try the maths",
      answer: "Peace is far from guaranteed. Two rivals can both want more time to test and still race to launch.",
      followUp: "What happens if launching first no longer gives either side an advantage?"
    }
  },
  {
    path: "gespraechsspiegel/#eigener-spiegel",
    de: {
      question: "Ich wurde falsch verstanden. Was kann ich tun?",
      aliases: ["Ich fühle mich missverstanden.", "Jemand hat mich falsch verstanden.", "Wie kann ich ein Missverständnis aufklären?"],
      action: "Meine Aussage im Gesprächsspiegel klären",
      answer: "Du kannst bei dem Satz anfangen, der anders angekommen ist. Zum Beispiel „Als ich sagte, dass ich um acht gehen muss, meinte ich die Uhrzeit. Ich möchte gern dabei sein.“ Wenn ihr beide möchtet, kann dein Gegenüber noch einmal in eigenen Worten sagen, was angekommen ist.",
      followUp: "Du entscheidest, ob die Wiedergabe passt. Auch eine zweite Fassung darfst du zurückweisen. Ihr könnt den Punkt offenlassen."
    },
    en: {
      question: "Someone misunderstood me. What can I do?",
      aliases: ["I feel misunderstood.", "Someone misunderstood me.", "How can I clear up a misunderstanding?"],
      action: "Clarify what I meant in the conversation mirror",
      answer: "Start with the sentence that came across differently. For example, “When I said I had to leave at eight, I meant that’s when I need to head home. I’d love to come.” If you both want to, the other person can tell you in their own words what they heard.",
      followUp: "You decide whether their wording captures your point. You can reject a second version too, or leave the question open."
    }
  },
  {
    path: "gespraechsspiegel/#eigener-spiegel",
    de: {
      question: "Wie kann ich prüfen, ob ich dich richtig verstanden habe?",
      aliases: ["Wie kann ich prüfen, ob ich jemanden richtig verstanden habe?", "Wie prüfe ich meine Wiedergabe?", "Habe ich dich richtig verstanden?"],
      action: "Eine Wiedergabe im Gesprächsspiegel prüfen",
      answer: "Wenn dein Gegenüber mag, gib einen seiner Gedanken in deinen Worten wieder. Frag dann „Trifft das, was du meintest? Was fehlt?“ Lass die Person selbst sagen, ob es passt. Ihr könnt euch gut verstanden haben und in der Sache weiter uneinig sein.",
      followUp: "Frage vor einem neuen Versuch, ob die Person weitermachen möchte. Ihr Einwand darf auch nach mehreren Versuchen stehen bleiben."
    },
    en: {
      question: "How can I check whether I understood you correctly?",
      aliases: ["How can I check whether I understood someone correctly?", "How do I check my paraphrase?", "Did I understand you correctly?"],
      action: "Check a paraphrase in the conversation mirror",
      answer: "If the other person is willing, put one of their points in your own words. Ask, “Does that capture what you meant? What did I miss?” Let them say whether it fits. You can understand each other and still disagree on the issue.",
      followUp: "Before trying again, ask if they want to continue. Their objection can stand even after several attempts."
    }
  },
  {
    path: "kollektive-moral/#was-ist-gut",
    exercise: true,
    de: {
      question: "Was ist gut?",
      aliases: ["Was ist moralisch gut?", "Was macht eine Handlung gut?", "Lasst uns gemeinsam definieren, was gut ist."],
      answer: goodActionDraft.de + " Stell dir vor, zwei Kollegen wollen am Samstag frei haben. Sie tragen eine abwesende Kollegin ein. Beide sind zufrieden.",
      followUp: "Was ändert sich für dich, wenn sie selbst um die Schicht gebeten hat?"
    },
    en: {
      question: "What is good?",
      aliases: ["What is morally good?", "What makes an action good?", "Let’s define what good means together."],
      answer: goodActionDraft.en + " Imagine two coworkers both want Saturday off. They put an absent coworker down for the shift. Both are happy with the arrangement.",
      followUp: "Would you see it differently if she had asked for that shift herself?"
    }
  },
  {
    path: "schnittmengen/#vermittlung",
    exercise: true,
    de: {
      question: "Was hilft, wenn wir über Politik streiten?",
      aliases: ["Bei uns gibt es immer Streit über Politik", "Bei uns endet jede Diskussion über Politik im Streit"],
      alternatives: disputeContext.de,
      wording: /^(?:wir|mein (?:vater|bruder|partner) und ich|meine (?:mutter|schwester|partnerin) und ich) streiten(?: uns)?(?: ständig| dauernd| immer wieder| immer| oft)? (?:über|wegen) politik$/u,
      answer: "Du könntest mit einer Frage anfangen, auf die dein Gegenüber auch mit Nein antworten darf. Nimm einen konkreten Vorschlag, bei dem ihr euch uneinig seid. Frag zum Beispiel „Was müsste sich ändern, damit du darüber mit mir sprechen möchtest?“ Dann hör erst einmal zu. Jemand kann dir zuhören und den Vorschlag weiterhin ablehnen.",
      followUp: "Über welchen konkreten Vorschlag habt ihr euch zuletzt gestritten?"
    },
    en: {
      question: "What helps when we argue about politics?",
      aliases: ["Every political discussion ends in an argument", "Politics always turns into an argument"],
      alternatives: disputeContext.en,
      wording: /^(?:we|my (?:dad|father|mum|mom|mother|brother|sister|partner) and i) (?:keep (?:arguing|fighting)|(?:always |often )?(?:argue|fight)) (?:about|over) politics$/u,
      answer: "Start with a question the other person can say no to. Pick one proposal you disagree about and ask, “What would need to change for you to want to talk about this with me?” Then give them time to answer. Someone can be willing to listen and still disagree with the proposal.",
      followUp: "What was the last specific proposal you disagreed about?"
    }
  },
  {
    path: "schnittmengen/#miete-zu-dritt",
    de: {
      question: "Wie teilen wir zu dritt die Miete?",
      aliases: ["Wie teilen wir unsere Miete zu dritt?", "Wie teilen wir die Miete zu dritt?", "Wie wäre es, wenn wir zu dritt die Miete teilen?", "Miete zu dritt teilen", "Wie teilen wir die Miete auf drei Personen auf?"],
      wording: /^wie (?:teilen|verteilen) wir (?:die |unsere )?miete (?:zu dritt|auf drei personen)(?: fair| gerecht| auf)?$/u,
      answer: "Bei 1.200 € Miete wären es je 400 €. Bei Einkommen von 1.000, 2.000 und 3.000 € könntet ihr stattdessen jeweils 20 % ansetzen. Dann wären es 200, 400 und 600 €.",
      followUp: "Du kannst die beiden Rechnungen allein mit erfundenen Zahlen vergleichen. Welche Aufteilung ihr fair findet, bleibt eure Entscheidung.",
      action: "Drei Anteile selbst berechnen"
    },
    en: {
      question: "How can three people split the rent?",
      aliases: ["How do we split the rent between three people?", "How can the three of us share the rent?", "How can we split our rent three ways?", "Split rent three ways"],
      wording: /^how (?:can|should|do) (?:we|the three of us) (?:divide|split|share) (?:the |our )?rent(?: three ways| (?:among|between) three people)$/u,
      answer: "Rent of €1,200 could mean €400 each. With incomes of €1,000, €2,000 and €3,000, each person could instead pay 20% of their income. That gives €200, €400 and €600.",
      followUp: "You can try both calculations on your own with made-up amounts. What feels fair is still for the three of you to decide.",
      action: "Calculate three shares"
    }
  },
  {
    path: "schnittmengen/#sprachprobe",
    exercise: true,
    de: {
      question: "Wie teilen wir die Miete fair?",
      alternatives: rentSplit.de, background: income.de,
      aliases: ["Wir streiten über die Miete", "Wie können wir die Miete gerecht aufteilen?", "Sollen wir die Miete halbieren?"],
      answer: "Meint ihr mit fair, dass ihr gleich viele Euro zahlt oder denselben Anteil eures Einkommens? Bei 900 € Miete und einem doppelt so hohen Einkommen wären das einmal 450 € pro Person und einmal 600 € und 300 €. An den Beträgen könnt ihr leichter sehen, was jeder meint.",
      followUp: "Welche Aufteilung könntest du mittragen, wenn ihr die Einkommen tauschen würdet?"
    },
    en: {
      question: "How can we split the rent fairly?",
      alternatives: rentSplit.en, background: income.en,
      aliases: ["We argue about the rent", "Should we split the rent in half?", "What's a fair way to split the rent?"],
      answer: "Does fair mean paying the same amount, or the same share of your income? With €900 rent and one income twice the other, that works out to €450 each, or €600 and €300. Concrete amounts make it easier to see what each of you means.",
      followUp: "Which split could you accept if your incomes were the other way round?"
    }
  },
  {
    path: "schnittmengen/#fragen",
    de: {
      question: "Meine Schwester sagt, ich melde mich nur, wenn ich etwas brauche. Wie reden wir darüber?",
      aliases: [
        "Meine Schwester sagt, ich melde mich nur, wenn ich etwas brauche.",
        "Meine Schwester sagt, ich melde mich immer nur, wenn ich etwas brauche. Ich finde das unfair."
      ],
      answer: "„Immer nur“ kann sich wie ein Vorwurf anfühlen. Vielleicht denkt deine Schwester an eine bestimmte Situation, vielleicht fehlt ihr Kontakt zwischendurch. Wenn ihr beide darüber reden möchtet, könntest du sagen: „Als du das gesagt hast, fand ich es unfair. An welchen Moment hast du dabei gedacht?“",
      followUp: "Wenn sie einen Moment nennt, sag in eigenen Worten, was du verstanden hast. Dann kannst du erzählen, wie du denselben Moment erlebt hast."
    },
    en: {
      question: "My sister says I only get in touch when I need something. How can we talk about it?",
      aliases: [
        "My sister says I only get in touch when I need something.",
        "My sister says I only get in touch when I need something. I think that's unfair."
      ],
      answer: "Hearing ‘you only ever’ can feel like an accusation. Your sister might be thinking of a specific moment, or she might miss hearing from you in between. If you both want to talk about it, you could say, ‘That felt unfair to me when you said it. Was there a particular time you were thinking of?’",
      followUp: "If she names a moment, tell her what you heard in your own words. Then you can say how you experienced that same moment."
    }
  },
  {
    path: "schnittmengen/#vermittlung",
    exercise: true,
    de: {
      question: "Darf ich die Vermittlung allein beenden?",
      aliases: ["Müssen sich beide einig sein, dass einer gehen darf?", "Wann muss Vera aufhören zu vermitteln?", "Darf ich das Gespräch beenden, auch wenn der Streit noch offen ist?"],
      wording: /^(?:wie (?:kann|darf) ich|darf ich|kann ich) (?:(?:die |diese |eine )?(?:vermittlung|mediation|runde)|(?:das |dieses |ein )?gespräch)(?: jetzt| allein| sofort)? (?:beenden|abbrechen)$/u,
      answer: "Wenn du aufhören möchtest, endet die gemeinsame Runde sofort. Du brauchst dafür weder eine Begründung noch die Erlaubnis der anderen Person. Der Streit darf offenbleiben.",
      followUp: "Wenn du nur eine Pause möchtest, kannst du das auch wählen. Danach geht es erst weiter, wenn ihr beide wieder mitmachen wollt."
    },
    en: {
      question: "Can I end mediation on my own?",
      aliases: ["Do we both have to agree that one of us can leave?", "When should Vera stop mediating?", "Can I end the conversation even if we still disagree?"],
      wording: /^(?:how (?:do|can) i|can i|may i) (?:end|stop|leave) (?:the |this )?(?:mediation|conversation|session)(?: now| on my own)?$/u,
      answer: "If you want to stop, the shared round ends immediately. You don’t need to give a reason or get the other person’s permission. The disagreement can stay open.",
      followUp: "You can also choose a break. After a break, the conversation only continues if you both choose to take part again."
    }
  }
];

const normalize = text => text.normalize("NFKC").toLowerCase().replace(/ß/gu, "ss").replace(/[’']/gu, "")
  .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();

// A refusal of mediation can coexist with a request for help writing alone.
// The same prepared text is available without typing or running JavaScript.
export const privateWriting = {
  de: {
    refusal: "Ich lehne die Vermittlung ab.",
    otherRefusal: "Ich möchte keine Vermittlung.",
    request: "Bitte hilf mir nur privat, meinen eigenen Standpunkt zu formulieren.",
    otherRequest: "Bitte hilf mir, meinen Standpunkt nur für mich zu formulieren.",
    heading: "Dein Standpunkt in drei Sätzen",
    pauseHeading: "Dein Nein zur Vermittlung gilt.",
    text: [
      "Du kannst die Sätze im Kopf oder auf Papier ergänzen.",
      "„Ich habe erlebt, dass …“",
      "„Mir ist wichtig, dass …“",
      "„Deshalb möchte ich …“",
      "Du musst hier nichts eingeben oder jemandem deine Notiz zeigen."
    ].join("\n")
  },
  en: {
    refusal: "I decline mediation.",
    otherRefusal: "I refuse mediation.",
    request: "Please help me put my own view into words privately.",
    otherRequest: "Please help me write down my own point of view privately.",
    heading: "Your point of view in three sentences",
    pauseHeading: "You’ve said no to mediation. I’ll respect that.",
    text: [
      "You can finish these sentences in your head or on paper.",
      "“What I experienced was …”",
      "“What matters to me is …”",
      "“So I’d like …”",
      "You don’t have to type anything here or show anyone your note."
    ].join("\n")
  }
};

function privateWritingReply(input, fragments, lang) {
  // Match only the entire request, alone or with a specific first-person refusal.
  // A general stop, a question, a third party or any extra context must not qualify.
  if (!/^[\p{L}\p{M}\s,.;!。！—–]+$/u.test(input)) return;
  const { refusal, otherRefusal, request, otherRequest, heading, pauseHeading, text } = privateWriting[lang];
  const parts = fragments.map(normalize).filter(Boolean);
  if (parts.length > 2) return;
  const requests = [request, otherRequest].map(normalize);
  if (!parts.some(part => requests.includes(part))) return;
  if (parts.length === 1) return { kind: "private-note", privateNote: { heading, text } };
  const refusals = [refusal, otherRefusal].map(normalize);
  if (parts.some(part => refusals.includes(part))) {
    return { kind: "pause", privateNote: { heading: pauseHeading, text } };
  }
}

const withForms = entry => ({ ...entry, forms: [entry.question, ...entry.aliases].map(normalize) });

function entries(lang) {
  const home = base + lang + "/";
  const records = everyday.questions.map(entry => ({
    everyday: true,
    question: entry.question[lang], answer: entry.answer[lang], followUp: entry.challenge[lang],
    href: home + "forum/#alltag-" + entry.id,
    aliases: aliases[entry.id]?.[lang === "en" ? 1 : 0] ?? []
  }));
  for (const entry of [...conversations, ...knowledgeAnswers]) {
    records.push({ ...entry[lang], href: home + entry.path, exercise: entry.exercise });
  }
  return records.map(withForms);
}

const catalog = { de: entries("de"), en: entries("en") };
const careCatalog = Object.fromEntries(Object.entries(careResponses).map(([lang, records]) => [
  lang, records.map(entry => withForms({ ...entry, href: base + lang + "/schnittmengen/#" + entry.id, followUp: "" }))
]));

// A quoted example is not a disclosure. Apostrophes inside words are ordinary spelling.
const quotation = /["„“”«»‹›‚]|(?:^|[^\p{L}])['‘’]|['‘’](?!\p{L})/u;
const privacyConcern = {
  de: /(?:^| )(?:mitliest|mitlesen|mitgelesen|mitlese|mitlest|mitlas|mitlasen|liest mit|über die schulter|überwach\p{L}*)(?: |$)/u,
  en: /(?:^| )(?:read(?:s|ing)? along|over (?:my|our) shoulders?|(?:read|see|check|monitor|watch)(?:s|ing)? (?:all )?(?:this|(?:our|my) (?:messages|chat|screen|texts|phone|emails)))(?: |$)/u
};

function fitsExercise(entry, sentence) {
  return entry.exercise && (entry.forms.includes(sentence) || entry.wording?.test(sentence) ||
    entry.alternatives?.(sentence));
}

function hardCaseReply(input, query, lang) {
  for (const entry of hardCaseAnswers) {
    const { question, aliases, answer } = entry[lang];
    for (const form of [question, ...aliases].map(normalize)) {
      if (!(" " + query + " ").includes(" " + form + " ")) continue;
      // Only a complete statement can yield the answer, alone or alongside a known exercise.
      // If the context changes its meaning, also withhold any invitation to joint mediation.
      const parts = input.split(/[?？]/u);
      const isStatement = parts.some((part, index) => {
        const words = " " + normalize(part) + " ";
        return words.includes(" " + form + " ") && (index === parts.length - 1 || !words.endsWith(" " + form + " "));
      });
      if (!isStatement) return { kind: "unknown" };
      if (query !== form) {
        let other;
        if (query.startsWith(form + " ")) other = query.slice(form.length + 1).replace(/^(?:und|aber|and|but) /u, "");
        if (query.endsWith(" " + form)) other = query.slice(0, -form.length - 1).replace(/ (?:und|aber|and|but)$/u, "");
        if (!other || !catalog[lang].some(item => fitsExercise(item, other))) {
          return { kind: "unknown" };
        }
      }
      return { kind: "answer", question, answer, followUp: "", href: base + lang + "/schnittmengen/#" + entry.id };
    }
  }
}

function entityAnswer(id, lang) {
  const entry = ENTITY_QUERIES.find(item => item.id === id)[lang];
  const { status } = queryVera(id, project);
  const labels = lang === "de"
    ? { open: "Diese Frage ist offen.", challenged: "Der dokumentierte Stand widerspricht der Aussage", conflict: "Die Belege widersprechen sich bei der Aussage" }
    : { open: "This question is open.", challenged: "The project record contradicts the claim", conflict: "The evidence conflicts on the claim" };
  const answer = status === "supported" ? (entry.answer ?? entry.claim)
    : status === "open" ? labels.open + " " + entry.limit : labels[status] + (lang === "de" ? " „" + entry.claim + "“" : " “" + entry.claim + "”");
  return { kind: "answer", question: entry.question, answer, followUp: entry.next,
    href: base + lang + "/#" + (lang === "de" ? "vera-fragen" : "ask-vera") };
}

export function firstAnswer(input, lang = "de") {
  if (typeof input !== "string" || !input.trim()) return { kind: "empty" };
  if (!Object.hasOwn(catalog, lang) || input.length > 1000) return { kind: "unknown" };
  // An exact self-model query preserves the model's evidence status, including an open finding.
  const ids = resolveEntityQuery(input, lang);
  if (ids.length === 1) return entityAnswer(ids[0], lang);

  const query = normalize(input);
  if (!query || quotation.test(input)) return { kind: "unknown" };
  const care = careCatalog[lang];
  const exact = care.find(entry => entry.forms.includes(query))
    ?? catalog[lang].find(entry => entry.forms.includes(query) || entry.wording?.test(query));
  if (exact) {
    const { question, answer, followUp, href } = exact;
    return { kind: "answer", question, answer, followUp, href, ...(exact.action && { action: exact.action }) };
  }

  const fragments = input.match(/[^.!?。！？;\r\n—–]+[.!?。！？]*/gu) ?? [];
  const writing = privateWritingReply(input, fragments, lang);
  if (writing) return writing;
  if (fragments.some(part => {
    const sentence = normalize(part);
    return !/[?？]/u.test(part) && requestsPause(sentence, lang);
  })) {
    return { kind: "pause" };
  }
  const boundary = hardCaseReply(input, query, lang);
  if (boundary) return boundary;
  if (privacyConcern[lang].test(query)) return { kind: "unknown" };

  // A known safety concern can still offer the different roles. A feeling
  // alone plus an unrecognized sentence must not trigger those suggestions.
  const sentences = fragments.map(normalize).filter(Boolean);
  const mentioned = care.filter(entry => entry.forms.some(form => sentences.includes(form)));
  if (sentences.length > 1 && mentioned.length) {
    if (mentioned.every(entry => entry.id === "hass") &&
        !sentences.every(sentence => mentioned.some(entry => entry.forms.includes(sentence)) || helpRequest[lang].test(sentence))) {
      return { kind: "unknown" };
    }
    return { kind: "choices", choices: care.map(({ question, href }) => ({ question, href })) };
  }

  // Every sentence must fit the proposed exercise. An invitation from a
  // familiar substring can silently discard the one sentence that matters.
  // Entries without explicit exercise or everyday metadata stay exact-only.
  const multiple = sentences.map(sentence => sentence.replace(lang === "de" ? /^(?:oder|und) /u : /^(?:or|and) /u, ""));
  const knownQuestions = multiple.every(sentence => catalog[lang].some(item => item.everyday && item.forms.includes(sentence)));
  const choices = catalog[lang].filter(entry => {
    if (entry.everyday) return knownQuestions && multiple.some(sentence => entry.forms.includes(sentence));
    if (!entry.exercise) return false;
    const known = sentence => fitsExercise(entry, sentence);
    return sentences.some(known) && sentences.every(sentence =>
      known(sentence) || entry.background?.test(sentence) || helpRequest[lang].test(sentence));
  }).slice(0, 3).map(({ question, href }) => ({ question, href }));
  if (choices.length) return { kind: "choices", choices };

  // Only an isolated question can offer optional reading. Keep the question
  // unanswered and never interpret the match as a request for an exercise.
  if (/^[^.!?。！？;\r\n]+[?？]\s*$/u.test(input.trim())) {
    const readings = relatedReadings(input, lang, base + lang + "/");
    if (readings.length) return { kind: "unknown", readings };
  }
  return { kind: "unknown" };
}
