"""Exercise the published feedback path using small static HTML pages."""
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from check_vera_entry import ENTRIES, FEEDBACK, LEDGER, SITE, STUDY, EntryPage, check, check_lab


def entry_pages():
    pages = {}
    for lang, anchor in ENTRIES.items():
        other = "en" if lang == "de" else "de"
        guide = f"{SITE}{lang}/regelkreis/"
        home_body = f"""
            <a data-vera-entry href="#{anchor}">Questions</a>
            <section id="{anchor}"><details data-entity-question="identity" open>
              <summary>Vera?</summary><p>Answer</p>
              <a data-vera-correction="identity" href="{guide}#korrektur">Correction</a>
            </details></section>"""
        guide_body = (f'<section id="korrektur"><a data-vera-local-feedback href="{SITE}{lang}/mitwirken/#entwurf">Draft</a>'
                      f'<a data-vera-feedback href="{FEEDBACK}">Form</a></section>')
        draft_body = '<section id="entwurf"><h2>Draft on your device</h2></section>'
        for suffix, body in (("", home_body), ("regelkreis/", guide_body), ("mitwirken/", draft_body)):
            path = f"{lang}/{suffix}"
            pages[path] = f"""<html lang="{lang}"><head><link rel="canonical" href="{SITE}{path}"></head>
                <body><a hreflang="{other}" href="{SITE}{other}/{suffix}">{other}</a>
                <h1>Vera</h1>{body}</body></html>"""
    return pages


class EntryPathTests(unittest.TestCase):
    def test_static_route_is_reachable(self):
        pages = entry_pages()
        errors, _ = check(lambda path: EntryPage(pages[path]))
        self.assertEqual(errors, [])

    def test_switch_in_first_summary_of_closed_details_is_visible(self):
        pages = entry_pages()
        switch = f'<a hreflang="en" href="{SITE}en/">en</a>'
        self.assertIn(switch, pages["de/"])
        pages["de/"] = pages["de/"].replace(switch, f'<details><summary>{switch}</summary></details>')
        errors, _ = check(lambda path: EntryPage(pages[path]))
        self.assertEqual(errors, [])

    def test_missing_draft_page_is_reported(self):
        pages = entry_pages()

        def read(path):
            if path == "de/mitwirken/":
                raise FileNotFoundError(path)
            return EntryPage(pages[path])

        errors, _ = check(read)
        self.assertEqual(len(errors), 1)
        self.assertIn("de/mitwirken/", errors[0])

    def test_broken_routes_are_reported(self):
        cases = [
            ("de/", "open>", ">", "first answer"),  # closed on entry
            ("de/", 'id="vera-fragen"', 'id="vera-fragen" hidden', "first answer"),
            ("de/", "<details ", '<details data-entity-question="engine"></details><details ', "first answer"),
            ("de/", f'<a data-vera-correction="identity" href="{SITE}de/regelkreis/#korrektur">Correction</a>\n            </details>',
             f'</details><a data-vera-correction="identity" href="{SITE}de/regelkreis/#korrektur">Correction</a>', "first answer"),
            ("en/regelkreis/", f'<a data-vera-feedback href="{FEEDBACK}">Form</a></section>',
             f'</section><a data-vera-feedback href="{FEEDBACK}">Form</a>', "objection link"),
            ("en/regelkreis/", '<section id="korrektur">', '<section id="korrektur" inert>', "objection link"),
            ("en/", '<a hreflang="de"', '<a hidden hreflang="de"', "other language"),
            ("de/regelkreis/", '<a hreflang="en"', '<a hidden hreflang="en"', "other language"),
            ("de/regelkreis/", '<section id="korrektur">', '<i id="korrektur"></i><section id="korrektur">', "objection link"),
            ("en/", '<section id="ask-vera">', '<i id="ask-vera"></i><section id="ask-vera">', "homepage link"),
            ("de/", f'<a hreflang="en" href="{SITE}en/">en</a>',
             f'<details><summary>Menu</summary><summary><a hreflang="en" href="{SITE}en/">en</a></summary></details>', "other language"),
            ("de/regelkreis/", "de/mitwirken/#entwurf", "en/mitwirken/#entwurf", "local draft link"),
            ("de/mitwirken/", 'id="entwurf"', 'id="anderes"', "draft section"),
            ("en/mitwirken/", 'id="entwurf"', 'id="entwurf" hidden', "draft section"),
            ("en/mitwirken/", '<section id="entwurf">', '<i id="entwurf"></i><section id="entwurf">', "draft section"),
            ("de/mitwirken/", '<section id="entwurf">', '<i id="entwurf"></i><section>', "draft section"),
        ]
        for path, old, new, message in cases:
            with self.subTest(path=path, change=new):
                pages = entry_pages()
                self.assertIn(old, pages[path])
                pages[path] = pages[path].replace(old, new)
                errors, _ = check(lambda route: EntryPage(pages[route]))
                self.assertTrue(any(message in error for error in errors), errors)


