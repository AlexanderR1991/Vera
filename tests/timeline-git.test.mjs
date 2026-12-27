import test from "node:test";
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {mkdtempSync, rmSync, writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {readHistory} from "../src/lib/timeline-git.mjs";
import {makeTimeline} from "../src/lib/timeline.mjs";

test("the timeline follows first parents, even through merges and unnamed revisions", t => {
  const cwd = mkdtempSync(join(tmpdir(), "vera-history-"));
  t.after(() => rmSync(cwd, {recursive: true, force: true}));
  const git = (...args) => execFileSync("git", [
    "-c", "user.name=Test", "-c", "user.email=test@example.invalid", "-c", "commit.gpgSign=false",
    "-c", "core.autocrlf=false", ...args
  ], {cwd, encoding: "utf8"}).trim();
  git("init", "--quiet", "-b", "main");
  const commit = (title, files = {}) => {
    for (const [file, text] of Object.entries(files)) writeFileSync(join(cwd, file), text);
    git("add", ".");
    git("commit", "--allow-empty", "-m", title);
    return git("rev-parse", "HEAD");
  };
  const root = commit("Ursprung", {"README.md": "Überzeugung 🤍\n"});
  git("switch", "-q", "-c", "side");
  commit("Off main", {"index.html": "<h1>Wirklich?</h1>", "a b": "text"});
  git("switch", "-q", "main");
  const next = commit("Text (#4)", {"README.md": "Anders\n"});
  git("merge", "--no-ff", "side", "-m", "Merge pull request #7 from example/side", "-m", "Zwei Dateien\n\nDetails");
  const merged = git("rev-parse", "HEAD");
  const latest = commit("Merge #9: Kleine Änderung");
  const log = readHistory(cwd);
  assert.deepEqual(log.map(r => r.sha), [root, next, merged, latest]);
  assert.deepEqual(log.map(r => r.files), [1, 1, 2, 0]);
  assert.deepEqual(log.map(r => r.pr), [null, 4, 7, 9]);
  assert.deepEqual(log.map(r => r.merge), [false, true, true, true]);
  assert.deepEqual(log.map(r => r.title), ["Ursprung", "Text", "Zwei Dateien", "Kleine Änderung"]);
  assert.equal(log[0].sources["README.md"], "Überzeugung 🤍\n");
  assert.equal(log[1].sources["index.html"], "");
  assert.equal(log[2].sources["index.html"], "<h1>Wirklich?</h1>");
  assert.equal(log[3].sources["README.md"], "Anders\n");
  assert.equal(log[3].seconds, Number(git("show", "-s", "--format=%ct")));
});

test("the archive keeps real revisions, deduplicates covers and never executes historical source", () => {
  const first = {"README.md":"# Ursprung\nEine Frage.\n\nPrivate appendix."};
  const html = {"index.html":'<h1>Wo<br>beginnt <em>Wissen?</em></h1><p class="lead">Hier.</p>'};
  const page = {
    ...html,
    "public/project.json":JSON.stringify({name:"Vera"}),
    "src/lib/mission-copy.json":JSON.stringify({
      de:{opening:{greetingLead:"Hi, ich bin", request:"Hilf mit."}},
      en:{opening:{greetingLead:"Hi, I’m", request:"Help out."}}
    }),
    "src/components/MissionHome.astro":'<Aperture/><p class="home-algorithm">Knowledge mining</p>',
    "src/lib/home-greetings.mjs":'throw Error(); export const fixedGreetingLanguage = "en";'
  };
  const history = [first, html, html, page].map((sources, sha) => ({sources,sha}));
  const {rows,covers} = makeTimeline(history, "de");
  assert.deepEqual(rows.map(r => r.cover), [0,1,1,2]);
  assert.deepEqual(rows.map(r => r.sha), [0,1,2,3]);
  assert.equal(covers[0].lead, "Eine Frage.");
  assert.equal(covers[1].title, "Wo beginnt");
  assert.equal(covers[1].accent, "Wissen?");
  assert.equal(covers[2].title, "Hi, I’m Vera.");
  assert.equal(covers[2].lead, "Hilf mit.");
  assert.equal(covers[2].kind, "iris");
  assert.equal(makeTimeline(history, "en").covers[2].lead, "Help out.");
  assert.doesNotMatch(JSON.stringify({rows,covers}), /Private appendix|throw Error/);
});
