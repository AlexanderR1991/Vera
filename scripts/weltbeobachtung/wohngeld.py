"""Review cues about Saxon housing benefit instructions, never an eligibility check.

Only known affirmative wording is classified. A matching phrase can still be
outdated or quoted. Recheck the originals and the current Amt24 service by hand.
No page text, network error details, cookies or applicant data go into reports.
"""
from html.parser import HTMLParser
from http.client import HTTPException
import re
import unicodedata
import urllib.request
from urllib.parse import urlsplit


LAND_URL = "https://www.medienservice.sachsen.de/medien/news/1097161"
# Stable IDs use this order. Append only. Fixed public pages, no link discovery.
PAGES = (
    ("Nordsachsen", "https://www.landkreis-nordsachsen.de/was-erledige-ich-wo/anliegen/detail/wohngeld-beantragen"),
    ("Landkreis Leipzig", "https://www.landkreisleipzig.de/was-erledige-ich-wo/anliegen/detail/wohngeld-beantragen"),
    ("Görlitz", "https://www.kreis-goerlitz.de/03-Landratsamt/Dienstleistungen/Formulare-Wohngeld.html"),
    ("Mittelsachsen", "https://www.landkreis-mittelsachsen.de/das-amt/buergerservice/wohngeld-beantragen-1.html"),
    ("Bautzen", "https://www.landkreis-bautzen.de/landratsamt/dienstleistung/wohngeld/143"),
    ("Meißen", "https://www.kreis-meissen.de/Landratsamt/Die-Verwaltung/Dezernat-Soziales/Kreissozialamt-/Wohngeld-Bildung-und-Teilhabe/"),
    ("Sächsische Schweiz-Osterzgebirge", "https://www.landratsamt-pirna.de/wohngeld.html"),
    ("Zwickau", "https://www2.landkreis-zwickau.de/detail?id=1501&type=VB"),
    ("Erzgebirgskreis", "https://www.erzgebirgskreis.de/landratsamt-service/struktur-aufgaben/anliegen-von-a-bis-z/wohngeld-beantragen"),
    ("Vogtlandkreis", "https://www.vogtlandkreis.de/Service-und-Verwaltung/Infos-und-Services/Verwaltungsleistungen-A-Z/Verwaltungsleistungen/Wohngeld-beantragen.php?FID=2752.125.1&ModID=10&NavID=2752.215.1&object=tx%2C3434.2.1"),
    ("Stadt Chemnitz", "https://www.chemnitz.de/de/leben-in-chemnitz/soziale-leistungen-und-hilfen/unterstuetzung-zum-wohnen/wohngeld"),
    ("Stadt Leipzig", "https://www.leipzig.de/service-portal/dienstleistung/wohngeld-beantragen-52f0bbb448d80"),
    ("Stadt Dresden", "https://www.dresden.de/de/rathaus/dienstleistungen/wohngeld_d115.php"),
)
OFFICIAL_URLS = frozenset([LAND_URL, *(url for _, url in PAGES)])
LIMIT = 4 * 1024 * 1024
TIMEOUT = 12


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def fetch_html(url, *, allowed_urls=OFFICIAL_URLS):
    """One public GET to a fixed HTTPS URL. Callers must own their allowlist."""
    parts = urlsplit(url)
    if (url not in allowed_urls or parts.scheme != "https" or not parts.hostname
            or parts.username is not None or parts.fragment):
        raise ValueError("URL outside source list")
    request = urllib.request.Request(url, headers={
        "User-Agent": "Vera-Public-Source-Review/1.0",
        "Accept": "text/html, application/xhtml+xml",
        "Accept-Encoding": "identity",
    })
    client = urllib.request.build_opener(_NoRedirect())
    with client.open(request, timeout=TIMEOUT) as response:
        headers = response.headers
        if (response.status != 200 or response.geturl() != url
                or headers.get_content_type() not in ("text/html", "application/xhtml+xml")
                or headers.get("Content-Encoding", "identity").lower() != "identity"):
            raise ValueError("Unexpected response")
        raw = response.read(LIMIT + 1)
        if not raw or len(raw) > LIMIT or int(headers.get("Content-Length", len(raw))) != len(raw):
            raise ValueError("Incomplete or oversized document")
        charset = headers.get_content_charset()
        if not charset:
            meta = re.search(rb"""charset\s*=\s*["']?([a-z0-9._-]+)""", raw[:4096], re.I)
            charset = meta[1].decode("ascii").lower() if meta else "utf-8"
        if charset not in ("utf-8", "utf8", "iso-8859-1", "iso-8859-15", "windows-1252", "us-ascii"):
            raise ValueError("Unexpected charset")
        return raw.decode(charset)


class _Text(HTMLParser):
    """Approximate the main text. Never execute scripts or follow links."""
    skip = set("head script style template noscript nav footer svg iframe form".split())
    void = set("area base br col embed hr img input link meta param source track wbr".split())
    breaks = set("article blockquote br div h1 h2 h3 h4 h5 h6 hr li main p section td tr".split())

    def __init__(self):
        super().__init__()
        self.parts = []
        self.hidden = []

    def handle_starttag(self, tag, attrs):
        if tag in self.breaks:
            self.parts.append("\n")
        if tag in self.void:
            return
        attrs = dict(attrs)
        style = re.sub(r"\s+", "", attrs.get("style") or "").lower()
        if (tag in self.skip or "hidden" in attrs or attrs.get("aria-hidden") == "true"
                or "display:none" in style or "visibility:hidden" in style
                or (self.hidden and self.hidden[-1] == tag)):
            self.hidden.append(tag)

    def handle_endtag(self, tag):
        if self.hidden and self.hidden[-1] == tag:
            self.hidden.pop()
        if tag in self.breaks:
            self.parts.append("\n")

    def handle_data(self, data):
        if not self.hidden:
            self.parts.append(data.replace("\n", " ").replace("\r", " "))


