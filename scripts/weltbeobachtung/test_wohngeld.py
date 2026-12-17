"""Offline checks. All URLs are fixed and every network call is simulated."""
from email.message import Message
from http.client import IncompleteRead
import io
import json
import unittest
from unittest.mock import patch

if __package__:
    from . import wohngeld as w
else:
    import wohngeld as w


NOTICE = ("<p>15.05.2026 Wohngeld. Beim Online-Antrag, für den lediglich ein "
          "BundID-Konto über eine gültige E-Mail-Adresse notwendig ist, folgt ein Schritt.</p>")
INTRO = "<h1>Wohngeld online beantragen</h1>"
LOCAL = INTRO + "<p>Für das neue Verfahren brauchen Antragsteller ein Amt24-Servicekonto.</p>"
CURRENT = INTRO + "<p>Dafür ist ein BundID-Konto nötig.</p>"


def example(html):
    return w.observe(lambda url: NOTICE if url == w.LAND_URL else html)[0]


class Comparison(unittest.TestCase):
    def test_domain_and_scope(self):
        calls = []

        def fetch(url):
            calls.append(url)
            return NOTICE if url == w.LAND_URL else LOCAL

        rows = w.observe(fetch)
        self.assertEqual(len(w.OFFICIAL_URLS), 14)
        self.assertEqual(calls, [w.LAND_URL, *(url for _, url in w.PAGES)])
        self.assertEqual([r["id"] for r in rows], [f"sn-{i:02}" for i in range(13)])
        self.assertEqual({r["reference"] for r in rows}, {w.LAND_URL})
        self.assertEqual({r["status"] for r in rows}, {"review"})
        self.assertTrue(all(r["finding"] and r["finding_en"] for r in rows))

    def test_positive_requirements(self):
        self.assertEqual(example(LOCAL)["reason"], "amt24_required")
        self.assertEqual(example(CURRENT)["status"], "aligned")
        for phrase in ("Wer einen Wohngeldantrag online stellen möchte, benötigt ein persönliches Amt24-Servicekonto.",
                       "Um das Verfahren zu nutzen, benötigen Sie lediglich ein Amt 24 ‑ Service­konto."):
            self.assertEqual(example(INTRO + "<p>" + phrase + "</p>")["status"], "review")
        self.assertEqual(example(INTRO + "<p>Für die Nutzung des Onlinedienstes benötigen Sie "
                                 "ein Konto bei Bund<b>ID</b>.</p>")["status"], "aligned")

    def test_loss_of_reference_prevents_source_reads(self):
        for failure in (TimeoutError("secret"), IncompleteRead(b"secret"), ValueError("secret")):
            with patch.object(w, "fetch_html", side_effect=failure) as fetch:
                rows = w.observe()
                fetch.assert_called_once_with(w.LAND_URL)
                self.assertEqual({r["status"] for r in rows}, {"blocked"})
                self.assertEqual({r["reason"] for r in rows}, {"reference_unavailable"})
                self.assertNotIn("secret", json.dumps(rows))

    def test_dated_reference_must_still_support_comparison(self):
        for text in ("", "Wohngeld und BundID", NOTICE.replace("15.05.2026", "anderer Tag"),
                     NOTICE.replace("notwendig", "nicht notwendig"), NOTICE + " Amt24-Servicekonto",
                     NOTICE + " Zurückgezogen.", NOTICE + " Korrektur", NOTICE + " BundID"):
            with patch.object(w, "fetch_html", return_value=text) as fetch:
                rows = w.observe()
                fetch.assert_called_once_with(w.LAND_URL)
            self.assertEqual({r["reason"] for r in rows}, {"reference_unclear"})

    def test_individual_failure_and_hostile_text_never_escape(self):
        def fetch(url):
            if url == w.LAND_URL:
                return NOTICE
            if url == w.PAGES[0][1]:
                raise OSError("personal information")
            return CURRENT + "<div>personal information ::warning::</div>"

        rows = w.observe(fetch)
        self.assertEqual(rows[0]["reason"], "source_unavailable")
        self.assertEqual(rows[1]["status"], "aligned")
        self.assertNotIn("personal information", json.dumps(rows))
        self.assertNotIn("::warning", json.dumps(rows))

    def test_no_inference_from_generic_or_mixed_names(self):
        self.assertEqual(example(INTRO + "Amt24. Servicekonto anlegen.")["reason"], "name_absent")
        self.assertEqual(example(LOCAL + CURRENT)["reason"], "names_mixed")
        self.assertEqual(example(LOCAL + LOCAL)["reason"], "context_unclear")
        self.assertEqual(example("Seite nicht erreichbar")["reason"], "scope_unclear")

    def test_negation_history_and_unrelated_services(self):
        for html in (INTRO + "Sie brauchen kein Amt24-Servicekonto.", INTRO + "BundID war bisher nötig.",
                     LOCAL.replace("brauchen", "brauchen nicht"), LOCAL + " Das gilt nicht mehr.",
                     CURRENT + " Korrektur der vorstehenden Angabe.", "Früher galt. " + LOCAL,
                     LOCAL.replace("Wohngeld online beantragen", "Wohngeld. Bauantrag online"),
                     INTRO + "Amt24-Servicekonto einrichten", CURRENT.replace("nötig", "nicht nötig")):
            self.assertEqual(example(html)["status"], "unclear", html)

    def test_no_hidden_or_injected_labels(self):
        for body in ("<div hidden><div>BundID</div></div>", "<i aria-hidden='true'>BundID</i>",
                     "<nav>BundID</nav>", "<script>BundID</script>", "<style>BundID</style>",
                     "<p style='display: none'>BundID</p>", "<!-- BundID -->", "<a href='/BundID'>Link</a>"):
            self.assertEqual(example(LOCAL + body)["status"], "review")


