import {runs} from "../../../lib/research-lab.mjs";
import {planKey, renderLabPlan} from "../../../lib/lab-plan.mjs";

export function getStaticPaths() {
  return runs.flatMap(run => ["de","en"].map(lang => ({
    params: {plan: planKey(run, lang)},
    props: {run, lang}
  })));
}

export function GET({props: {run, lang}}) {
  return new Response(renderLabPlan(run, lang), {headers: {"Content-Type":"text/plain; charset=utf-8"}});
}
