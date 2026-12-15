import test from "node:test";
import assert from "node:assert/strict";
import {releaseRace, startingLead, maxLead} from "../src/lib/release-race.mjs";
import {firstAnswer} from "../src/lib/first-answer.mjs";
import {buildSiteSearchIndex} from "../src/lib/site-search-index.mjs";
import {forumSourcePath} from "../src/lib/forum-places.mjs";

test("the published example matches VeraMath.ReleaseRace.example_three", () => {
  assert.equal(startingLead, 3);
  assert.deepEqual(releaseRace(startingLead).cells, [[[4,4], [-1,5]], [[5,-1], [0,0]]]);
  for (const bad of [NaN, Infinity, -1, maxLead+1, 1.5, "3", null]) {
    assert.throws(() => releaseRace(bad), RangeError);
  }
});

test("every slider position agrees with the unilateral advantage and tie cases in Lean", () => {
  for (let v=0; v<=maxLead; v++) {
    const {cells, advantage, stable} = releaseRace(v);
    assert.deepEqual(cells, [[[4,4], [2-v,2+v]], [[2+v,2-v], [0,0]]]);
    assert.equal(advantage, v-2);
    for (const other of [0,1]) {
      assert.equal(cells[1][other][0] - cells[0][other][0], advantage);
      assert.equal(cells[other][1][1] - cells[other][0][1], advantage);
    }
    assert.deepEqual(stable, [[v<=2, v===2], [v===2, v>=2]]);
  }
});

test("the headline, search and objection all point to the article in the selected language", () => {
  for (const [lang, text] of [["de","Zwingt uns KI zum Frieden?"], ["en","Will AI force us to make peace?"]]) {
    const path = "/Vera/"+lang+"/weltnews-ki-frieden/";
    assert.equal(firstAnswer(text, lang).href, path);
    assert.equal(forumSourcePath(lang, "weltnews-ki-frieden", "gegenprobe"), path+"#gegenprobe");
    assert.ok(buildSiteSearchIndex(lang).entries.some(item => item.href === path+"#modell" && item.search.includes("G20")));
  }
  assert.equal(firstAnswer("Zwingt uns KI zum Frieden? Noch eine Frage.", "de").kind, "unknown");
});
