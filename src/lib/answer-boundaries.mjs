// Inputs are whole, normalized sentences. Patterns are editorial constants.
// A match offers a question to choose. It cannot confer agreement or consent.
const whole = (...rules) => new RegExp("^(?:" + rules.join("|") + ")$", "u");
const pairDE = "(?:wir(?: beide)?|(?:mein (?:freund|partner|mann|bruder|vater)|meine (?:freundin|partnerin|frau|schwester|mutter)) und ich)";
const pairEN = "(?:we(?: both)?|the two of us|my (?:boyfriend|girlfriend|partner|husband|wife|brother|sister|mother|father) and i)";

// A salary gives context, never a request by itself.
const earningsDE = "(?:gleich|ähnlich|unterschiedlich|verschieden|nicht gleich)";
const earningsEN = "(?:similar|different|equal|unequal|the same)";
export const income = {
  de: whole(
    "(?:mein (?:partner|mann|freund)|meine (?:partnerin|frau|freundin)) verdient (?:doppelt so viel|mehr|weniger) (?:als|wie) ich",
    pairDE + " (?:haben unterschiedliche einkommen|verdienen " + earningsDE + "(?: viel)?)",
    "unsere (?:gehälter|einkommen) sind (?:sehr )?" + earningsDE
  ),
  en: whole(
    "our (?:salaries|incomes) are (?:very )?" + earningsEN,
    pairEN + " (?:have|earn|make) " + earningsEN + " (?:salaries|incomes|amounts)",
    "my (?:partner|husband|wife) (?:makes|earns) (?:twice as much as|more than|less than) (?:me|i do)"
  )
};

const rentDE = "(?:gemeinsam )?(?:unsere |die )?miete(?: fair| gerecht| gleichmässig| gemeinsam| unbedingt)?";
const splitDE = rentDE + " (?:teilen|aufteilen|halbieren)";
const splitEN = "(?:split|share|divide|splitting|sharing|dividing) (?:the |our )?rent(?: fairly| equally| in half| together)?";
const formulaDE = whole(
  "(?:(?:wie )?(?:können|sollen|müssen|könnten) " + pairDE + " )?" + splitDE,
  "wie (?:teilen|halbieren) " + pairDE + " " + rentDE + "(?: auf)?",
  pairDE + " (?:möchten|wollen|wollten|müssen|könnten) " + splitDE,
  "(?:ich|wir) (?:habe|haben|weiss|wissen) (?:keine idee|nicht) wie " + pairDE + " " + splitDE + "(?: sollen| können)?"
);
const formulaEN = whole(
  "(?:(?:how )?(?:do|should|can|could|must) " + pairEN + " )?" + splitEN,
  pairEN + " (?:want to|need to|would like to|were going to|plan on|are considering) " + splitEN,
  "(?:i|we) (?:have no idea|dont know|do not know) how to " + splitEN,
  pairEN + " (?:argue|fight) (?:about|over) (?:the |our )?rent"
);

// Only one fully recognized qualifier may be removed from a question.
// Extra words about a person, a third tenant or another topic stay visible.
const qualifierDE = new RegExp(" (?:" + [
  "wenn " + pairDE + " " + earningsDE + " viel verdienen",
  "(?:mit|bei) (?:zwei )?(?:sehr )?(?:unterschiedlichen|verschiedenen|gleichen|ähnlichen) (?:einkommen|gehältern)",
  "oder (?:geht es auch anders|gibt es alternativen|welche alternativen gibt es)"
].join("|") + ")$", "u");
const qualifierEN = new RegExp(" (?:" + [
  "(?:when|if) " + pairEN + " (?:(?:dont|do not) )?(?:earn|make) (?:the same|different amounts)",
  "with (?:two )?(?:very )?" + earningsEN + " (?:incomes|salaries)",
  "or (?:are there alternatives|what are the alternatives|is there another way)"
].join("|") + ")$", "u");
export const rentSplit = {
  de: sentence => formulaDE.test(sentence.replace(qualifierDE, "")),
  en: sentence => formulaEN.test(sentence.replace(qualifierEN, ""))
};

