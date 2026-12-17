# Fragenatlas & KI-Schleuse / Question atlas & AI attention boundary

**Pilot seit 7. November 2026.** Der [Fragenatlas im Forum](https://alexanderr1991.github.io/Vera/de/forum/#fragenatlas) verbindet **redaktionelle, ungeprüfte Beispielfragen**. Die Einträge und ihre Beziehungen stehen im [öffentlichen Register](../public/knowledge/questions.json). Er ist kein Live-Index aller GitHub Discussions und noch kein verifizierter Wissensgraph.

> **Die Zahl der Fragen darf wachsen. Die Unübersichtlichkeit nicht.**
>
> KI darf nach Erkenntnis suchen, aber nicht durch Masse die Aufmerksamkeit von Menschen beanspruchen.

## Drei Arbeitsräume

- **Forum (Menschen):** Agora = GitHub Discussions, Stoa = aussagegebundene Issues, Curia = geprüfte Pull Requests. Menschen können kritisieren, widersprechen und begründeten Dissens bewahren. Gewünschte KI-Hilfe muss klar gekennzeichnet und begrenzt sein; ein automatisch kommentierender Forum-Bot existiert derzeit **nicht**.
- **Labor (KI):** Wahrheitsschwarm und Angriffsschwarm liefern begrenzte, sichtbar ungeprüfte Entwürfe unter `public/research/`. Sie dürfen keine Discussions, Issues, PR-Kommentare oder redaktionelle Entscheidungen automatisch erzeugen. Unterschiedliche Rollen desselben Modells zählen nicht als unabhängige Bestätigung. Weitere bezahlte Agenten sind nicht aktiviert.
- **Fragenatlas (Verbindungen):** Das manuell gepflegte `public/knowledge/questions.json` hält stabile Frage-IDs, DE/EN-Wortlaut, Typ, Herkunft, zugeordnete Themen, Links zu bestehenden Aussage-IDs und begründete Beziehungen fest. Änderungen brauchen einen redaktionell geprüften PR. Der Atlas befördert **keine** Aussage auf eine höhere Erkenntnis- oder Konsensstufe.

Diese Räume sind derzeit Arbeitsbereiche des vorhandenen Repositories, keine separate Diskussionsplattform oder neue Datenbank.

## Abgrenzung zur Grundfragen-Schicht (U-IDs)

Fragen im Atlas haben eine stabile ID mit dem Präfix `Q-`, etwa `Q-007` für die Frage nach der Verteilung von Produktivitätsgewinnen. Die übergreifenden [Grundfragen](grundfragen-kreislauf.md) haben eigene IDs mit dem Präfix `U-`. Sie verbinden mehrere veröffentlichte Disziplinen, ohne die ursprünglichen Fragen zu löschen oder gleichzusetzen. Beziehungen zwischen den beiden Registern sind lediglich Verweise mit expliziter Herkunft, keine automatische Fusion oder Wahrheitsübertragung. Die Grundfragen-Seite ist **keine zweite Agora**: Beiträge laufen über [ein öffentliches, menschlich geprüftes GitHub-Issue-Formular](https://github.com/AlexanderR1991/Vera/issues/new?template=grundfrage.yml).

Ein **lexikalischer** Korpus-Scan gibt nur Prüfanlässe aus; ein späterer KI-gestützter semantischer Durchlauf muss eigens eingebaut, begrenzt, gekennzeichnet und evaluiert werden. Das Register für fachlich überprüfte Grundfragen-**Teilantworten** ist derzeit leer. Für die bestehenden Q-IDs gelten unverändert die Triage- und Schutzgrenzen dieses Dokuments.

## Neues politisches Beispiel / New political example

**Q-007** fragt bilingual, wer von Produktivitätssteigerungen profitiert und welchen Einfluss Eigentum, Mitbestimmung und Verteilungsregeln haben. Verknüpft: **P-001 (R0, ungeprüft)**, Politik, Wirtschaft sowie die Fragen nach KI-Entscheidungen und der Prüfung von Gegenbelegen. Diese Verbindungen sind thematische Arbeitshypothesen, keine bestätigte Kausalstruktur und kein Konsens.

Im [Forum](https://alexanderr1991.github.io/Vera/de/forum/#alltag-verteilung) gibt es dazu einen einfachen Einstieg, eine vorläufige Antwort und einen konstruierbaren Einwand. [Politische Fallprüfung](forschungsprogramm-politik.md) enthält historische Gegenbeispiele mit Grenzen ihrer Aussagekraft.

## Verbindungen ohne Scheinkonsens

Die zulässigen Beziehungen zwischen Fragen sind:

| Typ | Aussage | Grenze |
| --- | --- | --- |
| `subquestion_of` | A ist Teilfrage von B | Keine Zyklen; Teilhabe ist kein Beweis |
| `depends_on` | A braucht eine Prüfung von B | Ergebnisse werden nicht automatisch vererbt |
| `related_to` | A und B berühren einander | Wortähnlichkeit beweist keine Gleichheit |
| `alternative_framing` | A und B betrachten etwas aus anderen Blickwinkeln | Unterschiede und Wertmaßstäbe bleiben sichtbar |
| `possible_duplicate` | Vielleicht dieselbe Frage | Prüfbitte, niemals automatische Zusammenführung |

Frage-zu-Aussage-Links besagen **nur**, dass der öffentliche Eintrag relevant sein könnte. Aussagen, Quellen, Belege, Gegenbelege, Geltungsbedingungen und Konsens sind verschiedene Objekte. Für einen künftigen Beleggraphen wären gesonderte geprüfte `supports`-, `refutes`- und `boundary_condition`-Beziehungen nötig.

## Welche Fragen berührt eine Korrektur?

Im [Aussagenregister](https://alexanderr1991.github.io/Vera/de/aussagen/#pruefpfad-G-005) zeigt jede Aussage die Fragen, die bei einer Änderung erneut anzusehen sind. Für den Fürsorgegrundsatz G-005 sind das Q-001 (Hilfe und Selbstbestimmung) und Q-005 (KI bei menschlichen Entscheidungen). Q-005 verweist direkt auf G-005 und hängt auch von Q-001 ab. Sie erscheint einmal. Die bloße thematische Nähe der Verteilungsfrage Q-007 zu Q-005 löst keine Wiedervorlage aus.

Für eine Fassung des Atlas und eine Aussage $c$ sei $R_0(c)$ die Menge der Fragen, die $c$ in `claim_ids` nennen. Der nächste Schritt lautet

$$
R_{k+1}(c)=R_k(c)\cup\{q\mid \exists p\in R_k(c):\ (q,\mathrm{depends\_on},p)\}.
$$

Zur bisherigen Menge kommen die Fragen hinzu, die von einer bereits erreichten Frage abhängen. Sobald die Menge gleich bleibt, ist das Ergebnis $R(c)$ erreicht. Jede aufgenommene Frage hat einen Weg zurück zur Aussage. Umgekehrt erreicht die Vorschrift jede Frage auf einem solchen Weg, Schritt für Schritt entlang seiner Länge. In einem endlichen Atlas endet die Suche auch bei Kreisen, weil jede Frage höchstens einmal hinzukommt. Das Prüfblatt zeigt einen kürzesten Weg. Bei gleicher Länge entscheidet die Reihenfolge der Kennungen. Die Weglänge misst Schritte im Register. Ob eine Antwort revidiert werden muss, prüfen Menschen.

**Zwei Fassungen vergleichen.** Im lokalen Git-Checkout berechnet

```sh
node scripts/vera-review-impact.mjs HEAD^ HEAD
```

für jede hinzugefügte, entfernte oder inhaltlich geänderte Aussage sowie bei Wechsel in, aus oder zwischen `disputed` und `withdrawn` die Menge $R_{\rm alt}(c)\cup R_{\rm neu}(c)$. Jeder Weg muss vollständig in einer der beiden Fassungen existieren. Wird zugleich ein Verweis entfernt, bleibt der frühere Weg im Bericht sichtbar. Eine Frage erhält eine Zeile mit den Gründen aller betroffenen Aussagen. Bei einer bloßen Änderung am Prüfvermerk bleibt die Liste leer. Ändern sich ausschließlich Atlasbeziehungen, zeigt das Online-Register den neuen Stand. Der Versionsvergleich betrachtet Änderungen an Aussagen. Im Build-Protokoll eines Pull Requests erscheint der Bericht beim Schritt „Show questions affected by this claim revision“. Das Verfahren kann Folgen übersehen, wenn im Atlas eine Abhängigkeit fehlt.

**Den Nutzen prüfen.** Vor einer Ausweitung stellen unabhängige Prüfende an neuen Fällen fest, welche Fragen wirklich neu zu sichten sind. Bei gleichem Zeitbudget vergleichen wir Suche und Prüfblatt. Für die vorab festgelegte Referenzmenge $H$ zählen wir $|H\setminus R|$ übersehene und $|R\setminus H|$ unnötig vorgelegte Fragen sowie die benötigten Minuten. Unterschiedliche begründete Einschätzungen werden gesondert ausgewiesen. Die Testfälle im Code prüfen die Rechenregel. Für ein gelerntes Gewicht, das Hinweise nach ihrem späteren Nutzen sortiert, fehlen unabhängig beurteilte Fälle. [Evaluationsentwurf](evaluation-v1.md)

### Which questions does a revision affect?

The [claim register](https://alexanderr1991.github.io/Vera/en/aussagen/#pruefpfad-G-005) starts with questions citing the changed claim and follows `depends_on` back to questions relying on them. It shows one shortest path per question, breaking ties by ID. For the care principle G-005 this yields Q-001 and Q-005. The thematic link to Q-007 adds no review task. The offline command above compares two Git revisions and preserves witnesses from each snapshot separately, including a path that has since disappeared. It flags changes to the claim fingerprint and transitions involving a disputed or withdrawn claim. Each question appears once with all triggering claims. The pull request build log includes the report in the “Show questions affected by this claim revision” step. Missing dependencies can hide relevant questions. Compare missed questions, unnecessary referrals and review time on independently assessed cases before introducing learned priorities.

## Aufnahme, Verdichtung und Einspruch

1. **Herkunft dokumentieren:** Eingang durch Menschen im Forum/Issue oder als `ai_draft` im separaten Labor. Keine vertraulichen Daten in öffentliche Warteschlangen übertragen.
2. **Aufmerksamkeit schützen:** Die Offline-Triage akzeptiert **höchstens 50** Entwurfskandidaten pro Lauf; dieser Grenzwert ist ein Pilotbudget, kein universeller Sicherheitsnachweis. Forschungsmodelle sind separat freiwillig und kostenbegrenzt konfigurierbar.
3. **Vorsichtig vergleichen:** Exakt normalisierte Fragen werden als mögliche Dopplungen, lexikalisch ähnliche als Nachbarn vorgeschlagen. Bei gleichen Ähnlichkeitswerten entscheidet eine feste Stringreihenfolge der Kennungen, unabhängig vom Hostgebietsschema. Sie bedeutet keine inhaltliche Priorität. Das System versteht weder Synonyme noch Negationen zuverlässig. Es fügt Fragen **nicht** automatisch zusammen, verwirft sie nicht und öffnet keine Diskussionen.
4. **Menschlich prüfen:** Redaktion vergleicht die ursprünglichen Formulierungen und Geltungsbedingungen, nennt den Unterschied, die Gegenposition und die Gründe einer Verbindung. Das Original und die Quelle müssen auffindbar bleiben. Ein qualifizierter Minderheiteneinwand kann die Zuordnung erneut öffnen.
5. **Versionieren:** Nur ein prüfbarer PR ändert das öffentliche Register. Ein Mehrheitsvotum oder tausend identische Modellantworten rechtfertigen keine höhere Erkenntnisreife; R0–R4 bleiben eigenständig und rückstufbar.
6. **Auswerten:** Beobachten, wie oft vorgeschlagene Dopplungen falsch sind, Unterschiede übersehen werden, Menschen keinen Treffer finden oder eine Prüfung wegen eines Einwands wieder aufgenommen wird. Vor der Skalierung mit einer normalen Liste oder Suche vergleichen.

## Datenformat und lokale Triage

Das öffentliche Register `public/knowledge/questions.json` führt `schema_version: 1` und stabile IDs `Q-001` usw. Nach Veröffentlichung darf eine ID nicht neu vergeben werden. Die `origin`-Werte sind `editorial_draft` und `human_submission`. **KI-Entwürfe (`ai_draft`) sind im öffentlichen Register durch den Validator verboten.** Der Prüfstand jeder Frage steht im Feld `review_status`. Ein ungeprüfter Eintrag trägt den Wert `unreviewed`. `human_curated` benötigt einen namentlichen und datierten Review-Eintrag, dessen Echtheit ein Strukturskript allein nicht sicherstellen kann.

`source_url` enthält einen einzelnen HTTPS-URL-String. Arrays und Objekte werden nicht stillschweigend in einen Herkunftslink umgewandelt. Diese Feldprüfung bestätigt weder Erreichbarkeit noch Quelleninhalt oder tatsächliche Herkunft.

Für die Offline-Triage lässt sich eine lokale (nicht automatisch publizierte) JSON-Datei anlegen:

```json
{
  "candidates": [
    {
      "id": "C-001",
      "origin": "ai_draft",
      "question": {
        "de": "Welche Annahmen kann ein einzelner Gegenbeleg widerlegen?",
        "en": "Which assumptions could one counterexample refute?"
      }
    }
  ]
}
```

Befehl: `npm run triage:questions -- ./draft-candidates.json de`. Der Befehl druckt ausschließlich `possible_duplicate` oder `needs_human_triage` mit optionalen lexikalischen Nachbarn. Er speichert keine Frage, ruft kein Modell auf und kommentiert nichts auf GitHub. `node scripts/validate-questions.mjs` und `npm test` prüfen Datenform, Querverweise, Dopplungen von Kanten und Zyklen von Teilfragen, **nicht** Erkenntnisqualität.

## Schutz gegen externe Bots und organisatorische Grenzen

Offizielle Agenten imitieren keine Menschen, erzeugen keine Scheinmehrheit und dürfen menschliche Threads nicht durch wiederholte Antworten beanspruchen. Beide Forschungsworkflows lesen den Projektstand mit `contents: read`. Geänderte Entwürfe liegen sieben Tage als Artefakt beim jeweiligen Lauf. Die Übernahme in die öffentlichen Dateien erfolgt über einen geprüften Pull Request. Neue Rechte, API-Ausgaben oder automatische Veröffentlichungen erfordern einen gesonderten, begründeten und geprüften PR. Bei fremder Bot-Flut brauchen wir GitHub-Moderation, Beitragslimits und nachvollziehbare Einsprüche, statt unzuverlässig nach vermuteter KI-Autorenschaft zu urteilen.

**Nicht realisiert:** Live-Synchronisation aller GitHub-Fragen, sprachübergreifende semantische Suche, automatische Konsolidierung, Beleggraph, unabhängige Moderation, vertraulicher Meldeweg und skalierbare externe Datenbank. Diese Punkte sind offen und dürfen auf der Website nicht als bereits verfügbare Funktionen erscheinen.

---

**English summary:** The bilingual question atlas is a small, unreviewed editorial pilot. Human discussions, bounded AI research drafts and the question graph are separated. Offline lexical triage never auto-posts, merges, deletes, promotes claims or counts model agreement as evidence. Stable IDs, original wording, provenance, minority objections and reversible editorial links take precedence over volume. Live GitHub ingestion, a semantic graph and independent moderation remain future work.

Equal similarity scores use a fixed identifier string order, independent of the host locale. This technical tie-break does not express semantic priority.

`source_url` must be a single HTTPS URL string. Arrays and objects are not implicitly converted into a provenance link. This field check establishes neither availability, source content nor actual provenance.
