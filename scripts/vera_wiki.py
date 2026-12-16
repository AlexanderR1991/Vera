#!/usr/bin/env python3
"""Read one revision from a dated German Wikipedia snapshot. Network only on request."""
from __future__ import annotations

import argparse
import bz2
from collections import defaultdict
from datetime import datetime
import hashlib
from html import escape
from http.client import HTTPException
import json
from pathlib import Path
import re
import shutil
import sys
import tempfile
import urllib.parse
import urllib.request
from xml.etree import ElementTree as ET
from zipfile import BadZipFile, ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "data/wikipedia/dewiki-20261201.json"
FULL = CATALOG.with_suffix(".full.json")
DEFAULT_STORE = ROOT / "work/wikipedia"
MIB = 1024 * 1024
AGENT = "Vera-Archiv/1.0 (https://github.com/AlexanderR1991/Vera)"


def require(condition, message):
    if not condition:
        raise ValueError(message)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def locate(index_path, titles, dump_size):
    """Stream the official index once per batch. A block ends at the next distinct offset."""
    hits, pending = {}, {}
    previous = -1
    # The multistream index uses XML escaping even though it is a text file.
    # Escape only the few requested titles. Do not decode all six million rows.
    wanted = {escape(name, quote=False).replace('"', "&quot;").encode(): name for name in titles}
    with bz2.open(index_path, "rb") as index:
        for line in index:
            offset, page, title = line.rstrip(b"\n").split(b":", 2)
            offset = int(offset)
            require(0 <= offset < dump_size and offset >= previous, "Invalid Wikipedia index offset")
            if offset != previous:
                for key, page_id in pending.items():
                    hits[key] = (page_id, previous, offset)
                pending.clear()
                previous = offset
            if title in wanted:
                key = wanted[title]
                require(key not in hits and key not in pending and int(page) > 0, "Invalid or duplicate page")
                pending[key] = int(page)
    for key, page_id in pending.items():
        hits[key] = (page_id, previous, dump_size)
    missing = set(titles) - hits.keys()
    require(not missing, "Unknown title(s): " + ", ".join(sorted(missing)))
    return hits


def unpack(block, limit):
    decoder = bz2.BZ2Decompressor()
    data = decoder.decompress(block, max_length=limit + 1)
    require(decoder.eof and len(data) <= limit, "Truncated or oversized bzip2 stream")
    return data, decoder.unused_data


def extract(block, title, page_id):
    """Only parse a complete, bounded page stream. The final XML footer can be separate."""
    raw, rest = unpack(block, 64 * MIB)
    if rest:
        footer, extra = unpack(rest, 1024)
        require(not extra and footer.strip() == b"</mediawiki>", "Unexpected trailing stream")
    raw = raw.rstrip().removesuffix(b"</mediawiki>")
    require(b"<!" not in raw, "Unexpected XML declaration")
    try:
        root = ET.fromstring(b"<stream>" + raw + b"</stream>")
    except ET.ParseError as error:
        raise ValueError("Malformed Wikipedia stream") from error
    matches = [p for p in root.findall("page") if p.findtext("title") == title]
    require(len(matches) == 1, "Missing or ambiguous Wikipedia page")
    page = matches[0]
    require(page.findtext("id") == str(page_id) and page.findtext("ns") == "0",
            "Wrong page or namespace")
    require(page.find("redirect") is None, "Redirect: specify the destination article")
    revisions = page.findall("revision")
    require(len(revisions) == 1, "Expected one revision")
    rev = revisions[0]
    node = rev.find("text")
    require(rev.findtext("model") == "wikitext" and node is not None and node.text and not len(node),
            "No visible Wikitext")
    text = node.text.encode()
    require(str(len(text)) == node.get("bytes") and len(text) <= 8 * MIB, "Text size mismatch")
    # MediaWiki records the source text's SHA-1 in base 36.
    require(int(node.get("sha1", ""), 36) == int(hashlib.sha1(text).hexdigest(), 16),
            "MediaWiki text checksum mismatch")
    revision = int(rev.findtext("id", ""))
    stamp = rev.findtext("timestamp", "")
    require(revision > 0 and re.fullmatch(r"\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ", stamp),
            "Invalid revision")
    return revision, stamp, text


def request(url, **headers):
    req = urllib.request.Request(url, headers={"User-Agent": AGENT, "Accept-Encoding": "identity", **headers})
    return urllib.request.urlopen(req, timeout=90)


