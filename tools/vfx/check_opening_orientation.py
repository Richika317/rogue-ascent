"""Use actual game boot UI, not a mocked media clock. Verify both orientations and rotation."""
import json, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path('docs/verification/v1005');out.mkdir(parents=True,exist_ok=True)
def state(page):
    return page.evaluate("""()=>{const p=document.querySelector('#mfFilm'),v=p.querySelector('video'),c=getComputedStyle(v),b=v.getBoundingClientRect();return {orientation:p.dataset.orientation,source:v.currentSrc,width:v.videoWidth,height:v.videoHeight,time:v.currentTime,fit:c.objectFit,box:[b.width,b.height],panel:[p.clientWidth,p.clientHeight],logo:p.classList.contains('logoFrame')}}""")
def seek(page,t):
    page.evaluate("""t=>new Promise((resolve,reject)=>{const v=document.querySelector('#mfFilm video');v.pause();const timer=setTimeout(()=>reject(Error('seek timeout')),10000);v.addEventListener('seeked',()=>{clearTimeout(timer);resolve()},{once:true});v.currentTime=t})""",t)
    page.wait_for_timeout(150)
def ready(page,direction,width,height):
    page.wait_for_function("""([d,w,h])=>{const p=document.querySelector('#mfFilm'),v=p?.querySelector('video');return p?.dataset.orientation===d&&v?.videoWidth===w&&v?.videoHeight===h&&v.readyState>=2&&!v.seeking}""",arg=[direction,width,height],timeout=25000)
with sync_playwright() as w:
    exe=shutil.which('google-chrome') or shutil.which('google-chrome-stable')
    browser=w.chromium.launch(executable_path=exe,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    results=[]
    for direction,viewport,wv,hv in [('portrait',{'width':390,'height':844},540,960),('landscape',{'width':844,'height':390},960,540)]:
        page=browser.new_page(viewport=viewport,locale='ja',service_workers='block')
        page.route('**/*', lambda r: r.continue_() if r.request.url.startswith('http://127.0.0.1:8077/') else r.abort())
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto('http://127.0.0.1:8077/?opening&lite',wait_until='domcontentloaded')
        ready(page,direction,wv,hv)
        for t,label in [(4.95,'hero'),(18.52,'special'),(27.8,'logo')]:
            seek(page,t);s=state(page)
            assert s['fit']=='contain' and s['box']==s['panel'],s
            assert abs(s['time']-t)<.15,s
            page.screenshot(path=str(out/(direction+'-'+label+'.jpg')),type='jpeg',quality=92)
            results.append(s)
        seek(page,18.5)
        other='landscape' if direction=='portrait' else 'portrait'
        page.set_viewport_size({'width':844,'height':390} if other=='landscape' else {'width':390,'height':844})
        ready(page,other,960 if other=='landscape' else 540,540 if other=='landscape' else 960)
        page.wait_for_function("()=>document.querySelector('#mfFilm video').currentTime>18",timeout=10000)
        s=state(page)
        assert abs(s['time']-18.5)<3,s
        results.append({'rotation_from':direction,**s})
        # A normal three-tap skip must still work even after the source switch.
        page.locator('#mfFilm').evaluate('(p)=>{p.click();p.click();p.click()}')
        page.wait_for_selector('#mfFilm',state='detached',timeout=3000)
        page.wait_for_selector('.ttl',timeout=30000)
        assert not errors,errors
        page.close()
    (out/'browser-check.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
    print('PASS: real portrait/landscape playback, both rotation directions, no clipping by video element, skip and title')