class Response(io.BytesIO):
    def __init__(self, data=b"body", status=200, mime="text/html", url=w.LAND_URL):
        super().__init__(data)
        self.headers = Message()
        self.headers["Content-Type"] = mime
        self.status = status
        self.url = url

    def geturl(self):
        return self.url


class Transport(unittest.TestCase):
    def test_no_arbitrary_destinations_or_redirect(self):
        with patch.object(w.urllib.request, "build_opener") as client:
            for url in ("http://example.org/", "https://example.org/", w.LAND_URL + "?extra"):
                with self.assertRaises(ValueError):
                    w.fetch_html(url)
            for url in ("http://example.org", "https://foo@example.org/"):
                with self.assertRaises(ValueError):
                    w.fetch_html(url, allowed_urls={url})
            client.assert_not_called()
        self.assertIsNone(w._NoRedirect().redirect_request(None, None, 301, "", {}, w.LAND_URL))

    def test_one_get_with_timeout_and_regional_charset(self):
        html = '<meta charset="ISO-8859-15">Meißen'
        with patch.object(w.urllib.request, "build_opener") as client:
            send = client.return_value.open
            send.return_value = Response(html.encode("iso-8859-15"))
            self.assertEqual(w.fetch_html(w.LAND_URL), html)
            self.assertIsInstance(client.call_args.args[0], w._NoRedirect)
            send.assert_called_once()
            request = send.call_args.args[0]
            self.assertEqual(request.get_method(), "GET")
            self.assertEqual(request.full_url, w.LAND_URL)
            self.assertEqual(send.call_args.kwargs["timeout"], 12)
            self.assertIsNone(request.get_header("Authorization"))
            self.assertIsNone(request.get_header("Cookie"))

    def test_fail_closed_on_invalid_or_incomplete_responses(self):
        truncated = Response()
        truncated.headers["Content-Length"] = "33"
        compressed = Response()
        compressed.headers["Content-Encoding"] = "gzip"
        with patch.object(w, "LIMIT", 4), patch.object(w.urllib.request, "build_opener") as client:
            for response in (Response(status=206), Response(status=403), Response(mime="application/json"),
                             Response(url="https://example.org/"), Response(b""), Response(b"12345"),
                             Response(mime="text/html; charset=unknown"), truncated, compressed):
                client.return_value.open.return_value = response
                with self.assertRaises(ValueError):
                    w.fetch_html(w.LAND_URL)


if __name__ == "__main__":
    unittest.main()
