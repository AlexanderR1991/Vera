"""Exercise the built desktop with local Chromium, without a test dependency."""
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import mimetypes
import shutil
import subprocess
from tempfile import TemporaryDirectory
from threading import Thread
from urllib.parse import unquote, urlsplit

from validate_site import DIST, SITE

PREFIX = urlsplit(SITE).path
HARNESS = r"""<!doctype html><meta charset="utf-8">
<body data-result="pending">
<iframe data-home width="1366" height="850" src="de/"></iframe>
<iframe data-home width="320" height="700" src="de/"></iframe>
<iframe data-home width="390" height="810" src="en/"></iframe>
<iframe width="1366" height="850" src="de/vera-os/"></iframe>
<iframe width="390" height="810" src="en/vera-os/"></iframe>
<iframe width="320" height="700" src="de/vera-os/"></iframe>
<iframe data-orbit-test width="320" height="740" src="de/repository/#orbit-3"></iframe>
<iframe data-orbit-test width="1366" height="850" src="en/repository/#learn-0"></iframe>
<iframe data-lab-test="index" width="320" height="700" src="de/open-source-forschung/?ansicht=history#forschungsmotor"></iframe>
<iframe data-lab-test="machine" width="1366" height="850" src="en/open-source-forschung/#sonnenfenster"></iframe>
<iframe data-lab-test="task" width="390" height="800" src="de/open-source-forschung/?frage=q.regenwaage#forsche"></iframe>
<iframe data-lab-test="exhibit" width="390" height="810" src="en/open-source-forschung/archaeologie/#amt-1457"></iframe>
<iframe data-lab-test="exhibit" width="1366" height="850" src="de/open-source-forschung/archaeologie/"></iframe>
<iframe data-lab-test="exhibit" width="320" height="730" src="de/open-source-forschung/archaeologie/"></iframe>
<iframe data-lab-test="legacy" width="390" height="810" src="de/open-source-forschung/#run-r19"></iframe>
<script>
window.onload=async()=>{
  const results=[];
  try {
    for(const frame of document.querySelectorAll("iframe")){
      const doc=frame.contentDocument, w=frame.contentWindow;
      const one=q=>doc.querySelector(q), click=q=>one(q).click();
      const all=q=>[...doc.querySelectorAll(q)];
      const check=(v,name)=>{if(!v) throw Error(frame.width+" "+name)};
      if(frame.hasAttribute("data-home") || frame.dataset.labTest==="index"){
        const start=one("#forsche"), q=selector=>start.querySelector(selector);
        check(start && all("#forsche").length===1 && q("[data-run]").offsetHeight>=44,"quick start");
        check(start.scrollWidth<=start.clientWidth+1 && q("#quick-review").hidden,"small quick start");
        q("[data-expand]").click();
        const field=q("#quick-text"), first=field.value;
        check(!q("#quick-review").hidden && first.includes(q("[data-id]").textContent),"inspect assignment");
        check(first.includes(doc.documentElement.lang==="de"?"KI-Entwurf":"AI draft"),"localized task");
        check(start.scrollWidth<=start.clientWidth+1 && q("[data-chats]").hidden,"preview fits");
        q("[data-next]").click();
        check(field.value!==first && q("[data-background]").href.includes("?frage="+q("[data-id]").textContent+"#forschungsmotor"),"new case link");
        q("[data-expand]").click();
        check(q("#quick-review").hidden,"close preview");
      }
      if(frame.hasAttribute("data-orbit-test")){
        const orbit=one("#orbit-3"), core=one("[data-learning-value]");
        const active=()=>one("#orbit-3 [data-note]:not([hidden])");
        check(orbit && !orbit.hidden && active().id==="learn-0","research deep link");
        check(all("[data-mode-pick]").length===4 && all("#orbit-3 [data-node]").length===8,"four views and eight stops");
        const nav=one(".orch-modes");
        check(nav.scrollWidth<=nav.clientWidth+1,"tab width");
        click("#orbit-3 [data-play]");
        check(one("#orbit-3 [data-play]").getAttribute("aria-pressed")==="true","research tour starts");
        for(let i=0;i<8;i++){
          click('#orbit-3 [data-node="'+i+'"]');
          check(active().id==="learn-"+i && core.textContent===active().dataset.count,"count and stop agree");
          check(one('#orbit-3 [data-node="'+i+'"]').getAttribute("aria-current")==="true","selected stop");
          check(active().querySelector(".orch-join").pathname.endsWith("/open-source-forschung/"),"link to lab");
          check(doc.documentElement.scrollWidth<=doc.documentElement.clientWidth+1,"orbit width at "+i);
        }
        check(one("#orbit-3 [data-play]").getAttribute("aria-pressed")==="false","manual choice pauses tour");
        click("#orbit-3 [data-next]");
        check(active().id==="learn-0","cycle returns to start");
        click("#learn-0 summary");
        check(all("#learn-0 li").length>=5,"lab summary");
        click('#orbit-3 [data-node="4"]');
        click("#learn-4 summary");
        check(all("#learn-4 .orch-ledger a").length>=4,"model witnesses");
        click('[data-mode-pick][href="#orbit-1"]');
        check(!one("#orbit-1").hidden && one("#job-0 .orch-report"),"dated report");
        click('[data-mode-pick][href="#orbit-0"]');
        click('#orbit-0 [data-node="4"]');
        click('#stage-4 a[href="#orbit-3"]');
        check(!orbit.hidden && active().id==="learn-0","handoff to research");
        results.push(frame.width+"px research orbit");
        continue;
      }
      if(frame.hasAttribute("data-lab-test")){
        const mode=frame.dataset.labTest;
        if(mode==="index" || mode==="machine"){
          const sun=mode==="machine", id=sun?"sonnenfenster":"regenwaage";
          const card=one("#"+id), get=q=>card.querySelector(q);
          if(sun)check(card.open,"open machine by hash");
          else get("summary").click();
          get(".vp-method").open=true;
          check(card.open && !get("[data-panel]").hidden && get("[data-done]").hidden,"manual entry only");
          const slider=get("[data-slider]");
          slider.value=sun?"15":"3";
          slider.dispatchEvent(new w.Event("input"));
          check(get("[data-reading]").textContent===(sun?"85":"85 ml"),"change one assumption");
          get("[data-packet]").value=sun?"1":"820";
          get("[data-start]").click();
          check(!get("[data-stop]").hidden,"stop available");
          get("[data-stop]").click();
          check(get("[data-done]").hidden && !get("[data-start]").hidden,"abort without partial result");
          get("[data-start]").click();
          for(let i=0;i<30 && get("[data-done]").hidden;i++)await new Promise(resolve=>setTimeout(resolve,40));
          check(!get("[data-done]").hidden,"complete packet");
          const packet=JSON.parse(get("[data-report]").value);
          check(packet.id===id && (sun?packet.losses===3:packet.best.jam===254),"replay machine packet");
          check(card.scrollWidth<=card.clientWidth+1,"machine width");
          get("summary").click();
        }
        if(mode==="task"){
          check(!one("#quick-review").hidden && one("#quick-text").value.includes("q.regenwaage"),"pinned research task");
        }else if(mode==="machine"){
          const select=one(".lab-filters select");
          select.value=one("#sonnenfenster").dataset.grade;
          select.dispatchEvent(new w.Event("change"));
          check(!one("#sonnenfenster").hidden,"machine grade filter");
        }else if(mode==="index"){
          check(all("a[data-lab-topic]").length===7 && !one("details[data-lab-topic]"),"seven topic links");
          click(".lab-options > summary");
          const search=one(".lab-search input");
          search.value="R19";
          search.dispatchEvent(new w.Event("input"));
          const hits=all("a[data-lab-topic]:not([hidden])");
          check(hits.length===1 && hits[0].id==="lab-klima","filter linked topics");
          click(".lab-reset");
          check(all("a[data-lab-topic]:not([hidden])").length===7,"clear lab search");
          const engine=one("#forschungsmotor .v-engine");
          check(engine.open && one(".v-engine [data-mode]").value==="history","journal from research orbit");
          check(engine.open && all(".ve-kit").length>=3 && all(".ve-card").length>0,"research engine mounted");
          const selection=one(".v-engine [data-mode]"), query=one(".v-engine [data-find]");
          selection.value="all";
          query.value="q.zwei-tausche";
          query.dispatchEvent(new w.Event("input"));
          check(all(".ve-card").length===1,"exact follow-up search");
          click(".ve-card > summary");
          one(".ve-card").dispatchEvent(new w.Event("toggle"));
          check(all(".ve-card .ve-log").length>=3 && one(".ve-card textarea"),"research history and notes");
          check(engine.scrollWidth<=engine.clientWidth+1,"research engine width");
        }else if(mode==="legacy"){
          check(w.location.pathname.endsWith("/klima/") && w.location.hash==="#run-r19"
            && one("#run-r19 .lab-info").open,"R19 forwarded and open");
        }else{
          const exhibit=one("[data-arch]");
          check(one("#venus") && all("#venus img").length===10 && !one("[data-places]").hidden,"Venus plates");
          one("[data-places] button:last-child").click();
          one("#vx-alpha .vx-dots button").click();
          check(one("#vx-maxwell").hidden && !one("#vx-alpha").hidden &&
                one("#vx-alpha [data-reading]").textContent.startsWith("1 / 9") &&
                one("#vx-alpha [data-window]").getAttribute("transform")==="translate(0 0)","Alpha upper left");
          one("[data-places] button").click();
          check(all("#vx-maxwell .void").length===4 && !one("#vx-maxwell").hidden,"Maxwell coverage");
          check(exhibit.dataset.ready==="1" && all(".lab-run").length===1 && one("#run-r24"),"one numbered archaeology run");
          check(one("#human-computer h2").textContent==="The Human Computer","study title");
          check(!one("#giza,#hancock,#welt,#nilatlas,#fraktale"),"archived exhibits absent");
          if(w.location.hash==="#amt-1457")check(one("#amt-1457").open,"tomb direct link");
          const swap=one("#hc-swap"), period=one("#hc-period");
          const number=sel=>Number(one(sel).textContent.replace(",","."));
          check(number("[data-volume]")===52.25 && number("[data-barley]")===5,"first ledger");
          click("[data-correct]");
          check(number("[data-volume]")===52.25 && !number("[data-barley]"),"correct allocation");
          period.value="III";
          period.dispatchEvent(new w.Event("change"));
          check(number("[data-volume]")===63.25 && number("[data-barley]")===9,"second ledger");
          swap.value="7";
          swap.dispatchEvent(new w.Event("input"));
          check(number("[data-flour]")===1.75 && number("[data-barley]")===1.75,"quarter measures");
          check(all("#sternprobe > .thc-books tbody tr").length===4,"fixed star pairings");
          const fits=all("#datierung tbody tr");
          check(fits.length===2 && fits[0].cells[1].textContent==="2407" && fits[1].cells[1].textContent==="2503",
            "different northern shaft measurements");
          check(one("#lesarten").textContent.includes("njwt"),"pyramid town reading");
          for(const d of all("#human-computer details"))d.open=true;
          check(one("#pair-klima a").href.endsWith("/klima/#querfrage"),"topic bridge");
          check(exhibit.scrollWidth<=exhibit.clientWidth+1,"open study width");
        }
        results.push(frame.width+"px "+mode);
        continue;
      }
      if(frame.hasAttribute("data-home")){
        const inside=one("a.inside-link");
        check(inside && inside.href===new URL("repository/#orbit-3",doc.URL).href,"home button opens research tab");
        const labLink=one("a.home-research");
        check(labLink && labLink.href===new URL("open-source-forschung/",doc.URL).href
          && !one(".home-research a") && labLink.scrollWidth<=labLink.clientWidth+1,"one direct lab link");
        const strip=one("[data-unity-strip]");
        check(strip.offsetHeight>=44 && strip.offsetHeight<=94,"narrow homepage strip");
        check(strip.scrollWidth<=strip.clientWidth+2 && !one("[data-space]"),"strip fits");
        check(one("[data-unity-strip] a").href===new URL("vera-os/",doc.URL).href,"trial destination");
        continue;
      }
      check(one("[data-unity][data-vu-ready]"),"unity mounted");
      check(!one("#vorschau").open && !one("#entwicklung").open,"short first view");
      const total=()=>one("[data-vu-total]").textContent;
      const chosen=()=>one('[data-vu-option][aria-current="true"]').dataset.vuOption;
      const missing=()=>doc.querySelectorAll("[data-vu-row][data-missing]").length;
      check(total()==="5 / 5" && chosen()==="7" && !missing(),"first match");
      click('[data-vu-rule="one"]');
      check(total()==="3 / 5" && chosen()==="2" && missing()===2,"one interface");
      check(one("[data-vu-current]").textContent===one('[data-vu-rule="one"] span').textContent,"table rule");
      check(one('[data-vu-line="4"][data-missing]') && one('[data-vu-arc="0"][data-missing]'),"broken paths");
      click('[data-vu-rule="many"]');
      click('[data-vu-pick="3"]');
      check(total()==="4 / 5" && missing()===1 && one('[data-vu-row="2"][data-missing]'),"other stays open");
      click(".vu-math > summary");
      check(one(".vu-math").open && chosen()==="5" && one('[data-vu-option="7"] td').textContent==="4 / 5","live proof");
      for(const q of [".vu-wrap",".vu-choice",".vu-decision",".vu-math",".vu-network"]){
        check(one(q).scrollWidth<=one(q).clientWidth+2,q+" overflow");
      }
      for(const i of [0,2]){
        click('[data-vu-pick="'+i+'"]');
        check(total()==="5 / 5" && chosen()==="5" && !missing(),"fewest desktops");
      }
      if(frame.width==="320"){
        click('[data-vu-rule="one"]');
        doc.documentElement.style.fontSize="20px";
        for(const row of doc.querySelectorAll("[data-vu-row]")){
          check(row.scrollHeight<=row.clientHeight+1,"profile height at larger font");
        }
        check(one(".vu-wrap").scrollWidth<=one(".vu-wrap").clientWidth+2,"trial at larger font");
        doc.documentElement.style.removeProperty("font-size");
        click('[data-vu-rule="many"]');
      }
      click('[data-vu-pick="1"]');
      click(".vu-math > summary");
      click("#vorschau > summary");
      click("#entwicklung > summary");
      check(one(".vs-ready"),"workspace mounted");
      const room=one("[data-space]");
      const get=q=>room.querySelector(q);
      const touch=q=>get(q).click();
      const notes=()=>room.querySelectorAll("[data-slot]:not([hidden])").length;
      check(room.dataset.mode==="time" && !get("[data-flow]").hidden,"product first");
      check(get("[data-formula]").textContent==="25 + 55 = 80 min","live calculation");
      check(get("[data-tasks]").children.length===5&&get("[data-strip]").children.length===2,"timeline");
      const fits=q=>get(q).scrollWidth<=get(q).clientWidth+2;
      for(const q of [".vf-screen",".vf-main",".vf-card",".vf-dock",".vf-method"])check(fits(q),q+" overflow");
      touch("[data-propose]");
      check(get("[data-amount]").textContent==="30"&&get("[data-strip]").children.length===3,"next meaningful change");
      touch("[data-revert]");
      check(get("[data-amount]").textContent==="25","undo time");
      touch('[data-view="lens"]');
      check(get("[data-mean]").textContent==="16"&&get("[data-median]").textContent==="15","note statistics");
      touch("[data-low]");
      check(get("[data-value]").textContent==="5","inspect minimum");
      check(get("[data-comparison]").textContent==="5 − 16 ≈ -11","live distance to mean");
      check(get(".vf-about-data").offsetWidth>0&&!get("[data-formula]").offsetWidth,"data explanation");
      touch("[data-high]");
      check(get("[data-value]").textContent==="30","inspect maximum");
      for(const q of [".vf-data",".vf-chart",".vf-stats"])check(fits(q),q+" overflow");
      touch('[data-view="pins"]');
      check(!get(".vs-stage").hidden,"alternate pinboard");
      check(notes()===5 && room.querySelectorAll("[data-chosen]").length===2,"example");
      check(get("[data-result]").textContent.includes("25 min"),"time allocation");
      for(const q of [".vs-head",".vs-bottom",".vs-stage",".vs-centre",".vs-tools"]){
        const el=get(q);
        check(el.scrollWidth<=el.clientWidth+2,q+" overflow");
      }
      check(get(".vs-earth").getBoundingClientRect().width>55,"visual pin");
      const scrub=get("[data-scrub]");
      const adjust=value=>{scrub.value=value;scrub.dispatchEvent(new w.Event("input"));};
      adjust(5);
      check(get("[data-budget]").textContent==="5" && get('[data-slot="4"]').hasAttribute("data-chosen"),"minute input");
      adjust(25);
      touch('[data-slot="1"] [data-pin]');
      check(room.hasAttribute("data-short")&&get("[data-begin]").disabled,"required 30 minutes");
      touch('[data-delta="5"]');
      check(!room.hasAttribute("data-short")&&get("[data-budget]").textContent==="30","update plan");
      const now=w.Date.now;
      let moment=100000;
      w.Date.now=()=>moment;
      touch("[data-begin]");
      check(get(".vs-paper").open && get("[data-left]").textContent==="30:00","focus starts");
      moment+=93000;
      touch("[data-pause]");
      check(get("[data-left]").textContent==="28:27","elapsed focus time");
      moment+=60000;
      touch("[data-close]");
      check(get("[data-result]").textContent.includes("29 min"),"paused note rounds up");
      touch('[data-slot="1"] [data-edit]');
      touch("[data-here]");
      check(get("[data-left]").textContent==="28:27" && !get(".vs-form aside").offsetWidth,"resume in place");
      touch("[data-close]");
      w.Date.now=now;
      touch("[data-reason]");
      check(get(".vs-read").open && get("[data-list]").children.length===5,"explanation");
      get(".vs-read").close();
      touch("[data-switch]");
      check(!notes(),"separate personal space");
      touch("[data-new]");
      get("[data-title]").value="Test <em>note</em>";
      get("[data-body]").value="Stored as text";
      get("[data-duration]").value=12;
      touch("[data-close]");
      check(notes()===1 && !get(".vs-name em") && get(".vs-name").textContent.includes("<em>"),"new plain note");
      check(get("[data-formula]").textContent==="12 + 0 = 12 min","personal calculation");
      touch('[data-view="lens"]');
      check(get("[data-mean]").textContent==="12","personal data isolated");
      touch('[data-view="pins"]');
      touch("[data-immersive]");
      check(one(".vs-theatre").open,"large space");
      touch('[data-slot="0"] [data-edit]');
      check(get("[data-body]").value==="Stored as text","reopen");
      touch("[data-here]");
      check(get("[data-left]").textContent==="12:00","independent note clock");
      touch("[data-finish]");
      check(get("[data-begin]").disabled,"completion");
      touch("[data-immersive]");
      touch("[data-switch]");
      check(notes()===5 && !one(".vs-theatre").open,"back to example");
      click(".window-edition > summary");
      check(one(".desk-ready"),"mount");
      check(one(".vdesk-sky").naturalWidth===1920,"wallpaper");
      check(one('meta[property="og:image"]').content.endsWith("/images/vera-humanity.png"),"link preview");
      const inside=(a,b)=>a.left>=b.left-1 && a.right<=b.right+1 && a.top>=b.top-1 && a.bottom<=b.bottom+1;
      const bounds=q=>one(q).getBoundingClientRect();
      check(one(".humanity-sky img").naturalWidth===1983,"opening image");
      check(inside(bounds(".humanity-star"),bounds(".humanity-sky")),"central star");
      for(const q of [".humanity-type",".humanity-action",".vdesk-angle",".assembly-grid"]) {
        const el=one(q);
        check(el.scrollWidth<=el.clientWidth+1,q+" horizontal overflow");
      }
      for(const id of ["01","02","03","04"]){
        const selector='[data-stage="'+id+'"]';
        click(selector+" summary");
        check(one(selector).open && w.getComputedStyle(one('[data-plate="'+id+'"]')).color!==
          w.getComputedStyle(one(".assembly svg")).color,"blueprint "+id);
      }
      for(const angle of [0,37,73]){
        click('.vdesk-angle [data-tilt="'+angle+'"]');
        const src=one(".vdesk-sky").src;
        check(src.endsWith("vera-eclipse-"+angle+".png") && one("[data-wallpaper]").href===src &&
          one("[data-plate-download]").href===src,"camera angle and download "+angle);
      }
      const screen=bounds(".vdesk-frame");
      check(inside(bounds(".vdesk-dock"),screen),"dock bounds");
      function active(id){
        const win=one("[data-top][data-window]");
        check(win && !win.hidden && win.dataset.window===id,id+" active");
        check(inside(win.getBoundingClientRect(),screen),id+" bounds");
        const body=win.querySelector(".vdesk-body");
        check(body.scrollWidth<=body.clientWidth+1,id+" horizontal overflow");
      }
      active("vera");
      check(inside(bounds("[data-open=orbit]"),screen),"first action");
      check(inside(bounds("[data-open=settings]"),screen),"settings action");
      check(inside(bounds("[data-expand]"),screen),"expand action");
      click("[data-open=orbit]");
      active("orbit");
      click('[data-path="37"]');
      check(!one('[data-route-view="37"]').hidden,"orbit");
      click("[data-app=files]");
      active("files");
      one("#desk-note").value="Vera";
      click("[data-file=profile]");
      check(one("[data-profile]").textContent.includes("plasma"),"profile");
      click("[data-app=terminal]");
      active("terminal");
      one("#desk-command").value="37";
      one("[data-prompt]").requestSubmit();
      check(one("[data-output]").textContent.includes("reached=1200 cycles=1"),"terminal");
      click("[data-top] [data-action=max]");
      check(one("[data-top]").hasAttribute("data-full"),"maximise");
      click("[data-top] [data-action=min]");
      active("files");
      click("[data-file=note]");
      check(one("#desk-note").value==="Vera","preserve note after minimising terminal");
      click("[data-app=settings]");
      active("settings");
      click("[data-colour=nova]");
      check(w.getComputedStyle(one(".vdesk-sky")).filter!=="none","colour");
      click('.vdesk-settings [data-tilt="37"]');
      check(one(".vdesk-sky").src.endsWith("vera-eclipse-37.png"),"settings angle");
      click("[data-light]");
      if(+frame.width>800){
        click("[data-side]");
        check(bounds(".vdesk-dock").height>bounds(".vdesk-dock").width,"side dock");
      }
      click("[data-restore]");
      check(one(".vdesk-sky").src.endsWith("vera-eclipse-73.png"),"default angle");
      active("vera");
      check(one("#desk-note").value==="Vera","preserve note");
      click("[data-expand]");
      check(one(".vdesk-shell dialog").open,"large view");
      click("[data-collapse]");
      check(!one(".vdesk-shell dialog").open,"exit");
      click('[data-world="2"] summary');
      check(w.getComputedStyle(one('[data-piece="2"] use')).opacity==="1" &&
        Number(w.getComputedStyle(one('[data-piece="1"] use')).opacity)<.3,"thread highlight");
      results.push(frame.width+"px "+doc.documentElement.lang);
    }
    document.body.dataset.result="ok";
  }catch(e){results.push(String(e));document.body.dataset.result="failed"}
  document.body.textContent=results.join(" / ");
};
</script>"""


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def do_GET(self):
        path = unquote(urlsplit(self.path).path)
        if not path.startswith(PREFIX):
            return self.send_error(404)
        if path == PREFIX:
            data, kind = HARNESS.encode(), "text/html"
        else:
            file = (DIST / path[len(PREFIX):]).resolve()
            if file.is_dir():
                file = (file / "index.html").resolve()
            if not file.is_relative_to(DIST.resolve()) or not file.is_file():
                return self.send_error(404)
            data = file.read_bytes()
            kind = mimetypes.guess_type(file)[0] or "application/octet-stream"
        self.send_response(200)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Content-Security-Policy", "default-src 'self' data:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'")
        self.end_headers()
        self.wfile.write(data)


