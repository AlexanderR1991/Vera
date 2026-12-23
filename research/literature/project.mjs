import {readFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {fileURLToPath} from "node:url";
import {mentions, veraStream} from "./graph.mjs";

const root = new URL("../../",import.meta.url);
const read = file => readFileSync(new URL(file,root),"utf8");
const here = path => readFileSync(new URL(path,import.meta.url),"utf8");

export function project(scan=false) {
  const snapshot = here("works.jsonl").trim().split("\n").map(line=>JSON.parse(line));
  const passages = JSON.parse(here("passages.json"));
  const stream = veraStream(JSON.parse(read("public/research/stream.json")).items);
  const files = scan ? execFileSync("git",["ls-files","-z","--","docs","public/papers",
    "research","data/archive/records","public/knowledge","public/research","src/components","src/lib"],
    {cwd:fileURLToPath(root),encoding:"utf8"}).split("\0").filter(p=>
      /\.(md|html|astro|json)$/.test(p) && !p.startsWith("research/literature/") &&
      p!=="public/research/stream.json" && !/[#?%]/.test(p))
    : JSON.parse(here("project-files.json"));
  const docs = files.map(p=>[p,mentions(read(p))]).filter(([,refs])=>refs.length);
  return {rows:[...snapshot,...stream],passages,docs};
}
