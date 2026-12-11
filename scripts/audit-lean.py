#!/usr/bin/env python3
"""Run the declared Lean theorem audit and reject missing or extra axioms.

This checks proof dependencies, not whether a formal statement accurately
models a social claim. Lean's pinned toolchain must be available on PATH.
"""

from pathlib import Path
import re
import subprocess
import sys

ALLOWED_AXIOMS = frozenset({"propext", "Classical.choice", "Quot.sound"})
REPORT = re.compile(
    r"^'([^']+)' (?:depends on axioms: \[([^\]]*)\]|does not depend on any axioms)\s*$",
    re.MULTILINE,
)


def audit_errors(output, expected):
    reports = {}
    errors = []
    for name, dependencies in REPORT.findall(output):
        if name in reports:
            errors.append(f"Duplicate audit report: {name}")
        reports[name] = {item.strip() for item in dependencies.split(",") if item.strip()}
    if not expected:
        errors.append("No theorem audit declarations found")
    for name in sorted(expected):
        if name not in reports:
            errors.append(f"Missing audit report: {name}")
            continue
        unexpected = reports[name] - ALLOWED_AXIOMS
        if unexpected:
            errors.append(f"{name} depends on unapproved axioms: {', '.join(sorted(unexpected))}")
    for name in sorted(set(reports) - expected):
        errors.append(f"Unexpected audit report: {name}")
    return errors


def main():
    root = Path(__file__).resolve().parents[1]
    lean_dir = root / "research" / "lean"
    source = (lean_dir / "Audit.lean").read_text(encoding="utf-8")
    expected = set(re.findall(r"^#print axioms\s+(\S+)\s*$", source, re.MULTILINE))
    result = subprocess.run(
        ["lake", "env", "lean", "Audit.lean"], cwd=lean_dir,
        text=True, capture_output=True, check=False,
    )
    sys.stdout.write(result.stdout)
    sys.stderr.write(result.stderr)
    if result.returncode:
        return result.returncode
    errors = audit_errors(result.stdout, expected)
    if errors:
        print("\n".join(errors), file=sys.stderr)
        return 1
    print(f"Axiom audit passed for {len(expected)} declared theorems; standard axioms only.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
