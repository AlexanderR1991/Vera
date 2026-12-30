#!/usr/bin/env python3
"""Check Vera's public feedback path and the bilingual research lab."""
import argparse
from datetime import date
import json
import os
import re
import sys
from urllib.parse import urljoin
from urllib.request import Request, urlopen

from validate_site import DIST, ROOT, SITE, VENUS, MOVED, SINGULARITY, SINGULARITY_REPO, Page

PROJECT = json.loads((ROOT / "public/project.json").read_text(encoding="utf-8"))
REPOSITORY = PROJECT["repository"]
FEEDBACK = REPOSITORY + "/issues/new?template=kritik.yml"
ENTRIES = {"de": "vera-fragen", "en": "ask-vera"}


STUDY = {"venus", "venus-probe", "venus-hubble", "human-computer", "papyrus-h", "grabamt", "lesarten", "sternprobe", "datierung", "prozessor", "himmel", "pruefplan"}
LEDGER = "https://aeraweb.org/wp-content/uploads/2024/09/AERAgram23_1-2.pdf#page=21"
EARTH_PHOTOS = ("upsala", "elbe", "sandy-cay")
AURORA = "iss043-e-86375"
LAB_TITLE = {"de": "Wir bringen Menschen auf Ideen", "en": "We give people ideas"}
LANDSCAPES = {"ridge": (2400, 692), "harbour": (1800, 960)}