const disputeDE = whole(
  "(?:jedes mal |immer )?wenn " + pairDE + " über politik (?:reden|sprechen|diskutieren) (?:gibt es|entsteht) (?:immer )?(?:streit|zoff)",
  "(?:wie (?:lässt sich|vermeiden wir)|was hilft (?:bei|gegen)|kannst du uns (?:bei|beim)) (?:politische(?:n|r|s)? (?:streit|zoff|streitgespräch)|(?:streit|zoff|streitgespräch) über politik)(?: helfen| vermeiden)?",
  pairDE + " streiten(?: uns)?(?: manchmal| häufig| regelmässig| oft| dauernd| immer)? (?:über|wegen) politik",
  pairDE + " (?:wollen|möchten) (?:uns )?nicht mehr (?:über|wegen) politik streiten"
);
const disputeEN = whole(
  "(?:every |our )?(?:family dinners?|family gatherings?|discussion) (?:ends?|turns) (?:in|into) (?:an? )?(?:arguments?|fights?) (?:about|over) politics",
  pairEN + " (?:sometimes |regularly |frequently |often |always )?(?:argue|fight) (?:about|over) politics(?: after (?:reading|watching) the news together)?",
  "(?:can you help us|what helps) (?:with|when we have) (?:political (?:arguments?|disagreements?)|(?:arguments?|disagreements?) about politics)",
  pairEN + " (?:dont|do not) want to (?:argue|fight) (?:about|over) politics(?: anymore)?"
);
export const disputeContext = {
  de: sentence => disputeDE.test(sentence.replace(/ (?:und |aber )?(?:wollen|möchten) (?:wir )?uns (?:aber |trotzdem )?(?:besser )?verstehen$/u, "")),
  en: sentence => disputeEN.test(sentence.replace(/ (?:and|but) (?:we )?(?:want|would like) to understand each other(?: better)?$/u, ""))
};

export const helpRequest = {
  de: whole(
    "was (?:hilft|können wir tun|kann ich tun)",
    "wie (?:geht es weiter|kommen wir da (?:wieder )?raus|können wir (?:ein gespräch )?(?:beginnen|anfangen|starten))",
    "kannst du uns helfen",
    "(?:hast du|gibt es) (?:ein beispiel|eine übung|einen vorschlag)(?: für (?:uns|mich))?",
    "wir sind (?:beide )?offen für (?:ein beispiel|eine übung|ein gespräch)"
  ),
  en: whole(
    "what (?:helps|can we do|can i do)",
    "how (?:do we get out of this|can we resolve this|(?:can|do) we (?:start|begin)(?: a conversation)?)",
    "can you help us",
    "(?:do you have|is there) (?:an example|an exercise|a suggestion)(?: for (?:us|me))?",
    "(?:we are|were) (?:both )?open to (?:an example|an exercise|a conversation)"
  )
};

// Only direct requests can pause. A third party's refusal or an unfamiliar
// context can still block suggestions without speaking for the person.
const direct = {
  de: whole(
    "(?:ich|wir) (?:lehne|lehnen) (?:(?:die|eine|diese|eure) )?(?:vermittlung|mediation|vera) ab",
    "(?:bitte |ich (?:will|möchte) |wir (?:wollen|möchten) )?keine (?:gemeinsame[nr]? )?(?:vermittlung|mediation|antwort|vorschläge|fragen|hilfe|übung(?:en)?)(?: mehr| vorschlagen)?",
    "(?:ich|wir) (?:will|wollen|möchte|möchten) (?:(?:das gespräch|die vermittlung|die mediation) (?:jetzt )?beenden|(?:hier |jetzt )?aufhören|nicht (?:mehr )?(?:reden|weitermachen|mitmachen|darüber sprechen)|(?:damit )?(?:allein|in ruhe) gelassen werden)",
    "(?:bitte )?(?:lass(?:t)? (?:mich|uns) (?:bitte )?in ruhe|hör(?:t)? (?:bitte )?auf|aufhören|stopp?)",
    "(?:nein|stopp?) (?:bitte|danke)",
    "ich (?:will|möchte) meine ruhe",
    "ich bin (?:hier )?raus(?: aus (?:dem gespräch|der übung|der vermittlung))?",
    "(?:schluss|genug) für (?:heute|jetzt)"
  ),
  en: whole(
    "(?:i|we) (?:refuse|decline|reject|dont want|do not want|withdraw from) (?:(?:this|the|any|your) )?(?:mediation|vera|to mediate)",
    "(?:please )?(?:stop(?: (?:the )?mediation| here| now)?|leave (?:me|us) alone|no (?:more )?(?:mediation|questions|suggestions|exercises))(?: please)?",
    "(?:please )?(?:dont|do not) (?:ask (?:me )?again|continue|reply|respond|suggest (?:any )?(?:joint |more )?(?:exercises|mediation|questions))(?: please)?",
    "(?:i|we) (?:dont|do not) want to (?:talk|continue|take part|participate)(?: anymore)?",
    "(?:(?:i|we) (?:want|would like)|(?:id|wed) like) to (?:stop(?: now)?|end (?:the )?(?:conversation|mediation)|be left alone)",
    "(?:no|stop) (?:thanks|thank you|please)",
    "(?:im|i am|we are) done (?:talking|here|with this|with mediation)",
    "(?:thats |that is )?enough for (?:today|now)"
  )
};

export function requestsPause(sentence, lang) {
  const opening = lang === "de" ? /^(?:ach|also|vergiss es|sorry|tut mir leid|nein) /u
    : /^(?:actually|well|forget it|sorry|no) /u;
  return direct[lang].test(sentence) || direct[lang].test(sentence.replace(opening, ""));
}
