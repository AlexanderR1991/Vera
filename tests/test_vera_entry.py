"""Exercise the published feedback path using small static HTML pages."""
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from check_vera_entry import ENTRIES, FEEDBACK, SITE, EntryPage, check, check_lab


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
    def test_collapsed_topic_and_game_are_checked_in_both_languages(self):
        actions = "".join(f'<button data-project="{k}"></button>'
                          for k in ("wind", "sun", "heat", "store", "check", "seal", "wait"))
        early = {1, 2, 3, 7, 9, 10, 15}
        sectors = "".join(f'<g data-sector="{k}" data-verdict="{"early" if k in early else "within60"}"></g>'
                          for k in range(17))
        rules = "".join(f'<button data-rule="{k}"></button>' for k in range(3))
        tips = "M0,0h.01" * 365
        html = ('<div data-lab><header id="ausgabe"><p id="ideas">IDEAS</p></header>'
                '<div id="kategorien">'
                '<details id="lab-sensorik" data-lab-topic="lab-sensorik"><summary>Time</summary>'
                '<svg><radialGradient id="light-lab-sensorik"><stop stop-color="#aaabcc"/></radialGradient></svg>'
                '<details data-lab-extra><summary>Day</summary><div id="tageslicht" data-year-start="2026-12-25">'
                '<button data-lat="-52"></button><button data-lat="0"></button>'
                '<button data-lat="52"></button><button data-lat="69"></button>'
                '<input type="range" min="0" max="364" aria-label="Day">'
                f'<svg data-calendar="365"><path data-tips d="{tips}"/></svg>'
                '<p lang="en" id="peace">Peace between <em>Math and Nature</em></p></div></details>'
                '<details data-lab-extra><summary>Plan</summary><section id="pruefpause"></section></details></details>'
                '<details id="lab-logik" data-lab-topic="lab-logik"><summary>Logic</summary>'
                '<svg><radialGradient id="light-lab-logik"><stop stop-color="#ab1200"/></radialGradient></svg>'
                '<details data-lab-extra><summary>Rota</summary><section id="uebergabe"></section></details>'
                '<details data-lab-extra><summary>Math</summary><section id="collatz"></section></details>'
                '<details data-lab-extra><summary>Promise</summary><section id="zusage"></section></details></details>'
                '<details id="lab-mobilitaet" data-lab-topic="lab-mobilitaet"><summary>Travel</summary>'
                '<svg><radialGradient id="light-lab-mobilitaet"><stop stop-color="#ab1201"/></radialGradient></svg>'
                '<details data-lab-extra><summary>Routes</summary><section id="wege"></section></details></details>'
                '<details id="lab-kultur" data-lab-topic="lab-kultur"><summary>Culture</summary>'
                '<svg><radialGradient id="light-lab-kultur"><stop stop-color="#ab1202"/></radialGradient></svg>'
                '<details data-lab-extra><summary>Books</summary><section id="buecher"></section></details></details>'
                '<details id="lab-klima" data-lab-topic="lab-klima"><summary>Climate</summary>'
                '<details data-lab-extra><summary>Model</summary>'
                f'<img src="{SITE}images/forschung/iss043-e-86375.jpg"><img src="{SITE}images/forschung/harbour.png">'
                '<svg><radialGradient id="light-lab-klima"><stop stop-color="#54f4ab"/></radialGradient></svg>'
                f'<div id="iris" data-iris><svg>{sectors}</svg>{rules}</div>'
                '<section id="klimaschutz"><div data-earth>'
                f'<img src="{SITE}images/forschung/upsala.jpg"><img src="{SITE}images/forschung/elbe.jpg">'
                f'<img src="{SITE}images/forschung/sandy-cay.jpg"><button data-view="upsala"></button>'
                '<button data-view="elbe"></button><button data-view="sandy-cay"></button>'
                '<input type="range" aria-label="Profile"></div>'
                f'<details data-harbour id="hafenstadt"><summary>City</summary>{actions}'
                '<svg><path data-trace></path></svg><a href="#iris">Back</a><a href="#run-r19">R19</a></details></section></details>'
                '<section id="run-r19" data-grade="blue"></section></details></div></div>')

        def verify(body):
            def read(path):
                title = "Wir bringen Menschen auf Ideen" if path.startswith("de/") else "We give people ideas"
                return EntryPage(f'<html lang="{path[:2]}"><head><link rel="canonical" href="{SITE}{path}">'
                                 f'</head><body>{body.replace("IDEAS", title)}</body></html>')
            return check_lab(read, [{"id": "R19", "impact": "blue"}])

        self.assertEqual(verify(html), [])
        for change in (html.replace("data-lab-topic=", "open data-lab-topic=", 1),
                       html.replace("data-lab-extra", "open data-lab-extra", 1),
                       html.replace("</header>", "</header><section>Unsorted</section>")):
            self.assertTrue(verify(change))
        for token in ("Peace between", "light-lab-klima", "iss043-e-86375.jpg", "harbour.png",
                      "IDEAS", 'id="tageslicht"', 'id="wege"', 'data-lat="69"', 'data-year-start="2026-12-25"', 'data-calendar="365"',
                      'data-tips', 'max="364"',
                      'id="klimaschutz"', 'id="hafenstadt"', 'data-view="elbe"', 'aria-label="Profile"',
                      "upsala.jpg", "elbe.jpg", "sandy-cay.jpg",
                      'href="#run-r19"', 'data-project="seal"', 'data-grade="blue"', 'data-lab-topic="lab-klima"',
                      'data-rule="0"', 'data-sector="7"', 'data-verdict="early"', 'data-trace', 'href="#iris"'):
            with self.subTest(token=token):
                self.assertEqual({e[:2] for e in verify(html.replace(token, ""))}, {"de", "en"})
        self.assertTrue(verify(html + '<span id="run-r19"></span>'))