class EntryPage(Page):
    VOID_TAGS = set("area base br col embed hr img input link meta param source track wbr".split())

    def __init__(self, html):
        super().__init__()
        self.ancestors = []
        self.first_summary = {}  # details depth -> attributes of its first summary child
        self.marked_links = {}
        self.language_links = []
        self.lab_topics = set()
        self.lab_links = {}
        self.lab_surface = []
        self.lab_open = []
        self.lab_demos = {}
        self.lab_runs = {}
        self.machines = {}
        self.light_stops = set()
        self.motto = []
        self.ideas = []
        self.latitudes = []
        self.year_start = ""
        self.day_count = self.day_tips = self.range_days = 0
        self.field_views = []
        self.field_probe = False
        self.harbour_projects = set()
        self.iris_sectors = []
        self.iris_rules = []
        self.project_links = []
        self.game_paths = False
        self.first_question = None
        self.has_draft_heading = False
        self.feed(html)
        self.close()

    def handle_starttag(self, tag, attrs):
        super().handle_starttag(tag, attrs)
        props = dict(attrs)
        depth = len(self.ancestors)
        if tag == "details":
            self.first_summary[depth] = None
        elif tag == "summary" and depth and self.ancestors[-1][0] == "details":
            if self.first_summary[depth - 1] is None:
                self.first_summary[depth - 1] = props
        if tag not in self.VOID_TAGS:
            self.ancestors.append((tag, props))
        # Verify the static links and the full contents of each topic separately.
        if tag == "a" and any("data-singularity" in parent for _, parent in self.ancestors):
            self.project_links.append(props.get("href"))
        if (depth and "data-lab" in self.ancestors[depth - 1][1]
                and tag not in ("script", "style") and "hidden" not in props):
            self.lab_surface.append((tag, props.get("id")))
        if tag == "details" and "open" in props and ("data-lab-topic" in props or "data-lab-extra" in props):
            self.lab_open.append(props.get("id", "experiment"))
        if props.get("id") in ("iris", "klimaschutz", "tageslicht", "pruefpause", "uebergabe", "wege",
                                "buecher", "collatz", "zusage") and any(
                t == "details" and "data-lab-extra" in p for t, p in self.ancestors):
            self.lab_demos[props["id"]] = next((p["data-lab-topic"] for t, p in reversed(self.ancestors)
                                               if "data-lab-topic" in p), None)
        if props.get("id") == "tageslicht":
            self.year_start = props.get("data-year-start", "")
        if any(p.get("id") == "tageslicht" for _, p in self.ancestors):
            if tag == "button" and "data-lat" in props:
                self.latitudes.append(props["data-lat"])
            if tag == "svg":
                self.day_count = props.get("data-calendar")
            if tag == "path" and "data-tips" in props:
                self.day_tips = props.get("d", "").count("M")
            if tag == "input" and props.get("type") == "range" and props.get("aria-label"):
                self.range_days = props.get("max")
        if tag == "stop" and depth and props.get("stop-color", "").startswith("#"):
            self.light_stops.add((self.ancestors[-2][1].get("id"), props["stop-color"]))
        if tag in ("a", "div") and props.get("data-lab-topic") == props.get("id") and props.get("id"):
            self.lab_topics.add(props["id"])
            if tag == "a":
                self.lab_links[props["id"]] = props.get("href", "")
        if tag == "section" and re.fullmatch(r"run-[ar][0-9]+", props.get("id", "")):
            topic = next((p["data-lab-topic"] for t, p in reversed(self.ancestors) if "data-lab-topic" in p), None)
            self.lab_runs[props["id"]] = (topic, props.get("data-grade"))
        if tag == "details" and props.get("data-machine") and props.get("id") == props["data-machine"]:
            self.machines[props["id"]] = (props.get("data-grade"), set())
        if tag in {"input", "button", "textarea"}:
            for _, parent in reversed(self.ancestors):
                machine = parent.get("data-machine")
                if machine in self.machines:
                    self.machines[machine][1].update(props)
                    break
        if any(p.get("id") == "iris" and "data-iris" in p for _, p in self.ancestors):
            if tag == "g" and "data-sector" in props:
                self.iris_sectors.append((props["data-sector"], props.get("data-verdict")))
            if tag == "button" and "data-rule" in props:
                self.iris_rules.append(props["data-rule"])
        if any(t == "section" and p.get("id") == "klimaschutz" for t, p in self.ancestors):
            if any("data-earth" in p for _, p in self.ancestors):
                if tag == "button" and "data-view" in props:
                    self.field_views.append(props["data-view"])
                if tag == "input" and props.get("type") == "range" and props.get("aria-label"):
                    self.field_probe = True
            if any(t == "details" and p.get("id") == "hafenstadt" and "data-harbour" in p
                   for t, p in self.ancestors):
                if tag == "path" and "data-trace" in props:
                    self.game_paths = True
                if tag == "button" and props.get("data-project"):
                    self.harbour_projects.add(props["data-project"])
        if tag not in ("details", "a", "h2"):
            return
        if any(t == "template" or "hidden" in p or "inert" in p or p.get("aria-hidden") == "true"
               for t, p in self.ancestors):
            return
        for index, (ancestor, attributes) in enumerate(self.ancestors[:-1]):
            if ancestor == "details" and "open" not in attributes:
                if self.ancestors[index + 1][1] is not self.first_summary[index]:
                    return
        ids = {p["id"] for _, p in self.ancestors if "id" in p}
        if tag == "h2" and "entwurf" in ids:
            self.has_draft_heading = True
        in_questions = ENTRIES.get(self.lang) in ids
        question = props.get("data-entity-question")
        if tag == "details" and in_questions and question and self.first_question is None:
            self.first_question = question
        if tag != "a":
            return
        href = props.get("href", "")
        if props.get("hreflang"):
            self.language_links.append((props["hreflang"], href))
        for marker in ("data-vera-entry", "data-vera-correction", "data-vera-feedback", "data-vera-local-feedback", "data-vera-revision"):
            if marker not in props:
                continue
            if marker == "data-vera-correction" and not (in_questions and any(
                t == "details" and "open" in p and p.get("data-entity-question") == props[marker] for t, p in self.ancestors
            )):
                continue
            if marker in ("data-vera-feedback", "data-vera-local-feedback") and "korrektur" not in ids:
                continue
            self.marked_links.setdefault((marker, props[marker]), []).append(href)

    def handle_data(self, data):
        if any(p.get("id") == "ideas" for _, p in self.ancestors):
            self.ideas.append(data)
        if any(p.get("id") == "peace" and p.get("lang") == "en" for _, p in self.ancestors):
            self.motto.append(data)

    def handle_endtag(self, tag):
        for index in range(len(self.ancestors) - 1, -1, -1):
            if self.ancestors[index][0] == tag:
                del self.ancestors[index:]
                break


