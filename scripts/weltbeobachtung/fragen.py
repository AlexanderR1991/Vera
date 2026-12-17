"""One anonymous GET, at most five local reply drafts for human review.

The window covers the first 25 recently updated open records, including PRs.
Only known form prefixes or labels select a template. A title can be edited
or spoofed. Never infer consent, source quality or a request for AI assistance.
No comment bodies, Discussions, person profiles or external projects are queried.
"""
import json
import os
from http.client import HTTPException
from urllib.request import HTTPRedirectHandler, Request, build_opener

REPO = "AlexanderR1991/Vera"
REPO_API = f"https://api.github.com/repos/{REPO}"
ISSUES = f"https://github.com/{REPO}/issues"
SITE = "https://alexanderr1991.github.io/Vera"
WINDOW, BUDGET, BYTE_LIMIT = 25, 5, 2 * 1024 * 1024
API_URL = f"{REPO_API}/issues?state=open&sort=updated&direction=desc&per_page={WINDOW}"

# Labels and prefixes are routing hints only. Never copy or follow supplied text.
PREFIXES = {
    "[forum-weltbeobachtung]": "evidence",
    "[frage / question]": "question",
    "[grundfrage / universal question]": "fundamental",
    "[alltag]": "everyday",
    "[kritik / critique]": "challenge",
    "[härtetest / challenge]": "challenge",
    "[quelle / evidence]": "evidence",
    "[rückmeldung / feedback]": "feedback",
}
LABELS = {
    "question": "question", "frage": "question", "kritik": "challenge",
    "evidence": "evidence", "quelle": "evidence", "feedback": "feedback",
    "documentation": "feedback", "bug": "feedback",
}
# Site route, German draft, English draft. Human reviewers check the actual
# question first and discard a template if it misses the point.
TEMPLATES = {
    "question": (
        "werkstatt",
        "Welcher konkrete Fall würde dir beim Verstehen helfen? "
        "Im privaten Prüfblatt kannst du eine Vermutung und ein Gegenbeispiel nebeneinanderstellen.",
        "Which specific example would help you understand this? "
        "The private worksheet lets you compare an assumption with a counterexample.",
    ),
    "fundamental": (
        "grundfragen",
        "Welche Beobachtung würde zwischen zwei möglichen Antworten unterscheiden? "
        "Ähnliche Fragen dürfen unterschiedliche Voraussetzungen haben.",
        "What observation would distinguish two possible answers? "
        "Similar questions can start from different assumptions.",
    ),
    "everyday": (
        "gespraechsspiegel",
        "Welche Änderung wäre für die Betroffenen hilfreich? "
        "Der Gesprächsspiegel lässt jede Seite selbst sagen, was sie gemeint hat.",
        "What change would those affected find helpful? "
        "The conversation mirror lets each side explain what they meant.",
    ),
    "challenge": (
        "aussagen",
        "Unter welchen Bedingungen scheitert die Aussage? "
        "Ein Gegenbeispiel unter denselben Voraussetzungen kann eine engere Fassung begründen.",
        "Under which conditions does the claim fail? "
        "A counterexample under the same assumptions can justify a narrower claim.",
    ),
    "evidence": (
        "quellenprobe",
        "Welche zwei öffentlichen Stellen widersprechen sich bei gleicher Version und gleichem Geltungsbereich? "
        "Bei einem offenen Softwareprojekt lässt sich der Fall mit erfundenen Daten nachstellen. "
        "Bestätigt sich der Widerspruch, wären ein kleiner Korrekturvorschlag und ein Vorher-nachher-Test hilfreich.",
        "Which public sources disagree for the same version and scope? "
        "For open-source software, try reproducing the case with fictional data. "
        "If the mismatch holds, a minimal fix and a before-and-after test would help.",
    ),
    "feedback": (
        "regelkreis",
        "An welchem Schritt ging es nicht weiter? "
        "Ein erfundenes Beispiel mit erwarteter und tatsächlicher Wirkung reicht zur ersten Prüfung.",
        "Where did you get stuck? "
        "A fictional example with expected and actual effects is enough for an initial check.",
    ),
}


