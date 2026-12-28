import {readFile, mkdir, writeFile} from "node:fs/promises";
import {join} from "node:path";
import project from "../public/project.json" with {type:"json"};

const base = new URL(project.website).pathname.replace(/\/?$/, "/");
import {buildSiteSearchIndex, extractMainText} from "../src/lib/site-search-index.mjs";

const dist = process.argv.includes("--dist");
const output = dist ? "dist" : "public";
for (const lang of ["de", "en"]) {
  const index = buildSiteSearchIndex(lang);
  if (dist) {
    for (const item of index.entries.filter(entry => entry.type === "page")) {
      const [path, fragment] = item.href.slice(base.length).split("#");
      try {
        const html = await readFile(join("dist", path, "index.html"), "utf8");
        // An explicitly indexed subsection has its own title, description and
        // terms. Giving it the full page would also match unrelated exercises.
        if (fragment) {
          if (!/^[a-z0-9-]+$/.test(fragment) ||
              !new RegExp(`<(?:section|article|details)\\b[^>]*\\sid=["']${fragment}["']`, "i").test(html)) {
            throw new Error("Missing indexed section " + item.href);
          }
          continue;
        }
        const pageText = extractMainText(html);
        item.search += " " + pageText;
        if (pageText) item.description = pageText.slice(0, 210);
      } catch (error) {
        if (error.code !== "ENOENT") throw error;
        throw new Error("Indexed page is not in the built site: " + path);
      }
    }
  }
  await mkdir(join(output, "search"), {recursive:true});
  await writeFile(join(output, "search", lang + ".json"), JSON.stringify(index), "utf8");
  console.log("Search index " + lang + ": " + index.entries.length + " entries (" + output + ")");
}