def _text(html):
    parser = _Text()
    parser.feed(html)
    parser.close()
    text = unicodedata.normalize("NFKC", "".join(parser.parts)).casefold()
    text = text.translate(str.maketrans("‐‑–", "---", "\xad\u200b"))
    text = "\n".join(" ".join(line.split()) for line in text.splitlines() if line.strip())
    text = re.sub(r"\bamt *24[ -]*service[ -]*konto\b", "amt24-servicekonto", text)
    return re.sub(r"\bbund[ -]*id\b", "bundid", text)


# Fail closed on a retraction or a change to the original dated notice.
_REFERENCE = ("beim online-antrag, für den lediglich ein bundid-konto über eine "
              "gültige e-mail-adresse notwendig ist,")
_DOUBT = re.compile(
    r"\b(?:nicht|kein\w*|ohne|entfällt|ungültig|veraltet|abgeschaltet|früher|falsch|"
    r"widerr\w*|überholt|bisher\w*|ehemalig\w*|korrektur|berichtigung|"
    r"zurückgezogen|historisch\w*|statt|ersetzt|abgelöst|überarbeitung)\b"
)
_REQUIREMENT = {
    "amt24-servicekonto": (
        "für das neue verfahren brauchen antragsteller ein amt24-servicekonto",
        "um das verfahren zu nutzen, benötigen sie lediglich ein amt24-servicekonto",
        "wer einen wohngeldantrag online stellen möchte, benötigt ein persönliches amt24-servicekonto",
    ),
    "bundid": (
        "dafür ist ein bundid-konto nötig",
        "für die nutzung des onlinedienstes benötigen sie ein konto bei bundid",
    ),
}


def _reference_valid(text):
    before, found, _ = text.partition(_REFERENCE)
    return bool(found and "15.05.2026" in before and "wohngeld" in before[-300:]
                and "amt24-servicekonto" not in text and text.count("bundid") == 1
                and not _DOUBT.search(text))


def _classify(text):
    if "wohngeld" not in text or "online" not in text:
        return "scope_unclear"
    names = [name for name in _REQUIREMENT if name in text]
    if not names:
        return "name_absent"
    if len(names) != 1:
        return "names_mixed"
    name = names[0]
    if text.count(name) != 1:
        return "context_unclear"
    # Exact sentences intentionally trade recall for fewer false alarms.
    for phrase in _REQUIREMENT[name]:
        before, found, after = text.partition(phrase)
        if not found or not (before.rstrip(" ").endswith((".", "\n")) and after.startswith(".")):
            continue
        if _DOUBT.search(before[-230:] + after[:190]):
            return "context_unclear"
        context = before[-500:] + phrase
        if "online" in context and any(marker in context for marker in (
            "antrag auf wohngeld", "wohngeldantrag", "wohngeld erhalten sie auf antrag",
            "wohngeld online beantragen", "online-wohngeldantrag"
        )):
            return "amt24_required" if name == "amt24-servicekonto" else "bundid_required"
    return "context_unclear"


_FINDINGS = {
    "reference_unavailable": ("blocked", "Landesmitteilung nicht abrufbar. Vergleich ausgesetzt.",
                              "State notice unavailable. Comparison paused."),
    "reference_unclear": ("blocked", "Landesmitteilung nicht eindeutig. Vergleich ausgesetzt.",
                          "State notice ambiguous or changed. Comparison paused."),
    "source_unavailable": ("unavailable", "Lokale Seite nicht auswertbar. Befund offen.",
                           "Local page unavailable. Finding unknown."),
    "scope_unclear": ("unavailable", "Kein eindeutiger Text zum Online-Wohngeldantrag erkennbar.",
                      "No clear text about the online housing benefit application."),
    "names_mixed": ("unclear", "Beide Kontonamen im Text. Kontext prüfen.",
                    "Both account names appear. Check context."),
    "context_unclear": ("unclear", "Kontoname ohne eindeutige Anforderung. Kontext prüfen.",
                        "Account name without a clear requirement. Check context."),
    "name_absent": ("unclear", "Keiner der beiden Kontonamen erkannt. Anmeldeweg offen.",
                    "Neither account name detected. Login method unknown."),
    "amt24_required": ("review", "Seite nennt Amt24-Servicekonto, Land nennt BundID. Gültigkeit vor Ort prüfen.",
                       "Page names Amt24-Servicekonto, state names BundID. Check local applicability."),
    "bundid_required": ("aligned", "Beide Texte nennen BundID. Anmeldung nicht getestet.",
                        "Both texts name BundID. Login not tested."),
}
_ERRORS = (OSError, ValueError, LookupError, HTTPException, AssertionError)


def observe(fetch=None):
    """Read the reference first. An unavailable or changed basis blocks all 13 comparisons."""
    if fetch is None:
        fetch = fetch_html
    try:
        block = None if _reference_valid(_text(fetch(LAND_URL))) else "reference_unclear"
    except _ERRORS:
        block = "reference_unavailable"
    rows = []
    for i, (label, url) in enumerate(PAGES):
        try:
            reason = block or _classify(_text(fetch(url)))
        except _ERRORS:
            reason = "source_unavailable"
        status, de, en = _FINDINGS[reason]
        rows.append(dict(id=f"sn-{i:02}", label=label, url=url, reference=LAND_URL,
                         status=status, reason=reason, finding=de, finding_en=en))
    return rows
