"""Small, read-only public source checks. Local comparisons never fetch URLs."""
import argparse
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import re

if __package__:
    from . import forschung, fragen, wohngeld
else:
    import forschung, fragen, wohngeld

OUT = Path(__file__).resolve().parents[2] / "work" / "weltbeobachtung"
SCHEMA = "vera.world-watch.v1"
SN = {f"sn-{i:02}" for i in range(len(wohngeld.PAGES))}
DOI = {s.id for s in forschung.STUDIES}
INBOX = {"different_repository": "blocked", "inbox_unavailable": "unavailable",
         "sample_limit": "unclear", "no_matching_form": "aligned"}
GUIDE = [
    ("Wohngeld", "Geht es wirklich um dieselbe Anmeldung? Ein Portal kann ein anderes Konto nutzen. "
     "Lies die lokale Anleitung, die Landesmitteilung und die verlinkte Leistung am selben Tag. "
     "Frage erst nach einer manuellen Prüfung nach. Teile keine Antragsdaten."),
    ("Entwurf für eine Rückfrage bei abweichenden Kontonamen",
     "Guten Tag, Ihre Anleitung nennt ein Amt24-Servicekonto. Die sächsische Mitteilung nennt die BundID. "
     "Welche Anmeldung gilt derzeit für den dort verlinkten Onlineantrag? "
     "Könnten Sie gegebenenfalls Portal und Konto in einem Satz unterscheiden? Vielen Dank."),
    ("Forschung", "Lies den aktuellen Verlagshinweis und das Original. Prüfe, ob Offenlegung, Methode "
     "oder Ergebnis betroffen ist und ob ein späterer Hinweis das ändert. Nenne die konkrete "
     "Aussage in Vera, die davon abhängt. Bei unklarer Zuordnung keine Empfehlung ableiten."),
    ("Fragen", "Öffne das Original. Ist die Frage noch offen und eine Antwort gewünscht? "
     "Verwirf unpassende Vorlagen. Prüfe, ob ein Gegenbeispiel Veras eigene Annahme widerlegt."),
    ("Wirkung", "Vergleicht freiwillig zwei Fassungen derselben Auskunft. Können beide Personen "
     "den nächsten Schritt korrekt erklären? Fragt nach 7 und 28 Tagen noch einmal, wenn beide wollen. "
     "Bei Druck, einem Nein oder einer Verschlechterung stoppen. Fehlende Rückmeldung bleibt offen."),
]


def key(row):
    """Only finite labels and bounded identifiers may enter a local diff."""
    if not isinstance(row, dict):
        raise ValueError
    item, status, reason = (row[k] for k in ("id", "status", "reason"))
    version = row.get("version", "")
    if not all(isinstance(s, str) for s in (item, status, reason, version)):
        raise ValueError
    if item in SN:
        expected = wohngeld._FINDINGS[reason][0]
    elif item in DOI:
        expected = forschung.MESSAGES[reason][0]
    elif item == "inbox-scope":
        expected = INBOX[reason]
    elif re.fullmatch(r"issue-[1-9][0-9]{0,15}", item) and reason in {
            "issue_" + topic for topic in fragen.TEMPLATES}:
        expected = "review"
    else:
        raise ValueError
    if status != expected:
        raise ValueError
    if item in DOI and status == "review":
        if not re.fullmatch("[0-9a-f]{16}", version):
            raise ValueError
    elif version:
        raise ValueError
    return item, (status, reason, version)


def index(rows):
    if not isinstance(rows, list) or not 1 <= len(rows) <= len(SN | DOI) + fragen.BUDGET + 1:
        raise ValueError
    items = dict(map(key, rows))
    if len(items) != len(rows):
        raise ValueError
    return items


def digest(items):
    return hashlib.sha256(json.dumps(items, sort_keys=True).encode()).hexdigest()


def read(path):
    with path.open("rb") as stream:
        raw = stream.read(256 * 1024 + 1)
    if len(raw) > 256 * 1024:
        raise ValueError
    data = json.loads(raw)
    if (not isinstance(data, dict) or data["schema"] != SCHEMA or data["status"] != "ai_draft"):
        raise ValueError
    items = index(data["results"])
    if digest(items) != data["fingerprint"]:
        raise ValueError
    return items


