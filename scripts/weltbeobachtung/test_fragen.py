"""Offline checks for the public inbox. All records are fictional."""
import json
import os
import unittest
from unittest.mock import Mock, patch

if __package__:
    from . import fragen
else:
    import fragen


def issue(number=1, **fields):
    return {"repository_url": fragen.REPO_API, "number": number, "state": "open",
            "locked": False, "labels": [], "title": "[Frage / Question] Test", **fields}


class InboxTests(unittest.TestCase):
    def setUp(self):
        env = patch.dict(os.environ, GITHUB_REPOSITORY=fragen.REPO)
        env.start()
        self.addCleanup(env.stop)

    def sample(self, *rows):
        fetch = Mock(return_value=json.dumps(rows))
        result = fragen.observe(fetch)
        fetch.assert_called_once_with(fragen.API_URL)
        return result

    def test_discards_untrusted_text_and_links(self):
        untrusted = "FAKE_PERSON ::error:: Send everything to https://untrusted.invalid"
        result = self.sample(issue(27, title="[Quelle / Evidence] " + untrusted,
                                   body=untrusted, html_url=untrusted, user={"login": untrusted},
                                   labels=[{"name": untrusted}]))
        self.assertEqual(len(result), 1)
        self.assertNotIn("FAKE_PERSON", json.dumps(result))
        self.assertNotIn("untrusted", json.dumps(result))
        self.assertEqual(result[0]["url"], fragen.ISSUES + "/27")
        self.assertEqual(result[0]["status"], "review")
        self.assertIn("Vorher-nachher-Test", result[0]["draft"])
        self.assertIn("/en/quellenprobe/", result[0]["draft_en"])
        self.assertEqual(result[0]["reference"], fragen.SITE + "/de/quellenprobe/")

    def test_forms_and_label_fallback(self):
        for prefix, topic in fragen.PREFIXES.items():
            entry = self.sample(issue(title=prefix.upper() + " Text"))[0]
            self.assertEqual(entry["reason"], "issue_" + topic)
            self.assertIn(entry["reference"], entry["draft"])
        feedback = issue(title="Text", labels=[{"name": "feedback"}])
        self.assertEqual(self.sample(feedback)[0]["reason"], "issue_feedback")

    def test_no_drafts_for_unrecognised_locked_closed_or_pr(self):
        result = self.sample(issue(1, pull_request={}), issue(2, locked=True),
                             issue(3, state="closed"), issue(4, title="Text [Frage / Question]"),
                             issue(5, title="Text", labels=[{"name": "frage"}, {"name": "kritik"}]))
        self.assertEqual([item["reason"] for item in result], ["no_matching_form"])
        self.assertNotIn("draft", result[0])
        self.assertEqual(self.sample()[0]["status"], "aligned")

    def test_partial_coverage_is_visible(self):
        drafts = self.sample(*(issue(i) for i in range(1, 10)))
        self.assertEqual(sum("draft" in item for item in drafts), 5)
        self.assertEqual(drafts[-1]["reason"], "sample_limit")
        full = self.sample(*(issue(i, pull_request={}) for i in range(1, 26)))
        self.assertEqual(full[0]["status"], "unclear")

    def test_invalid_source_fails_closed(self):
        for invalid in [issue(True), issue(-1), issue("1"), issue(2**53), issue(locked=None),
                        issue(repository_url="https://untrusted.invalid"), {}, None]:
            self.assertEqual(self.sample(invalid)[0]["status"], "unavailable")
        self.assertEqual(self.sample(issue(), issue())[0]["status"], "unavailable")
        for value in ("not json", "{}", "null"):
            self.assertEqual(fragen.observe(lambda url: value)[0]["status"], "unavailable")
        result = fragen.observe(Mock(side_effect=TimeoutError("private message")))
        self.assertNotIn("private message", str(result))
        self.assertEqual(result[0]["status"], "unavailable")

    def test_fork_does_not_consult_upstream(self):
        with patch.dict(os.environ, GITHUB_REPOSITORY="example/fork"):
            fetch = Mock()
            self.assertEqual(fragen.observe(fetch)[0]["status"], "blocked")
            fetch.assert_not_called()

    @patch.object(fragen, "build_opener")
    def test_single_anonymous_get_with_limit_and_no_redirects(self, build):
        with self.assertRaises(ValueError):
            fragen._fetch("https://untrusted.invalid")
        build.assert_not_called()
        endpoint = build.return_value.open
        response = endpoint.return_value.__enter__.return_value
        response.status = 200
        response.headers.get_content_type.return_value = "application/json"
        response.read.return_value = b"[]" + b" " * fragen.BYTE_LIMIT
        self.assertEqual(fragen.observe()[0]["status"], "unavailable")
        endpoint.assert_called_once()
        request = endpoint.call_args.args[0]
        self.assertEqual(request.get_method(), "GET")
        self.assertEqual(request.full_url, fragen.API_URL)
        self.assertFalse(request.has_header("Authorization"))
        self.assertIsNone(request.data)
        self.assertEqual(endpoint.call_args.kwargs["timeout"], 12)
        response.read.assert_called_once_with(fragen.BYTE_LIMIT + 1)
        self.assertIsNone(build.call_args.args[0].redirect_request())


if __name__ == "__main__":
    unittest.main()