def range_bytes(url, start, end, size):
    require(0 <= start < end <= size and end - start <= 32 * MIB, "Invalid block bounds")
    interval = f"{start}-{end - 1}"
    with request(url, Range="bytes=" + interval) as response:
        require(response.status == 206 and response.headers.get("Content-Range") == f"bytes {interval}/{size}",
                "Server did not return the exact requested range")
        body = response.read(end - start + 1)
    require(len(body) == end - start, "Incomplete range")
    return body


def verify_file(path, spec):
    require(path.is_file() and path.stat().st_size == spec["bytes"], f"Wrong file size: {path.name}")
    algorithm = "sha256" if "sha256" in spec else "sha1"
    with path.open("rb") as stream:
        actual = hashlib.file_digest(stream, algorithm).hexdigest()
    require(actual == spec[algorithm], f"Checksum mismatch: {path.name}")


def install(path, spec, url):
    """Stream a large file into a temporary sibling. Never replace an existing snapshot."""
    if path.exists():
        verify_file(path, spec)
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=path.parent) as temp:
        part = Path(temp) / path.name
        with request(url) as response, part.open("xb") as target:
            require(response.status == 200, "Expected a complete download")
            while chunk := response.read(MIB):
                require(target.tell() + len(chunk) <= spec["bytes"], "Oversized download")
                target.write(chunk)
        verify_file(part, spec)
        publish(part, path)


def permalink(title, revision):
    return "https://de.wikipedia.org/w/index.php?" + urllib.parse.urlencode({"title": title, "oldid": revision})


def metadata(title, page_id, revision, stamp, text):
    return dict(title=title, page_id=page_id, revision=revision, timestamp=stamp,
                bytes=len(text), sha256=digest(text))


def validate(meta, text, pinned):
    require(type(meta["revision"]) is int and meta["revision"] > 0 and
            type(meta["page_id"]) is int and meta["page_id"] > 0, "Invalid reference")
    datetime.strptime(meta["timestamp"], "%Y-%m-%dT%H:%M:%SZ")
    require(meta == metadata(meta["title"], meta["page_id"], meta["revision"], meta["timestamp"], text),
            "Invalid source metadata or Wikitext hash")
    if pinned:
        require(all(pinned[k] == v for k, v in meta.items()), "Article differs from pinned revision")


def publish(part, path):
    # FAT/exFAT volumes lack hard links. Never overwrite another writer's file.
    try:
        path.hardlink_to(part)
    except FileExistsError:
        raise
    except OSError:
        with part.open("rb") as source, path.open("xb") as target:
            try:
                shutil.copyfileobj(source, target, MIB)
                target.flush()
            except BaseException:
                target.close()
                path.unlink(missing_ok=True)
                raise


def reference_hash(meta):
    return digest(json.dumps(meta, sort_keys=True, ensure_ascii=False).encode())


def write_once(path, content):
    with tempfile.TemporaryDirectory(dir=path.parent) as temp:
        part = Path(temp) / path.name
        part.write_bytes(content)
        publish(part, path)


