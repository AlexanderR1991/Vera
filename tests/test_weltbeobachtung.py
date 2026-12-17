"""Include the offline observer tests in the site's standard test discovery."""
from datetime import datetime
from pathlib import Path
import unittest
from xml.etree import ElementTree


ROOT = Path(__file__).resolve().parents[1]
ATOM = "{http://www.w3.org/2005/Atom}"
BASE = "https://alexanderr1991.github.io/Vera/"


def load_tests(loader, tests, pattern):
    for path in sorted((ROOT / "scripts/weltbeobachtung").glob("test_*.py")):
        tests.addTests(loader.loadTestsFromName(f"scripts.weltbeobachtung.{path.stem}"))
    return tests


class WorldWatchFeeds(unittest.TestCase):
    def test_atom_feeds(self):
        for lang in ("de", "en"):
            with self.subTest(lang=lang):
                path = f"weltbeobachtung/{lang}.atom"
                page = f"{BASE}{lang}/weltbeobachtung/"
                feed = ElementTree.parse(ROOT / "public" / path).getroot()
                self.assertEqual(feed.tag, ATOM + "feed")
                self.assertEqual(feed.get("{http://www.w3.org/XML/1998/namespace}lang"), lang)
                self.assertEqual(feed.findtext(ATOM + "id"), BASE + path)
                self.assertEqual(feed.find(ATOM + "link[@rel='self']").get("href"), BASE + path)
                self.assertEqual(feed.find(ATOM + "link[@rel='alternate']").get("href"), page)
                self.assertTrue(feed.findtext(ATOM + "author/" + ATOM + "name"))
                entries = feed.findall(ATOM + "entry")
                self.assertTrue(entries)
                ids = set()
                for item in [feed, *entries]:
                    self.assertTrue(item.findtext(ATOM + "title"))
                    date = datetime.fromisoformat(item.findtext(ATOM + "updated").replace("Z", "+00:00"))
                    self.assertIsNotNone(date.utcoffset())
                for entry in entries:
                    uri = entry.findtext(ATOM + "id")
                    self.assertTrue(uri.startswith(BASE + path + "#"))
                    self.assertNotIn(uri, ids)
                    ids.add(uri)
                    self.assertTrue(entry.findtext(ATOM + "summary"))
                    links = entry.findall(ATOM + "link")
                    self.assertTrue(any(link.get("href").startswith(page + "#") for link in links))
                    for link in links:
                        self.assertTrue(link.get("href").startswith("https://"))
