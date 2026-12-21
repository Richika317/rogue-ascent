"""v1006: default opening playback, all replaced game backgrounds, and treasure chest timing."""
import hashlib, json, shutil, time
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path("docs/verification/v1006")
rows=json.loads((out/"backgrounds.json").read_text())
keys={"images/forest_4.jpg":"forest_4","images/shop_bg2.jpg":"shopbg","images/bg/menu.jpg":"menu","images/bg/town2.jpg":"town"}
for row in rows:
    path=row["path"]
    assert hashlib.md5(Path(path).read_bytes()).hexdigest()[:8]==row["md5"],path
    if path not in keys:
        stem=Path(path).stem
        keys[path]="b_"+stem[5:-1] if stem.startswith("boss_") else stem
results=[]
def route(r):
    return r.continue_() if r.request.url.startswith("http://127.0.0.1:8077/") else r.abort()
def prepare(browser,view,reduced=False,classic=False):
    page=browser.new_page(viewport=view,locale="ja",reduced_motion="reduce" if reduced else "no-preference",service_workers="block")
    page.route("**/*",route)
    if classic:page.add_init_script("localStorage.setItem('mf-fx','off')")
    return page
def state(page):
    return page.evaluate("""()=>{const p=document.querySelector('#mfFilm'),v=p.querySelector('video');return {orientation:p.dataset.orientation,source:v.currentSrc,width:v.videoWidth,height:v.videoHeight,time:v.currentTime,fit:getComputedStyle(v).objectFit}}""")
def ready(page):
    page.wait_for_function("()=>document.querySelector('#mfFilm video')?.currentTime>.35",timeout=30000)
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path=shutil.which("google-chrome") or shutil.which("google-chrome-stable"),args=["--no-sandbox"])
    for name,view,wh in [("desktop",{"width":1280,"height":720},[960,540]),("portrait",{"width":390,"height":844},[540,960])]:
        page=prepare(browser,view,reduced=name=="desktop",classic=name=="desktop")
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        # No opening override or forced autoplay policy, including desktop with reduced motion and FX off.
        page.goto("http://127.0.0.1:8077/?lite",wait_until="domcontentloaded")
        ready(page);s=state(page)
        assert [s["width"],s["height"]]==wh and s["fit"]=="contain",s
        page.evaluate("""()=>{const v=document.querySelector('#mfFilm video');v.currentTime=5}""")
        page.wait_for_function("()=>document.querySelector('#mfFilm video').currentTime>=5&&!document.querySelector('#mfFilm video').seeking")
        page.screenshot(path=str(out/(name+"-opening.jpg")),type="jpeg",quality=90)
        page.locator("#mfFilm").evaluate("(p)=>{p.click();p.click();p.click()}")
        page.wait_for_selector(".ttl",timeout=35000)
        # Test the real CSS selectors and each decoded, cache-busted image in both viewport sizes.
        checked=page.evaluate("""async ([rows,keys])=>{const body=document.body,prev=body.dataset.bg,old=body.className,found=[];
          for(const r of rows){const key=keys[r.path];let el=body;
          body.classList.remove('shopbg');body.dataset.bg=key;
          if(key==='shopbg')body.classList.add('shopbg');
          if(key==='menu'){const wrapper=document.createElement('div');wrapper.id='mn';wrapper.className='mnp';wrapper.innerHTML='<div class=mnbox></div>';body.append(wrapper);el=wrapper.firstChild}
          const style=getComputedStyle(el).backgroundImage;
          if(!style.includes(r.path+'?h='+r.md5))throw Error(key+' '+style);
          const img=new Image();img.src=r.path+'?h='+r.md5;await img.decode();
          if(img.naturalWidth!==r.width||img.naturalHeight!==r.height)throw Error(r.path+' wrong dimensions');
          if(key==='menu')el.parentNode.remove();found.push(r.path);
          }body.className=old;if(prev===undefined)delete body.dataset.bg;else body.dataset.bg=prev;return found}""",[rows,keys])
        assert len(checked)==21
        # Exercise real treasure chest UI without creating or altering an actual adventure.
        chest=page.evaluate("""()=>new Promise(resolve=>{const now=performance.now(),si=window.setInterval,intervals=[];
          window.setInterval=(fn,ms,...rest)=>{intervals.push(ms);return si(fn,ms,...rest)};
          try{chWin(Object.keys(ACC).slice(0,3))}finally{window.setInterval=si}
          const pn=document.querySelector('#chpn');const o=new MutationObserver(()=>{if(pn.style.pointerEvents==='auto'){o.disconnect();resolve({ms:performance.now()-now,intervals,frame:document.querySelector('#chbox').style.backgroundPosition,fade:pn.style.transition})}});o.observe(pn,{attributes:true,attributeFilter:['style']})})""")
        assert 70 in chest["intervals"] and chest["frame"]=="100% 100%" and ".3s" in chest["fade"].replace("0.3s",".3s"),chest
        assert 900<=chest["ms"]<1700,chest
        page.wait_for_timeout(350);page.screenshot(path=str(out/(name+"-chest.jpg")),type="jpeg",quality=90)
        assert not errors,errors
        results.append({"viewport":name,"opening":s,"backgrounds":checked,"chest":chest})
        page.close()
    # Simulate autoplay rejection. A visible play button must allow a user gesture instead of silent skipping.
    page=prepare(browser,{"width":1280,"height":720})
    page.add_init_script("""(()=>{const play=HTMLMediaElement.prototype.play;let n=0;HTMLMediaElement.prototype.play=function(){if(++n<=2)return Promise.reject(new DOMException('blocked','NotAllowedError'));return play.call(this)}})()""")
    page.goto("http://127.0.0.1:8077/?lite",wait_until="domcontentloaded")
    page.wait_for_selector("#mfFilm .openingRetry:visible",timeout=15000)
    page.locator("#mfFilm .openingRetry").click()
    ready(page);results.append({"manual_play":state(page)})
    page.close()
    # Explicit skip remains available.
    page=prepare(browser,{"width":1280,"height":720})
    page.goto("http://127.0.0.1:8077/?lite&nointro",wait_until="domcontentloaded")
    page.wait_for_selector(".ttl",timeout=35000)
    assert page.locator("#mfFilm").count()==0
    page.close()
    browser.close()
(out/"browser-check.json").write_text(json.dumps(results,ensure_ascii=False,indent=2))
print("PASS: 21 decoded background paths and hashes on both viewports, normal desktop/portrait auto playback, blocked autoplay retry and chest interval 70ms")
