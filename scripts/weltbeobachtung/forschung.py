"""Look for notices on selected studies. This does not assess their conclusions.

Crossref links a paper to its notices via updated-by. The converse update-to
may appear on a notice or on an in-place correction. Coverage is incomplete.
https://www.crossref.org/documentation/retrieve-metadata/retraction-watch/
"""
import hashlib
import json
import re
import time
import urllib.error
import urllib.request
from http.client import HTTPException
from typing import NamedTuple


class Study(NamedTuple):
    id: str
    doi: str
    author: str
    words: str

    @property
    def url(self):
        return "https://doi.org/" + self.doi

    @property
    def reference(self):
        return "https://api.crossref.org/works/" + self.doi

    @property
    def label(self):
        return f"{self.author} · {self.doi}"


# First author's family name and distinctive title words are a second check
# against an unrelated response or a mistake when editing the catalogue.
STUDIES = (
    Study("doi-snap", "10.1093/qje/qjz013", "Finkelstein", "targeting experimental snap"),
    Study("doi-soccer", "10.1126/science.abb3153", "Mousa", "cohesion soccer iraq"),
    Study("doi-sycophancy", "10.1126/science.aec8352", "Cheng", "sycophantic prosocial dependence"),
    Study("doi-discourse", "10.1073/pnas.2311627120", "Argyle", "democratic discourse chat"),
    Study("doi-flood", "10.5194/nhess-23-973-2023", "Thieken", "flood warning germany 2021"),
    Study("doi-notes", "10.1073/pnas.2503413122", "Slaughter", "community notes diffusion"),
)
LIMIT = 512 * 1024
MESSAGES = {
    "no_notice": ("aligned", "Zuordnung passt. Kein Update im geprüften Datensatz. Studienqualität offen.",
                  "Record matched. No update listed here. Study quality remains open."),
    "correction": ("review", "Korrektur verzeichnet. Welche Aussage ist betroffen?",
                   "Correction listed. Which claim is affected?"),
    "retraction": ("review", "Rückzugshinweis. Umfang und aktuellen Stand beim Verlag prüfen.",
                   "Retraction signal. Check scope and current status with the publisher."),
    "concern": ("review", "Hinweis auf Bedenken. Begründung und Folgemeldungen prüfen.",
                "Expression of concern. Check reasons and subsequent notices."),
    "update": ("review", "Update verzeichnet. Art und Folgen im Original prüfen.",
               "Update listed. Check type and impact in the original notice."),
    "multiple_updates": ("review", "Mehrere Hinweise. Reihenfolge und möglichen Widerruf prüfen.",
                         "Multiple notices. Check sequence and possible reversal."),
    "outgoing_update": ("review", "Der Eintrag verweist auf eine frühere Fassung oder andere Arbeit. Richtung prüfen.",
                        "This record updates an earlier version or another work. Check direction."),
    "metadata_invalid": ("unclear", "Metadaten unvollständig oder ungültig. Quelle manuell prüfen.",
                         "Incomplete or invalid metadata. Inspect the source manually."),
    "identity_mismatch": ("blocked", "Zuordnung unsicher. DOI, Erstautor und Titel abgleichen.",
                          "Uncertain match. Compare DOI, first author and title."),
    "metadata_unavailable": ("unavailable", "Kein vollständiger Abruf. Stand offen.",
                             "No complete response. Status unknown."),
}


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def fetch_json(url):
    if url not in {study.reference for study in STUDIES}:
        raise ValueError("Unknown metadata URL")
    request = urllib.request.Request(url, headers={
        "User-Agent": "Vera-World-Watch/1.0 (https://github.com/AlexanderR1991/Vera)",
        "Accept": "application/json",
    })
    with urllib.request.build_opener(_NoRedirect()).open(request, timeout=12) as response:
        if response.status != 200 or response.headers.get_content_type() != "application/json":
            raise ValueError("Unexpected Crossref response")
        raw = response.read(LIMIT + 1)
        if len(raw) > LIMIT or response.length:
            raise ValueError("Oversized or incomplete response")
        return raw.decode("utf-8")


def _object(pairs):
    # A duplicate updated-by key could hide a notice with an empty list.
    obj = dict(pairs)
    if len(obj) != len(pairs):
        raise ValueError("Ambiguous JSON")
    return obj


def _notice_reason(kind):
    if kind in {"correction", "corrigendum", "erratum"}:
        return "correction"
    if kind in {"retraction", "partial_retraction", "withdrawal"}:
        return "retraction"
    return "concern" if kind == "expression_of_concern" else "update"


def _classify(study, payload):
    if not isinstance(payload, str) or len(payload) > LIMIT:
        return "metadata_invalid", None
    data = json.loads(payload, object_pairs_hook=_object)
    if not (isinstance(data, dict) and data.get("status") == "ok"
            and data.get("message-type") == "work" and isinstance(data.get("message"), dict)):
        return "metadata_invalid", None
    record = data["message"]
    authors, titles = record.get("author"), record.get("title")
    if not (isinstance(authors, list) and authors and isinstance(authors[0], dict)
            and isinstance(titles, list) and titles and isinstance(titles[0], str)
            and isinstance(record.get("DOI"), str)):
        return "metadata_invalid", None
    if (record["DOI"].lower() != study.doi or record.get("type") != "journal-article"
            or authors[0].get("family") != study.author
            or not set(study.words.split()) <= set(re.findall(r"[a-z0-9]+", titles[0].lower()))):
        return "identity_mismatch", None

    # No remote link, label, title or error text is rendered or followed.
    notices = []
    for field in ("updated-by", "update-to"):
        entries = record.get(field, [])
        if not isinstance(entries, list):
            return "metadata_invalid", None
        for item in entries:
            if not isinstance(item, dict):
                return "metadata_invalid", None
            kind, doi = item.get("type"), item.get("DOI", "")
            if not isinstance(kind, str) or not kind.strip() or not isinstance(doi, str):
                return "metadata_invalid", None
            notices.append((field, re.sub(r"[ -]+", "_", kind.strip().lower()), doi.strip().lower()))
    if not notices:
        return "no_notice", None
    # Stable across reordering. A second correction changes the fingerprint.
    encoded = json.dumps(sorted(notices), separators=(",", ":")).encode()
    version = hashlib.sha256(encoded).hexdigest()[:16]
    if len(notices) > 1:
        return "multiple_updates", version
    field, kind, _ = notices[0]
    return (_notice_reason(kind) if field == "updated-by" else "outgoing_update"), version


def observe(fetch=None):
    """Return bounded draft signals. Tests can pass fetch(url) -> str."""
    result = []
    paused = False
    for study in STUDIES:
        reason, version = "metadata_unavailable", None
        if not paused:
            if fetch is None and result:
                time.sleep(1)
            try:
                raw = (fetch or fetch_json)(study.reference)
            except urllib.error.HTTPError as error:
                paused = error.code in {403, 429, 503}
                error.close()
            except (HTTPException, OSError, ValueError):
                pass
            else:
                try:
                    reason, version = _classify(study, raw)
                except (ValueError, RecursionError):
                    reason = "metadata_invalid"
        status, de, en = MESSAGES[reason]
        row = dict(id=study.id, label=study.label, url=study.url, reference=study.reference,
                   status=status, reason=reason, finding=de, finding_en=en)
        if version:
            row["version"] = version
        result.append(row)
    return result