def check_desktop():
    chrome = shutil.which("google-chrome") or shutil.which("chromium")
    if not chrome:
        print("Desktop browser test skipped, Chrome not installed")
        return
    with TemporaryDirectory() as profile, ThreadingHTTPServer(("127.0.0.1", 0), Handler) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            url = f"http://127.0.0.1:{server.server_port}{PREFIX}"
            result = subprocess.run([chrome, "--headless", "--no-first-run",
                "--disable-background-networking", "--disable-extensions",
                "--user-data-dir="+profile, "--virtual-time-budget=7000", "--dump-dom", url],
                timeout=45, capture_output=True, text=True,
                env={k:os.environ[k] for k in ("PATH","HOME","LANG","TMPDIR") if k in os.environ})
        finally:
            server.shutdown()
        if result.returncode or 'data-result="ok"' not in result.stdout:
            raise RuntimeError("Desktop browser test failed "+result.stdout[:350]+" "+result.stderr[-500:])
        print("Desktop browser test OK · machine packets, stop, sliders DE 320px / EN 1366px, pinned prompt DE 390px · research orbit DE 320px / EN 1366px, journal deep link, lab links 320px, legacy redirect, archaeology DE 320/1366px and EN 390px, Human Computer accounts, title evidence and four shafts · DE 1366px / EN 390px / DE 320px · narrow home strip, unity, enlarged type, missing profile, coverage table, desktop timeline, data analysis, undo, spatial room, required time, focus, editable notes, Humanity, blueprint, angles, downloads, dock, windows, orbit, files, console, themes, dialog, thread")


if __name__ == "__main__":
    check_desktop()