def read_page(path, live):
    url = urljoin(SITE, path)
    if live:
        request = Request(url, headers={"Cache-Control": "no-cache"})
        with urlopen(request, timeout=10) as response:
            if response.status != 200 or response.url != url or response.headers.get_content_type() != "text/html":
                raise ValueError("expected HTTP 200 HTML at the canonical URL")
            return EntryPage(response.read(1024 * 1024).decode("utf-8"))
    return EntryPage((DIST / path / "index.html").read_text(encoding="utf-8"))


def check(read, *, live=False, revision=None):
    errors = []
    revisions = {}
    for lang, anchor in ENTRIES.items():
        home_path = lang + "/"
        guide_path = home_path + "regelkreis/"
        draft_path = home_path + "mitwirken/"
        home_url = urljoin(SITE, home_path)
        guide_url = urljoin(SITE, guide_path)
        try:
            home, guide, participation = read(home_path), read(guide_path), read(draft_path)
        except (OSError, ValueError) as error:
            errors.append(f"{lang}: could not verify public entry: {error}")
            continue

        for path, page in ((home_path, home), (guide_path, guide), (draft_path, participation)):
            if page.lang != lang or page.canonical != urljoin(SITE, path) or page.h1_count != 1:
                errors.append(f"{path}: wrong language, canonical URL or main heading")
            other = "en" if lang == "de" else "de"
            alternate = urljoin(SITE, path.replace(lang + "/", other + "/", 1))
            if not any(target == other and urljoin(page.canonical or SITE, href) == alternate
                       for target, href in page.language_links):
                errors.append(f"{path}: missing switch to the other language")

        if home.marked_links.get(("data-vera-entry", None)) != ["#" + anchor] or anchor not in home.ids - home.duplicates:
            errors.append(f"{lang}: missing homepage link to Vera's questions")
        correction = home.marked_links.get(("data-vera-correction", "identity"), [])
        if home.first_question != "identity" or len(correction) != 1 or urljoin(home_url, correction[0]) != guide_url + "#korrektur":
            errors.append(f"{lang}: first answer or its correction link is missing")
        if "korrektur" not in guide.ids - guide.duplicates or guide.marked_links.get(("data-vera-feedback", None)) != [FEEDBACK]:
            errors.append(f"{lang}: correction guide or GitHub objection link is missing")
        draft = guide.marked_links.get(("data-vera-local-feedback", None), [])
        if len(draft) != 1 or urljoin(guide_url, draft[0]) != urljoin(SITE, draft_path + "#entwurf"):
            errors.append(f"{lang}: correction guide has no local draft link")
        if not participation.has_draft_heading or "entwurf" in participation.duplicates:
            errors.append(f"{draft_path}: missing or ambiguous visible draft section")

        if live or revision:
            prefix = REPOSITORY + "/commit/"
            links = home.marked_links.get(("data-vera-revision", None), [])
            sha = links[0].removeprefix(prefix) if len(links) == 1 and links[0].startswith(prefix) else ""
            if not re.fullmatch(r"[a-f0-9]{40}", sha):
                errors.append(f"{lang}: no unique source revision")
            else:
                revisions[lang] = sha
                if revision and sha != revision:
                    errors.append(f"{lang}: expected {revision}, received {sha}")
    if len(set(revisions.values())) > 1:
        errors.append(f"Public language versions report different revisions: {revisions}")
    return errors, revisions


