import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {access} from "node:fs/promises";
import test from "node:test";
import collection from "../public/knowledge/art-works.v1.json" with {type:"json"};
import {artInquiry, artSubmission, artWorksheet} from "../src/lib/art-inquiry.mjs";

test("a catalog worksheet leaves the reader's source and passage open", () => {
  const work = {...collection.works[0], sources: ["A", "B"].map(id => ({
    label: {de: "Fassung " + id, en: "Version " + id},
    url: "https://example.org/" + id
  }))};
  for (const [lang, prompt] of [
    ["de", "Meine Quelle, Fassung und genaue Stelle …"],
    ["en", "Source, version and exact part I used …"]
  ]) {
    const lines = artWorksheet(lang, work).split("\n");
    assert.ok(lines.includes(prompt));
    for (const source of work.sources) {
      assert.ok(lines.includes(source.label[lang] + " — " + source.url));
    }
  }
});

test("works have unique anchors, localized inquiry fields and public source links", async () => {
  assert.equal(collection.schema_version, 1);
  assert.equal(collection.reading_status, "editorial_draft");
  assert.ok(collection.works.length);
  const ids = new Set();
  for (const work of collection.works) {
    assert.match(work.id, /^art-\d{2,}$/);
    assert.ok(!ids.has(work.id), "duplicate work ID " + work.id);
    ids.add(work.id);
    for (const lang of ["de", "en"]) {
      for (const key of ["title", "credit", ...Object.keys(artInquiry[lang].fields)]) {
        assert.ok(work[key]?.[lang]?.trim(), [work.id, key, lang].join("/"));
      }
      assert.ok(work.sources.length && work.sources.every(source => source.label[lang]?.trim()));
    }
    for (const source of work.sources) assert.equal(new URL(source.url).protocol, "https:");
    if (work.image) {
      assert.ok(work.image.credit && work.image.alt.de && work.image.alt.en);
      assert.ok(work.image.width > 0 && work.image.height > 0);
      await access(new URL("../public/" + work.image.path, import.meta.url));
    }
  }
});

test("a catalog image credit leaves the contributor's proposed use open", () => {
  const work = {...collection.works[0], image: {credit: "Studio Example · 2042"}};
  for (const [lang, credit, use] of [
    ["de", "Bildnachweis aus dem Katalog", "Geplante Nutzung und Rechtehinweis"],
    ["en", "Image credit from the catalog", "Proposed use and rights information"]
  ]) {
    const lines = artWorksheet(lang, work).split("\n");
    assert.ok(lines.includes(credit + " — " + work.image.credit));
    assert.ok(lines.includes(use + " — …"));
    for (const other of [undefined, {...work, image: undefined}]) {
      const blank = artWorksheet(lang, other).split("\n");
      assert.ok(blank.includes(use + " — …"));
      assert.ok(!blank.some(line => line.startsWith(credit + " — ")));
    }
  }
});

test("a new or existing work produces a reviewable worksheet in either language", () => {
  for (const lang of ["de", "en"]) {
    const empty = artWorksheet(lang);
    assert.ok(empty.includes(artInquiry[lang].proposal));
    assert.ok(empty.includes(artSubmission));
    for (const work of collection.works) {
      const worksheet = artWorksheet(lang, work);
      for (const field of ["title", "observation", "reading", "counterreading", "transfer", "test"]) {
        assert.ok(worksheet.includes(work[field][lang]));
      }
      for (const source of work.sources) assert.ok(worksheet.includes(source.url));
      assert.ok(worksheet.includes(artInquiry[lang].draft));
    }
  }
});

test("the CLI distinguishes an omitted work ID from an empty argument", () => {
  const script = fileURLToPath(new URL("../scripts/vera-kunst.mjs", import.meta.url));
  for (const lang of ["de", "en"]) {
    const omitted = spawnSync(process.execPath, [script, lang], {encoding: "utf8"});
    assert.equal(omitted.status, 0);
    assert.ok(omitted.stdout.includes(artInquiry[lang].proposal));

    const empty = spawnSync(process.execPath, [script, lang, ""], {encoding: "utf8"});
    assert.equal(empty.status, 2);
    assert.equal(empty.stdout, "");
    assert.match(empty.stderr, /art-ID/);
  }
});