class ResearchLabTests(unittest.TestCase):
    def test_topic_pages_and_game_are_checked_in_both_languages(self):
        actions = "".join(f'<button data-project="{k}"></button>'
                          for k in ("wind", "sun", "heat", "store", "check", "seal", "wait"))
        early = {1, 2, 3, 7, 9, 10, 15}
        sectors = "".join(f'<g data-sector="{k}" data-verdict="{"early" if k in early else "within60"}"></g>'
                          for k in range(17))
        rules = "".join(f'<button data-rule="{k}"></button>' for k in range(3))
        tips = "M0,0h.01" * 365
        topics = ["klima", "energie", "mobilitaet", "sensorik", "logik", "kultur", "archaeologie"]
        demos = {"klima": ["iris", "klimaschutz"], "sensorik": ["tageslicht", "pruefpause"],
                 "logik": ["uebergabe", "collatz", "zusage"], "mobilitaet": ["wege"], "kultur": ["buecher"]}
        venus = "https://alexanderr1991.github.io/VENUS/"
        targets = {k: f"BASE{k}/" for k in topics}
        targets["archaeologie"] = venus
        links = "".join(
            f'<a id="lab-{k}" data-lab-topic="lab-{k}" href="{targets[k]}"><svg>'
            f'<radialGradient id="light-lab-{k}"><stop stop-color="#aaab0{j}"/></radialGradient></svg></a>'
            for j, k in enumerate(topics))
        legacy = "".join(f'<a id="{key}" href="BASE{k}/#{key}">Open</a>'
                         for k, keys in demos.items() for key in keys)
        header = '<header id="ausgabe"><h1>Lab</h1><p id="ideas">IDEAS</p></header>'
        projects = "".join(
            f'<details id="{key}" data-machine="{key}" data-grade="{grade}">'
            '<input data-slider><input data-packet><button data-start></button><button data-stop></button>'
            f'<textarea data-report></textarea><a href="?frage=q.{key}#forsche">AI</a>'
            f'<a href="?frage=q.{key}#forschungsmotor">Journal</a></details>'
            for key, grade in (("regenwaage", "blue"), ("sonnenfenster", "green")))
        html = {"": (f'<div data-lab>{header}<div id="kategorien"><section id="projekte">{projects}</section>'
                     f'<img src="{SITE}images/forschung/iss043-e-86375.jpg">{links}{legacy}'
                     '<a id="run-r19" href="BASEklima/#run-r19">R19</a></div></div>')}
        content = {k: "".join(f'<details data-lab-extra><summary>Test</summary>'
                              f'<section id="{demo}"></section></details>' for demo in demos.get(k, []))
                   for k in topics}
        content["sensorik"] = (
                '<details data-lab-extra><summary>Day</summary><div id="tageslicht" data-year-start="2026-12-25">'
                '<button data-lat="-52"></button><button data-lat="0"></button>'
                '<button data-lat="52"></button><button data-lat="69"></button>'
                '<input type="range" min="0" max="364" aria-label="Day">'
                f'<svg data-calendar="365"><path data-tips d="{tips}"/></svg>'
                '<p lang="en" id="peace">Peace between <em>Math and Nature</em></p></div></details>'
                '<details data-lab-extra><summary>Plan</summary><section id="pruefpause"></section></details>')
        content["klima"] = (
                '<details data-lab-extra><summary>Model</summary>'
                f'<img src="{SITE}images/forschung/harbour.png">'
                f'<div id="iris" data-iris><svg>{sectors}</svg>{rules}</div>'
                '<section id="klimaschutz"><div data-earth>'
                f'<img src="{SITE}images/forschung/upsala.jpg"><img src="{SITE}images/forschung/elbe.jpg">'
                f'<img src="{SITE}images/forschung/sandy-cay.jpg"><button data-view="upsala"></button>'
                '<button data-view="elbe"></button><button data-view="sandy-cay"></button>'
                '<input type="range" aria-label="Profile"></div>'
                f'<details data-harbour id="hafenstadt"><summary>City</summary>{actions}'
                '<svg><path data-trace></path></svg><a href="#iris">Back</a><a href="#run-r19">R19</a></details></section></details>'
                '<section id="run-r19" data-grade="blue"></section>')

        controls = STUDY | {"hc-period", "hc-swap", "amt-4513", "sternmethode"} | {"pair-" + k for k in topics[:-1]}
        content["archaeologie"] = "".join(f'<div id="{key}"></div>' for key in controls)
        content["archaeologie"] += f'<a href="{LEDGER}">Source</a><a href="{venus}">VENUS</a>'
        content["archaeologie"] += "".join(f'<a href="#{key}">Study</a>' for key in STUDY)
        for k in topics:
            bridge = '<section id="querfrage"></section>' if k != "archaeologie" else ""
            html[k] = (f'<div data-lab><header><h1>{k}</h1></header><div id="kategorien">'
                       f'<div id="lab-{k}" data-lab-topic="lab-{k}">{content[k]}{bridge}</div></div></div>')

        def verify(bodies):
            def read(path):
                title = "Wir bringen Menschen auf Ideen" if path.startswith("de/") else "We give people ideas"
                slug = path.split("/")[2]
                base = SITE + path[:2] + "/open-source-forschung/"
                body = bodies[slug].replace("BASE", base).replace("IDEAS", title)
                return EntryPage(f'<html lang="{path[:2]}"><head><link rel="canonical" href="{SITE}{path}">'
                                 f'</head><body>{body}</body></html>')
            return check_lab(read, [{"id": "R19", "impact": "blue"}])

        self.assertEqual(verify(html), [])
        for token in ('data-machine="regenwaage"', 'data-grade="green"', "data-stop", "?frage=q.sonnenfenster#forsche",
                      "Peace between", "light-lab-klima", "iss043-e-86375.jpg", "harbour.png",
                      "IDEAS", 'id="tageslicht"', 'id="wege"', 'data-lat="69"', 'data-year-start="2026-12-25"',
                      'data-calendar="365"', 'data-tips', 'max="364"', 'id="klimaschutz"', 'id="hafenstadt"',
                      'data-view="elbe"', 'aria-label="Profile"', "upsala.jpg", "elbe.jpg", "sandy-cay.jpg",
                      'href="#run-r19"', 'data-project="seal"', 'data-grade="blue"', 'data-lab-topic="lab-klima"',
                      'data-rule="0"', 'data-sector="7"', 'data-verdict="early"', 'data-trace', 'href="#iris"',
                      'id="hc-period"', 'id="hc-swap"', 'href="#lesarten"', 'id="amt-4513"', LEDGER,
                      'id="venus"', 'href="#venus-probe"', 'id="venus-hubble"', 'id="sternprobe"', 'href="#datierung"', 'id="pair-logik"', 'href="BASEklima/#run-r19"', f'href="{venus}"'):
            with self.subTest(token=token):
                changed = {k: v.replace(token, "") for k, v in html.items()}
                self.assertEqual({e[:2] for e in verify(changed)}, {"de", "en"})
        for slug, before, after in (("", "<a id=", "<details id="),
                                    ("", venus, "BASEarchaeologie/"),
                                    ("", venus, "https://github.com/AlexanderR1991/VENUS"),
                                    ("archaeologie", venus, "https://github.com/AlexanderR1991/VENUS"),
                                    ("klima", "data-lab-extra", "open data-lab-extra"),
                                    ("", "</header>", "</header><section>Unsorted</section>")):
            self.assertTrue(verify({**html, slug: html[slug].replace(before, after, 1)}))
        self.assertTrue(verify({**html, "klima": html["klima"] + '<span id="run-r19"></span>'}))
