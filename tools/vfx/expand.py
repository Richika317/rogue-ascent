"""Run from project root with Python, OpenCV, numpy and Node. Keep the seven masters."""
import json, subprocess, re, math, zlib, sys
from pathlib import Path
import numpy as np
import cv2 as cv

cv.setNumThreads(1)
root=Path('stage/vfx')
profiles=json.loads(subprocess.check_output(['node','-e','global.window={};require("./stage/cards.js");console.log(JSON.stringify(window.CardFX.profiles))']))
html=Path('index.html').read_text()
bosses=re.findall("'([^']+)'",html.split('const BI={')[1].split('}')[0])+re.findall("'img:([^']+)'",html.split('const MINI=[')[1].split('];')[0])
W,H=480,300
C=(W//2,H//2)
def split(a):
    return [cv.resize(t,(W,H),interpolation=cv.INTER_AREA) for row in np.vsplit(a,6) for t in np.hsplit(row,5)]
masters={k:split(cv.imread(str(root/(k+'.webp')))) for k in 'fire astral blade ice heal bolt void'.split()}
groups={
 'blade':'slash lance claw twins',
 'fire':'fire meteor quake smash',
 'astral':'impact gear star dice voice pulse stage',
 'ice':'ice frost wall break',
 'heal':'heal shield wing rose up tea drop vine',
 'void':'eclipse moon seal sleep poison drain down morph skull wind wave',
 'bolt':'bolt'}
base={k:m for m,keys in groups.items() for k in keys.split()}
layers=dict(shield='defup',wall='defup',wing='vshield',seal='cast',up='cast',sleep='sleep',poison='poison',drop='drop',rose='vrose',wind='evade',tea='xheal',heal='xheal',vine='poison',stage='cast')
extras=dict(po2='poison2',pa1='para',h1='drop',h2='defup',h4='cast',sp_v3='vrose',sp_p2='xheal',iga='vshield')
def art(path):
    a=cv.imread(str(path),-1)
    if a is None: raise FileNotFoundError(path)
    if a.shape[2]==4:return cv.multiply(a[:,:,:3],cv.merge([a[:,:,3]]*3),scale=1/255)
    return a
def spirit(key):
    if key.startswith('sp_'):
        a=cv.resize(art('images/cards/spw4_'+key[3:]+'.png'),(512,916))[130:488,40:472]
    elif key.startswith(('tf','bsp')):
        a=art('images/enemies/'+bosses[int(re.search(r'\d+',key)[0])])
    else:return
    h,w=a.shape[:2]
    a=cv.resize(a,(int(w*225/max(w,h)),int(h*225/max(w,h))))
    h,w=a.shape[:2]
    y,x=np.mgrid[-1:1:h*1j,-1:1:w*1j]
    mask=np.clip((1-x*x-y*y)*2.3,0,1) if key.startswith('sp_') else np.ones_like(x)
    edges=cv.dilate(cv.Canny(a,70,155),None)
    return np.uint8(np.clip((a*.85+edges[:,:,None]*.12)*mask[:,:,None],0,255))

def place(dest,a,x,y,angle,size,gain):
    if gain<.01:return
    h,w=a.shape[:2]
    m=cv.getRotationMatrix2D((w*.5,h*.5),angle,size)
    m[:,2]+=[x-w*.5,y-h*.5]
    cv.max(dest,cv.convertScaleAbs(cv.warpAffine(a,m,(W,H)),alpha=gain),dest)

def render(key,p):
    rng=np.random.default_rng(zlib.crc32(key.encode()))
    kind,n,ang=p['motif'],p['n'],p['angle']
    second=p.get('second')
    tone=np.array(list(bytes.fromhex(p['col'][1:]))[::-1])/255
    v=np.arange(256)[:,None]/255
    lut=np.uint8(np.clip(v*(tone*.94+.14)+v**3*(1-tone)*1.05,0,1)*255)
    icon=spirit(key)
    layer=extras.get(key,layers.get(kind,layers.get(second)))
    if layer:
        a=art('images/fx/sh_'+layer+'.webp')
        border=np.minimum(np.arange(193),np.arange(192,-1,-1))
        sheet=[np.uint8(cv.resize(f,(300,193))*np.minimum(1,border/22)[:,None,None]) for f in np.array_split(a,8)]
    # Each trail has its own start, travel, rotation, scale and exposure.
    passes=[]
    def emit(src,delay=0,x=240,y=150,r=0,s=1,g=1,dx=0,dy=0,spin=0):
        passes.append((src,delay,x,y,r,s,g,dx,dy,spin))
    for i,k in enumerate(filter(None,[kind,second])):
        delay=3*i
        gain=.64 if i else 1
        if k in ('slash','claw','lance','twins'):
            count=2 if k=='twins' else min(n,10 if not i else 2)
            for j in range(count):
                offset=j-(count-1)/2
                angle=ang+(offset*7 if k in ('lance','claw') else (-1)**j*(j*23%95))
                emit('blade',delay+j*min(3,10/count),240+offset*11,150+offset*14,-32-angle,1.04-.022*j,gain*.94)
        elif k in ('meteor','fire','star','smash','quake'):
            emit(base[k],delay,240,167 if k=='quake' else 150,ang*.12,1,gain)
            for j in range(min(n-1,5)):
                theta=j*2.4+ang
                x,y=240+93*math.cos(theta),152+48*math.sin(theta)
                emit('fire' if k!='star' else 'astral',delay+2*j+1,x,y,ang,.4+.04*j,gain*.87,45 if k=='meteor' else 0,110 if k=='meteor' else 0)
        elif k=='bolt':
            for j in range(min(n,4)):
                emit('bolt',delay+j*2,240+(j-1)*28,150,ang*(-1)**j,.94,gain*.76)
        elif k in ('wing','rose','stage','voice','gear','dice','pulse'):
            for sign in [-1,1]:
                emit(base[k],delay,240+sign*62,146,-sign*(ang+22),.76,gain*.78,sign*52,-26,sign*38)
        elif k in ('shield','wall','up','heal','drop','tea'):
            emit(base[k],delay,240,162,ang*.3,.93,gain*.83,0,-46)
        elif k in ('ice','frost'):
            emit('ice',delay,240,152,ang,1,gain)
            for j in range(min(3,n//3)):
                emit('ice',delay+3+j*2,158+j*82,173,ang+j*33,.46,.82,0,-62)
        else:
            emit(base[k],delay,240,150,ang,1,gain,0,66 if k=='down' else 0,(-1)**n*(28+ang))
            if k in ('drain','vine','wind','moon','poison','skull','sleep','eclipse'):
                for j in range(3):
                    theta=j*2.094+ang
                    emit('void',j*2+delay,240,150,ang+j*120,.48,.85,-104*math.cos(theta),-72*math.sin(theta),135)
    # Copied boss skills emerge from two flanking spectral afterimages.
    copy=key.startswith('tfb')
    if copy:
        for side in (-1,1):
            emit('blade',5,240+side*68,148,side*46,.68,.78,side*130,-54)
    sparks=rng.uniform(size=(65+7*n,5))
    frames=[]
    for j in range(30):
        out=np.zeros((H,W,3),np.uint8)
        for src,delay,x,y,r,s,g,dx,dy,spin in passes:
            f=(j-delay)*29/(29-delay)
            if f<0:continue
            t=f/29
            place(out,masters[src][round(f)],x+dx*(t-.34),y+dy*(t-.34),r+spin*t,s,g)
        if layer:
            t=np.clip((j-2)/24,0,1)
            f=7*t
            l=int(f)
            overlay=cv.addWeighted(sheet[l],1-f+l,sheet[min(l+1,7)],f-l,0)
            place(out,overlay,240,165-32*t,0,.77+t*.43,.85*math.sin(t*math.pi))
        reveal=0
        if icon is not None:
            t=min(1,j/24)
            reveal=math.sin(t*math.pi)**2
            out=cv.convertScaleAbs(out,alpha=1-.56*reveal)
            if copy:
                for side in (-1,1):
                    place(out,icon,240+side*115*(1-t),152,-side*12,.72+.25*t,.95*reveal)
            else:
                place(out,icon,240,158-24*t,0,.55+.85*t,.94*reveal)
        # Accelerating embers, orbiting motes and rising sparks.
        glow=np.zeros((H,W),np.uint8)
        rise=kind in ('shield','heal','up','rose','wing','tea','poison','vine','sleep')
        for a,b,c,d,e in sparks:
            t=(j-4-c*6)/(11+9*e)
            if not 0<t<1:continue
            th=6.28*a+ang+t*(3 if base[kind]=='void' else .22)
            dist=(25+b*215)*t**.64
            dx,dy=math.cos(th),math.sin(th)*.72
            x,y=(240+190*(a-.5)+18*math.sin(th+t*4),216-dist) if rise else (240+dist*dx,150+dist*dy+45*t*t)
            length=1+10*d*(1-t)**2
            cv.line(glow,(int(x),int(y)),(int(x-length*dx),int(y+(3 if rise else -length*dy))),int((1-t)*255),1+int(d>.93),cv.LINE_AA)
        glow=cv.addWeighted(glow,1,cv.GaussianBlur(glow,(9,9),2),3,0)
        out=cv.add(out,cv.cvtColor(glow,cv.COLOR_GRAY2BGR))
        gray=cv.cvtColor(out,cv.COLOR_BGR2GRAY)
        color=cv.LUT(cv.cvtColor(gray,cv.COLOR_GRAY2BGR),lut.reshape(256,1,3))
        fade=min(1,j/3,(29-j)/5)
        frames.append(cv.addWeighted(color,(.78-.32*reveal)*fade,out,(.24+.32*reveal)*fade,0))
    atlas=np.vstack([np.hstack(frames[i:i+5]) for i in range(0,30,5)])
    assert cv.imwrite(str(root/(key+'.webp')),atlas,[cv.IMWRITE_WEBP_QUALITY,82])

if __name__=='__main__':
    for key in sys.argv[1:] or profiles:
        if key in 'sp_w1 sp_m1 sp_m2 sp_m3 sp_p1 grv a1'.split():continue
        print(key,flush=True)
        render(key,profiles[key])
