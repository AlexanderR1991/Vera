"""Simulated Crossref records and responses. No network required."""
from email.message import Message
from http.client import IncompleteRead
import io
import json
import unittest
from unittest.mock import patch
import urllib.error

if __package__:
    from . import forschung as f
else:
    import forschung as f


def payload(study=f.STUDIES[0], **changes):
    record = {"DOI": study.doi.upper(), "type": "journal-article",
              "title": [study.words], "author": [{"family": study.author}],
              "update-policy": "https://example.invalid", **changes}
    return json.dumps({"status": "ok", "message-type": "work", "message": record})


def result(**changes):
    return f.observe(lambda url: payload(**changes))[0]


class ScienceWatch(unittest.TestCase):
    def test_fixed_catalogue_and_no_inference_from_policy_or_supplements(self):
        calls = []

        def fetch(url):
            study = f.STUDIES[len(calls)]
            calls.append(url)
            return payload(study, relation={"is-supplemented-by": [{"id": "test"}]})

        rows = f.observe(fetch)
        self.assertEqual(len(set(calls)), 6)
        self.assertEqual(calls, [s.reference for s in f.STUDIES])
        self.assertEqual(len({r["id"] for r in rows}), 6)
        self.assertTrue(all(r["status"] == "aligned" and r["reason"] == "no_notice"
                            and "version" not in r and r["finding_en"] for r in rows))

    def test_wrong_work_blocks_interpretation(self):
        for other in ({"DOI": "10.0000/fake"}, {"title": ["Different"]},
                      {"author": [{"family": "Other"}]}, {"type": "book"}):
            self.assertEqual(result(**other, **{"updated-by": [{"type": "retraction"}]})["status"],
                             "blocked")

    def test_notices_and_direction(self):
        for kind, reason in [("correction", "correction"), ("retraction", "retraction"),
                             ("partial_retraction", "retraction"), ("withdrawal", "retraction"),
                             ("Expression of Concern", "concern"), ("new_version", "update")]:
            row = result(**{"updated-by": [{"type": kind, "DOI": "10.0000/n"}]})
            self.assertEqual((row["status"], row["reason"]), ("review", reason))
            self.assertRegex(row["version"], "^[a-f0-9]{16}$")
        row = result(**{"update-to": [{"type": "retraction"}]})
        self.assertEqual(row["reason"], "outgoing_update")

    def test_changed_notice_and_reordering(self):
        a = {"type": "correction", "DOI": "10.0000/a"}
        b = {"type": "correction", "DOI": "10.0000/b"}
        get = lambda *x: result(**{"updated-by": list(x)})
        self.assertNotEqual(get(a)["version"], get(b)["version"])
        self.assertEqual(get(a, b), get(b, a))
        self.assertEqual(get(a, b)["reason"], "multiple_updates")
        self.assertEqual(get(a), get(dict(a, DOI="10.0000/A", label="arbitrary")))

    def test_untrusted_fields_never_leave_the_parser(self):
        marker = "https://example.invalid/untrusted"
        row = result(**{"updated-by": [{"type": marker, "DOI": marker, "label": marker}]})
        self.assertEqual(row["reason"], "update")
        self.assertNotIn(marker, json.dumps(row))

    def test_ambiguous_malformed_or_oversized_is_never_clear(self):
        values = ["{", "[]", payload(title=[]), payload(author=[None]), " " * f.LIMIT + payload(),
                  payload().replace('"message": {', '"message": {"updated-by":[{"type":"correction"}],"updated-by":[],'),
                  payload(**{"updated-by": None}), payload(**{"updated-by": [1]}),
                  payload(**{"updated-by": [{"type": ""}]}), payload(**{"update-to": {}})]
        for raw in values:
            self.assertEqual(f.observe(lambda url: raw)[0]["status"], "unclear")

    def test_transient_failure_is_local_but_rate_limit_stops_new_requests(self):
        with patch.object(f, "fetch_json", side_effect=[IncompleteRead(b"private")] +
                          [payload(s) for s in f.STUDIES[1:]]), patch.object(f.time, "sleep"):
            rows = f.observe()
        self.assertEqual(rows[0]["status"], "unavailable")
        self.assertEqual(rows[1]["status"], "aligned")
        self.assertNotIn("private", json.dumps(rows))
        with patch.object(f, "fetch_json", side_effect=urllib.error.HTTPError(
                "", 429, "private", {}, io.BytesIO())) as fetch:
            self.assertTrue(all(r["status"] == "unavailable" for r in f.observe()))
            self.assertEqual(fetch.call_count, 1)

    def test_transport_boundaries(self):
        url = f.STUDIES[0].reference
        with self.assertRaises(ValueError):
            f.fetch_json(url + "?elsewhere")
        self.assertIsNone(f._NoRedirect().redirect_request(None, None, 301, "", {}, url))
        for status, mime, body, remaining in [
                (206, "application/json", b"{}", 0), (200, "text/html", b"{}", 0),
                (200, "application/json", b" " * (f.LIMIT + 1), 0),
                (200, "application/json", b"{}", 1)]:
            response = io.BytesIO(body)
            response.status, response.headers, response.length = status, Message(), remaining
            response.headers["Content-Type"] = mime
            with patch.object(f.urllib.request, "build_opener") as opener:
                opener.return_value.open.return_value = response
                with self.assertRaises(ValueError):
                    f.fetch_json(url)


if __name__ == "__main__":
    unittest.main()