class Volumes:
    """One exact multistream dump, divided at byte boundaries, with no recompression."""
    def __init__(self, folder, name, catalog, layout):
        self.folder, self.name, self.layout = folder, name, layout
        self.size = catalog["dump"]["bytes"]
        self.width = layout["chunk_bytes"]
        self.per_part = layout["chunks_per_part"]
        require(layout["snapshot"] == catalog["snapshot"] and
                layout["dump_bytes"] == self.size and layout["dump_sha1"] == catalog["dump"]["sha1"] and
                layout["index_sha256"] == catalog["index"]["sha256"], "Snapshot mismatch")
        require(0 < self.width <= 32 * MIB and self.per_part > 0, "Invalid chunk size")
        self.count = (self.size + self.width - 1) // self.width
        self.parts = (self.count + self.per_part - 1) // self.per_part
        require(len(layout["chunk_sha256"]) == self.count and len(layout["part_sha256"]) == self.parts,
                "Incomplete chunk table")

    def path(self, part):
        return self.folder / f"{self.name}.{part+1:03d}"

    def chunks(self, part):
        return range(part * self.per_part, min(self.count, (part + 1) * self.per_part))

    def length(self, i):
        return min(self.width, self.size - i * self.width)

    def validate(self, i, data):
        require(len(data) == self.length(i) and digest(data) == self.layout["chunk_sha256"][i],
                f"Bad chunk {i} in {self.path(i // self.per_part).name}")

    def read(self, start, end):
        require(0 <= start < end <= self.size and end - start <= 16 * MIB, "Invalid article range")
        result = bytearray()
        for i in range(start // self.width, (end - 1) // self.width + 1):
            part, offset = divmod(i, self.per_part)
            with self.path(part).open("rb") as stream:
                stream.seek(offset * self.width)
                data = stream.read(self.length(i))
            self.validate(i, data)
            base = i * self.width
            result.extend(data[max(0, start - base):end - base])
        return bytes(result)

    def check(self, url=None):
        """Verify all bytes once. Only an explicit full command may fill gaps."""
        official, complete = hashlib.sha1(), hashlib.sha256()
        for part in range(self.parts):
            path = self.path(part)
            if url and not path.exists():
                self.download(part, url)
            volume = hashlib.sha256()
            with path.open("rb") as stream:
                for i in self.chunks(part):
                    data = stream.read(self.length(i))
                    self.validate(i, data)
                    for hasher in (volume, official, complete):
                        hasher.update(data)
                require(not stream.read(1), f"Unexpected trailing bytes in {path.name}")
            require(volume.hexdigest() == self.layout["part_sha256"][part], f"Bad part {path.name}")
        require(official.hexdigest() == self.layout["dump_sha1"] and
                complete.hexdigest() == self.layout["dump_sha256"], "Full dump mismatch")

    def download(self, part, url):
        path = self.path(part)
        with tempfile.TemporaryDirectory(dir=self.folder) as temp:
            target = Path(temp) / path.name
            volume = hashlib.sha256()
            with target.open("xb") as stream:
                for i in self.chunks(part):
                    start = i * self.width
                    data = range_bytes(url, start, start + self.length(i), self.size)
                    self.validate(i, data)
                    volume.update(data)
                    stream.write(data)
            require(volume.hexdigest() == self.layout["part_sha256"][part], f"Bad part {path.name}")
            publish(target, path)


class Snapshot:
    def __init__(self, store, catalog, parts=None):
        self.catalog = catalog
        self.pins = {p["title"]: p for p in catalog["articles"]}
        self.home = store / catalog["snapshot"]
        self.pages = self.home / "pages"
        self.objects = store / "objects"
        self.base = "https://dumps.wikimedia.org/dewiki/" + catalog["snapshot"].split("-")[1] + "/"
        self.volumes = None
        if parts is not None:
            layout = json.loads(FULL.read_bytes())
            require(layout["catalog_sha256"] == digest(CATALOG.read_bytes()), "Catalog changed")
            self.volumes = Volumes(parts, self.path("dump").name, catalog, layout)

    def path(self, key):
        folder = self.volumes.folder if self.volumes else self.home
        return folder / (self.catalog["snapshot"] + "-pages-articles-multistream" +
                            ("-index.txt.bz2" if key == "index" else ".xml.bz2"))

    def obtain(self, key, online):
        path = self.path(key)
        if online:
            install(path, self.catalog[key], self.base + path.name)
        else:
            verify_file(path, self.catalog[key])
        return path

    def reference(self, title):
        return self.pages / (digest(title.encode()) + ".json")

    def read(self, title):
        meta = json.loads(self.reference(title).read_text(encoding="utf-8"))
        saved_hash = meta.pop("reference_sha256", None)
        require(saved_hash == reference_hash(meta), "Damaged article reference")
        require(meta["title"] == title and re.fullmatch("[a-f0-9]{64}", meta["sha256"]), "Bad article reference")
        path = self.objects / (meta["sha256"] + ".bz2")
        require(path.stat().st_size <= 10 * MIB, "Oversized object")
        text, rest = unpack(path.read_bytes(), 8 * MIB)
        require(not rest, "Unexpected data after article")
        validate(meta, text, self.pins.get(title))
        return meta, text

    def save(self, meta, text):
        title = meta["title"]
        validate(meta, text, self.pins.get(title))
        self.objects.mkdir(parents=True, exist_ok=True)
        self.pages.mkdir(parents=True, exist_ok=True)
        obj = self.objects / (meta["sha256"] + ".bz2")
        if not obj.exists():
            write_once(obj, bz2.compress(text))
        else:
            require(obj.stat().st_size <= 10 * MIB and unpack(obj.read_bytes(), 8 * MIB) == (text, b""),
                    "Existing archive object is damaged")
        reference = dict(meta, reference_sha256=reference_hash(meta))
        write_once(self.reference(title), json.dumps(reference, ensure_ascii=False).encode())
        self.read(title)

    def fetch(self, titles, online=True, by_revision=False):
        wanted = set(titles)
        for title in sorted(wanted):
            if self.reference(title).exists():
                self.read(title)
                wanted.remove(title)
        if not wanted:
            return
        if by_revision:
            require(online and wanted <= self.pins.keys(), "Permalink lookup needs a pinned article")
            for title in sorted(wanted):
                pin = self.pins[title]
                with request(permalink(title, pin["revision"]) + "&action=raw") as response:
                    require(response.status == 200, "Revision request failed")
                    text = response.read(pin["bytes"] + 1)
                self.save(metadata(title, pin["page_id"], pin["revision"], pin["timestamp"], text), text)
            return
        size = self.catalog["dump"]["bytes"]
        other = wanted - self.pins.keys()
        positions = locate(self.obtain("index", online and not self.volumes), other, size) if other else {}
        blocks = defaultdict(list)
        for title in sorted(wanted):
            p = self.pins.get(title)
            page, start, end = (p["page_id"], p["start"], p["end"]) if p else positions[title]
            blocks[start, end].append((title, page))
        dump = self.path("dump")
        local = not self.volumes and dump.exists()
        if local:
            verify_file(dump, self.catalog["dump"])
        require(self.volumes or local or online, "Missing local snapshot")
        for (start, end), entries in blocks.items():
            require(0 <= start < end <= size and end - start <= 16 * MIB, "Invalid block bounds")
            if self.volumes:
                block = self.volumes.read(start, end)
            elif local:
                with dump.open("rb") as file:
                    file.seek(start)
                    block = file.read(end - start)
            else:
                block = range_bytes(self.base + dump.name, start, end, size)
            for title, page in entries:
                revision, stamp, text = extract(block, title, page)
                self.save(metadata(title, page, revision, stamp, text), text)

    def check(self, starter=False):
        if self.volumes:
            self.obtain("index", False)
            self.volumes.check()
        else:
            for key in ["index", "dump"]:
                if self.path(key).exists():
                    self.obtain(key, False)
        if starter:
            for title in self.pins:
                self.read(title)
        count = 0
        for path in self.pages.glob("*.json"):
            title = json.loads(path.read_text(encoding="utf-8"))["title"]
            require(self.reference(title) == path, "Unexpected reference name")
            self.read(title)
            count += 1
        complete = bool(self.volumes) or self.path("dump").exists()
        require(count or complete, "No local articles or dump")
        return {"local_articles": count, "starter_complete": all(self.reference(t).exists() for t in self.pins),
                "dump": complete, "index": self.path("index").exists()}

    def pack(self, target):
        """Portable UTF-8 files. Only the pinned selection goes into a shareable ZIP."""
        self.check(starter=True)
        rows, sums = [], []
        with ZipFile(target, "x", ZIP_DEFLATED) as bundle:
            for title in self.pins:
                meta, text = self.read(title)
                revision = meta["revision"]
                name = f"texte/{revision}.txt"
                bundle.writestr(name, text)
                sums.append(f"{meta['sha256']}  {name}\n")
                source = escape(permalink(title, revision))
                history = escape("https://de.wikipedia.org/w/index.php?" +
                                 urllib.parse.urlencode({"title": title, "action": "history"}))
                rows.append(f'<li><a href="{name}">{escape(title)}</a><small>{meta["timestamp"][:10]} · '
                            f'<a href="{source}">Fassung {revision}</a> · '
                            f'<a href="{history}">Mitwirkende</a></small></li>')
            bundle.writestr("SHA256SUMS", "".join(sums))
            bundle.writestr("START.html", INDEX_HTML.format(snapshot=escape(self.catalog["snapshot"]),
                                                          count=len(rows), rows="\n".join(rows)))

    def restore(self, source):
        """Read only fixed file names and validate against the repository before saving."""
        with ZipFile(source) as bundle:
            for title, p in self.pins.items():
                with bundle.open(f"texte/{p['revision']}.txt") as entry:
                    text = entry.read(p["bytes"] + 1)
                meta = metadata(title, p["page_id"], p["revision"], p["timestamp"], text)
                validate(meta, text, p)
                if self.reference(title).exists():
                    self.read(title)
                else:
                    self.save(meta, text)


INDEX_HTML = """<!doctype html>
<html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Vera · Wikipedia offline</title>
<style>
*{{box-sizing:border-box}}body{{background:#101316;color:#f4f3ef;font:1rem/1.6 system-ui;margin:6vh auto;
max-width:60rem;padding:0 5vw}}h1{{font:normal clamp(2.4rem,7vw,4.5rem)/1.07 Georgia;margin:.4em 0}}
header{{color:#ff9974;letter-spacing:.1em}}a{{color:#badbea;text-underline-offset:.2em}}
ol{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(19rem,100%),1fr));gap:0 2rem;
padding:0;list-style:none;margin:2rem 0}}li{{border-top:1px solid #49515b;padding:1rem 0}}
li>a{{color:#f4f3ef;font-size:1.12rem}}small{{display:block;margin-top:.35rem;color:#c5cad1}}
a:focus-visible{{outline:2px solid #ff9974;outline-offset:3px}}p{{max-width:66ch}}
</style>
<header>VERA &nbsp; / &nbsp; {snapshot}</header>
<h1>Wikipedia offline</h1>
<p>Die {count} Titel öffnen die unveränderten Quelltexte der deutschen Wikipedia.
Die Wiki-Syntax und die Quellenverweise bleiben erhalten. Nur die Links zu Fassungen,
Mitwirkenden und Lizenz führen ins Netz.</p>
<ol>{rows}</ol>
<p>Texte der jeweils verlinkten Wikipedia-Mitwirkenden ·
<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.
Beachte zusätzliche Hinweise in der jeweiligen Fassung. Auswahl und Verzeichnis von Vera.
Die <a href="SHA256SUMS">Prüfsummen</a> beziehen sich auf die UTF-8-Dateien im Ordner texte.</p>
</html>"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--store", type=Path, default=DEFAULT_STORE)
    parser.add_argument("--parts", type=Path, help="Directory holding the index and numbered dump files")
    commands = parser.add_subparsers(dest="action", required=True)
    commands.add_parser("list", help="List pinned revisions without using the network")
    commands.add_parser("pack", help="Export the pinned selection to a new ZIP").add_argument("zip", type=Path)
    commands.add_parser("restore", help="Restore selected texts from the ZIP offline").add_argument("zip", type=Path)
    commands.add_parser("full", help="Download and verify the whole dump and index (8.39 GB)")
    commands.add_parser("check").add_argument("--starter", action="store_true")
    fetch = commands.add_parser("fetch", help="Cache exact German titles (network allowed)")
    fetch.add_argument("titles", nargs="*")
    fetch.add_argument("--starter", action="store_true")
    fetch.add_argument("--permalink", action="store_true", help="Use pinned raw article revisions")
    commands.add_parser("read", help="Read cached Wikitext or extract from local dump offline").add_argument("title")
    args = parser.parse_args()
    snap = Snapshot(args.store, json.loads(CATALOG.read_text(encoding="utf-8")), args.parts)
    if args.action == "list":
        for title, p in snap.pins.items():
            print(p["revision"], title)
    elif args.action == "pack":
        snap.pack(args.zip)
    elif args.action == "restore":
        snap.restore(args.zip)
        print(json.dumps(snap.check(starter=True)))
    elif args.action == "full":
        snap.obtain("index", True)
        if snap.volumes:
            snap.volumes.check(snap.base + snap.path("dump").name)
        else:
            snap.obtain("dump", True)
        print("Verified", snap.catalog["snapshot"])
    elif args.action == "check":
        print(json.dumps(snap.check(args.starter)))
    elif args.action == "fetch":
        if bool(args.titles) == args.starter:
            parser.error("Choose either --starter or one or more titles")
        titles = list(snap.pins) if args.starter else args.titles
        snap.fetch(titles, by_revision=args.permalink)
        for title in titles:
            print(json.dumps(snap.read(title)[0], ensure_ascii=False))
    else:
        snap.fetch([args.title], online=False)
        meta, text = snap.read(args.title)
        print(json.dumps(dict(**meta, snapshot=snap.catalog["snapshot"], pinned=args.title in snap.pins,
                              source=permalink(args.title, meta["revision"]),
                              credit="Wikipedia (de), article contributors, unchanged Wikitext",
                              license="https://creativecommons.org/licenses/by-sa/4.0/",
                              wikitext=text.decode()), ensure_ascii=False))


if __name__ == "__main__":
    try:
        main()
    except (ValueError, KeyError, TypeError, OSError, EOFError, HTTPException, BadZipFile) as error:
        sys.exit(f"Wikipedia: {error}")
