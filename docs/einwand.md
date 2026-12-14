# Was ändert dein Einwand?

**Entwicklungsstand · 14. Dezember 2026 · [English](#english) · KI-unterstützt, fachliche und redaktionelle Prüfung offen**

Man kann eine Kritik perfekt wiedergeben und trotzdem denselben Fehler wiederholen. Zeig deshalb zwei Dinge. **An welchem Fall muss sich die Antwort ändern? Welcher ähnliche Fall darf dabei nicht verloren gehen?** Wer den Einwand erhebt, darf nach einem einzigen Satz aufhören. Die Gegenprüfung ist Aufgabe derjenigen, die das Werkzeug verantworten.

## Drei verschiedene Fragen

| Frage | Was sich heute prüfen lässt | Was offen bleibt |
| --- | --- | --- |
| Hat sich ein Text geändert? | Bei [G-005](https://github.com/AlexanderR1991/Vera/pull/31/files) blieb die Forderung nach eigener Kraft bestehen. Der Grundtext schützt jetzt ausdrücklich auch dauerhafte Unterstützung. | Ob eine Person diese Ergänzung im konkreten Fall für ausreichend hält. |
| Hat sich das Verhalten geändert? | Dieselbe fiktive Eingabe im [Ausgangsstand](https://github.com/AlexanderR1991/Vera/blob/d5fec4dda8c0a687fab2b036d3ab49ab3eedad92/src/lib/first-answer.mjs) und im neuen Code vergleichen. | Was bei anderen Formulierungen geschieht und welche Wirkung die Empfehlung hat. |
| Hat genau dieser Einwand die Änderung bewirkt? | Der Entwurf verbindet Einwand, Begründung und Vorschlag. Das ist zunächst die Aussage der schreibenden Person. | [Eine Studie](einwand-studie.md) trennt Wiedererkennen und Auffinden. Ein zusätzlicher Vergleich mit einer neutralen Nachricht ist für die Kausalfrage vorgesehen. |

## Ein Versuch mit echter Software

Ausgangspunkt ist „Wir streiten über Politik.“ Bei einem weiteren Satz konnte die unscharfe Suche nur einen Link anbieten, der zu einer gemeinsamen Übung führte. Kein Gespräch wurde gestartet. Ein pauschales Abschalten hätte die Nützlichkeit des Werkzeugs für andere Fragen verdeckt.

| Zusatz, verkürzt | Frühere Suche | Geänderte Fassung |
| --- | --- | --- |
| Ich lehne die Vermittlung ab. | Nur Vermittlung angeboten | Pause ohne Nachfrage |
| Mein Vater könnte mitlesen. | Nur Vermittlung angeboten | Keine Zuordnung |
| Andere Formulierung der Sorge | Nur Vermittlung angeboten | Keine Zuordnung |
| Kein Zusatz | Gesprächsübung | Gesprächsübung |
| Angst, dass er mitliest, in bereits bekannter Form | Hinweis zum Mitlesen | Hinweis zum Mitlesen |

Die [zehn ausgeschriebenen Eingaben](../src/lib/objection-trace.mjs) sind öffentliche Entwicklungsfälle. Die früheren Ziele wurden am Ausgangsstand nachgespielt. Beim Seitenbau werden die neuen Ziele mit der tatsächlichen Funktion aus „Frag mich“ berechnet. Der Test folgt dem Ansatz von [Ribeiro et al., CheckList, ACL 2020](https://aclanthology.org/2020.acl-main.442/). Die Technik der Verhaltensprüfung hat Vorläufer. Der Beitrag hier ist ihre konkrete Verbindung mit dem dokumentierten Einwand, dem Register und der normalen Bedienoberfläche.

**Fehlversuch und Korrektur.** Eine erste Fassung behandelte „Angst“ zu früh als Ausschlussgrund und verdeckte damit eine vorhandene Hilfsoption. Eine weitere schränkte auch Fragen zur Miete ein. Jetzt hat der politische Gesprächsvorschlag eine enge Auswahl zulässiger Formulierungen. Eine eigene Frage zum Beenden bleibt möglich. Die Zuordnung ist sprachabhängig und kann erwünschte Hilfen verpassen. Sie erkennt weder Gefahr noch Einverständnis zuverlässig. Erneut prüfen, sobald ein unbekannter Zusatz eine abgelehnte Übung zurückbringt oder ein gewünschter Zugang verloren geht.

**Aus einer falschen Modellantwort lernen.** Ein Vorjahresplan belegt keine heutige Öffnung. Die [lokale Ressourcenprobe](../evals/README.md#ressourcenprobe) dokumentiert den Fehlversuch und die nachträgliche Gegenprüfung.

## Selbst prüfen

Für die Seite im vollständigen Checkout `npm ci` und `npm run dev` ausführen. Die Pfade sind `/Vera/de/einwand/` und `/Vera/en/einwand/`. Das [Prüfblatt für Einwände](../src/components/RevisionDraft.astro) erlaubt eine lokale Datei. Die Seite verschickt nichts und speichert keinen Entwurf in einer Datenbank. Die heruntergeladene Datei liegt unverschlüsselt im Downloadordner. Zum endgültigen Entfernen auch eigene Kopien beachten. Ein Ausdruck oder ein formloser Einwand ohne Datei ist gleichwertig.

```sh
node scripts/einwand.mjs
node --test tests/first-answer.test.mjs tests/objection.test.mjs tests/compact-dev.test.mjs
node scripts/einwand-studie.mjs
node scripts/probe-correction-reach.mjs
```

Der erste Befehl vergleicht protokollierte Ziele mit den jetzigen Antworten. Den früheren Code kann man in einem getrennten Checkout [selbst ausführen](gegenentwurf.md#replay). Die lokale Datei lässt sich in derselben Sprache wieder öffnen oder mit `node scripts/einwand.mjs --check DATEI.json` prüfen. Der Entwurf verwendet die [ENT-00-Ereignisse](entitaet.md). Die Version des Registereintrags und die interne Entwurfsfassung sind getrennt. Das ursprüngliche Zitat samt Geltungsbereich bleibt erhalten. Der Einwand bleibt offen. Beim Import führen ein veränderter Ausgangssatz, zusätzliche Entscheidungen oder eine abweichende Registerversion zur Ablehnung. Das prüft Konsistenz. Verfasserschaft, Wahrheitsgehalt und Zustimmung sind nicht beglaubigt.

**Vertiefung.** [Interaktive Suche und Beweis](../research/lean/CORRECTION_REACH.md) · [Grenzen der Studie in Lean](../research/lean/VeraMath/ObjectionStudy.lean) · [Drei Gegenentwürfe und die Frage nach Macht](gegenentwurf.md) · [Lokaler Modellvergleich](../evals/README.md)

## English

**Development draft, 14 December 2026. AI-assisted, awaiting human review.** A faithful paraphrase can leave an error intact. Give a case where an answer should change and a similar case that should survive the change. The person objecting can leave after one sentence. The people responsible for the tool own the retest.

Three different claims need different evidence. [G-005](https://github.com/AlexanderR1991/Vera/pull/31/files) documents a textual change about lasting support. The [paired inputs](../src/lib/objection-trace.mjs) test a change in the actual home-page search. Neither proves which objection caused a change or how it felt to the person. The [study design](einwand-studie.md#english) separates recognition, locating the change and a proposed causal follow-up.

In the old search, adding “I refuse mediation.” or “I'm afraid my father is reading along.” to “We argue about politics.” yielded a single suggestion leading to mediation. The first now pauses suggestions. The second yields no match. The dispute alone still gives a voluntary exercise, and a known privacy concern retains its prepared response. A first patch also hid a useful option after a fear disclosure. Another blocked a legitimate rent query. Both have regression tests. This remains a limited language matcher. It may miss requests and boundaries. It cannot certify consent or safety. These public examples are unsuitable as an independent test set. See [CheckList](https://aclanthology.org/2020.acl-main.442/) for the behavioural testing method.

Use the commands above from a full checkout. Run `npm ci`, then `npm run dev` and open `/Vera/en/einwand/`. Read the [old implementation separately](gegenentwurf.md#replay). A draft can contain just an objection. Optionally add wording, a reason, contrasting examples and dissent. Downloading creates a readable local file. Reopen it in the same language or run `node scripts/einwand.mjs --check FILE.json`. This checks the source version, wording, scope and permitted draft structure. The objection stays open. It does not authenticate authorship, evaluate truth, publish a change or record approval. Paper and informal objections remain valid. See the [alternative designs](gegenentwurf.md#the-person-who-objects-and-leaves), [mathematical limits](../research/lean/CORRECTION_REACH.md#english) and [model experiments](../evals/README.md#english).
