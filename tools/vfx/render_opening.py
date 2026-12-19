"""Anime-style opening (v986). Run at repo root with a local static server on 8077.
python3 tools/vfx/render_opening.py            -> stage/opening.mp4
python3 tools/vfx/render_opening.py 3.2 10 ... -> /tmp/op/still_<t>.jpg only
"""
import sys,base64,subprocess,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
work=tempfile.TemporaryDirectory();tmp=Path(work.name)
stills=[float(x) for x in sys.argv[1:]]
with sync_playwright() as w:
 b=w.chromium.launch(args=['--no-sandbox'])
 p=b.new_page(locale='ja')
 p.route('https://**',lambda r:r.abort())
 p.goto('http://127.0.0.1:8077/stage/?export')
 p.evaluate('ready')
 p.add_script_tag(path='tools/vfx/anime_op.js')
 p.evaluate('loaded')
 snap=lambda t:base64.b64decode(p.evaluate('t=>{anime(t);return canvas.toDataURL("image/jpeg",.93).split(",")[1]}',t))
 if stills:
  Path('/tmp/op').mkdir(exist_ok=True)
  for t in stills:Path(f'/tmp/op/still_{t}.jpg').write_bytes(snap(t))
  sys.exit()
 v=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','24','-i','-','-c:v','libx264','-threads','2','-preset','veryfast','-crf','21','-pix_fmt','yuv420p',str(tmp/'v.mp4')],stdin=subprocess.PIPE)
 for j in range(720):v.stdin.write(snap(j/24))
 v.stdin.close();assert v.wait()==0
BAR=1.278;D=lambda n:1.3545+BAR*n
# (sound, start, volume, length, offset in the source)
track=[('battle',1.0,.55,D(19)-1.0+.35,0)]


track+=[('se_slash',D(6)+.85,.7,.8,0),('se_crit',D(6)+.9,.7,.8,0),('se_bolt',D(7),.6,1,0),('se_fire',D(7)+.1,.5,1,0),('se_slash',D(7)+.64,.7,.8,0),
        ('se_heal2',D(8),.6,.8,0),('se_dodge2',D(8)+.64,.4,.6,0)]
track+=[('se_grv2',D(9),.5,1.5,0),('se_brk',D(9)+.2,.6,.6,0),('se_roar',D(10),.8,2,0),('se_brk',D(10),.6,.6,0)]+[(('se_heal2' if i==2 else 'se_slash'),D(11)+i*BAR/2+(.0 if i==2 else .18),.65,.6,0) for i in range(4)]
track+=[('se_cutin2',D(13)+i*BAR,.4,.6,0) for i in range(4)]+[(('se_heal2' if i==3 else 'se_crit'),D(13)+i*BAR+.62,.6,.7,0) for i in range(4)]
track+=[('se_pray2',D(17),.5,1.3,0),('cdf:narration_topic_14',D(18)+.4,.7,.68,0)]
track+=[('cdf:main_heading_15',D(19)+.12,.9,.86,0),('se_cutin2',D(19),.35,2,0),('title',D(19)+.1,.5,30-D(19),0)]
WH=[D(2),D(3),D(4),D(5),D(6),D(7),D(8),D(13),D(14),D(15),D(16)]
track+=[(('cdf:scene_cut_18' if i%2==0 else 'cdf:scene_cut_23'),c-.2,.75,.55,0) for i,c in enumerate(WH)]
track+=[('cdf:narration_topic_19',D(0)-.05,.8,.71,0),('cdf:scene_cut_16',D(1)-.12,.6,.34,0),('cdf:flashback_20',.05,.5,1.23,0),('cdf:scene_cut_19',D(17)-.15,.6,.39,0)]
# Sounds named "cdf:<name>" come from Conte de Fees (https://conte-de-fees.com, commercial use OK, no credit needed).
# Its terms forbid redistributing the sound files, so they are cached outside the repo and only mixed into the video.
import os,urllib.request
CDF=Path(os.environ.get('CDF_CACHE',str(Path.home()/'.cache'/'manyfates-se')));CDF.mkdir(parents=True,exist_ok=True)
def src(n):
 if n.startswith('cdf:'):
  f=CDF/(n[4:]+'.mp3')
  if not f.exists():
   rq=urllib.request.Request('https://conte-de-fees.com/se/editing/ve20261115_'+n[4:]+'.mp3',headers={'Referer':'https://conte-de-fees.com/se/transition'})
   f.write_bytes(urllib.request.urlopen(rq,timeout=20).read())
  return f
 f=tmp/(n+'.mp3')
 if not f.exists():f.write_bytes(base64.b64decode(Path('audio/'+n+'.js').read_text().split('"')[1]))
 return f
cmd=['ffmpeg','-loglevel','error','-y','-i',str(tmp/'v.mp4')];fl=[]
for i,(n,at,vol,dur,off) in enumerate(track,1):
 cmd+=['-i',str(src(n))]
 fade=min(.6,dur*.3) if n in('battle','title') else dur*.2
 fl.append(f'[{i}:a]aresample=44100,atrim=start={off}:duration={dur},asetpts=PTS-STARTPTS,afade=t=out:st={dur-fade}:d={fade},volume={vol},adelay={int(at*1000)}:all=1[a{i}]')
fl.append(''.join('[a%d]'%(i+1) for i in range(len(track)))+f'amix=inputs={len(track)}:normalize=0,alimiter=limit=0.91,apad=whole_dur=30[out]')
subprocess.run(cmd+['-filter_complex',';'.join(fl),'-map','0:v','-map','[out]','-t','30','-c:v','copy','-c:a','aac','-b:a','160k','-movflags','+faststart','stage/opening.mp4'],check=True)