def check_lab(read, entries):
    errors = []
    expected = {"run-" + row["id"].lower(): row["impact"] for row in entries}
    topics = ("klima", "energie", "mobilitaet", "sensorik", "logik", "kultur", "archaeologie")
    demos = {"iris": "lab-klima", "klimaschutz": "lab-klima", "tageslicht": "lab-sensorik",
             "pruefpause": "lab-sensorik", "uebergabe": "lab-logik", "wege": "lab-mobilitaet",
             "buecher": "lab-kultur", "collatz": "lab-logik", "zusage": "lab-logik"}
    for lang in ENTRIES:
        path = lang + "/open-source-forschung/"
        try:
            index = read(path)
            pages = {k: read(path + k + "/") for k in topics}
        except (OSError, ValueError, KeyError) as error:
            errors.append(f"{path}: could not read lab: {error}")
            continue
        if index.lang != lang or index.canonical != urljoin(SITE, path) or index.h1_count != 1:
            errors.append(f"{path}: wrong lab language, title or URL")
        if (index.lab_surface != [("header", "ausgabe"), ("div", "kategorien")]
                or index.lab_open or index.lab_runs or index.lab_demos
                or list(index.lab_links) != ["lab-" + k for k in topics]
                or index.duplicates & (index.lab_topics | set(expected) | set(demos))):
            errors.append(f"{path}: expected a header and seven distinct links without inline topics")
        controls = {"data-slider", "data-packet", "data-start", "data-stop", "data-report"}
        machine_links = {urljoin(index.canonical or SITE, link) for tag, link in index.refs if tag == "a"}
        colours = {"orange", "violet", "blue", "green", "white", "gray"}
        for machine in ("regenwaage", "sonnenfenster"):
            grade, found = index.machines.get(machine, (None, set()))
            routes = {urljoin(SITE, path + "?frage=q." + machine + "#" + section)
                      for section in ("forsche", "forschungsmotor")}
            if (machine in index.duplicates or grade not in colours or not controls <= found
                    or not routes <= machine_links or "projekte" not in index.ids):
                errors.append(f"{path}: missing machine, grade, controls or task links for {machine}")
            else:
                print(f"{path}: {machine} · {grade} · local controls, AI task and journal verified")
        if " ".join(" ".join(index.ideas).split()) != LAB_TITLE[lang]:
            errors.append(f"{path}: wrong header message")
        lights = {(key, colour) for key, colour in index.light_stops if key in {"light-" + t for t in index.lab_topics}}
        if len({k for k, _ in lights}) != len(topics) or len({c for _, c in lights}) != len(topics):
            errors.append(f"{path}: missing or repeated topic accent")
        if not any(tag == "img" and urljoin(SITE, src) == urljoin(SITE, f"images/forschung/{AURORA}.jpg")
                   for tag, src in index.refs):
            errors.append(f"{path}: missing aurora")
        runs = {}
        for slug, page in pages.items():
            topic = "lab-" + slug
            url = urljoin(SITE, path + slug + "/")
            target = VENUS if slug == "archaeologie" else url
            if (page.lang != lang or page.canonical != url or page.h1_count != 1
                    or urljoin(index.canonical or SITE, index.lab_links.get(topic, "")) != target
                    or page.lab_topics != {topic} or page.lab_open or page.lab_links
                    or page.duplicates & (set(expected) | set(demos) | {topic, "hafenstadt", "querfrage"})):
                errors.append(f"{path}{slug}: incorrect topic, URL, language or duplicate")
            if page.lab_demos != {key: value for key, value in demos.items() if value == topic}:
                errors.append(f"{path}{slug}: missing or misplaced interactive experiment")
            if (runs.keys() & page.lab_runs.keys() or any(
                    group != topic or expected.get(run) != grade for run, (group, grade) in page.lab_runs.items())):
                errors.append(f"{path}{slug}: duplicate entry, wrong topic or colour")
            for key in page.lab_runs.keys() | page.lab_demos.keys():
                if key not in index.ids or not any(tag == "a" and urljoin(index.canonical or SITE, link) == url + "#" + key
                                                   for tag, link in index.refs):
                    errors.append(f"{path}: missing forwarding link for {key}")
            runs.update(page.lab_runs)
            if slug == "archaeologie":
                controls = STUDY | {"hc-period", "hc-swap", "amt-4513", "sternmethode"}
                legacy = {"giza", "gizeh", "nilatlas", "hancock", "welt", "fraktale", "sternhimmel",
                          "run-r20", "run-r21", "run-r22"}
                links = {urljoin(url, ref) for tag, ref in page.refs if tag == "a"}
                required = {url + "#" + key for key in STUDY - {"human-computer", "himmel"}} | {LEDGER, VENUS}
                if (not controls <= page.ids or page.duplicates & controls or page.ids & legacy
                        or not required <= links):
                    errors.append(f"{path}: incomplete Venus or Human Computer study or retired chapter present")
                else:
                    print(f"{path}{slug}: Venus, radar controls, Hubble, The Human Computer, tombs, ledger, shafts and links verified")
            elif ("querfrage" not in page.ids or "pair-" + slug not in pages["archaeologie"].ids):
                errors.append(f"{path}{slug}: missing cross-topic question")
        if set(runs) != set(expected):
            errors.append(f"{path}: lab entries differ from the catalogue")
        page = pages["klima"]
        if page.lab_runs.get("run-r19", (None,))[0] != "lab-klima" or ("a", "#run-r19") not in page.refs:
            errors.append(f"{path}: missing link or climate experiment R19")
        iris = json.loads((ROOT / "src/lib/methane-iris.json").read_text(encoding="utf-8"))
        if ("iris" in page.duplicates or ("a", "#iris") not in page.refs
                or page.iris_rules != ["0", "1", "2"]
                or page.iris_sectors != [(str(k), r["outcomes"][0]) for k, r in enumerate(iris)]):
            errors.append(f"{path}: wrong methane iris, default outcomes or comparison rules")
        images = {urljoin(page.canonical or SITE, src) for tag, src in page.refs if tag == "img"}
        if urljoin(SITE, "images/forschung/harbour.png") not in images:
            errors.append(f"{path}: missing harbour landscape")
        if tuple(page.field_views) != EARTH_PHOTOS or not page.field_probe or any(
                urljoin(SITE, f"images/forschung/{key}.jpg") not in images for key in EARTH_PHOTOS):
            errors.append(f"{path}: missing Earth photographs, scene buttons or brightness probe")
        if not page.game_paths:
            errors.append(f"{path}: missing harbour game paths")
        if not {"wind", "sun", "heat", "store", "check", "seal", "wait"} <= page.harbour_projects:
            errors.append(f"{path}: incomplete climate game")
        page = pages["sensorik"]
        if " ".join(" ".join(page.motto).split()) != "Peace between Math and Nature":
            errors.append(f"{path}: missing lab inscription")
        try:
            year = date.fromisoformat(page.year_start).year
            days = (date(year, 12, 31) - date(year, 1, 1)).days + 1
        except ValueError:
            days = -1
        if (days < 0 or page.day_count != str(days) or page.day_tips != days
                or page.range_days != str(days - 1) or page.latitudes != ["-52", "0", "52", "69"]):
            errors.append(f"{path}: incomplete daylight calendar or controls")
        if not errors:
            print(f"{path}: {len(topics)} linked pages, {len(demos)} demos, {len(runs)} graded entries, "
                  f"{days} days, methane, harbour, six bridges and archaeology controls verified")
    return errors


