"""Both public time receipts are checked offline. No CI job may contact a TSA."""
import json
from pathlib import Path
import shutil
import subprocess
import unittest
from unittest.mock import patch

from scripts import vera_timestamp as ts
from scripts import vera_wiki as wiki


PROOFS = wiki.CATALOG.parent / "zeit"
SOURCE = PROOFS / "archiv-20261216.txt"
FIRST = SOURCE.with_suffix(".json")
SECOND = PROOFS / "dewiki-20261201.json"


class RecordTest(unittest.TestCase):
    def test_receipt_inputs_match_the_original_catalog_and_commit(self):
        layout = json.loads(wiki.FULL.read_bytes())
        for path, key in [(SOURCE, "source_manifest_sha256"), (FIRST, "source_receipt_sha256"),
                          (wiki.CATALOG, "catalog_sha256")]:
            self.assertEqual(wiki.digest(path.read_bytes()), layout[key])
        self.assertRegex(layout["source_commit"], r"^[0-9a-f]{40}$")
        url, algorithm, *lines = SOURCE.read_text().splitlines()
        self.assertEqual(url, "https://github.com/AlexanderR1991/Vera/tree/" + layout["source_commit"])
        self.assertEqual(algorithm, "SHA-256")
        hashes = dict(line.split("  ", 1)[::-1] for line in lines)
        self.assertEqual(hashes["data/archive/SHA256SUMS"], layout["archive_sha256"])
        self.assertEqual(hashes["data/wikipedia/dewiki-20261201.json"], layout["catalog_sha256"])
        snap = wiki.Snapshot(Path("unused"), json.loads(wiki.CATALOG.read_bytes()), Path("volumes"))
        self.assertEqual((snap.volumes.count, snap.volumes.parts), (249, 18))
        for value in [layout["dump_sha256"], *layout["chunk_sha256"], *layout["part_sha256"]]:
            self.assertRegex(value, r"^[0-9a-f]{64}$")

    def test_historical_blobs_if_git_history_available(self):
        commit = json.loads(wiki.FULL.read_bytes())["source_commit"]
        self.assertRegex(commit, r"^[0-9a-f]{40}$")
        if not shutil.which("git") or subprocess.run(
            ["git", "cat-file", "-e", commit + "^{commit}"], cwd=wiki.ROOT, capture_output=True
        ).returncode:
            self.skipTest("original Git objects unavailable in this archive")
        for line in SOURCE.read_text().splitlines()[2:]:
            expected, path = line.split("  ", 1)
            data = subprocess.check_output(["git", "cat-file", "blob", commit + ":" + path], cwd=wiki.ROOT)
            self.assertEqual(wiki.digest(data), expected, path)


@unittest.skipUnless(shutil.which("openssl"), "requires OpenSSL with ts support")
class TimestampTest(unittest.TestCase):
    def test_signatures_nonces_and_digests(self):
        with patch.object(ts, "urlopen", side_effect=AssertionError("network")):
            times = [ts.verify(ts.decode(proof), wiki.digest(data.read_bytes()))
                     for data, proof in [(SOURCE, FIRST), (wiki.FULL, SECOND)]]
        self.assertLess(times[0], times[1])
        self.assertEqual(str(times[1].date()), "2026-12-16")

    def test_receipt_rejects_a_modified_message_nonce_or_anchor(self):
        receipt = ts.decode(FIRST)
        digest = wiki.digest(SOURCE.read_bytes())
        with self.assertRaises(subprocess.CalledProcessError):
            ts.verify(receipt, wiki.digest(SOURCE.read_bytes() + b" "))
        bad_request = bytearray(receipt["request.der"])
        bad_request[-5] ^= 1
        with self.assertRaises((ValueError, subprocess.CalledProcessError)):
            ts.verify({**receipt, "request.der": bad_request}, digest)
        with self.assertRaisesRegex(ValueError, "trust anchor"):
            ts.verify({**receipt, "cacert.pem": receipt["cacert.pem"] + b" "}, digest)
