import {execFileSync} from "node:child_process";
import {devNull} from "node:os";

const paths = [
  "README.md", "index.html", "src/lib/mission-copy.json", "src/components/MissionHome.astro",
  "public/project.json", "src/styles/industrial.css", "src/lib/home-greetings.mjs",
  "src/lib/open-research.mjs", "src/i18n/home.en.json"
];

function describe(subject, body, multipleParents) {
  const prefix = /^(?:Merge (?:(?:pull request|PR) )?#(\d+)|\(#(\d+)\))\s*[:·–—-]?\s*/i;
  const suffix = /\s*\(#(\d+)\)$/;
  const match = subject.match(prefix);
  const pr = Number(match?.[1] || match?.[2] || subject.match(suffix)?.[1]) || null;
  const merge = multipleParents || Boolean(pr);
  let title = subject.replace(prefix, "");
  if (match && (!title || /^from\s/i.test(title))) title = body.trim().split("\n", 1)[0];
  title = title.replace(suffix, "").replace(/^\* /, "").replace(/[\p{Cc}\p{Bidi_Control}]/gu, "").trim();
  // Keep the repository-only book and unpublished address out of Pages, as in validate_site.py.
  if (/wirklich\.org|die[ _-]richtung|@|^co-authored-by:/i.test(title)) title = "";
  return {pr, merge, title: title.slice(0, 200) || (merge ? "Merge" : "Commit")};
}

// One build-time traversal. Historical sources are plain data and never imported.
export function readHistory(cwd = process.cwd()) {
  const git = (args, input) => execFileSync("git", [
    "--no-replace-objects", "-c", "advice.graftFileDeprecated=false", ...args
  ], {
    cwd, input, maxBuffer: 64 * 1024 * 1024,
    env: {...process.env, GIT_GRAFT_FILE: devNull, GIT_NO_LAZY_FETCH: "1", GIT_ALLOW_PROTOCOL: "file"}
  });
  if (git(["rev-parse", "--is-shallow-repository"]).toString().trim() === "true") {
    throw new Error("Timeline requires a full Git checkout (fetch-depth: 0).");
  }
  // NUL separates fields. Without -z Git quotes any newline inside a path.
  const fields = git([
    "log", "--first-parent", "--reverse", "--root", "--diff-merges=first-parent",
    "--name-only", "--no-renames", "--no-ext-diff", "--no-textconv", "--no-show-signature",
    "--format=%x00%H %ct %P%x00%s%x00%b%x00", "HEAD"
  ]).toString().split("\0");
  const rows = [];
  for (let i = 1; i < fields.length; i += 4) {
    const [sha, time, ...parents] = fields[i].split(" ");
    rows.push({
      sha, seconds: Number(time), ...describe(fields[i + 1], fields[i + 2], parents.length > 1),
      files: fields[i + 3].split("\n").filter(Boolean).length, sources: {}
    });
  }

  // Resolve all paths in one batch, then read each distinct text blob just once.
  const requests = rows.flatMap(row => paths.map(path => row.sha + ":" + path));
  const ids = git(["cat-file", "--batch-check=%(objectname) %(objecttype) %(objectsize)"],
    requests.join("\n") + "\n").toString().trimEnd().split("\n").map(line => {
    const [id, type, bytes] = line.split(" ");
    return type === "blob" && Number(bytes) <= 2 * 1024 * 1024 ? id : null;
  });
  const unique = [...new Set(ids.filter(Boolean))];
  const blobs = new Map();
  if (unique.length) {
    const data = git(["cat-file", "--batch"], unique.join("\n") + "\n");
    let offset = 0;
    for (const id of unique) {
      const end = data.indexOf(10, offset);
      const [hash, type, bytes] = data.toString("utf8", offset, end).split(" ");
      offset = end + 1 + Number(bytes);
      if (hash !== id || type !== "blob" || data[offset] !== 10) throw new Error("Invalid Git blob batch");
      blobs.set(id, data.toString("utf8", end + 1, offset));
      offset++;
    }
  }
  rows.forEach((row, i) => paths.forEach((path, j) => {
    row.sources[path] = blobs.get(ids[i * paths.length + j]) ?? "";
  }));
  return rows;
}