def check_venus_images(live):
    """Ensure the published radar plates and UV archive image match this build."""
    errors = []
    files = ["globe.webp", "hubble.png"]
    files += [place + tail + ".webp" for place in ("alpha", "maxwell") for tail in ("", "-e", "-w", "-outer")]
    for name in files:
        path = f"images/venus/{name}"
        try:
            expected = (ROOT / "public" / path).read_bytes()
            if live:
                url = urljoin(SITE, path)
                with urlopen(Request(url, headers={"Cache-Control": "no-cache"}), timeout=15) as response:
                    if response.status != 200 or response.url != url:
                        raise ValueError("unexpected image response")
                    data = response.read(len(expected) + 1)
            else:
                data = (DIST / path).read_bytes()
            if not data or data != expected:
                raise ValueError("Venus image differs from the checked source")
        except (OSError, ValueError) as error:
            errors.append(f"{path}: {error}")
    if not errors:
        print("Venus: all ten radar and cloud images verified against the source")
    return errors


def check_landscapes(live):
    errors = []
    assets = {f"{name}.png": size for name, size in LANDSCAPES.items()}
    assets.update({f"{name}.jpg": None for name in (*EARTH_PHOTOS, AURORA)})
    for name, dimensions in assets.items():
        path = f"images/forschung/{name}"
        mime = "image/png" if dimensions else "image/jpeg"
        try:
            if live:
                url = urljoin(SITE, path)
                with urlopen(Request(url, headers={"Cache-Control": "no-cache"}), timeout=15) as response:
                    if response.status != 200 or response.url != url or response.headers.get_content_type() != mime:
                        raise ValueError(f"expected HTTP 200 {mime} at the asset URL")
                    data = response.read(3 * 1024 * 1024)
            else:
                data = (DIST / path).read_bytes()
            if not dimensions:
                if (not data.startswith(b"\xff\xd8") or not data.endswith(b"\xff\xd9")
                        or data != (ROOT / "public" / path).read_bytes()):
                    raise ValueError("published JPEG differs from the source photograph")
                print(f"{path}: {len(data)} bytes verified against the source")
                continue
            size = tuple(int.from_bytes(data[i:i+4], "big") for i in (16, 20))
            if (not data.startswith(b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR") or size != dimensions
                    or not data.endswith(b"\0\0\0\0IEND\xaeB\x60\x82")):
                raise ValueError("wrong or incomplete PNG")
            print(f"{path}: {size[0]} x {size[1]}, {len(data)} bytes verified")
        except (OSError, ValueError) as error:
            errors.append(f"{path}: {error}")
    return errors


def check_singularity(read):
    """Check all invitations and preserve links to the old project and its forum."""
    errors = []
    for path, lang in (("", "de"), ("de/", "de"), ("en/", "en")):
        try:
            home = read(path)
            if (home.project_links != [SINGULARITY[lang], SINGULARITY_REPO]
                    or "vera-os" not in home.ids - home.duplicates):
                errors.append(f"{path or '/'}: incorrect Singularity invitation")
        except Exception as error:
            errors.append(f"{path or '/'}: {error}")
    for path, target in MOVED.items():
        try:
            page = read(path.removesuffix("index.html"))
            if (page.refresh != ["0;url=" + target] or ("a", target) not in page.refs
                    or page.canonical != target):
                errors.append(f"{path}: missing Singularity redirect or fallback")
        except Exception as error:
            errors.append(f"{path}: {error}")
    return errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--live", action="store_true", help="Read the public site instead of dist/")
    parser.add_argument("--revision", help="Require this full Git commit on both homepages")
    args = parser.parse_args()
    if args.revision and not re.fullmatch(r"[a-f0-9]{40}", args.revision):
        parser.error("--revision requires a full Git commit SHA")
    errors, revisions = check(lambda path: read_page(path, args.live), live=args.live, revision=args.revision)
    catalogue = json.loads((ROOT / "src/lib/lab-runs.json").read_text(encoding="utf-8"))
    errors.extend(check_lab(lambda path: read_page(path, args.live), catalogue))
    errors.extend(check_landscapes(args.live))
    errors.extend(check_venus_images(args.live))
    errors.extend(check_singularity(lambda path: read_page(path, args.live)))
    if not args.live and os.getenv("GITHUB_ACTIONS") == "true":
        from check_vera_desktop import check_desktop
        check_desktop()
    for lang, sha in revisions.items():
        print(f"{lang}: source revision {sha}")
    if errors:
        sys.exit("\n".join(errors))
    print("DE and EN: verified homepage, language switch, first answer, objection link and local draft section.")


if __name__ == "__main__":
    main()
