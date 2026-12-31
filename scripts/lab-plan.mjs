import {runs} from "../src/lib/research-lab.mjs";
import {renderLabPlan} from "../src/lib/lab-plan.mjs";

const [id, lang = "de", ...extra] = process.argv.slice(2);
const run = runs.find(r => r.id === id?.toUpperCase());
if ((!run && id !== "new") || !["de","en"].includes(lang) || extra.length) {
  console.error("Usage: node scripts/lab-plan.mjs <R18|A10|…|new> [de|en]");
  process.exitCode = 2;
} else {
  process.stdout.write(renderLabPlan(run,lang));
}
