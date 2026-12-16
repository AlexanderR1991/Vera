"""Small synthetic Wikimedia multistream fixtures, entirely offline."""
import bz2
import hashlib
import io
import json
from unittest.mock import patch
from pathlib import Path
import tempfile
import unittest

from scripts import vera_wiki as wiki


TITLE = "Obst: Äpfel & Öl"
INDEX_TITLE = "Obst: Äpfel &amp; Öl"
STAMP = "2026-11-28T15:40:00Z"
# 17 UTF-8 bytes after XML decoding. SHA-1 is in MediaWiki's base-36 format.
PAGE = f"""<page>
  <title>Obst: Äpfel &amp; Öl</title><ns>0</ns><id>17</id>
  <revision><id>920</id><timestamp>{STAMP}</timestamp>
    <model>wikitext</model><format>text/x-wiki</format>
    <text bytes="17" sha1="6wezy2bx0byor5mxn89nnu6fcw1juy4" xml:space="preserve">Äpfel &amp; Öl &lt; 3
</text></revision>
</page>
"""


def block(xml):
    return bz2.compress(xml.encode("utf-8"))


class WikiTest(unittest.TestCase):
    def locate(self, index, titles):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "index.txt.bz2"
            path.write_bytes(block(index))
            return wiki.locate(path, titles, 1000)

    def test_offsets_are_shared_by_pages_until_the_next_distinct_stream(self):
        index = f"0:2:Start\n80:17:{INDEX_TITLE}\n80:18:B\n420:22:C\n900:45:D\n900:46:E\n"
        self.assertEqual(self.locate(index, {TITLE, "B", "D"}), {
            TITLE: (17, 80, 420), "B": (18, 80, 420), "D": (45, 900, 1000)
        })

    def test_index_escapes_once_but_preserves_colons_and_apostrophes(self):
        index = ("0:1087:Dungeons &amp; Dragons\n"
                 "90:10:A:B &amp;amp; C\n100:20:It's &quot;D&quot;\n")
        self.assertEqual(self.locate(index, {"Dungeons & Dragons", "A:B &amp; C", 'It\'s "D"'}), {
            "Dungeons & Dragons": (1087, 0, 90), "A:B &amp; C": (10, 90, 100),
            'It\'s "D"': (20, 100, 1000)
        })

    def test_missing_duplicate_and_invalid_offsets(self):
        for index in ("0:1:B\n", "0:1:A\n80:2:A\n", "-1:1:A\n",
                      "0:1:B\n500:2:A\n400:3:C\n", "1000:1:A\n", "x:1:A\n"):
            with self.subTest(index=index), self.assertRaises((ValueError, OSError)):
                self.locate(index, {"A"})

    def test_resolves_exact_page_and_preserves_wikitext_bytes(self):
        other = PAGE.replace("Obst:", "Frucht:").replace("<id>17", "<id>16")
        for suffix in (b"", block("</mediawiki>\n")):
            with self.subTest(footer=bool(suffix)):
                result = wiki.extract(block(other + PAGE) + suffix, TITLE, 17)
                self.assertEqual(result, (920, STAMP, "Äpfel & Öl < 3\n".encode()))

    def test_wrong_page_namespace_redirect_and_corrupt_text_are_rejected(self):
        for label, xml in {
            "title": PAGE.replace("Obst:", "Frucht:"),
            "page id": PAGE.replace("<id>17", "<id>18"),
            "duplicate": PAGE + PAGE,
            "namespace": PAGE.replace("<ns>0", "<ns>1"),
            "redirect": PAGE.replace("<revision>", '<redirect title="B"/><revision>'),
            "length": PAGE.replace('bytes="17"', 'bytes="14"'),
            "digest": PAGE.replace("Äpfel &amp; Öl &lt;", "Äpfel &amp; Öl &gt;"),
            "truncated XML": PAGE.split("</page>")[0],
        }.items():
            with self.subTest(label=label), self.assertRaises((ValueError, OSError)):
                wiki.extract(block(xml), TITLE, 17)

    def test_incomplete_stream_fails_even_if_xml_was_already_returned(self):
        with self.assertRaises((ValueError, OSError)):
            wiki.extract(block(PAGE)[:-2], TITLE, 17)