class _NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def _fetch(url):
    if url != API_URL:
        raise ValueError("Unexpected endpoint")
    req = Request(url, headers={"Accept": "application/vnd.github+json",
                                "User-Agent": "Vera-World-Watch/1"})
    with build_opener(_NoRedirect()).open(req, timeout=12) as res:
        if res.status != 200 or res.headers.get_content_type() != "application/json":
            raise ValueError("Unexpected response")
        raw = res.read(BYTE_LIMIT + 1)
        if len(raw) > BYTE_LIMIT:
            raise ValueError("Response too large")
        return raw.decode("utf-8")


def _note(status, reason, de, en):
    return {"id": "inbox-scope", "label": "GitHub Issues", "url": ISSUES,
            "reference": f"{SITE}/de/forum/", "status": status, "reason": reason,
            "finding": de, "finding_en": en}


def _classify(row):
    title = row["title"][:80].strip().casefold()
    for prefix, topic in PREFIXES.items():
        if title.startswith(prefix):
            return topic
    # More than one unrelated hint deserves direct human triage.
    topics = {LABELS[key] for label in row["labels"]
              if (key := label["name"].casefold()) in LABELS}
    return next(iter(topics)) if len(topics) == 1 else None


def _candidate(number, topic):
    slug, de, en = TEMPLATES[topic]
    return {
        "id": f"issue-{number}", "label": f"GitHub Issue #{number}",
        "url": f"{ISSUES}/{number}", "reference": f"{SITE}/de/{slug}/",
        "status": "review", "reason": f"issue_{topic}",
        "finding": "Vorlage oder Label erkannt. Original lesen, Antwortwunsch und Passung prüfen.",
        "finding_en": "Form prefix or label matched. Read the original and check whether a reply is wanted and relevant.",
        "draft": f"Automatischer Entwurf zur Prüfung. {de} {SITE}/de/{slug}/",
        "draft_en": f"Automated draft for review. {en} {SITE}/en/{slug}/",
    }


def observe(fetch=None):
    """Report a bounded sample. A missing issue on a later pass proves nothing."""
    if os.environ.get("GITHUB_REPOSITORY", REPO).casefold() != REPO.casefold():
        return [_note("blocked", "different_repository",
                      "Die Vera-Abfrage ist für andere Repositories gesperrt.",
                      "The Vera inbox is disabled in other repositories.")]
    try:
        records = json.loads((fetch or _fetch)(API_URL))
        if not isinstance(records, list) or len(records) > WINDOW:
            raise ValueError("Unexpected result")
        seen, result = set(), []
        for row in records:
            if not isinstance(row, dict) or row.get("repository_url") != REPO_API:
                raise ValueError("Unexpected repository")
            if row.get("state") not in ("open", "closed") or type(row.get("locked")) is not bool:
                raise ValueError("Incomplete record")
            if "pull_request" in row or row["state"] != "open" or row["locked"]:
                continue
            number = row["number"]
            if type(number) is not int or not 1 <= number <= 2**53 - 1 or number in seen:
                raise ValueError("Invalid issue number")
            seen.add(number)
            topic = _classify(row)
            if topic:
                result.append(_candidate(number, topic))
    except (OSError, HTTPException, ValueError, RecursionError, KeyError, TypeError, AttributeError):
        return [_note("unavailable", "inbox_unavailable",
                      "Öffentliche GitHub-Issues konnten nicht verlässlich gelesen werden.",
                      "Could not reliably read public GitHub issues.")]
    if len(result) > BUDGET or len(records) == WINDOW:
        result = result[:BUDGET]
        result.append(_note("unclear", "sample_limit",
                            "Obergrenze für Einträge oder Entwürfe erreicht. Weitere Fragen sind möglich.",
                            "The 25-record window or five-draft limit was reached. Other questions may exist."))
    return result or [_note("aligned", "no_matching_form",
                            "Unter den bis zu 25 zuletzt aktualisierten offenen Einträgen kein passendes, entsperrtes Issue erkannt.",
                            "No matching unlocked issue found among up to 25 recently updated open records.")]
