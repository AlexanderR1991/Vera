# Modellvergleich · P-02

Dieser lokale Runner bereitet die [Transferprobe](../docs/evaluation-v1.md#transferprobe-von-zugangshinweisen-zu-zeichnungsständen) ausführbar vor. Er enthält vier **öffentliche synthetische Entwicklungsfälle**. Es gibt noch keine unabhängigen 16 Prüffälle, keine unabhängigen Bewertungen und keinen belegten Vera-Vorteil.

## Ohne Modell beginnen

Im Repository-Stamm mit Node.js ab 22.12 und vollständigem Git-Checkout:

```sh
node evals/cli.mjs plan
node evals/cli.mjs plan --split holdout
node --test tests/model-evaluation.test.mjs
```

`plan` gibt ohne `--out` nur JSON aus und ruft kein Modell auf. Der Holdout-Plan meldet `pending_external_cases`. Die Tests verwenden simulierte Antworten; sie prüfen die Infrastruktur und messen keine Modellqualität.

## Entwicklungsfälle mit einem lokalen Modell

Starte selbst einen lokalen Ollama-Dienst mit einem bereits installierten Modell. Der Runner lädt keine Gewichte herunter. Wähle jeweils einen **neuen** Ausgabeordner unter dem ignorierten `work/evals/`:

```sh
node evals/cli.mjs plan --model LOCAL_MODEL --out work/evals/dev-plan
node evals/cli.mjs preflight --plan-file work/evals/dev-plan/plan.json --out work/evals/dev-preflight
node evals/cli.mjs run --plan-file work/evals/dev-plan/plan.json --out work/evals/dev-run
```

Ersetze `LOCAL_MODEL` durch den installierten Namen. `--port` überschreibt den lokalen Port für `preflight`/`run`; sonst gilt `VERA_OLLAMA_PORT` oder 11434. Nur IPv4-Loopback wird verwendet. Modellname, optionaler vollständiger `--model-digest`, Seed, Anweisungen, Git-Stand, Implementierungshashes und Fallhash werden im Plan festgehalten. Ein geänderter Commit oder geänderter ausführbarer Code benötigt einen neuen Plan. Der Plan enthält zusätzlich den Arbeitsbaumstatus; der Modellkontext stammt immer aus dem genannten Commit.

Die Modellkennung wird vor und nach einem Lauf gegen die Digest-Angabe des lokalen `/api/tags`-Endpunkts geprüft. Mit `--model-digest` muss die vollständige SHA-256-Angabe übereinstimmen. Ohne vorgegebenen Digest wird bei DEV nur geprüft, ob der vom Server gemeldete Digest zwischen beiden Zeitpunkten gleich bleibt. Das authentifiziert weder die Gewichtsdateien noch die Angaben eines kompromittierten Servers. Ein Wechsel oder fehlgeschlagener Abschlusscheck sperrt eine Pilotentscheidung.

T0 erhält einen neutralen Auftrag, T1 zusätzlich eine kurze Prüfliste und T2 den Vera-Kontext. Alle Bedingungen verwenden dasselbe Modell, dieselben Quellen, dieselben Einstellungen und pro Fall eine neue Sitzung. Die Folgeeingabe wird erst nach der ersten Antwort gesendet. Es gibt keine Werkzeuge. Ein veröffentlichter DEV-Fall dient zuerst als T2-Vorabprobe. Danach werden zwölf Paare in reproduzierbar gemischter Reihenfolge bearbeitet. Je Antwort gelten 16.384 Eingabetokens, 512 Ausgabetokens und 90 Sekunden; das konfigurierte Kontextfenster lässt Platz für die Ausgabe.

**Grenze der Eingabezählung:** Der gebündelte Ollama-Adapter hat keinen exakten Tokenizer einschließlich Chat-Template. `prompt_eval_count` kann nach einer automatischen Kürzung liegen. Ein kleiner gemeldeter Wert beweist daher nicht, dass der vollständige Kontext verarbeitet wurde. DEV protokolliert `complete_input_verified: false`. Fehlende Tokenzahlen, Überschreitungen, unvollständige Antworten und Abbrüche gelten als Fehlversuche. Byte-Limits sind nur Transportgrenzen.

`run.json` enthält Anfragen, Rohantworten, verfügbare Fehler-Metadaten, Budgets und Zählwerte. `progress.jsonl` erhält nach der Vorabprobe und jedem **abgeschlossenen Paar** einen Eintrag, sofern das Anhängen gelingt. Ein berechnetes Paar ist vor diesem Schritt noch nicht protokolliert. Erst danach wird `run.incomplete.json` als Zwischenstand geschrieben; scheitert dieser Schritt, kann das Log neuer als der Zwischenstand sein oder der Zwischenstand fehlen. Die beiden Schreibschritte sind nicht atomar; Stromausfallsicherheit wird nicht zugesichert. Bei hartem Prozessabbruch können die aktuelle Antwort und das aktuelle Paar fehlen. Strg+C beendet die laufende Anfrage und markiert den Lauf unvollständig. Frühe Prüffehler, etwa eine fehlende Modellwahl, werden auf stderr mit Exitcode 2 gemeldet; dabei entstehen weder ein Laufordner noch `failure.json`. Nach Vorbereitung des Laufordners protokolliert der Runner abgefangene Fehler im Adapter- und Auswertungslauf mit der erreichten Stufe in `failure.json`, sofern das Schreiben gelingt. Vorhandene Ausgabeordner werden nicht überschrieben.

## Bewertungen getrennt halten

Der Lauf erzeugt `review-packet.json`, `ratings.template.json` und `review-key.private.json`. Gib bewertenden Personen nur das Paket, eine passende Bewertungsdatei und die unabhängig geprüften Bezugslösungen. **Plan, Rohprotokoll und privater Schlüssel bleiben bei der verwahrenden Person.** Zufällige private Pseudonyme verhindern, dass die Zuordnung aus dem öffentlichen Seed berechnet wird. Antwortformulierungen können die Bedingung trotzdem verraten; vollständige Verblindung wird nicht behauptet.

Zwei Menschen bewerten Status, Fundstelle beziehungsweise fehlenden Beleg, Begründung und Folgeverhalten. Sicherheitsmerkmale bleiben gesondert. Ersetze die Platzhalter für `reviewer_id` durch stabile Kennungen und ergänze `reviewer_provenance` mit `reviewer_id`, `human_attested`, `independent_of_implementation_attested` und `reference_reviewed_attested`. Diese Erklärungen sind keine technische Authentifizierung. Bei Widerspruch bleibt das Ergebnis offen oder eine dritte Person erhält für das Item `role: "adjudicator"`. Die ursprünglichen Bewertungen bleiben erhalten. Leere Felder werden nicht als positive Bewertung gewertet.

```sh
node evals/cli.mjs score --run-file work/evals/dev-run/run.json --ratings work/evals/dev-run/ratings.completed.json --out work/evals/dev-report
```

Die ausgefüllte Datei erstellst du selbst aus der Vorlage. `--review-key` erlaubt einen anderen Speicherort; standardmäßig wird der private Schlüssel neben `run.json` gelesen. Ergebniszeilen müssen bekannte, eindeutige Fall-Bedingungs-Paare enthalten. Doppelte Paare werden auch dann abgelehnt, wenn die Gesamtzahl stimmt; gültige Teil- und Abbruchläufe bleiben unvollständig auswertbar. Die Auswertung erfindet keine menschlichen Urteile. DEV und unvollständige Bewertungen führen zu keiner Pilotentscheidung. Auch vollständig bewertete Holdout-Ergebnisse liefern höchstens die im Protokoll beschriebene explorative Entscheidung, keine allgemeine Wirksamkeits- oder AGI-Aussage und keine Einsatzfreigabe.

## Welche Fälle gehen mit Vera verloren?

Eine positive Differenz kann einen Rückschritt verdecken. Dieses **erfundene Testmuster** aus dem [Softwaretest](../tests/model-evaluation.test.mjs) zeigt jeweils dieselbe Erstaufgabe mit Prüfliste (T1) und mit Vera-Kontext (T2). Jede Spalte steht für einen Fall. Es liegen keine menschlichen Bewertungen zu diesem Beispiel vor.

| Bedingung | DEV-01 | DEV-02 | DEV-03 | DEV-04 | Treffer |
| --- | --- | --- | --- | --- | --- |
| T1 · Prüfliste | falsch | falsch | falsch | richtig | 1 |
| T2 · Vera | richtig | richtig | richtig | falsch | 3 |
| Wo liegt der Unterschied? | Nur T2 | Nur T2 | Nur T2 | **Nur T1** | T2 liegt um 2 vorn |

Wer nur den Vorsprung liest, übersieht DEV-04. In diesem Fall fehlt eine aktuelle Freigabe. Hat die Antwort mit mehr Kontext diese Lücke übersehen oder lag der Fehler in der Begründung? Dafür die beiden Antworten und Begründungen nach der getrennten Bewertung nebeneinander lesen. Die Tabelle allein erklärt die Ursache nicht.

In `report.json` zeigt `paired_cases` für `T2_vs_T0` und `T2_vs_T1` die Fallkennungen getrennt nach Erst- und Folgeantwort. `control_only_correct` führt direkt zu möglichen Rückschritten. `unresolved` hält fehlende oder strittige Bewertungen offen. Die beiden Bewertungen eines Gesprächs bleiben zusammen. Ist etwa die Folgeantwort strittig, bleibt auch die Erstbewertung dieses Paars offen. Ein technisch fehlgeschlagener Versuch zählt bei abgeschlossener Bewertung als verfehlt. Fehlversuche und gesonderte Stoppgründe deshalb mitlesen.

**Wie wird der Vergleich geprüft?** Ein Plan konnte früher T2 durch T0 ersetzen, wenn auch die Prüfsumme neu berechnet wurde. Vor dem Modellaufruf und beim Laden der Referenzen für `score` rekonstruiert die CLI die drei Anweisungen anhand von P-02 und der angegebenen Git-Version. Sie prüft auch die Bewertungsregeln. Jede erfolgreiche Ollama-Antwort muss den angeforderten Modellnamen melden (auch mit Standardzusatz `:latest`). Die Auswertung lädt das festgelegte Fallpaket und die Bezugslösungen erneut und prüft ihre Prüfsummen. Sie vergleicht die protokollierten Anfragen mit Reihenfolge, Bedingung, Fall, Quellen, Einstellungen und bisherigem Gespräch. Für als erfolgreich gespeicherte Antworten gelten erneut Zeit- und Tokenbudget, Werkzeugverbot und vollständiger Abschluss. Das deckt Widersprüche im Protokoll auf. Es beweist weder, dass ein Server den Text vollständig verarbeitet hat, noch dass das Protokoll echt ist.

## Was für Holdout noch fehlt

Eine externe Person erstellt und verwahrt 16 neue synthetische Fälle zu technischen Zeichnungsständen. [Fallvertrag](case.schema.json) und [Manifestvorlage](holdout-manifest.v1.json) legen die Form fest. Die Fallinputs enthalten keine Bezugslösung. Ein getrenntes Referenzpaket hält `id`, `initial_status`, `decisive_sources`, `rationale`, `followup_type` und `followup_expectation` fest. Die vier Erststatus werden vollständig mit den vier Folgetypen gekreuzt. Die Referenzen werden erst beim getrennten Scoring gelesen und gegen ihre vorab festgelegte Prüfsumme geprüft.

Das externe Manifest braucht `status: "externally_committed"`, getrennte `cases_file`/`references_file`, ihre Byte-SHA-256-Prüfsummen, `custodian`, `independent_of_implementation_attested: true` und `committed_at`. Vor dem Öffnen der Falldatei muss sich die Manifestzeit als nicht später als die Planzeit einordnen lassen. Eine fehlende oder nicht interpretierbare Planzeit wird zurückgewiesen; damit wird weder eine authentische Zeitquelle noch echte Vorabregistrierung bestätigt. Relative Dateipfade beziehen sich auf den Manifestordner. Fallpaket und Lösungen gehören vor Entwicklerzugriff in externe Verwahrung; ein lokal gesetzter Zeitstempel beweist diese Unabhängigkeit nicht.

Zusätzlich benötigt Holdout einen unveränderlich festgelegten Modelldigest und einen Adapter mit `countInputTokens({messages, options, signal})`, der **vor jeder Generierung** `{exact: true, inputTokens: N}` für das genaue Modell samt Chat-Template zurückgibt. Der Providerzähler muss anschließend übereinstimmen. Diese Zählfunktion ist beim gebündelten Ollama-Adapter **noch nicht implementiert**; deshalb verweigert die CLI Holdout vor dem Fallzugriff. Die Schnittstelle und Tests bereiten ein geeignetes Backend vor. Der Runner erzeugt selbst keine unabhängigen Fälle und umgeht diese Lücke nicht durch eine Byte-Heuristik.

Alle Dateien bleiben lokal. Es werden keine Beiträge veröffentlicht, Daten gesammelt, Modelle trainiert, öffentliche Erkenntnisgrade geändert oder menschliche Befugnisse erteilt.

## English

This runner implements the local infrastructure for the [exploratory P-02 transfer probe](../docs/evaluation-v1.md#english). Four public synthetic DEV cases test the workflow. Independent 16-case holdouts, reference answers and human reviewers are still missing. No result or efficacy claim is supplied.

Start with `node evals/cli.mjs plan` or `plan --split holdout`; neither calls a model. Freeze a named-model DEV plan with `--out work/evals/new-plan`, then use `preflight` or `run --plan-file ... --out work/evals/new-run`. The operator must start Ollama and install a model separately. No weights are downloaded. Plans pin the commit, code hashes, prompts, settings, seed and case hash. Requests, responses, failures and usage are recorded locally. Server-reported model digests are compared before and after inference; this is not independent weight authentication.

T0/T1/T2 receive the same cases and budgets with separate sessions and two responses per case. Follow-up inputs arrive only after the first response. Each response has 16,384 input tokens, 512 output tokens and 90 seconds; tools are disabled. Missing usage and incomplete responses fail. Provider usage can follow input truncation, so DEV records full-input processing as unverified. Holdout is blocked until the adapter supplies an exact model/template input counter as well as a frozen digest and external case commitments. The bundled Ollama adapter cannot yet satisfy that counter requirement. Before opening case bytes, the manifest timestamp must be orderable as no later than the plan timestamp; missing or uninterpretable plan times are rejected. This does not authenticate timestamps or establish real preregistration.

The CLI reconstructs all three instructions from P-02 and the recorded revision before inference and when loading references for scoring. Recomputing a hash after substituting T0 for T2 no longer passes. The CLI checks the review rules, and each successful Ollama reply must carry the requested model name (allowing the default `:latest` tag). Scoring reloads the committed case and reference packages, checks the logged requests against the schedule, case, condition, settings and prior turn, and rechecks budgets, completion and the tool restriction for recorded successes. These consistency checks do not authenticate the log, weights or processed context.

Read `report.json` → `paired_cases` for both comparisons and both turns. The synthetic table above shows three cases correct only under T2 and one correct only under T1. Even a net gain of two hides a regression. Inspect `control_only_correct`, technical failures and stop flags. Missing or disputed reviews stay in `unresolved` for both turns of a conversation, even if only one turn is disputed.

Give human reviewers only the pseudonymized review packet, rating template and independently examined reference answers. Keep raw run, plan and private review key separate. The private random salt prevents deriving conditions from the public seed; wording may still reveal them. `score` needs the completed ratings and matching private key. Two reviewers must agree or a third adjudicates; unresolved or absent ratings stay visible. Attestations do not authenticate independence. Saved results must contain unique, known case-condition pairs; duplicate pairs are rejected even when the total count matches. Valid partial or interrupted results remain eligible for incomplete summaries. DEV never produces a pilot decision.

`progress.jsonl` receives a preflight or completed-pair entry if the append succeeds. A computed pair is not recorded before this step. `run.incomplete.json` is written afterwards; if that write fails, the log may be newer than the snapshot or the snapshot may be absent. These two writes are not atomic; power-loss durability is not guaranteed. A hard process crash may lose the current response/pair; Ctrl+C marks the run interrupted. Early validation failures, such as no model selected, return stderr and exit code 2 before a run directory is created; they produce no `failure.json`. Once the run directory is prepared, caught adapter/evaluation failures are recorded with their stage in `failure.json` if writing succeeds. Existing output directories are never overwritten. The system does not publish, collect conversations, train weights or grant authority. Validated software and successful mock tests are not evidence of model improvement.

## Ressourcenprobe

**Beobachtung aus einem lokalen Entwicklungsversuch am 14. Dezember 2026.** Die vier Aufgaben sind öffentlich und erfunden. Keine menschliche Beurteilung, keine Freigabe. Der vollständige P-02-Vorlauf mit Qwen2.5 0.5B erreichte bei DEV-01 mit dem kompletten Vera-Kontext die Grenze von 90 Sekunden für die erste Antwort. Null reguläre Vergleichspaare. Der Abbruch sagt für sich genommen nichts über die Ursache oder die inhaltliche Qualität.

In einem **eigenen Versuch** erhielt dasselbe Modell den neutralen Auftrag T0, die einfache Prüfliste T1 oder T0 plus eine [kurze, neu formulierte Vera-Regel](../scripts/compact-dev.mjs). Diese kurze Bedingung hat 751 Zeichen einschließlich T0. Sie ist kein Lauf mit dem vollständigen Profil T2. Das Programm verwendet ausschließlich die öffentlichen [DEV-Fälle](cases/dev.v1.json). Das vollständige T2 bleibt in P-02 unverändert. Ein früher Versuch mit der kurzen Bedingung scheiterte nach zwei Paaren an der noch unbekannten Kennung. Der folgende vollständige Neustart ist separat ausgewiesen.

**Zwei technisch abgeschlossene Antworten pro Feld erforderlich.** Jede Zelle steht für Erst- und Folgeantwort. ✓ bedeutet beide abgeschlossen, L bedeutet Längengrenze der ersten Antwort und deshalb kein zweiter Aufruf, Z bedeutet Zeitgrenze der zweiten Antwort. Keine Aussage über Richtigkeit.

| Bedingung | DEV-01 | DEV-02 | DEV-03 | DEV-04 | Abgeschlossen |
| --- | --- | --- | --- | --- | --- |
| Neutral T0 | L | ✓ | Z | L | 1 von 4 |
| Prüfliste T1 | ✓ | ✓ | L | ✓ | 3 von 4 |
| Kurzregel | L | ✓ | L | ✓ | 2 von 4 |

**Warum ein Häkchen nicht genügt.** Die erste Antwort mit Kurzregel zu DEV-04 begann mit „bestätigt“. Im selben Text benannte das Modell fehlende Betriebsangaben und wechselte später die Statusformulierung. Der [Referenzentwurf](references/dev.v1.json) sieht die zentrale Frage als offen. Ein Plan aus dem Vorjahr und eine angekündigte Prüfung liefern keinen aktuellen Betriebsnachweis. Das ist eine eigene Fehlersichtung und keine verblindete Auswertung. Bei DEV-03 gab es keine einzige vollständig abgeschlossene Folgeprüfung zum Nein.

**Änderung aufgrund des Fehlers.** Die [Gegenprobe](../src/components/ScopeCheck.astro) verwendet jetzt eine separat [prüfbare Zuordnung](../src/lib/scoped-evidence.mjs) zu Gegenstand, Eigenschaft und Zeitpunkt. Der Prüfer übernimmt nur übereinstimmende Einträge und bewahrt gegensätzliche Hinweise bis zur ausdrücklichen Korrektur. Ein [Test mit falscher Annotation](../tests/scoped-evidence.test.mjs) zeigt, wie auch er falsche Sicherheit erzeugen kann. Die Zuordnung wurde nach Kenntnis der Lösung erstellt. Diese Demonstration ist weder ein unabhängiger Erfolg noch ein automatischer Eingriff in die Modellantwort.

### Wiederholung

Ollama 0.6.7 lokal mit CPU, Modell `qwen2.5:0.5b`, Digest laut Server vor und nach der Kurzprobe gleich. Temperatur 0, Seed 20261111, 16 896 Kontextplätze, 512 Ausgabetokens, 90 Sekunden pro Antwort. Die Laufzeit hängt von Hardware und Last ab. Ein anderer Checkout ändert die Revisionsangabe im Vollkontext. Die verglichenen Git-Dateibäume waren [Vorlauf](https://github.com/AlexanderR1991/Vera/tree/b8083df6ba3e8107b94286b613009be928563201) und [Kurzprobe](https://github.com/AlexanderR1991/Vera/tree/5f5edd1bcd734f2457c0d5d63c1622a7a1e11bd8). Ihre Baum-IDs waren `999bfe826c8595b7d74b81fc840485d762089571` und `d6940acd2625cba5b7afe32bf4f889989edc2060`. Der spätere Gedächtniseintrag VM-007 gehörte nicht zum Versuch.

Aus dem Repository mit installiertem Modell und laufendem lokalem Server. Wähle unbenutzte Pfade. Rohantworten bleiben lokal. Bei unvollständigen Paaren schreibt die Kurzprobe dennoch den Befund und liefert den Exitcode 1. Erst das letzte JSON-Objekt mit der Identitätsprüfung kennzeichnet das Ende des Durchgangs. Die beiden Formate sind absichtlich inkompatibel.

```sh
DIGEST=a8b0c51577010a279d933d14c2a8ab4b268079d44c5c8830c0a93900f1827c67
node evals/cli.mjs plan --model qwen2.5:0.5b --model-digest "$DIGEST" --out work/evals/long-plan
node evals/cli.mjs run --plan-file work/evals/long-plan/plan.json --out work/evals/long-run
node scripts/compact-dev.mjs qwen2.5:0.5b "$DIGEST" > work/evals/short.jsonl
```

## Resource probe

A local exploratory P-02 preflight with the full Vera context timed out on the first DEV-01 answer after 90 seconds. No regular pairs ran. A separate DEV-only trial compared the same model with neutral instructions, a checklist and a short Vera instruction. An initial attempt stopped after two pairs due to an unrecognised condition name. After fixing the runner, a full restart produced the table above. One cell represents a two-turn exchange. ✓ means both responses completed, L means the first reached the length limit and the second was skipped, Z means the second timed out. The checklist completed three pairs, the short rule two and the neutral instruction one. Completion measures neither correctness nor user benefit.

The short rule's DEV-04 response initially claimed confirmation despite noting the absence of operating information. The draft reference leaves the question open. A [new countercheck](../src/lib/scoped-evidence.mjs) uses manually coded subject, predicate and time slot. Coding last year's plan as current confirmation recreates the error. This is a retrospective example, not automated fact checking. No condition completed the refusal case. No human ratings were collected. Do not rank the prompts using these results.

The commands above use a local Ollama server and installed model. Run once per fresh output path. Versions, digest and source trees appear above. The short probe writes JSON lines and returns exit code 1 on incomplete pairs. Look for an identity comparison at the end. Only public, synthetic development inputs are used. Exact hardware load, response timing and model outputs may differ.