class ArchiveTest(unittest.TestCase):
    def setUp(self):
        self.home = tempfile.TemporaryDirectory()
        self.addCleanup(self.home.cleanup)
        self.store = Path(self.home.name)
        self.content = "Äpfel & Öl < 3\n".encode()
        self.article = wiki.metadata(TITLE, 17, 920, STAMP, self.content)
        self.data = block(PAGE)
        self.index = block(f"0:17:{INDEX_TITLE}\n")
        spec = lambda data: {"bytes": len(data), "sha1": hashlib.sha1(data).hexdigest()}
        self.catalog = dict(snapshot="dewiki-20261201", index=spec(self.index), dump=spec(self.data),
                            articles=[dict(**self.article, start=0, end=len(self.data))])
        self.snap = wiki.Snapshot(self.store, self.catalog)

    @staticmethod
    def response(data, status=200, span=None):
        answer = io.BytesIO(data)
        answer.status = status
        answer.headers = {"Content-Range": span}
        return answer

    def test_exact_byte_ranges_or_no_data(self):
        for status, span, data in [(200, None, b"abc"), (206, "bytes 0-2/9", b"abc"),
                                   (206, "bytes 1-3/9", b"ab"), (206, "bytes 1-3/9", b"abcd")]:
            with patch.object(wiki, "request", return_value=self.response(data, status, span)):
                with self.assertRaises(ValueError):
                    wiki.range_bytes("https://example.org/", 1, 4, 9)
        with patch.object(wiki, "request", return_value=self.response(b"abc", 206, "bytes 1-3/9")):
            self.assertEqual(wiki.range_bytes("https://example.org/", 1, 4, 9), b"abc")

    def test_pinned_offline_recovery_needs_neither_dump_nor_index(self):
        with patch.object(wiki, "range_bytes", return_value=self.data) as ranges:
            self.snap.fetch([TITLE, TITLE])
            self.snap.fetch([TITLE])
            ranges.assert_called_once()
        bundle = self.store / "test.zip"
        other = wiki.Snapshot(self.store / "offline", self.catalog)
        with patch.object(wiki, "request", side_effect=AssertionError("network access")):
            self.snap.pack(bundle)
            with self.assertRaises(FileExistsError):
                self.snap.pack(bundle)
            other.restore(bundle)
            self.assertTrue(other.check(starter=True)["starter_complete"])
            self.assertEqual(other.read(TITLE), (self.article, self.content))
            with self.assertRaises((ValueError, OSError)):
                other.fetch(["Missing"], online=False)
        (other.objects / (self.article["sha256"] + ".bz2")).write_bytes(block("modified"))
        with self.assertRaises(ValueError):
            other.check()

    def test_reference_corruption_and_no_hardlink_support(self):
        snap = wiki.Snapshot(self.store, dict(self.catalog, articles=[]))
        with patch.object(Path, "hardlink_to", side_effect=OSError("unsupported")):
            snap.save(self.article, self.content)
            with self.assertRaises(FileExistsError):
                snap.save(self.article, self.content)
        self.assertEqual(snap.read(TITLE)[0], self.article)
        ref = snap.reference(TITLE)
        info = json.loads(ref.read_text(encoding="utf-8"))
        info["revision"] += 1
        ref.write_text(json.dumps(info), encoding="utf-8")
        with self.assertRaises(ValueError):
            snap.check()

    def test_failed_install_and_wrong_revision_leave_no_cache_entry(self):
        with patch.object(wiki, "request", return_value=self.response(b"x" * len(self.index))):
            with self.assertRaises(ValueError):
                self.snap.obtain("index", True)
        self.assertFalse(self.snap.path("index").exists())
        with patch.object(wiki, "request", return_value=self.response(b"mismatch")):
            with self.assertRaises(ValueError):
                self.snap.fetch([TITLE], by_revision=True)
        self.assertFalse(self.snap.reference(TITLE).exists())
        with patch.object(wiki, "request", return_value=self.response(self.content)):
            self.snap.fetch([TITLE], by_revision=True)
        self.assertEqual(self.snap.read(TITLE)[1], self.content)

    def test_unpinned_page_from_verified_local_snapshot(self):
        local = wiki.Snapshot(self.store, dict(self.catalog, articles=[]))
        with patch.object(wiki, "request", side_effect=[self.response(self.index), self.response(self.data)]):
            local.obtain("index", True)
            local.obtain("dump", True)
        with patch.object(wiki, "request", side_effect=AssertionError("network access")):
            local.fetch([TITLE], online=False)
            self.assertEqual(local.read(TITLE)[1], self.content)
            self.assertTrue(local.check()["dump"])
            local.path("dump").write_bytes(b"broken")
            with self.assertRaises(ValueError):
                local.check()

    def test_catalog_and_both_compared_passages_share_one_snapshot(self):
        catalog = json.loads(wiki.CATALOG.read_text(encoding="utf-8"))
        titles = {p["title"] for p in catalog["articles"]}
        self.assertEqual(len(titles), len(catalog["articles"]))
        for p in catalog["articles"]:
            self.assertTrue(0 <= p["start"] < p["end"] <= catalog["dump"]["bytes"])
            self.assertRegex(p["sha256"], "^[0-9a-f]{64}$")
        second = next(p for p in catalog["articles"] if p["title"] == "Sekunde")
        for key in ["sekunde", "schaltsekunde"]:
            path = wiki.ROOT / "data/archive/records" / (key + ".v1.json")
            case = json.loads(path.read_text(encoding="utf-8"))
            source = case["sources"][0]
            self.assertEqual(source["url"], wiki.permalink("Sekunde", second["revision"]))
            self.assertEqual(source["original_sha256"], second["sha256"])
            self.assertEqual(source["id"] in case["requires"], key == "schaltsekunde")


class VolumesTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.folder = Path(tmp.name)
        self.data = b"0123456789abcdefghijk"
        self.layout = {
            "snapshot": "demo", "dump_bytes": len(self.data), "dump_sha1": hashlib.sha1(self.data).hexdigest(),
            "index_sha256": "test", "chunk_bytes": 4, "chunks_per_part": 2,
            "chunk_sha256": [wiki.digest(self.data[i:i+4]) for i in range(0, len(self.data), 4)],
            "part_sha256": [wiki.digest(self.data[i:i+8]) for i in range(0, len(self.data), 8)],
            "dump_sha256": wiki.digest(self.data),
        }
        catalog = dict(snapshot="demo", index=dict(sha256="test"),
                       dump=dict(bytes=len(self.data), sha1=self.layout["dump_sha1"]))
        self.volumes = wiki.Volumes(self.folder, "sample", catalog, self.layout)
        for i in range(3):
            self.volumes.path(i).write_bytes(self.data[i*8:(i+1)*8])

    def test_reads_span_two_files_and_authenticate_entire_touched_chunks(self):
        self.volumes.check()
        self.assertEqual(self.volumes.read(7, 17), self.data[7:17])
        self.assertEqual(self.volumes.read(20, 21), b"k")
        self.volumes.path(0).write_bytes(b"x1234567")
        self.assertEqual(self.volumes.read(4, 8), b"4567")
        with self.assertRaisesRegex(ValueError, "Bad chunk"):
            self.volumes.read(2, 4)
        with self.assertRaises(ValueError):
            self.volumes.check()

    def test_damage_in_last_part_and_mismatched_hashes(self):
        for bad in (self.data[16:-1], self.data[16:] + b"x"):
            self.volumes.path(2).write_bytes(bad)
            with self.assertRaises(ValueError):
                self.volumes.check()
        self.volumes.path(2).write_bytes(self.data[16:])
        for key in ("dump_sha1", "dump_sha256"):
            with patch.dict(self.layout, {key: "x"}), self.assertRaises(ValueError):
                self.volumes.check()

    def test_only_missing_verified_parts_are_written(self):
        path = self.volumes.path(1)
        path.unlink()
        with patch.object(wiki, "request", side_effect=AssertionError("network")), self.assertRaises(FileNotFoundError):
            self.volumes.check()
        with patch.object(wiki, "range_bytes", return_value=b"oops"), self.assertRaises(ValueError):
            self.volumes.check("https://example.org/file")
        self.assertFalse(path.exists())
        with patch.object(wiki, "range_bytes", side_effect=lambda url, a, b, size: self.data[a:b]) as get:
            self.volumes.check("https://example.org/file")
            self.assertEqual(get.call_count, 2)
            self.volumes.check("https://example.org/file")
            self.assertEqual(get.call_count, 2)
        self.assertEqual(path.read_bytes(), self.data[8:16])


if __name__ == "__main__":
    unittest.main()
