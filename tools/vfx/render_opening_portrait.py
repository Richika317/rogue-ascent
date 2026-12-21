"""Render the dedicated portrait opening. Run with the game served locally on port 8077."""
import base64, subprocess, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as w:
    tmp=Path(tmp)
    browser=w.chromium.launch(args=['--no-sandbox'])
    page=browser.new_page(locale='ja')
    page.route('**/*', lambda r: r.continue_() if r.request.url.startswith('http://127.0.0.1:8077/') else r.abort())
    page.goto('http://127.0.0.1:8077/stage/?export')
    page.evaluate('ready')
    page.add_script_tag(path='tools/vfx/anime_op.js')
    page.evaluate('loaded')
    page.add_script_tag(path='tools/vfx/portrait_op.js')
    video=subprocess.Popen(['ffmpeg','-nostdin','-loglevel','error','-y','-f','image2pipe','-framerate','24','-i','-','-c:v','libx264','-threads','2','-preset','veryfast','-crf','21','-pix_fmt','yuv420p',str(tmp/'v.mp4')],stdin=subprocess.PIPE)
    try:
        for j in range(720):
            data=page.evaluate('t=>portraitFrame(t).toDataURL("image/jpeg",.93).split(",")[1]',j/24)
            video.stdin.write(base64.b64decode(data))
    finally:
        video.stdin.close()
    assert video.wait()==0
    subprocess.run(['ffmpeg','-nostdin','-loglevel','error','-y','-i',str(tmp/'v.mp4'),'-i','stage/opening.mp4','-map','0:v:0','-map','1:a:0','-t','30','-c:v','copy','-c:a','copy','-movflags','+faststart','stage/opening-portrait.mp4'],check=True)
