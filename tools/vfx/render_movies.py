"""Run at repo root with local static server on 8077, Playwright, Chromium and FFmpeg."""
import shutil,tempfile
from pathlib import Path
work=tempfile.TemporaryDirectory()
tmp=Path(work.name)
from playwright.sync_api import sync_playwright
import subprocess,base64
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 p=b.new_page(locale='ja')
 p.goto('http://127.0.0.1:8077/stage/?export')
 p.evaluate('ready')
 p.add_script_tag(path='tools/vfx/opening.js')
 p.evaluate('loaded')
 for fn,src,count in [('journey','quest',720),('showcase','hero10',240)]:
  def snap(t):
   return base64.b64decode(p.evaluate('t=>{'+fn+'(t);return canvas.toDataURL("image/jpeg",.95).split(",")[1]}',t))
  v=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','24','-i','-','-c:v','libx264','-threads','2','-preset','veryfast','-crf','20','-pix_fmt','yuv420p',str(tmp/(src+'.mp4'))],stdin=subprocess.PIPE)
  for j in range(count):v.stdin.write(snap(j/24))
  v.stdin.close();assert v.wait()==0
from pathlib import Path
import subprocess,base64
def mix(src,dst,d,track):
 cmd=['ffmpeg','-loglevel','error','-y','-i',str(tmp/(src+'.mp4'))];filters=[]
 for i,part in enumerate(track,1):
  name,at,vol=part[:3]
  dur=part[3] if len(part)>3 else min(2.5,d-at)
  f=tmp/(name+'.mp3')
  f.write_bytes(base64.b64decode(Path('audio/'+name+'.js').read_text().split('"')[1]))
  cmd+=['-i',str(f)]
  filters.append(f'[{i}:a]aresample=44100,atrim=duration={dur},afade=t=out:st={dur*.8}:d={dur*.2},volume={vol},adelay={int(at*1000)}:all=1[a{i}]')
 filters.append(''.join('[a%d]'%(i+1) for i in range(len(track)))+f'amix=inputs={len(track)}:normalize=0,alimiter=limit=0.91,apad=whole_dur={d}[out]')
 subprocess.run(cmd+['-filter_complex',';'.join(filters),'-map','0:v','-map','[out]','-t',str(d),'-c:v','copy','-c:a','aac','-b:a','160k','-movflags','+faststart','stage/'+dst+'.mp4'],check=True)
mix('quest','opening',30,[('floor_01_20',0,.53,11.3),('se_shopin',3,.44),('se_coin2',4.6,.45),('se_buy2',5.59,.68),('hv_grass',6.8,.28),('se_roar',9.2,.3),('battle',10.3,.54,7.45),('se_whiff2',10.9,.64),('se_slash',11.49,.68),('se_cast',12.22,.54),('se_fire',13.31,.72),('hv_cave',14.9,.38),('boss_01',17.32,.55,10.5),('se_brk',18.24,.6),('se_roar',19.15,.67),('se_whiff2',21.82,.6),('se_crit',22.44,.83),('se_brk',22.59,.4),('se_cutin2',24.22,.66),('se_spsel',25.27,.6),('se_slash',25.88,.73),('se_crit',26.2,.82),('se_fire',26.35,.54),('se_lvup',27.55,.55)])
mix('hero10','intro',10,[('ci_war',0,.58,10),('se_cutin2',1.27,.6),('se_crit',2.36,.7),('se_slash',4.06,.48),('se_slash',4.37,.5),('se_slash',4.68,.63),('se_def2',5.95,.7),('se_bolt',6.56,.7),('se_whiff2',7.64,.52)])
