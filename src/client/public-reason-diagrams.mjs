import {climateScores, selectAvailableCandidate} from '../lib/public-reason-diagrams.mjs';

export function mountPublicReasonDiagram(root) {
  if (root.dataset.diagramReady === 'true') return;
  const type = root.dataset.publicReasonDiagram;
  if (type !== 'climate' && type !== 'ai-choice') return;
  const de = root.dataset.lang === 'de';
  const number = new Intl.NumberFormat(de ? 'de-DE' : 'en-GB', {maximumFractionDigits: 2});
  const controls = root.querySelector('[data-diagram-controls]');
  const interactive = root.querySelector('[data-diagram-interactive]');
  const fallback = root.querySelector('[data-diagram-fallback]');
  if (!controls || !interactive || !fallback) return;

  if (type === 'climate') {
    const update = weight => {
      const state = climateScores(weight);
      for (const id of ['A', 'B']) {
        root.querySelector(`[data-climate-score="${id}"]`).textContent = number.format(state[id]);
        root.querySelector(`[data-climate-bar="${id}"]`).style.width = `${state[id] * 10}%`;
      }
      root.querySelector('[data-climate-weight]').textContent = `${state.weight} % / ${state.affordabilityWeight} %`;
      const outcome = state.leader === 'tie'
        ? (de ? 'Gleicher Rang bei dieser Gewichtung.' : 'Equal rank under this weighting.')
        : (de ? `Plan ${state.leader} liegt bei dieser Gewichtung vorn.` : `Plan ${state.leader} ranks first under this weighting.`);
      root.querySelector('[data-climate-result]').textContent = `${outcome} A: ${number.format(state.A)}; B: ${number.format(state.B)}.`;
    };
    for (const input of controls.querySelectorAll('input[type="radio"]')) {
      input.addEventListener('change', () => { if (input.checked) update(Number(input.value)); });
    }
    update(50);
  } else {
    const list = root.querySelector('[data-candidate-list]');
    const outside = root.querySelector('[data-candidate-outside]');
    const extra = root.querySelector('[data-candidate-card="C"]');
    const add = controls.querySelector('[data-candidate-add]');
    const reset = controls.querySelector('[data-candidate-reset]');
    if (!list || !outside || !extra || !add || !reset) return;
    const update = include => {
      const state = selectAvailableCandidate(include);
      (include ? list : outside).append(extra);
      outside.hidden = include;
      for (const card of root.querySelectorAll('[data-candidate-card]')) {
        const selected = card.dataset.candidateCard === state.selected.id;
        card.toggleAttribute('data-selected', selected);
        card.querySelector('[data-choice-mark]').hidden = !selected;
      }
      root.querySelector('[data-candidate-selected]').textContent = de
        ? `Auswahl: ${state.selected.id} · Kosten ${state.selected.cost}. ${state.candidates.length} geeignete Möglichkeiten in der Liste.`
        : `Selected: ${state.selected.id} · cost ${state.selected.cost}. ${state.candidates.length} eligible options on the list.`;
      add.disabled = include;
      reset.disabled = !include;
      root.dataset.candidateIncluded = String(include);
    };
    add.addEventListener('click', () => update(true));
    reset.addEventListener('click', () => update(false));
    update(false);
  }
  controls.hidden = false;
  interactive.hidden = false;
  fallback.hidden = true;
  root.dataset.diagramReady = 'true';
}
