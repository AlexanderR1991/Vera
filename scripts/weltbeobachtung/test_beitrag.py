"""Synthetic reports only."""
import io
import json
from pathlib import Path
import tempfile
import unittest
from contextlib import redirect_stdout, redirect_stderr

if __package__:
    from .beitrag import EXAMPLE, main, render
else:
    from beitrag import EXAMPLE, main, render


class ContributionTests(unittest.TestCase):
    def test_demo_cannot_be_mistaken_for_a_real_link(self):
        for lang, warning in [("de", "ERFUNDENES BEISPIEL"), ("en", "FICTIONAL DEMO")]:
            text = render(EXAMPLE, lang)
            self.assertIn(warning, text)
            self.assertIn("https://example.invalid/", text)
            self.assertNotIn("github.com", text)

    def test_source_pinned_and_replacement_relative_to_the_page(self):
        report = dict(EXAMPLE, project="test-org/sample", revision="a" * 40)
        base = f"https://github.com/test-org/sample/blob/{report['revision']}/docs/"
        for lang, caveat in [("de", "nicht überprüft"), ("en", "has not verified")]:
            text = render(report, lang)
            self.assertIn(base + "start.md#L12", text)
            self.assertIn(base + "guide/first-steps.md", text)
            self.assertIn(caveat, text)

    def test_rejects_untrusted_paths_text_and_unsupported_claims(self):
        for fields in ({"project": "other/repo\n@all"}, {"project": "https://foo.invalid"},
                       {"page": "../a.md"}, {"page": "ghp_token.md"}, {"page": "a.md?secret"},
                       {"revision": "main"}, {"line": True}, {"line": -1},
                       {"broken": EXAMPLE["replacement"]}, {"broken": "a.md\n[post]"},
                       {"replacement": "start.md"}, {"replacement": "/etc/passwd"},
                       {"countercheck": False}, {"observed": "not_tested"},
                       {"approved": True}, {"text": "Hidden private note"}):
            with self.subTest(fields=fields), self.assertRaises(ValueError):
                render(EXAMPLE | fields)

    def test_no_read_beyond_the_local_report(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "report.json"
            with redirect_stdout(io.StringIO()) as sample:
                main(["--example"])
            path.write_text(sample.getvalue(), encoding="utf-8")
            self.assertEqual(json.loads(sample.getvalue()), EXAMPLE)
            with redirect_stdout(io.StringIO()) as result:
                main([str(path), "--lang", "en"])
            self.assertEqual(result.getvalue().strip(), render(EXAMPLE, "en"))
            path.write_bytes(b"private" * 1000)
            with redirect_stderr(io.StringIO()) as errors, self.assertRaises(SystemExit):
                main([str(path)])
            self.assertNotIn("private", errors.getvalue())


if __name__ == "__main__":
    unittest.main()
