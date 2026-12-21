"""Real title-menu screenshots and interaction checks (no external requests)."""
import json, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path("docs/verification/v1009")
out.mkdir(parents=True,exist_ok=True)
url="http://127.0.0.1:8077/"
cases=[("desktop",1280,720),("portrait",390,844),("narrow",360,780),("short-landscape",844,390)]
names={"adventure":"sel","continue":"resume","practice":"simScr","records":"statView","library":"lib","ai":"aiSel","community":"onlScr"}
results=[]
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path=shutil.which("google-chrome") or shutil.which("google-chrome-stable"),args=["--no-sandbox"])
    for label,width,height in cases:
        for saved in ([False,True] if label in ("desktop","portrait") else [True]):
            page=browser.new_page(viewport={"width":width,"height":height},locale="ja",service_workers="block",reduced_motion="reduce")
            page.route("**/*",lambda r:r.continue_() if r.request.url.startswith(url) else r.abort())
            page.add_init_script("localStorage.setItem('hyakusou',JSON.stringify({name:'検証用',share:false,tutDone:1}));"+("localStorage.setItem('hyakusou_run',JSON.stringify({ch:'war',floor:7}));" if saved else ""))
            errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
            page.goto(url+"?nointro&lite",wait_until="domcontentloaded")
            page.wait_for_selector(".ttl .tlogo",timeout=35000)
            page.wait_for_selector("#boot",state="hidden",timeout=35000)
            page.wait_for_selector(".ttl .tm-btn[data-title-action=ai]:visible")
            page.evaluate("()=>document.fonts.ready")
            page.wait_for_timeout(300)
            tag=label+("-saved" if saved else "-new")
            page.screenshot(path=str(out/(tag+".png")),animations="disabled")
            rows=page.evaluate("""()=>[...document.querySelectorAll('.ttl button.tm-btn')].filter(b=>b.getClientRects().length&&getComputedStyle(b).display!=='none').map(b=>{const r=b.getBoundingClientRect(),l=b.querySelector('.tm-label');return {id:b.dataset.titleAction,label:l.textContent,handler:b.getAttribute('onclick'),x:r.x,y:r.y,w:r.width,h:r.height,labelWidth:l.clientWidth,scrollWidth:l.scrollWidth,hit:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')===b}})""")
            viewport=page.evaluate("()=>({w:visualViewport.width,h:visualViewport.height,scale:visualViewport.scale,layoutWidth:innerWidth,layoutHeight:innerHeight,sx:STG.sx,sy:STG.sy,ox:STG.ox,oy:STG.oy})")
            print(tag,viewport,rows,flush=True)
            expected=set(names)-({"continue"} if not saved else set())
            assert set(r["id"] for r in rows)==expected and len(rows)==len(expected),rows
            for r in rows:
                assert r["handler"]==names[r["id"]]+"()",r
                assert r["w"]>80 and r["h"]>=34,r
                assert r["x"]>=-1 and r["x"]+r["w"]<=viewport["layoutWidth"]+1,r
                assert r["labelWidth"]+1>=r["scrollWidth"],r
                assert r["y"]>=-1 and r["y"]+r["h"]<=viewport["layoutHeight"]+1,r
                assert r["hit"],r
            if saved: assert "7F" in next(r["label"] for r in rows if r["id"]=="continue")
            # Record actual DOM click dispatch without playing a run or contacting the server.
            page.evaluate("(names)=>{window.__menuCalls=[];for(const name of names)window[name]=()=>window.__menuCalls.push(name)}",list(names.values()))
            for r in rows:
                # The game virtualizes DOM rects and pointer coordinates; use a real screen-pixel click.
                page.mouse.click((r["x"]+r["w"]/2)*viewport["sx"]+viewport["ox"],(r["y"]+r["h"]/2)*viewport["sy"]+viewport["oy"])
            assert page.evaluate("window.__menuCalls")==[names[r["id"]] for r in rows]
            assert not errors,errors
            results.append({"case":tag,"viewport":viewport,"buttons":rows,"errors":errors,"clicks":"OK"})
            page.close()
    # Japanese labels were changed to the requested spelling; other locales remain translated.
    for lang,labels in [("en",["Records","AI play"]),("zh",["游戏记录","自动战斗"]),("ko",["플레이 기록","AI 자동"])]:
        page=browser.new_page(viewport={"width":390,"height":844},locale=lang,service_workers="block",reduced_motion="reduce")
        page.route("**/*",lambda r:r.continue_() if r.request.url.startswith(url) else r.abort())
        page.add_init_script("localStorage.setItem('hyakusou',JSON.stringify({name:'Tester',share:false,tutDone:1}));localStorage.setItem('mf-locale','"+lang+"')")
        page.goto(url+"?nointro&lite",wait_until="domcontentloaded")
        page.wait_for_selector(".ttl .tm-btn[data-title-action=ai]:visible",timeout=35000)
        page.wait_for_selector("#boot",state="hidden",timeout=35000)
        page.wait_for_function("(labels)=>['records','ai'].every((id,i)=>[...document.querySelectorAll('[data-title-action='+id+'] .tm-label')].some(e=>e.textContent===labels[i]))",arg=labels)
        results.append({"locale":lang,"labels":labels})
        page.close()
    browser.close()
(out/"browser-check.json").write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding="utf-8")
