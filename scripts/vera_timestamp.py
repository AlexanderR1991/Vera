#!/usr/bin/env python3
"""Timestamp one SHA256SUMS file with FreeTSA, or verify its receipt offline (Python 3.11+, OpenSSL 3)."""
import argparse
import base64
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import re
import subprocess
import tempfile
import time
from urllib.request import Request, urlopen

# SHA-256 of cacert.pem as published on https://www.freetsa.org/index_en.php (2026-12-16).
ROOT_SHA256 = "2151b61137ffa86bf664691ba67e7da0b19f98c758e3d228d5d8ebf27e044438"
FORMAT = "vera-freetsa-rfc3161-v1"
PARTS = ("request.der", "response.der", "cacert.pem", "root.crl")
LIMIT = 256 * 1024


def openssl(*args):
    return subprocess.run(["openssl", *args], capture_output=True, check=True).stdout


def load(url, data=None):
    req = Request(url, data, {"Content-Type": "application/timestamp-query"} if data else {})
    with urlopen(req, timeout=60) as response:
        payload = response.read(LIMIT + 1)
        if response.status != 200 or not payload or len(payload) > LIMIT:
            raise ValueError("Invalid response")
        return payload


def check_root(root):
    if hashlib.sha256(root).hexdigest() != ROOT_SHA256:
        raise ValueError("Unexpected FreeTSA trust anchor")


def issue(digest):
    root = load("https://freetsa.org/files/cacert.pem")
    check_root(root)
    crl = load("https://www.freetsa.org/crl/root_ca.crl")
    request = openssl("ts", "-query", "-digest", digest, "-sha256", "-cert")
    reply = load("https://freetsa.org/tsr", request)
    return dict(zip(PARTS, (request, reply, root, crl)))


def encode(parts):
    document = {key: base64.b64encode(parts[key]).decode("ascii") for key in PARTS}
    return json.dumps({"format": FORMAT, **document}, indent=2) + "\n"


def decode(proof):
    if proof.stat().st_size > 2 * LIMIT:
        raise ValueError("Oversized proof")
    document = json.loads(proof.read_bytes())
    if document.pop("format") != FORMAT or set(document) != set(PARTS):
        raise ValueError("Unknown receipt format")
    return {key: base64.b64decode(document[key], validate=True) for key in PARTS}


def verify(parts, digest):
    check_root(parts["cacert.pem"])
    with tempfile.TemporaryDirectory() as work:
        query, reply, trust, crl = [Path(work) / name for name in PARTS]
        for path in (query, reply, crl):
            path.write_bytes(parts[path.name])
        # Normalize the signed CRL so it cannot inject another CA into the trust store.
        trust.write_bytes(parts["cacert.pem"] + b"\n" + openssl("crl", "-in", crl, "-outform", "PEM"))
        # Parse only the signed token, never the outer status message.
        token = Path(work) / "token.p7"
        token.write_bytes(openssl("ts", "-reply", "-in", reply, "-token_out"))
        raw = openssl("ts", "-reply", "-in", token, "-token_in", "-text")
        info = raw.decode("utf-8", "replace").replace("\r\n", "\n")
        sent = openssl("ts", "-query", "-in", query, "-text").replace(b"\r\n", b"\n")
        if not re.search(rb"^Nonce: 0x[0-9a-fA-F]+$", sent, flags=re.MULTILINE):
            raise ValueError("Missing request nonce")
        found = re.search(r"^Time stamp: (.+) GMT$", info, flags=re.MULTILINE)
        if not found or "\nHash Algorithm: sha256\n" not in info:
            raise ValueError("Expected RFC 3161 SHA-256 timestamp")
        stamp = found[1]
        pattern = "%b %d %H:%M:%S" + (".%f" if "." in stamp else "") + " %Y"
        when = datetime.strptime(stamp, pattern).replace(tzinfo=timezone.utc)
        common = ("ts", "-verify", "-in", reply, "-CAfile", trust, "-crl_check",
                  "-attime", str(int(when.timestamp())))
        openssl(*common, "-queryfile", query)  # includes the original nonce
        openssl(*common, "-digest", digest)    # recomputed from the actual file
        return when


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["stamp", "verify"])
    parser.add_argument("file", type=Path)
    parser.add_argument("proof", type=Path)
    args = parser.parse_args()
    with args.file.open("rb") as source:
        digest = hashlib.file_digest(source, "sha256").hexdigest()
    new = args.action == "stamp"
    if new and args.proof.exists():
        raise FileExistsError(args.proof)
    started = time.time()
    parts = issue(digest) if new else decode(args.proof)
    when = verify(parts, digest)
    if new:
        if not started - 300 <= when.timestamp() <= time.time() + 300:
            raise ValueError("Timestamp differs from the local clock by more than five minutes")
        with args.proof.open("x", encoding="ascii", newline="\n") as out:
            out.write(encode(parts))
    print("RFC 3161 OK", when.isoformat(), digest)


if __name__ == "__main__":
    try:
        main()
    except subprocess.CalledProcessError as error:
        raise SystemExit(error.stderr.decode("utf-8", "replace").strip())
    except (OSError, ValueError, KeyError, TypeError) as error:
        raise SystemExit(f"Verification failed: {error}")