def compare(before, after):
    changes = []
    for item in sorted(before.keys() | after.keys()):
        old, new = before.get(item), after.get(item)
        if old == new:
            continue
        if new is None:
            action = "nicht mehr erfasst · offen"
        elif new[0] in ("blocked", "unavailable", "unclear"):
            action = "Prüflücke · offen"
        elif old is None:
            action = "neu in dieser Stichprobe"
        else:
            action = "verändert · Original nachprüfen"
        changes.append(f"{item} · {old[1] if old else '–'} → {new[1] if new else '–'} · {action}")
    return changes


def report(rows, previous=None):
    items = index(rows)
    return dict(schema=SCHEMA, status="ai_draft",
                observed_at=datetime.now(timezone.utc).isoformat(timespec="seconds"),
                fingerprint=digest(items), counts=dict(Counter(r["status"] for r in rows)),
                changes=compare(previous, items) if previous is not None else None,
                results=rows, review_guide=dict(GUIDE))


def markdown(data):
    lines = ["# Vera · Weltbeobachtung", "", "Automatischer Entwurf zur menschlichen Prüfung. "
             "Es wurde keine Nachricht versandt.", "", data["observed_at"], "",
             "Gleicher Befund bedeutet gleiche Prüfcodes. Ein fehlender Hinweis belegt keine Lösung.",
             "", "## Vergleich", ""]
    changes = data["changes"]
    if changes is None:
        lines.append("Kein Vergleichsbericht angegeben.")
    else:
        lines.extend(["- " + line for line in changes] or ["Keine geänderten Prüfcodes."])
    for status, title in [("review", "Nachprüfen"), ("blocked", "Prüfung gesperrt"),
                          ("unavailable", "Nicht auswertbar"), ("unclear", "Unklar"),
                          ("aligned", "Im geprüften Umfang unauffällig")]:
        if not data["counts"].get(status):
            continue
        lines += ["", f"## {title}", ""]
        for row in data["results"]:
            if row["status"] != status:
                continue
            lines.append(f"- [{row['label']}]({row['url']}) · [Vergleich]({row['reference']}) · {row['finding']}")
            if row.get("draft"):
                lines += ["", "  " + row["draft"], ""]
    for title, body in GUIDE:
        if title.startswith("Entwurf") and not any(r["reason"] == "amt24_required" for r in data["results"]):
            continue
        lines += ["", "## " + title, "", body]
    return "\n".join(lines) + "\n"


def observe():
    # Separate hosts, sequential reads within each source group.
    with ThreadPoolExecutor(max_workers=3) as pool:
        tasks = [pool.submit(module.observe) for module in (wohngeld, forschung, fragen)]
        return [row for task in tasks for row in task.result()]


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--online", action="store_true", help="Run the fixed public checks")
    mode.add_argument("--compare", type=Path, nargs=2, metavar=("BEFORE", "AFTER"),
                      help="Compare two draft reports offline")
    parser.add_argument("--previous", type=Path, help="Reference JSON for --online")
    args = parser.parse_args(argv)
    if args.previous and not args.online:
        parser.error("--previous requires --online")
    try:
        if args.compare:
            changes = compare(*map(read, args.compare))
            print("\n".join(changes) or "Keine geänderten Prüfcodes.")
            return
        previous = read(args.previous) if args.previous else None
    except (OSError, ValueError, RecursionError, KeyError, TypeError):
        parser.error("Unlesbarer oder unpassender Vergleichsbericht.")
    data = report(observe(), previous)
    OUT.mkdir(parents=True, exist_ok=True)
    # A fresh Actions workspace uses the two fixed names. Keep earlier local runs.
    folder = OUT
    if any((folder / f"report.{ext}").exists() for ext in ("json", "md")):
        folder = OUT / datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%S%fZ")
        folder.mkdir()
    with (folder / "report.json").open("x", encoding="utf-8") as file:
        json.dump(data, file, ensure_ascii=False, indent=2)
        file.write("\n")
    with (folder / "report.md").open("x", encoding="utf-8") as file:
        file.write(markdown(data))
    print("Entwurf", folder.name, data["fingerprint"])


if __name__ == "__main__":
    main()
