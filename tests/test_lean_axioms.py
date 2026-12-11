"""The publication gate must fail closed for absent or admitted proofs."""

import importlib.util
from pathlib import Path
import unittest

spec = importlib.util.spec_from_file_location(
    "lean_axiom_audit", Path(__file__).resolve().parents[1] / "scripts" / "audit-lean.py"
)
audit = importlib.util.module_from_spec(spec)
spec.loader.exec_module(audit)


class LeanAxiomAuditTests(unittest.TestCase):
    def test_accepts_empty_and_standard_dependencies(self):
        text = "'Vera.a' does not depend on any axioms\n'Vera.b' depends on axioms: [propext, Quot.sound]\n"
        self.assertEqual(audit.audit_errors(text, {"Vera.a", "Vera.b"}), [])

    def test_rejects_placeholder_custom_and_native_dependencies(self):
        for axiom in ("sorryAx", "EverythingIsTrue", "Lean.ofReduceBool"):
            with self.subTest(axiom=axiom):
                errors = audit.audit_errors(f"'Vera.a' depends on axioms: [{axiom}]\n", {"Vera.a"})
                self.assertTrue(any("unapproved" in error for error in errors))

    def test_rejects_missing_empty_unexpected_and_duplicate_reports(self):
        valid = "'Vera.a' does not depend on any axioms\n"
        for output, expected in (("", {"Vera.a"}), ("", set()),
                                 (valid, {"Vera.b"}), (valid + valid, {"Vera.a"})):
            with self.subTest(output=output, expected=expected):
                self.assertTrue(audit.audit_errors(output, expected))


if __name__ == "__main__":
    unittest.main()
