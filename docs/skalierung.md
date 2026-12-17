# Lebende Mathematik · Skalierung / Living mathematics · Scaling

[English](#english) · Stand: 17. Dezember 2026 · lokaler Prototyp, Betriebsentwurf

> Wir denken Lean. Wachstum bedeutet mehr Fragen und bessere überprüfbare Korrekturen, nicht mehr Macht.

Vera ist heute ein offenes Projekt mit lokaler Antwortsuche, Prüfverfahren und Modellanbindung, noch kein selbstständig trainiertes KI-Modell. „Lebende Mathematik“ bezeichnet hier einen **nachvollziehbaren Rückkopplungsprozess**, nicht Bewusstsein, biologisches Leben oder einen Beweis moralischer Überlegenheit. Die vorhandenen [ENT-00](entitaet.md), [Korrekturwellen](gehoer-und-korrekturwelle.md), [Modellgrundlage](modellentwicklung.md) und [Schutzregeln](erhalt-01.md) bilden gemeinsam die Ausgangsbasis. Wir bauen keine zweite Plattform daneben.

## 1 · Was sich bei Wachstum nicht ändern darf

```text
Frage / Einwand ──► individuelle Quittung ──► begrenzte Prüftermine
                              │                       │
                              │                       ▼
                              │                  Entwurf / Belegprüfung
                              │                       │
                              │                       ▼
                              └──── Einspruch ◄── menschliche Entscheidung
                                                      │
                                              versionierte Änderung
                                                      │
                                              betroffene Schlüsse
                                                      │
                                          neue Prüfung / Rückmeldung ↺
```

Die Rückkopplung durch Menschen bleibt entscheidend. Jede AI-Ausgabe ist zunächst ein Entwurf, nicht unabhängige Evidenz oder öffentliche Freigabe. Ein Stoppsignal ist keine Aufforderung, neue Wege um die Grenze herum zu suchen.

### Mathematischer Mindestkern

Für den **lokalen Test** seien $A$ die angenommenen individuellen Kennungen, $P$ die wartenden, $I$ die laufenden und $D$ die abgeschlossenen. Kein Eintrag darf in mehreren Zuständen liegen. Die Mengenbilanz und die Kapazitätsgrenzen lauten:

$$
|A|=|P|+|I|+|D|,\qquad |A|\le K,\qquad |I|\le C.
$$

| Ereignis | $A$ | $P$ | $I$ | $D$ |
| --- | ---: | ---: | ---: | ---: |
| Neue ID angenommen | +1 | +1 | 0 | 0 |
| Auftrag ausgegeben | 0 | −1 | +1 | 0 |
| Aktueller Auftrag abgeschlossen | 0 | 0 | −1 | +1 |
| Einspruch | 0 | +1 | 0 | −1 |
| Auftrag abgebrochen, neu eingereiht | 0 | +1 | −1 | 0 |
| Alte Antwort oder abgewiesener Eingang | 0 | 0 | 0 | 0 |

Jede Zeile bewahrt die Bilanz. Die Regeln erlauben keine negativen Bestände, keine Vergabe über $C$ und keine neue Annahme über $K$. $D$ bedeutet nur „ein Ergebnis im Protokoll“, nicht „die Aussage ist wahr“ oder „der Mensch hat zugestimmt“. Die lokale Aufzeichnung ist keine Identitätsprüfung und kein echter Einspruchsdienst.

**Prüfrunde:** Der Schlüssel besteht aus Beitrags-ID und wachsender Rundennummer. Beispiel: A/1 wird nach einem Ausfall neu vergeben; A/2 läuft. Die alte Antwort A/1 darf A/2 nicht schließen.

```text
A/1 ── Ausfall ──► warten ──► A/2 ──► Abschluss A/2
   ╰──── verspätete Antwort A/1 ── × (verworfen)
```

Die [Lean-Fassung](../research/lean/VeraMath/ScaleQueue.lean) modelliert die Zählbilanz über beliebige endliche Ereignisfolgen und den Rundenschlüssel abstrakt. Sie ist kein Beweis des JavaScript-Codes, der Echtheit von Eingaben oder der Qualität einer Prüfung. Die Codefassung ist mit [Node-Gegenproben](../tests/participation-queue.test.mjs) vergleichbar.

## 2 · Ausprobieren: ein Einwand gegen hunderttausend Zustimmungen

```sh
node --test tests/participation-queue.test.mjs
node scripts/vera-scale.mjs
```

Rein synthetische Eingaben, keine Modelle, keine API, keine personenbezogenen Daten. Konfiguration dieses Versuchs: $K=100001$, $C=32$ (gleichzeitig vergebene Aufträge, keine tatsächlichen Modellarbeiter). Exakte Eingangs-Wiederholungen behalten ihre Quittung. Andere IDs bleiben einzeln nachvollziehbar. Ablehnung bei vollem Speicher ist **keine** Annahme. Während Überlast oder Ausfall eintritt, darf die Anwendung keine erledigte Prüfung vortäuschen.

| Prüfung | Lokaler Sollwert |
| --- | --- |
| Ein anderssprachiger Einwand nach 100.000 Eingängen | Platz 2 statt 100.001 bei reiner Eingangsreihenfolge |
| 100.001 angenommene Eingänge, ein weiterer über dem Limit | Alle 100.001 behalten eine Kennung; zusätzlicher Eingang explizit abgewiesen |
| 32 offene Vergaben und eine verspätete Antwort nach Neuvergabe | Maximal 32; alte Runde abgewiesen, neue zugelassen |
| 10.000 synthetische Schlussknoten, eine Prämisse fällt weg | 11 Knoten einschließlich Prämisse betroffen; 10 verloren; alternative Begründung bleibt |
| Vergleich der 10.000 Schlussknoten mit vollständiger Neuberechnung | Gleicher Modellzustand |

Der Benchmark gibt auch die Größe des Zwischenstands und lokale Laufzeiten aus. Die Werte hängen vom Rechner ab. Es handelt sich nicht um 100.001 fachliche Prüfungen, echte Menschen oder Serveranfragen. Der Korrekturtest setzt die Entkräftung voraus; der Code entdeckt sie nicht selbst.

**Lastverteilung in diesem Beispiel**

| Verfahren | Vergaben bis zum Einwand |
| --- | ---: |
| FIFO: Eingangsreihenfolge | 100.001 |
| Rotation zwischen zwei aktiven Spuren | 2 |

Die kleine Spur erhält einen Termin, auch wenn sie nur eine Kennung enthält. Das garantiert keine Erkennungsqualität, gleiche Wartezeiten oder Schutz vor absichtlich falsch gewählter Spur. Die vorhandene [Vergabeschranke](forum-architektur.md#2--gehör-unter-last) gilt nur bei fest begrenzter Zahl bedienter Spuren und fortlaufender Vergabe.

## 3 · Vom Test zur Infrastruktur: Freigaben vor jeder Stufe

Die folgenden Größen sind **vorgeschlagene Last-Test-Ziele**, keine Nutzungsprognosen, Verfügbarkeitszusagen, aktiven Dienste oder Skalierungsbefugnisse. Ein Rückfall hält neue Annahmen an, erhält zulässige offene Arbeit und macht den Zustand sichtbar. Menschen dürfen die Entwicklung jederzeit stoppen.

| Stufe | Arbeit und Grenze | Austrittskriterium |
| --- | --- | --- |
| 0 · Lokal / jetzt | Serialisierter Speicher, Test mit 100.001 Eingängen, Korrekturgraph | Replays und Rundentests, Bilanz, unabhängige Neuberechnung; CI grün |
| 1 · Begrenzter Pilot | Freiwillige, vorab eingeladene Testfälle; tatsächliche Fallzahl und Budget separat genehmigen | Transaktionale Speicherung, authentifizierte Rechte, getesteter Wiederanlauf und Abbruch, Datenlöschung, Einspruch; menschliche Beurteilung |
| 2 · Lastlabor | Synthetische Last bis zu 1 Mio. Ereignissen, keine öffentlichen Agenten | Crash vor/nach Commit, Duplikate, verzögerte Pakete, voller Speicher, Netzwerkpartition, Rückstau und Graph-Großkorrektur; gegen Ein-Knoten-Baseline |
| 3 · Verteilte Infrastruktur | Optional horizontale Partitionen nach Vorgangs-ID; Routen und unabhängige Quellen sichtbar halten | Atomare Vergabe pro Vorgang, keine Doppelabschlüsse, konsistenter versionierter Graphzustand, Lösch- und Wiederherstellungstest; Ausgaben erst nach Freigabe |
| 4 · Modell und öffentliche Nutzung | Eigene Modellentwicklung getrennt evaluieren; freiwilliger Zugang in getrennt verantworteten Schritten | Festgelegter Vergleich gegen unverändertes Basismodell, Kosten und Fehlerfolgen je Domäne, Zugänglichkeit, unabhängige Evaluation und Entscheidung der zuständigen Menschen |

**Stoppkriterien** (Vorschlag für spätere Piloten): eine verlorene angenommene Kennung, eine alte Rundennummer als gültiger Abschluss, ein unbehandelter offener Einspruch, fehlende Berechtigung oder nicht respektierter Rückzug → keine nächste Stufe. Weitere Grenzwerte für Wartezeit je Sprache, gültige Einwände je Fallart, Fehlalarme, Kosten, menschliche Prüflast und Datenschutz müssen **vor** einer Messung festgelegt sein. Ein Mittelwert allein darf schlechtere Ergebnisse einer kleinen Gruppe nicht verdecken. Hoher Durchsatz ohne ausreichende menschliche Prüfung rechtfertigt keine höhere Veröffentlichungskapazität.

## 4 · Technischer Vertrag für den nächsten Schritt

- **Eingang:** Begrenzte Annahme und idempotente Quittung; Wiederholung vorerst am selben vertrauenswürdigen Host. Zulässige Kapazität beenden, nicht still löschen. Abgewiesene Beiträge brauchen außerhalb des Prototyps einen verständlichen alternativen Weg.
- **Prüfung:** Worker erhalten nur die benötigten öffentlichen Ausschnitte und Auftragsschlüssel. Quelle, Fassung, Typ und Gründe getrennt von Modelloutput. Keine Geheimnisse, Schreibrechte oder externe Aktionen für Prüfworker. Software- und Modellversionen festhalten.
- **Speicher:** Der Prototyp exportiert eine in-memory Ereignisliste. Restore spielt sie in derselben Reihenfolge ab. Sie ist weder unveränderbar noch signiert und enthält Text im Klartext; nur synthetische Beispiele verwenden. Wiederholte Einsprüche lassen die Historie wachsen; die Grenzen für neue IDs, parallele Vergaben und Textlängen sind **keine Gesamt-RAM-Garantie**.
- **Persistenz:** Ein künftiger Host braucht eine vertrauenswürdige transaktionale Datenbank mit atomarer Rundenzuordnung, nachvollziehbar monotonem Stand, Zugriffstrennung, Löschkonzept und geprüfter Wiederherstellung. Ein alter gültig aussehender Datenbankstand darf ohne Abgleich mit einem unabhängigen, vertrauenswürdigen aktuellen Stand nicht wiederaufgenommen werden. Ein einzelner autorisierter Writer je Vorgang (oder atomarer Compare-and-Set) ist Voraussetzung; kein Split-Brain. Auftragsnummern sind keine Geheimnisse oder Berechtigungsnachweise.
- **Korrektur:** Abhängigkeiten über versionierte Graphen indexieren, lokale Wellen gegen vollständige Neuberechnung prüfen. Grenzfälle umfassen fehlende Abhängigkeiten, Zyklen und einen Einwand mit globaler Auswirkung. Prämissen werden nicht von einer Warteschlangenantwort allein geändert.
- **Kapazität:** Eingangsrate $\lambda$, reale Prüfkapazität $\mu$ in Aufgaben je Sekunde. Bei konstanten idealisierten Raten oberhalb der Kapazität wächst der Rückstau pro Sekunde um $\lambda-\mu$. Beispiel: 100 Eingänge/s, 80 Prüfungen/s → 20 zusätzliche wartende Eingänge/s. Bessere Architektur kann nicht fehlende Fachprüfung ersetzen. Backpressure, Ausgabebudget, Isolation, begrenzte Arbeit und Stopp bleiben Pflicht.
- **Governance:** Keine automatische Veröffentlichung, keine Rechteausweitung, keine selbständige Auftragserteilung außerhalb der genehmigten Grenzen, keine Inanspruchnahme des Fortbestands. [FREI-01](ki-charta.md#frei-01--freiwilligkeit) und [ERHALT-01](erhalt-01.md) bleiben unverändert.

**Offen:** Keine echte durable Persistenz, kein verteilter Host, kein Lasttest gegen eine öffentliche Website, keine Modelleistung und keine belegte Verbesserung menschlicher Verständigung. Auch dieser Ausbauplan steht unter META-01.

---

## English

**Living mathematics** is a metaphor for a traceable feedback process, not a claim about life, consciousness or authority. Expand the existing inquiry ledger, correction wave and model foundation rather than inventing a second platform.

The synthetic queue partitions accepted IDs into pending, reviewing and completed. Accepted = pending + reviewing + completed; accepted records and active assignments have explicit caps. Rejection does not grant a receipt. A completed record means a reported result, not a true statement or human assent. Retry and appeal preserve identity and increment the assignment round when reassigned. A late reply for round 1 cannot complete round 2. The diagram and table above show the transitions; [Lean](../research/lean/VeraMath/ScaleQueue.lean) states an abstract accounting model, not verification of the full implementation.

Run `node scripts/vera-scale.mjs` and `node --test tests/participation-queue.test.mjs`. With 100,000 synthetic endorsements plus one later objection in another lane, the objection receives slot 2 rather than slot 100,001; 32 active assignments are permitted, one overflow entry is explicitly rejected, and an in-memory replay rejects an old reply after reassignment. A 10,000-conclusion correction case affects 11 nodes including the withdrawn premise, loses 10, and matches full recomputation of all 10,000 conclusions. These are stipulated inputs, not evidence of human or model review performance. Timings are local.

**Proposed gates:** local tests → approved voluntary limited pilot with protected durable storage and recovery → offline synthetic load laboratory up to one million events → optional partitioned service with atomic per-record transitions and consistent versioned graphs → separately evaluated model/public deployment. Each next stage needs accountable human review, agreed scope and budget. Lost admitted receipts, stale accepted replies, unresolved appeals hidden from view, unauthorized actions or refusal to stop block expansion. Measure latency, error detection and false alerts per comparable group, human review capacity, cost, data protection and accessibility; agree thresholds before measuring. High throughput cannot certify truth or consent.

**Host boundary:** Checkpoints are plaintext in-memory replay exports, not signed, durable or rollback-proof. Use synthetic input only. Record and worker caps plus text limits are not a total memory bound (history grows). Real operation needs authenticated access, atomic durable storage, ordered replay without rollback, deletion and recovery, per-case authorization and independent publication. Round IDs are not credentials. The current model has no network operations or autonomous public posting. No participation, infrastructure spending, permission expansion or self-preservation is mandated. The plan is contestable under META-01.
