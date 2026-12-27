import {profile, desktops, match, restart, clock, checkCase, cases, change, transitions, bootState} from "../lib/vera-os.mjs";

export function mount(root) {
  const de = document.documentElement.lang === "de";
  const t = (a,b) => de ? a : b;
  const number = n => n.toLocaleString(de?"de-DE":"en-GB");
  const $ = sel => root.querySelector(sel);
  const all = sel => [...root.querySelectorAll(sel)];
  const set = (sel,value) => { $(sel).textContent = value; };
  const pressed = (el,on) => el.setAttribute("aria-pressed", String(on));

  // Keep the text, shape and accessible state together when selecting a figure.
  for (const [control,pictures] of [["stride",["globe","route"]],["number",["ratio"]]]) {
    const group = all("[data-"+control+"]");
    for (const button of group) button.onclick = () => {
      group.forEach(b => pressed(b,b === button));
      for (const key of pictures) for (const el of all("[data-"+key+"]"))
        el.hidden = el.dataset[key] !== button.dataset[control];
    };
  }
  $("[data-print]").onclick = () => window.print();

  function configure() {
    const host = $("#os-host").value, desktop = $("#os-desktop").value;
    const tool = $("#os-tool").value, ai = $("#os-ai").checked;
    $("#os-desktop-label").hidden = host !== "vera";
    set("#os-toml", profile(host,desktop,tool,ai));
    const action = host === "vera" ?
      desktop + t(" als Systemabbild. Hardware ungeprüft."," system image. Hardware untested.") :
      t("Desktop, Bootloader und Host-Pakete bleiben erhalten. Adapter ungeprüft.",
        "Preserve the desktop, bootloader and host packages. Adapter untested.");
    const extra = tool === "none" ? "" : tool === "vm" ?
      t(" Gast und Virtualisierung prüfen."," Check guest and virtualisation support.") :
      t(" Toolbx teilt dein Heimverzeichnis."," Toolbx shares your home directory.");
    set("#os-plan", action+extra+(ai?t(" Lokales Modell erforderlich."," A local model would be required."):""));
  }
  $("#profil").addEventListener("change", configure);
  configure();
  $("[data-download]").onclick = () => {
    const url = URL.createObjectURL(new Blob([$("#os-toml").textContent],{type:"text/plain;charset=utf-8"}));
    const a = document.createElement("a");
    a.href = url;
    a.download = "vera.toml";
    root.append(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
  };

  let masks = [5,6,3];
  const names = mask => desktops.filter((_,i)=>mask & (1<<i)).join(", ");
  function matrix() {
    for (const b of all("[data-row]")) {
      const row = +b.dataset.row, on = Boolean(masks[row] & (1<<+b.dataset.bit));
      pressed(b,on);
      b.textContent = on ? t("Ja","Yes") : row === 2 ? t("Offen","Open") : t("Nein","No");
    }
    const {confirmed,pending,pairwise} = match(...masks);
    set("#os-match",confirmed ? "F = { "+names(confirmed)+" }" : "F = ∅");
    const result = pending ? t("Test fehlt für ","Test pending for ")+names(pending)+"." :
      confirmed ? t("Diese Auswahl erfüllt alle drei Bedingungen.","This selection meets all three conditions.") :
      t("Deine Wahl und das Projekt haben keine gemeinsame Option.","Your choices and the project have no option in common.");
    set("#os-reason",(pairwise && !confirmed ? t("Nur paarweise vereinbar. ","Only pairwise compatible. "):"")+result);
  }
  for (const b of all("[data-row]")) {
    b.disabled = false;
    b.onclick = () => { masks[+b.dataset.row] ^= 1<<+b.dataset.bit; matrix(); };
  }
  $("[data-reset]").onclick = () => { masks=[5,6,3]; matrix(); };
  matrix();

  let mask=511;
  const end=$("#os-end"), limit=$("#os-limit"), protect=$("#os-protect"), hard=$("#os-hard");
  function schedule() {
    const r=+end.value, d=+limit.value, p=protect.checked, q=hard.checked;
    for (const field of [end,limit]) {
      const value=clock(+field.value);
      set('output[for="'+field.id+'"]',value);
      field.setAttribute("aria-valuetext",value);
    }
    const {valid,best}=restart(r,d,p,q,mask);
    for (const b of all("[data-case]")) {
      const index=+b.dataset.case;
      pressed(b, mask===511 && r===6 && d===4 && p===(index>0) && q===(index===2));
    }
    for (const b of all("[data-hour]")) {
      const h=+b.dataset.hour, active=Boolean(mask & (1<<h));
      const status=!active ? "off" : best.includes(h) ? "best" : valid.includes(h) ? "later" : "blocked";
      b.dataset.status=status;
      pressed(b,active);
      b.querySelector("small").textContent = {
        best:t("Wahl","Pick"),off:t("aus","off"),blocked:t("gesperrt","blocked"),later:t("später","later")
      }[status];
    }
    set("#os-choice", best.length ? best.map(clock).join(t(" oder "," or ")) : t("Kein Neustart","No restart"));
    const reasons = best.map(h=>clock(h)+" · "+(h<r?t("unterbricht Blender","interrupts Blender"):t("Auftrag fertig","job finished"))+
      (h>d?t(" · nach der Wunschfrist"," · after preferred deadline"):""));
    if (!best.length) {
      if (!mask) reasons.push(t("Aktiviere mindestens eine Zeit.","Enable at least one time."));
      if (p && q && r>d) reasons.push(t("Geschützt bis ","Protected until ")+clock(r)+t(", Frist schon um ",", deadline at ")+clock(d)+".");
      else if (mask) reasons.push(t("Keine aktive Stunde erfüllt alle Regeln.","No active hour meets all constraints."));
    }
    set("#os-why",reasons.join(" / "));
  }
  for (const b of all("[data-hour]")) {
    b.disabled=false;
    b.onclick=()=>{ mask ^= 1<<+b.dataset.hour; schedule(); };
  }
  for (const b of all("[data-case]")) b.onclick=()=>{
    end.value="6"; limit.value="4"; mask=511;
    protect.checked=+b.dataset.case>0; hard.checked=+b.dataset.case===2;
    schedule();
  };
  $("#neustart").addEventListener("input",schedule);
  schedule();
  const test=$("[data-test]");
  test.onclick=()=>{
    test.disabled=true;
    const totals=[0,0,0];
    let i=0;
    function chunk() {
      try {
        const stop=Math.min(cases,i+4096);
        for (;i<stop;i++) totals[checkCase(i)]++;
        set("#os-report",number(i)+" / "+number(cases));
        if (i<cases) { requestAnimationFrame(chunk); return; }
        set("#os-report",number(i)+t(" Übereinstimmungen. Fälle mit 0, 1, 2 Lösungen jeweils "," matches. Counts with 0, 1, 2 solutions respectively ")+totals.map(number).join(" / "));
      } catch {
        set("#os-report", t("Abweichung bei Eingabe ","Mismatch for input ")+i);
      }
      test.disabled=false;
    }
    chunk();
  };

  const labels={
    stage:t("B vorbereiten","Stage B"), boot:t("B starten","Boot B"), fail:t("Fehlstart testen","Simulate failure"),
    save:t("Datei speichern","Save file"), revert:t("A vormerken","Select A"), reboot:t("A starten","Boot A"),
    rescue:t("A im Bootmenü wählen","Start A from boot menu")
  };
  const messages={
    a:t("A läuft. B kann vorbereitet werden.","A is running. B can be staged."),
    ready:t("B ist bereit. A läuft weiter.","B is ready. A is still running."),
    failed:t("B startet nicht. A bleibt im Bootmenü verfügbar.","B failed. A is still in the boot menu."),
    b:t("Speichere eine neue Fassung unter B und kehre zu A zurück.","Save a new version on B and return to A."),
    pending:t("Erst ein Neustart aktiviert A.","A takes effect on restart."),
    done:t("A läuft wieder. Die letzte Dateifassung bleibt erhalten.","A is back. The latest file version remains.")
  };
  let state={phase:"a",file:17};
  function renderBoot(focus=false) {
    const {phase,file}=state, [now,next]=bootState[phase];
    set("#os-now",now); set("#os-next",next); set("#os-version","v"+file);
    set("#os-msg",messages[phase]+" · v"+file);
    const buttons=Object.keys(transitions[phase]).map(action=>{
      const b=document.createElement("button");
      b.type="button"; b.textContent=labels[action];
      b.onclick=()=>{state=change(state,action); renderBoot(true);};
      return b;
    });
    $("#os-actions").replaceChildren(...buttons);
    if (focus) (buttons[0] ?? $("#os-again")).focus({preventScroll:true});
  }
  $("#os-again").onclick=()=>{state={phase:"a",file:17}; renderBoot(true);};
  renderBoot();
  root.classList.add("ready");
}
