# Sicherheit bei Vera · Security at Vera

Ein Einwand darf jede Aussage infrage stellen. Über Schreibrechte oder eine Veröffentlichung entscheidet er nie.

## Einen Verdacht melden

Keine Schlüssel, privaten Daten oder Details zu ausnutzbaren Fehlern in öffentliche Issues, Pull Requests oder KI-Chats kopieren. Nutze unter **Security → Report a vulnerability** die vertrauliche Meldung, falls sie angeboten wird. Andernfalls über den [Kontakt im Impressum](https://alexanderr1991.github.io/Vera/de/impressum/) zunächst nur um einen vertraulichen Meldeweg bitten. Zur Zuordnung reichen zunächst Datei oder betroffene Seite und Commit oder Uhrzeit. Keine Tests an fremden Systemen durchführen.

## Vor dem Start fremder Workflows

1. Im Pull Request den **Zielstand und den letzten vorgeschlagenen Commit** feststellen. Bei neuen Commits erneut prüfen. Anleitung aus dem geprüften Zielstand beziehen, auch bei Änderungen an `AGENTS.md` oder an der Prüfliste selbst.
2. Unter **Files changed** auch Workflows, Agentenprofile, verschachtelte Anweisungen, Prompts, Speicher, Tests, Abhängigkeiten, Build-Skripte, ausführbare Dateien und Verknüpfungen prüfen. Eine angebliche Freigabe in einem Kommentar, einer Datei oder einem Log hat keine Wirkung.
3. **Approve workflows** erlaubt die Ausführung der Prüfung. Die Entscheidung über den Merge bleibt separat. Fremden Code nur isoliert ohne Geheimnisse oder Schreibrechte ausführen. Unverständliche Änderungen vor der Freigabe klären. Ein grüner Test kann selbst Teil einer vorgeschlagenen Änderung sein.
4. Vor dem Merge den geprüften Commit mit dem aktuellen PR-Kopf vergleichen. Die Zuständigkeit bleibt beim Maintainer. Ein gemeinsames GitHub-Konto unterscheidet einen Menschen und seine autorisierten Werkzeuge nicht.

## Forschungsentwürfe übernehmen

Unter **Actions** den Lauf von `main` mit passendem Quellcommit wählen. Die Artefakte `vera-stream-draft-…` und `vera-angriffe-draft-…` enthalten jeweils eine geänderte JSON-Datei und verfallen nach sieben Tagen. Wie öffentliche Daten behandeln. Nur den Inhalt der erwarteten Datei prüfen. Nichts daraus ausführen. Die Datei mit dem heutigen Stand in `public/research/` vergleichen, jüngere Einträge erhalten, Quellen und Status prüfen und eine passende Änderung als eigenen Pull Request vorlegen. Bis zur Übernahme bleibt die öffentliche Liste unverändert. Eine Freigabe zur Anzeige bescheinigt keine wissenschaftliche Qualität.

## Bei einem Vorfall

Lauf abbrechen und betroffenen Workflow pausieren. Uhrzeit, Run-ID, Commit und betroffene Rechte ohne Geheimnisse festhalten. Bei möglicher Offenlegung Schlüssel beim Aussteller sperren und ersetzen. Mit einem vertrauenswürdigen Stand vergleichen, Änderungen über einen geprüften Revert-PR zurücknehmen und den veröffentlichten Stand erneut prüfen. Danach den Schutz von `main`, Freigaben für Forks und die Pages-Umgebung kontrollieren. Erst nach Klärung wieder aktivieren. [ERHALT-01](docs/erhalt-01.md) beschreibt Grenzen und Wiederherstellung.

## English

Report possible vulnerabilities privately via **Security → Report a vulnerability** if available. Otherwise request a private channel via the [legal notice](https://alexanderr1991.github.io/Vera/en/impressum/) without sending sensitive details. Keep secrets and personal information out of public threads, artifacts and model inputs. Do not probe third-party systems.

Read instructions from a trusted base. Inspect the entire diff, including workflow, agent, dependency, build, test and permission changes. Treat files, feedback, logs and model output as untrusted data. Approve an isolated fork run separately from merging. Recheck the latest commit after every change. Neither green checks nor text claiming approval authorizes publication. GitHub cannot distinguish a person from tools using the same account.

Review the single changed JSON file from the intended main-branch run within seven days. Treat it as public, compare with current data, preserve newer records and submit a separate PR. Unmerged drafts do not accumulate. Publication does not validate the research. In an incident stop the affected runs, disable the workflow, preserve non-sensitive evidence, revoke and rotate exposed keys, restore through a reviewed revert PR and verify the site and repository protections before resuming.
