"""Exercise home, research and project links with local Chromium, without a test dependency."""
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
        const strip=one("[data-singularity]");
        check(one("[data-singularity] h2").textContent==="Singularity","Linux project name");
        check(strip.offsetHeight>=44 && strip.offsetHeight<=94,"narrow homepage strip");
        check(strip.scrollWidth<=strip.clientWidth+2 && !one("[data-space]"),"strip fits");
        const language=doc.documentElement.lang==="en"?"?lang=en":"";
        check(one("[data-singularity] a").href==="https://alexanderr1991.github.io/Singularity/"+language,"playground");
        check(one("[data-singularity] a:last-child").href==="https://github.com/AlexanderR1991/Singularity","repository");
        results.push(frame.width+"px "+doc.documentElement.lang);
      }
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
        print("Desktop browser test OK · machine packets, stop, sliders DE 320px / EN 1366px, pinned prompt DE 390px · research orbit DE 320px / EN 1366px, journal deep link, lab links 320px, legacy redirect, archaeology DE 320/1366px and EN 390px, Human Computer accounts, title evidence and four shafts · DE 1366px / EN 390px / DE 320px · narrow Singularity strip and repository link")


if __name__ == "__main__":
    check_desktop()
