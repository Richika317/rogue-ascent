"""Real-browser title logo display verification and before/after screenshots."""
import json, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops
out=Path("docs/verification/v1008")
out.mkdir(parents=True,exist_ok=True)
url="http://127.0.0.1:8077/"
results=[]
def setup(browser,view,reduced=True):
    page=browser.new_page(viewport=view,locale="ja",service_workers="block",reduced_motion="reduce" if reduced else "no-preference")
    page.route("**/*",lambda r:r.continue_() if r.request.url.startswith(url) else r.abort())
    page.add_init_script("localStorage.setItem('hyakusou',JSON.stringify({name:'検証用',share:false,tutDone:1}))")
    return page
def title(page):
    page.wait_for_selector(".ttl .tlogo",timeout=35000)
    page.wait_for_selector("#boot",state="hidden",timeout=35000)
    page.evaluate("()=>Promise.all([...document.querySelectorAll('.tlogo,.tlogoTint')].map(i=>i.decode()))")
def geometry(page):
    return page.evaluate("""()=>{const a=document.querySelector('.tlogo'),b=document.querySelector('.tlogoTint'),r=a.getBoundingClientRect(),s=b.getBoundingClientRect(),k=Math.min(r.width/a.naturalWidth,r.height/a.naturalHeight),w=k*a.naturalWidth,h=k*a.naturalHeight;return {base:[r.x,r.y,r.width,r.height],content:[r.x+(r.width-w)/2,r.y+(r.height-h)/2,w,h],tint:[s.x,s.y,s.width,s.height],filter:getComputedStyle(b).filter,clip:getComputedStyle(b).clipPath}}""")
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path=shutil.which("google-chrome") or shutil.which("google-chrome-stable"),args=["--no-sandbox"])
    for label,view in [("desktop",{"width":1280,"height":720}),("portrait",{"width":390,"height":844})]:
        page=setup(browser,view)
        errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(url+"?nointro&lite",wait_until="domcontentloaded");title(page)
        g=geometry(page)
        assert max(abs(a-b) for a,b in zip(g["content"],g["tint"]))<2,g
        assert "brightness(2.65)" in g["filter"],g
        # Disable only the enhancement layer to see the unchanged original in the real title.
        frame=page.locator(".tlogoFrame")
        page.locator(".tlogoTint").evaluate("(el)=>el.style.visibility='hidden'")
        page.wait_for_timeout(150)
        frame.screenshot(path=str(out/(label+"-logo-before.png")),animations="disabled")
        page.screenshot(path=str(out/(label+"-before.png")),animations="disabled")
        page.locator(".tlogoTint").evaluate("(el)=>el.style.visibility=''")
        page.wait_for_timeout(150)
        frame.screenshot(path=str(out/(label+"-logo-after.png")),animations="disabled")
        page.screenshot(path=str(out/(label+"-after.png")),animations="disabled")
        a=Image.open(out/(label+"-logo-before.png")).convert("RGB")
        b=Image.open(out/(label+"-logo-after.png")).convert("RGB")
        wid,hei=a.size
        actual_height=min(hei,wid*427/1280)
        actual_width=min(wid,hei*1280/427)
        x=(wid-actual_width)/2;y=(hei-actual_height)/2
        box=(round(x+actual_width*.137),round(y+actual_height*.687),round(x+actual_width*.747),round(y+actual_height*.867))
        print("crop",label,a.size,b.size,box,"diff",ImageChops.difference(a,b).getbbox(),flush=True)
        region1=a.crop(box);region2=b.crop(box)
        red=[(p,q) for p,q in zip(region1.getdata(),region2.getdata()) if p[0]>p[1]*1.25 and p[0]>p[2]*1.15 and p[0]>25]
        assert red,"no subtitle pixels"
        before=sum(p[0] for p,q in red)/len(red);after=sum(q[0] for p,q in red)/len(red)
        assert after>before*1.35,(before,after,g)
        assert not errors,errors
        results.append({"orientation":label,**g,"subtitle_red_average_before":round(before,1),"subtitle_red_average_after":round(after,1),"red_pixels":len(red),"errors":errors})
        page.close()
    page=setup(browser,{"width":1280,"height":720},False)
    page.goto(url+"?lite",wait_until="domcontentloaded")
    page.wait_for_function("()=>document.querySelector('#mfFilm video')?.currentTime>.35",timeout=30000)
    page.evaluate("document.querySelector('#mfFilm video').currentTime=29.8")
    title(page)
    page.wait_for_selector("#mfFilm",state="detached",timeout=12000)
    assert page.locator(".tlogoFrame").evaluate("(el)=>getComputedStyle(el).visibility")== "visible"
    assert page.locator(".tlogoTint").is_visible()
    results.append({"opening_landing":"finished, title wrapper visible"})
    browser.close()
(out/"browser-check.json").write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding="utf-8")
print(results)
