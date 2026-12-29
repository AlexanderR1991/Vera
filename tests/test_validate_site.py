import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from scripts import validate_site


class SitemapTest(unittest.TestCase):
    def test_duplicate_canonical_url_is_reported(self):
        with tempfile.TemporaryDirectory() as tmp:
            dist = Path(tmp)
            urls = [validate_site.SITE + lang + "/" for lang in ("de", "en")]
            alternates = "".join(
                f'<link rel="alternate" hreflang="{lang}" href="{url}">'
                for lang, url in zip(("de", "en"), urls)
            )
            for lang, url in zip(("de", "en"), urls):
                (dist / lang).mkdir()
                (dist / lang / "index.html").write_text(
                    f'<html lang="{lang}"><head><link rel="canonical" href="{url}">'
                    f'{alternates}</head><body><h1>Test</h1></body></html>', encoding="utf8"
                )

            def write_sitemap(entries):
                (dist / "sitemap.xml").write_text(
                    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
                    + "".join(f"<url><loc>{url}</loc></url>" for url in entries)
                    + "</urlset>", encoding="utf8"
                )

            with patch.object(validate_site, "DIST", dist), patch.object(validate_site, "check_rule_pack"):
                write_sitemap(urls)
                validate_site.check()
                write_sitemap([*urls, urls[0]])
                with self.assertRaises(SystemExit) as rejected:
                    validate_site.check()
                self.assertIn("Duplicate sitemap URL: " + urls[0], str(rejected.exception))


class ProjectLinkTest(unittest.TestCase):
    def test_only_the_exact_venus_link_is_external(self):
        venus = "https://alexanderr1991.github.io/VENUS/"
        with tempfile.TemporaryDirectory() as tmp:
            dist = Path(tmp)
            (dist / "sitemap.xml").write_text("<urlset/>", encoding="utf8")
            page = dist / "links.html"
            with patch.object(validate_site, "DIST", dist), patch.object(validate_site, "check_rule_pack"):
                page.write_text(f'<a href="{venus}">VENUS</a>', encoding="utf8")
                validate_site.check()
                for markup in (f'<img src="{venus}">', f'<a href="{venus}missing/">Missing</a>',
                               '<a href="/VENUS/">Relative</a>', '<a href="/wrong/">Wrong</a>'):
                    with self.subTest(markup=markup):
                        page.write_text(markup, encoding="utf8")
                        with self.assertRaisesRegex(SystemExit, "outside the deployed base"):
                            validate_site.check()
