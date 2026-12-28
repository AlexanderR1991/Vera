import {assignment,pickCard} from "../lib/research-start.mjs";

export function mountResearchStart(root) {
  const {language, cases, labUrl, feedbackUrl} = root.dataset;
  const cards = JSON.parse(cases);
  if (!cards.length) return;
  const find = selector => root.querySelector(selector);
  const t = (de,en) => language === "en" ? en : de;
  const field = find("#quick-text"), panel = find("#quick-review");
  const expand = find("[data-expand]"), status = find("[data-status]");
  const run = find("[data-run]"), next = find("[data-next]");
  let card;

  function reveal(open) {
    panel.hidden = !open;
    expand.setAttribute("aria-expanded",String(open));
    expand.textContent = open ? t("Weniger","Less") : t("Mehr","More");
  }
  function choose(preferred) {
    card = cards.find(c=>c.id===preferred) ?? pickCard(cards,card);
    const task = assignment(card,language,labUrl,feedbackUrl);
    field.value = task.prompt;
    find("[data-id]").textContent = card.id;
    find("[data-background]").href = task.link;
    find("[data-chats]").hidden = true;
    status.textContent = "";
  }
  run.addEventListener("click",async () => {
    if (run.disabled) return;
    run.disabled = next.disabled = true;
    try {
      await navigator.clipboard.writeText(field.value);
      status.textContent = t("Kopiert. Jetzt im KI-Chat einfügen und senden. Das Ergebnis bleibt im Chat.",
        "Copied. Paste into your AI chat and send. The result stays in the chat.");
    } catch {
      reveal(true);
      field.focus();
      field.select();
      status.textContent = t("Text markiert. Bitte kopieren, im KI-Chat einfügen und senden.",
        "Text selected. Copy it, paste into your AI chat and send.");
    } finally {
      find("[data-chats]").hidden = false;
      run.disabled = next.disabled = false;
    }
  });
  next.addEventListener("click",() => {
    choose();
    status.textContent = t("Neue Aufgabe bereit. Mit „Forsche“ kopieren.","New task ready. Select “Research” to copy.");
    run.focus();
  });
  expand.addEventListener("click",() => reveal(panel.hidden));
  const pinned=typeof location==="undefined" ? null : new URLSearchParams(location.search).get("frage");
  choose(pinned);
  if (pinned===card.id && location.hash==="#forsche") reveal(true);
  next.hidden = cards.length < 2;
  find("[data-plain]").hidden = true;
  find("[data-controls]").hidden = false;
}
