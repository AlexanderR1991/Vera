"""The offline diff accepts only bounded observation codes."""
from contextlib import redirect_stdout, redirect_stderr
import io
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

if __package__:
    from . import watch as w
else:
    import watch as w

DOI = dict(id="doi-notes", status="review", reason="correction", version="a" * 16)
SN = dict(id="sn-00", status="review", reason="amt24_required")
GAP = dict(id="sn-00", status="unavailable", reason="source_unavailable")


class Comparison(unittest.TestCase):
    def test_digest_ignores_time_order_and_text(self):
        a = w.report([DOI, SN])
        b = w.report([dict(SN, finding="changed"), DOI], w.index([DOI, SN]))
        self.assertEqual(a["fingerprint"], b["fingerprint"])
        self.assertIsNone(a["changes"])
        self.assertEqual(b["changes"], [])

    def test_changed_notice_with_same_type(self):
        b = w.report([dict(DOI, version="b" * 16)], w.index([DOI]))
        self.assertEqual(len(b["changes"]), 1)
        self.assertIn("Original", b["changes"][0])

    def test_disappearance_and_failed_fetch_are_not_resolution(self):
        b = w.report([GAP], w.index([DOI, SN]))
        self.assertEqual(len(b["changes"]), 2)
        self.assertTrue(all("offen" in line for line in b["changes"]))

    def test_bounded_fields(self):
        for rows in ([SN, SN], [dict(SN, status="aligned")], [dict(DOI, version="payload")],
                     [dict(SN, id="::command::")], [dict(DOI, reason="bad\nsignal")], []):
            with self.assertRaises((ValueError, KeyError)):
                w.index(rows)

    def test_tampering_and_excess_input(self):
        with tempfile.TemporaryDirectory() as tmp:
            file = Path(tmp) / "report.json"
            data = w.report([DOI])
            data["results"] = [SN]
            for content in [json.dumps(data), " " * (257 * 1024), "[]"]:
                file.write_text(content)
                with self.assertRaises(ValueError):
                    w.read(file)

    def test_explicit_flag_required_and_previous_run_preserved(self):
        with tempfile.TemporaryDirectory() as tmp, patch.object(w, "OUT", Path(tmp)), \
                patch.object(w, "observe") as run, redirect_stderr(io.StringIO()), \
                redirect_stdout(io.StringIO()) as output:
            with self.assertRaises(SystemExit):
                w.main([])
            run.assert_not_called()
            run.return_value = w.fragen.observe(lambda _: "[]")
            w.main(["--online"])
            first = Path(tmp) / "report.json"
            data = json.loads(first.read_text())
            self.assertEqual(data["status"], "ai_draft")
            data["results"][0]["finding"] = "FOREIGN CONTENT"
            first.write_text(json.dumps(data))
            w.main(["--online", "--previous", str(first)])
            second, = Path(tmp).glob("*/report.json")
            w.main(["--compare", str(first), str(second)])
            self.assertEqual(run.call_count, 2)
            self.assertNotIn("FOREIGN CONTENT", output.getvalue())
            self.assertIn("Keine geänderten", output.getvalue())
            self.assertEqual(json.loads(first.read_text()), data)
            self.assertNotIn("Entwurf für eine Rückfrage", second.with_suffix(".md").read_text())
