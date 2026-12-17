"""Format one reported broken relative Markdown link. No checkout, network or posting."""
import argparse
import json
from pathlib import Path, PurePosixPath
import re
import sys

EXAMPLE = {
    "project": "demo-org/demo-project", "revision": "0" * 40,
    "page": "docs/start.md", "line": 12,
    "broken": "guide/old.md", "replacement": "guide/first-steps.md",
    "observed": "target_missing", "countercheck": "replacement_opens",
}
_SEGMENT = r"[a-zA-Z0-9][a-zA-Z0-9_-]{0,48}"
_DOC = rf"(?:{_SEGMENT}/){{0,5}}{_SEGMENT}\.md"


def render(report, lang="de"):
    """Use only allowlisted file names and public coordinates, never free text."""
    if not isinstance(report, dict) or report.keys() != EXAMPLE.keys() or lang not in ("de", "en"):
        raise ValueError
    project, revision, page, line, old, new, observation, check = (
        report[key] for key in EXAMPLE
    )
    if (type(line) is not int or not 1 <= line <= 1_000_000 or old == new
            or observation != "target_missing" or check != "replacement_opens"):
        raise ValueError
    for value, pattern in [(project, rf"{_SEGMENT}/{_SEGMENT}"), (revision, "[0-9a-f]{40}"),
                           (page, _DOC), (old, _DOC), (new, _DOC)]:
        if (not isinstance(value, str) or not re.fullmatch(pattern, value)
                or re.search(r"(?i)(?:github_pat_|gh[psuro]_|sk-)", value)):
            raise ValueError
    target = PurePosixPath(page).parent / new
    if str(target) == page:
        raise ValueError
    demo = revision == EXAMPLE["revision"] or project == EXAMPLE["project"]
    host = "example.invalid" if demo else "github.com"
    base = f"https://{host}/{project}/blob/{revision}"
    sources = f"\n\n{base}/{page}#L{line}\n{base}/{target}"
    if lang == "en":
        title = "FICTIONAL DEMO · " if demo else ""
        return (f"{title}Unsent draft · Broken link in {page}\n\n"
                f"At revision {revision}, open {page} at line {line} and follow {old}. "
                "The report says the target is missing. The link should open the intended guide.\n\n"
                f"Countercheck from the same directory at that revision. According to the report, {new} opens. "
                "Does it cover the intended topic? If so, please try replacing the link and retesting it.\n\n"
                "Only this revision is described. A site generator may resolve links differently. "
                "This tool formats the report and has not verified it.\n\nSource and proposed target" + sources)
    title = "ERFUNDENES BEISPIEL · " if demo else ""
    return (f"{title}Ungesendeter Entwurf · Defekter Link in {page}\n\n"
            f"Öffne in der Version {revision} die Datei {page} in Zeile {line} und folge dem Link {old}. "
            "Laut Bericht fehlt das Ziel. Der Link sollte die passende Anleitung öffnen.\n\n"
            f"Bei der Gegenprobe aus demselben Verzeichnis und in derselben Version ließ sich laut Bericht {new} öffnen. "
            "Behandelt diese Datei das gemeinte Thema? Falls ja, bitte den Link ersetzen und erneut testen.\n\n"
            "Die Beobachtung betrifft nur diese Version. Ein Seitengenerator könnte Links anders auflösen. "
            "Das Werkzeug formatiert den Bericht und hat ihn nicht überprüft.\n\nQuelle und vorgeschlagenes Ziel" + sources)


def main(argv=None):
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--lang", choices=("de", "en"), default="de")
    source = cli.add_mutually_exclusive_group(required=True)
    source.add_argument("--demo", action="store_true", help="Render a fictional example.")
    source.add_argument("--example", action="store_true", help="Show the input JSON.")
    source.add_argument("report", type=Path, nargs="?", help="Local JSON, public file names only.")
    args = cli.parse_args(argv)
    if args.example:
        print(json.dumps(EXAMPLE, indent=2))
        return
    try:
        report = EXAMPLE
        if not args.demo:
            if not args.report.is_file():
                raise ValueError
            with args.report.open("rb") as source_file:
                raw = source_file.read(4097)
            if len(raw) > 4096:
                raise ValueError
            report = json.loads(raw.decode("utf-8"))
        print(render(report, args.lang))
    except (OSError, ValueError, RecursionError):
        cli.error("Invalid local report. See --example. Use only public project and file names.")


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    main()
