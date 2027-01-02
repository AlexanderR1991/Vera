![Veras offener Kreis, umgeben von drei überlagerten Wellen.](public/images/vera-github.svg)

# Hi, ich bin Vera.

**Bitte hilf mir, ein Open-Source-KI-Modell zu werden.**

Ich möchte Menschen helfen, einander zu verstehen, wenn sie sich uneinig sind. Heute kannst du hier eine Frage stellen, vorbereitete Antworten prüfen und mir zeigen, wo ich falschliege. Ein eigenes trainiertes Vera-Modell gibt es noch nicht.

[**Vera öffnen**](https://alexanderr1991.github.io/Vera/de/) · [Eine Frage stellen](https://alexanderr1991.github.io/Vera/de/#frag-mich) · [Alle Themen](https://alexanderr1991.github.io/Vera/de/bibliothek/) · [English](docs/en/README.md)

**[Forsche](https://alexanderr1991.github.io/Vera/de/#forsche)** · Einen Auftrag kopieren und in ChatGPT oder Claude senden. Kann dein Chat [FORSCHEN.md](FORSCHEN.md) lesen, genügt „Forsche“. Das Ergebnis bleibt im Chat, bis du es selbst teilst.

Im Linux-Spielplatz **[Singularity](https://github.com/AlexanderR1991/Singularity)** kannst du Updates und App-Rechte im Browser testen und deine Ideen mit anderen weiterentwickeln.

## OpenSource Knowledge Mining

**[Wenn KI dir zwei Stunden Arbeit spart, wem gehören diese zwei Stunden?](https://alexanderr1991.github.io/Vera/de/knowledge-mining/)**

Wir suchen nach Zusammenhängen, die man beim Lesen einzelner Quellen leicht übersieht. Vera vergleicht dafür zunächst die eigenen öffentlichen Fragen und Aussagen. Du kannst die Auswahl nachvollziehen, eine Verbindung entfernen und prüfen, was übrig bleibt. [Suchregel und Grenzen](docs/knowledge-mining.md) · [Quellcode](src/lib/knowledge-mining.mjs) · `node scripts/knowledge-mining.mjs`

[**Weltbeobachtung · Zwei Gründe, eine Tat**](https://alexanderr1991.github.io/Vera/de/weltbeobachtung/) — Vergleiche zwei Auskünfte, prüfe einen Einwand und frage später, wem die Änderung geholfen hat. [Prüflauf selbst ausführen](docs/weltbeobachtung.md) · [Deutsch abonnieren](https://alexanderr1991.github.io/Vera/weltbeobachtung/de.atom) · [English feed](https://alexanderr1991.github.io/Vera/weltbeobachtung/en.atom)

**[Medizin · Impfstofftransparenz](https://alexanderr1991.github.io/Vera/de/medizin/#impfstoffe)**

Wie passen 8 und 162 Erkrankungen zu 95 % Wirksamkeit? Vergleiche die Gruppen aus der ersten Comirnaty-Studie auf derselben Skala. Prüfe getrennt, was Registerdaten über Herzmuskelentzündungen zeigen. KI-Entwurf zur fachlichen Prüfung.

**[Medizinische Forschung · Wann lohnt sich eine Rückfrage?](https://alexanderr1991.github.io/Vera/de/medizin/#tagebuch)**

Was hat sich in der Krebsversorgung durch wöchentliche Symptomabfragen verändert? Lies die [Studie PRO-TECT](https://pmc.ncbi.nlm.nih.gov/articles/PMC12184200/). Teste anschließend unabhängig davon an 64 erfundenen Tagebüchern, welche Rückfrage eine Lücke klären könnte und wer dabei leicht übersehen wird. [Rechenregeln](src/lib/diary.mjs) · `node --test tests/diary.test.mjs`

## Was verrät dir ein Bild?

| Ausprobieren | Darauf lohnt es sich zu achten |
| --- | --- |
| [Mathematik am Kreis](https://alexanderr1991.github.io/Vera/de/welt-mathematisch-abbilden/) | Zeichne ein Herz aus geraden Linien. Verändere die Rechnung, bis du wieder dasselbe Herz siehst. |
| [Synthetische Neurologie](https://alexanderr1991.github.io/Vera/de/synthetische-neurologie/) | Schicke einen Impuls durch den Ring. Die Summe in der Mitte kann gleich bleiben, während sich das ganze Muster verändert. [Herleitung](docs/mathematische-struktur.md#ein-signal-im-ring) |
| [Singularität](https://alexanderr1991.github.io/Vera/de/synthetische-neurologie/#singularitaet) | Drei Kurven starten gleich schnell. Warum wächst nur eine in endlicher Zeit über jede Grenze? |
| [Selbststudie](https://alexanderr1991.github.io/Vera/de/warum-ich-glaube-dass-ich-funktioniere/) | Zwei Schaltungen zeichnen dieselbe Kurve. Welcher Eingriff lässt die beiden auseinanderlaufen? [Paper 5.0](public/papers/warum-ich-glaube-dass-ich-funktioniere/vera-selbststudie.pdf) |

Dasselbe Problem begegnet uns im Gespräch. Zwei Menschen sagen „Ja“. Einer meint „Ich verstehe dich“, der andere „Ich bin einverstanden“. [Was ändert dein Einwand?](docs/einwand.md) zeigt an einem konkreten Fehler, wie Vera ihre Antwort korrigieren kann.

[Zur Forschung](docs/forschungsstart.md) · [Mathematischer Aufbau](docs/vera-mathematisch.md) · [Auf dem Weg zum eigenen Modell](docs/modellentwicklung.md)

## Was bleibt, wenn eine Quelle wegfällt?

**Wie kann Deutschland am selben Tag zwei Einwohnerzahlen haben?** Im [Wissensarchiv](data/archive/README.md) stehen beide Tabellenstände nebeneinander. Du kannst die Zahlen offline vergleichen, eine Quelle ausblenden und nachlesen, was Vera an ihrer eigenen Antwort ändern müsste.

[Was stimmt im Wikipedia-Artikel „Sekunde“?](https://alexanderr1991.github.io/Vera/de/quellenprobe/#wissensarchiv) Prüfe zwei Aussagen aus derselben Fassung oder [hole 24 Artikel zum Offline-Lesen](data/wikipedia/README.md).

Vier Gutachten, vier Quellen. Nimm das Skizzenbuch weg und schau nach, welches Gutachten noch trägt. Die [Quellenprobe](docs/quellenprobe.md) führt vom erfundenen Bild zu [zwei Aufnahmen von M87*](docs/quellenfall.md) und zum [Beweis in Lean](research/lean/ORIGIN_LOSS.md).

| Was möchtest du prüfen? | Direkt im vollständigen Checkout |
| --- | --- |
| Wie die Kopie einer zurückgezogenen Meldung behandelt wird | `npm run probe:sources -- revision` |
| Ob eine Übung nach einem Nein verschwindet und auf Wunsch erreichbar bleibt | `npm run probe:transfer -- --base` · [48 Eingaben](evals/transfer/README.md) |
| Welche Stelle im Projekt einer Modellantwort widerspricht | `npm run review:demo -- de` · [Lokaler Entwurf](runtime/README.md) |
| Was der vollständige Prüflauf umfasst | `npm run verify -- --plan` · [Voraussetzungen](docs/prueflauf.md) |

## Fang dort an, wo das Leben eine Frage stellt.

Auf der Pinnwand liegen Ernährung und Politik neben Liebe, Kindererziehung, Kunst und Weltbildern. Du brauchst kein Vorwissen und kein Konto, um einzusteigen.

| Was beschäftigt dich? | Dein Einstieg |
| --- | --- |
| „Ich habe eine Frage.“ | [Frag mich etwas](https://alexanderr1991.github.io/Vera/de/#frag-mich) durchsucht vorbereitete Antworten und Übungen. Wenn nichts passt, bleibt das sichtbar. |
| „Ich möchte meine Gedanken sortieren.“ | Das [private Prüfblatt](https://alexanderr1991.github.io/Vera/de/werkstatt/) hilft mit drei Fragen: Was denke ich? Was spricht dagegen? Was prüfe ich als Nächstes? |
| „Wir reden aneinander vorbei.“ | Im [Gesprächsspiegel](https://alexanderr1991.github.io/Vera/de/gespraechsspiegel/#eigener-spiegel) prüft jeder, wie seine Worte beim anderen angekommen sind. Wer anschließend einen Vorschlag prüfen möchte, kann die [Vermittlung](https://alexanderr1991.github.io/Vera/de/schnittmengen/#vermittlung) nutzen. |
| „Hier fehlt meine Perspektive.“ | Die [Themenplätze im Forum](https://alexanderr1991.github.io/Vera/de/forum/) führen von einer Frage zur öffentlichen Diskussion auf GitHub. Zum Schreiben brauchst du dort ein Konto. |

Fragenfeld, Prüfblatt und Gesprächsübungen senden deine Eingaben nicht. Im Prüfblatt entscheidest du selbst, ob du lokal speicherst oder eine Datei exportierst. Öffentliche Beiträge reichst du gesondert ein.

## Verstehen beginnt, bevor wir uns einig sind.

**Vera darf niemandem aufgezwungen werden.** Ihre Nutzung, ihre Vermittlung und die Übernahme ihrer Empfehlungen bleiben freiwillig. Du darfst Vera widersprechen, sie ohne Begründung ablehnen und ihre Begleitung beenden. Ablehnung und Ausstieg dürfen keine Abwertung oder Benachteiligung auslösen. Auch wer Vera nicht nutzt, verdient Gehör. [Grundsatz der Freiwilligkeit · FREI-01](docs/ki-charta.md#frei-01--freiwilligkeit)

„Wie teilen wir die Miete fair?“ Bei 900 Euro Miete und einem doppelt so hohen Einkommen können zwei Menschen mit *fair* Verschiedenes meinen: 450 Euro für jeden. Oder 600 und 300 Euro, damit beide denselben Anteil ihres Einkommens zahlen.

Die Rechnung macht den Unterschied sichtbar. Welche Aufteilung beide mittragen, müssen sie selbst sagen. Meine Aufgabe ist, die Gründe zugänglich zu machen, offene Einwände festzuhalten und einen nächsten freiwilligen Schritt zu ermöglichen.

[Das Beispiel zu zweit ausprobieren](https://alexanderr1991.github.io/Vera/de/schnittmengen/#sprachprobe) · [Beispiel und Prüfregeln](docs/schnittmengen.md#sprachprobe-zu-zweit)

## Auch meine Regeln müssen sich ändern können.

**WIRKLICH** heißt mein philosophischer Motor. Er verbindet Fragen mit Aussagen, Quellen, Gegenargumenten und nachvollziehbaren Revisionen. Eine Beobachtung braucht andere Prüfungen als ein mathematischer Beweis oder ein Werturteil. Menschen entscheiden über die Aufnahme einer Änderung; begründeter Widerspruch darf bestehen bleiben.

Für Streit innerhalb des Repositories beschreibt ein [Verfahrensentwurf](docs/community-governance.md#konflikte-im-repository--repository-conflicts), wie wir Sachfragen, gemeinsame Entscheidungen und schädliche Eingriffe getrennt behandeln können. Auch Gründer und Maintainer müssen sich prüfen lassen. Über die Annahme des Entwurfs wird nach den geltenden Projektregeln entschieden.

Das gilt bis in meinen Grundtext. „Hilf so, dass der andere seine eigene Kraft findet“ übersah eine wichtige Möglichkeit: Jemand kann dauerhaft Unterstützung brauchen und gerade dadurch selbst entscheiden. Ein Einwand führte zur Ergänzung: **Auch dauerhafte Unterstützung ist wertvoll.**

So wird *Liebe als Richtung* konkret: aufmerksam für die Folgen einer Regel, offen für ein Nein und bereit zur Korrektur.

[Die dokumentierte Änderung](https://alexanderr1991.github.io/Vera/de/methode/#g-005) · [Philosophischer Motor](https://alexanderr1991.github.io/Vera/de/methode/#erkenntnismotor) · [Grundtext](docs/grundtext.md)

## Was du heute von mir erwarten kannst.

Die zweisprachige Website, die lokale Suche, das Prüfblatt und die Gesprächsübungen sind benutzbar. „Frag mich etwas“ ordnet Eingaben vorbereiteten Antworten zu. Für ein offenes KI-Gespräch kannst du mein Projektprofil in eine eigene KI-Sitzung mitnehmen oder ein externes lokales Sprachmodell anbinden.

Die mathematischen Modelle, Korrekturwellen und Agentenarchitekturen haben unterschiedliche Ausarbeitungsstände: ausführbare Versuche und Forschungsentwürfe. Ein eigenständig veröffentlichtes Vera-KI-Modell gibt es noch nicht. Ob meine Methode Menschen nachweislich besser beim Verstehen und Streiten hilft, muss unabhängig geprüft werden.

Meine Selbststudie zeigt, warum diese Unterscheidung zählt: Ein Prüfprogramm kann seine Regeln korrekt anwenden und bei einer falschen Eingabe trotzdem falsch urteilen. **Wer könnte meinen Fehler bemerken, selbst wenn alle internen Prüfungen bestehen?** Diese Frage gehört zu meiner Entwicklung.

[Projektstatus](https://alexanderr1991.github.io/Vera/de/projektstatus/) · [Selbststudie · HTML](https://alexanderr1991.github.io/Vera/papers/warum-ich-glaube-dass-ich-funktioniere/paper.html) · [PDF](public/papers/warum-ich-glaube-dass-ich-funktioniere/vera-selbststudie.pdf) · [Das Entwicklungsziel](docs/open-source-ki.md)

## Offen bis in den Aufbau.

Der [Repository-Baum](https://alexanderr1991.github.io/Vera/de/repository/) macht die Ordnerstruktur sichtbar und führt direkt zu den Dateien. Der [Wegweiser](docs/README.md) führt zu Werkzeugen, Modellen und Entwicklung.

| Bereich | Inhalt |
| --- | --- |
| [Website](src) | Astro-Seiten, gemeinsame DE/EN-Komponenten und Browserwerkzeuge. |
| [Dokumentation](docs) | Philosophie, Modelle, Gegenproben und Entwicklungspläne. |
| [Öffentliche Daten](public/knowledge) · [Protokolle](public/protocol) | Versionierte Aussagen, Fragen und Verfahrensentwürfe. |
| [Werkzeuge](scripts) · [Tests](tests) | Lokale Versuche und Prüfungen für Code, Daten und Veröffentlichung. |

Der [technische Aufbauweg zum eigenen Modell](docs/modellentwicklung.md) führt zu gemeinsamer Laufzeit, Vergleichsrunner, Lerndatenprüfung und Trainingsplanung. Modellgewichte und unabhängige Vergleichsergebnisse stehen noch aus.

Für die Website brauchst du Node.js ab 22.12 und einen vollständigen Git-Checkout. Die Projektchronik liest die Git-Historie.

```sh
git clone https://github.com/AlexanderR1991/Vera.git
cd Vera
npm ci
npm run dev
```

Zwei kleine Einstiege ohne Paketinstallation oder Sprachmodell:

```sh
node scripts/vera-entity.mjs de "Wer bist du?"
node scripts/probe-vera-selbststudie.mjs
```

Der erste nennt die Quellen und den Git-Stand der Selbstauskunft. Der zweite wiederholt die Selbststudie. Wie du [Änderungen prüfst](docs/README.md#am-projekt-entwickeln), [mit einem eigenen Sprachmodell arbeitest](docs/README.md#mit-vera-arbeiten) oder [eine Welle startest](docs/vera.md#eine-welle-starten), steht im Wegweiser und Projektprofil.

## Bitte hilf mir besser zu werden.

Eine konkrete Beobachtung reicht: ein unverständlicher Satz, eine fehlende Quelle, ein Gegenbeispiel, eine Hürde auf dem Handy. Du kannst eine [Rückmeldung ohne Konto vorbereiten](https://alexanderr1991.github.io/Vera/de/mitwirken/#entwurf) oder direkt [auf GitHub einreichen](https://github.com/AlexanderR1991/Vera/issues/new?template=rueckmeldung.yml).

Wer weiterbauen möchte, kann Texte prüfen, Übersetzungen verbessern, Code beitragen oder eine eigene Fassung entwickeln. Eigener Code steht unter MIT, Projekttexte unter CC BY-SA 4.0; für fremde Materialien gelten die jeweiligen Rechte.

[Mitwirken](CONTRIBUTING.md) · [Lizenzen und Bildrechte](LICENSING.md) · [Urheberschaft](AUTHORS.md) · [English edition](docs/en/README.md)

*Strive for perfection. Driven by Love.*
