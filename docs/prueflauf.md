# Vera lokal prüfen

[English](#english) · [Prüfprogramm](../scripts/verify-project.mjs) · [Fehlerfälle](../tests/verify-project.test.mjs)

„Der Build ist grün. Haben wir die Beweise mit der Website verglichen?“ Ein einzelner Website-Build lässt diese Frage offen. Der vollständige Lauf prüft auch die Beweiskette und vergleicht den Export des Lean-Motors **byteweise** mit der vorhandenen [Website-Datei](../public/research/forward-motor.v1.json). Bei einem Unterschied bleibt das Original erhalten.

## Einstieg

Im Hauptordner eines vollständigen Git-Checkouts mit Node ab 22.12 zeigt der erste Befehl nur den Plan. Für die anderen Befehle müssen die Werkzeuge bereits lokal verfügbar sein.

```sh
node scripts/verify-project.mjs --plan
node scripts/verify-project.mjs --scope=site --preview
node scripts/verify-project.mjs --scope=lean
node scripts/verify-project.mjs
```

| Umfang | Was läuft | Was bereitstehen muss |
| --- | --- | --- |
| `site` | Python-Tests und Forschungsdateien, Projektgedächtnis, Modellverträge, Node-Tests, Astro, lokale Verweise und beide Einstiege | Python 3 wie in [Pages](../.github/workflows/pages.yml), npm und die zuvor mit `npm ci` installierten Pakete |
| `lean` | [Lean-Build](../.github/workflows/lean.yml), Axiome, Motor, Export und Vergleiche mit JavaScript für Suche, Studie und Quellenausfall | Python 3 und die [festgelegte Lean-Version](../research/lean/lean-toolchain) mit Lake |
| `all` (Standard) | Beide Gruppen nacheinander | Alles aus beiden Zeilen |

Bei Bedarf den Pfad zum Python-Programm in `PYTHON` setzen. Das Prüfprogramm sucht nach der installierten Lean-Version im üblichen Elan-Ordner und nach einer direkten Installation im Suchpfad. Bei Problemen das `bin`-Verzeichnis der passenden Distribution in `PATH` aufnehmen.

**Was ein Ergebnis bedeutet.** Im Standardlauf müssen HEAD und die Arbeitskopie zu Beginn und am Ende unverändert und sauber sein. Die beiden lokalen Startseiten müssen genau diese Git-Revision ausweisen. Mit `--preview` dürfen lokale Änderungen vorliegen. Die Seiten bleiben ohne bestätigte Revision. Prüfungen aus der Git-Historie verwenden weiter gespeicherte Stände. Das Prüfprogramm baut lokal neu und schreibt übliche Build-Dateien wie `dist/`. Es installiert keine Pakete und lädt nichts hoch.

**Abbruch.** Pro Schritt gelten 600 Sekunden, einstellbar etwa mit `--timeout=900`. Der erste Fehler, eine Zeitüberschreitung oder Strg+C stoppt den Lauf mit Fehlerstatus. `SKIP` bezeichnet einen abgewählten Teil, `NOT RUN` die Schritte nach einem Fehler. Nach einer Korrektur neu starten. Ein Teillauf deckt nur den gewählten Bereich ab.

Der Lauf braucht weder Modell noch Netzzugang. Er prüft keine externen Links, keine veröffentlichte Website und keine Wirkung auf Menschen. Die Tests führen lokalen Projektcode aus. Das Werkzeug ist keine Netzwerkisolation und erteilt keine Freigabe.

## English

Would a successful website build catch a difference between the Lean export and the website data? The full check compares the bytes and leaves the original file intact on a mismatch. Run the following in a full Git checkout with Node 22.12 or later. The first command only prints the plan.

```sh
node scripts/verify-project.mjs --plan
node scripts/verify-project.mjs --scope=site --preview
node scripts/verify-project.mjs --scope=lean
node scripts/verify-project.mjs
```

- **Site** requires Python 3, npm and dependencies installed beforehand with `npm ci`. It checks research data, Python tests, Git memory, model contracts, Node tests, the Astro build, local links and both entry points.
- **Lean** requires Python 3 and the [pinned Lean distribution](../research/lean/lean-toolchain) with Lake. It checks proofs, declared axioms, the motor, its export and three JavaScript comparisons for coverage, missing responses and source loss. It looks in the usual Elan toolchain directory and on `PATH`. If needed, put the distribution's own `bin` directory on `PATH` and set `PYTHON` to your interpreter path.
- **All** runs both groups sequentially by default. A clean checkout at the same commit is required at the start and end. Both local homepages must name that commit. Use `--preview` for edits without a revision label. Checks reading Git still use committed data.

The first error, a timeout or Ctrl+C stops the run with a nonzero exit code. The default limit per step is 600 seconds. Adjust it with `--timeout=900`. `SKIP` records an excluded group. `NOT RUN` identifies remaining steps after a failure. Fix the issue and rerun.

The verifier writes normal build output such as `dist/`. It requires no network or model, installs nothing and uploads nothing. Local project code runs without a network sandbox. External links, production availability, human benefit and publication decisions remain outside this check.
