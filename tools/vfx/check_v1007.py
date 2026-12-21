"""Test persisted startup opening preference via the actual settings UI in both orientations."""
import json, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path("docs/verification/v1007")
out.mkdir(parents=True,exist_ok=True)
url="http://127.0.0.1:8077/?lite"
results=[]
def wait_play(page):
    page.wait_for_function("()=>document.querySelector('#mfFilm video')?.currentTime>.35",timeout=30000)
    return page.evaluate("()=>{let v=document.querySelector('#mfFilm video');return [v.videoWidth,v.videoHeight]}")
def skip(page):
    page.locator("#mfFilm").evaluate("(p)=>{p.click();p.click();p.click()}")
    page.wait_for_selector("#mfFilm",state="detached")
    page.wait_for_timeout(850)
def settings(page):
    page.wait_for_selector(".ttl",timeout=35000)
    page.wait_for_selector("#boot",state="hidden",timeout=35000)
    page.locator(".ttl button[onclick^=settings]").click()
    return page.locator("#openingPref")
def title(page):
    page.wait_for_selector(".ttl",timeout=35000)
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path=shutil.which("google-chrome") or shutil.which("google-chrome-stable"),args=["--no-sandbox"])
    for name,view,wh in [("desktop",{"width":1280,"height":720},[960,540]),("portrait",{"width":390,"height":844},[540,960])]:
        page=browser.new_page(viewport=view,locale="ja",reduced_motion="reduce" if name=="desktop" else "no-preference",service_workers="block")
        page.route("**/*",lambda r:r.continue_() if r.request.url.startswith("http://127.0.0.1:8077/") else r.abort())
        page.add_init_script("""localStorage.setItem('mf-fx','off');if(!localStorage.getItem('hyakusou'))localStorage.setItem('hyakusou',JSON.stringify({name:'検証用',share:false}))""")
        errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(url,wait_until="domcontentloaded")
        assert wait_play(page)==wh
        skip(page);box=settings(page)
        assert box.is_checked()
        page.screenshot(path=str(out/(name+"-on.jpg")),type="jpeg",quality=90)
        box.uncheck();assert page.evaluate("localStorage.getItem('mf-opening')")=="off"
        page.screenshot(path=str(out/(name+"-off.jpg")),type="jpeg",quality=90)
        requests=[]
        page.on("request",lambda r:requests.append(r.url) if "/stage/opening" in r.url and ".mp4" in r.url else None)
        page.reload(wait_until="domcontentloaded");title(page)
        assert page.locator("#mfFilm").count()==0 and not requests,requests
        box=settings(page);assert not box.is_checked()
        page.locator("#st button").first.click()
        page.evaluate("()=>{window.playOpening(true)}")
        assert wait_play(page)==wh
        skip(page);box=settings(page);assert not box.is_checked()
        box.check();assert page.evaluate("localStorage.getItem('mf-opening')")=="on"
        page.reload(wait_until="domcontentloaded");assert wait_play(page)==wh
        skip(page);title(page)
        page.evaluate("showTitle()");assert page.locator("#mfFilm").count()==0
        assert not errors,errors
        results.append({"viewport":name,"default":"played","off":"skipped; no MP4 request","manual_preview_when_off":"played","on_again":"played","return_to_title":"no replay","errors":errors})
        page.close()
    browser.close()
(out/"browser-check.json").write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding="utf-8")
print(results)
