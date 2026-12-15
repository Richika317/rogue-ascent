"""Run from project root with Python, OpenCV, numpy and Node. Keep the seven masters."""
import json, subprocess, re, math, zlib, sys
from pathlib import Path
import numpy as np
import cv2 as cv

cv.setNumThreads(1)
root=Path('stage/vfx')
profiles=json.loads(subprocess.check_output(['node','-e','global.window={};require("./stage/cards.js");console.log(JSON.stringify(window.CardFX.profiles))']))
W,H=480,300
C=(W//2,H//2)
def split(a):
    return [cv.resize(t,(W,H),interpolation=cv.INTER_AREA) for row in np.vsplit(a,6) for t in np.hsplit(row,5)]
masters={k:split(cv.imread(str(root/(k+'.webp')))) for k in 'fire astral blade ice heal bolt void'.split()}

# Each shot: texture, contact frame, formation, count, delay, rotation, size (%).
# Extra emissive paths are traced through turbulent light below.
shots="""
a2 hammer astral:8:fall:1:0:0:90 fire:10:floor:2:0:0:42
a3 cleave blade:9:fall:1:0:-105:128
a4 comet fire:11:thrust:1:0:0:86
a5 fork bolt:6:fan:2:2:0:83
a6 ray blade:7:thrust:1:0:-28:112
a7 siphon void:7:recoil:3:3:20:48
a8 ray blade:6:thrust:3:6:-32:74
a9 cyclone evade:8:rise:1:0:0:103 void:10:rise:3:3:15:51
a10 rush blade:5:cross:4:4:14:77
a11 plume fire:6:floor:6:2:0:65
a12 rain blade:6:rain:5:3:63:80
a13 constellation astral:6:star:7:2:0:37 blade:20:still:1:0:-10:123
a14 wheel blade:5:radial:10:1.8:0:84
a15 crescent blade:9:orbit:3:4:45:86 void:6:still:1:0:0:72
a16 shard ice:11:fall:1:0:22:91
a17 comet fire:8:rain:4:4:0:71 astral:21:floor:1:0:0:110
a18 wobble blade:11:still:1:0:-19:60
a19 nova bolt:7:fan:3:1:0:77 astral:14:still:1:0:0:132 blade:18:cross:2:2:0:126
a20 sigil cast:10:still:1:0:13:66
a21 collapse void:6:still:1:0:0:137 ice:13:radial:6:0:0:56 fire:18:still:1:0:0:142
a22 petal blade:7:rise:1:0:-52:54
a23 blink blade:6:thrust:1:0:20:105 blade:10:recoil:1:0:170:85
a24 hammer blade:8:fall:1:0:-95:122 fire:12:floor:3:2:0:68
a25 split blade:10:still:1:0:58:141 astral:14:out:2:0:0:106
sb1 shard ice:7:still:1:0:0:80 blade:9:cross:2:1:12:118
h1 fountain heal:8:rise:1:0:0:72
h2 halo heal:6:orbit:2:4:0:64 xheal:15:rise:1:0:0:92
h3 splash drop:10:still:1:0:0:114 heal:16:floor:1:0:0:51
h4 seed heal:11:rise:1:0:0:45
h5 wings vshield:8:rise:1:0:0:144 heal:14:fan:3:2:0:73
ap1 spear blade:7:rise:2:3:57:61 fire:12:rise:1:0:0:55
mu1 spiral cast:8:rise:2:5:0:87
dn1 chains void:8:fall:1:0:0:76 blade:11:fall:1:0:-32:64
po1 fumes poison:9:still:1:0:0:96
po2 venom poison2:7:rise:1:0:0:126 void:14:orbit:3:2:0:48
pa1 fork para:8:still:1:0:0:108 bolt:11:cross:2:5:36:62
fz1 cage ice:7:floor:4:3:0:63 ice:17:still:1:0:180:105
sl1 moon sleep:10:rise:1:0:0:118
fk1 cyclone evade:6:thrust:2:5:0:87 blade:13:thrust:1:0:-20:86
fk2 roots heal:6:floor:5:2:0:49
fk3 plume blade:6:cross:2:3:9:83 fire:13:rise:1:0:0:105
fk4 ridge astral:11:floor:3:1:0:71 ice:14:rise:1:0:0:78
gl1 wobble void:9:thrust:2:7:20:46
gl2 echo bolt:6:thrust:6:3:90:54
va1 cleave blade:6:cross:2:8:-10:103
va2 wings vshield:6:still:1:0:0:110 blade:12:fan:4:2:56:91
sp_w2 rush blade:6:thrust:1:0:12:125 blade:12:recoil:1:0:115:120 blade:18:fall:1:0:58:148 astral:19:still:1:0:0:110
sp_w3 hammer defup:6:thrust:1:0:0:123 astral:11:thrust:1:0:0:127 fire:15:out:2:0:0:69
sp_p2 phoenix fire:7:floor:3:1:0:72 fire:12:wings:6:1:0:76 xheal:19:rise:1:0:0:142
sp_p3 cathedral vshield:8:still:1:0:0:150 heal:14:fan:5:1:0:83
sp_r1 blink evade:5:thrust:1:0:0:116 blade:7:thrust:3:3:-30:107 bolt:15:recoil:1:0:90:95
sp_r2 venom blade:6:claw:3:4:10:110 poison:14:out:2:2:0:102
sp_r3 eclipse void:6:still:1:0:0:122 blade:14:cross:2:0:4:139 fire:18:still:1:0:0:75
sp_g1 hammer fire:5:pair:6:3:0:65 astral:21:fall:1:0:0:130
sp_g2 heart heal:6:still:1:0:0:88 astral:12:pair:2:3:0:77 heal:19:rise:1:0:0:127
sp_g3 jackpot astral:6:orbit:3:3:0:51 bolt:15:fan:3:0:0:87 fire:18:floor:5:1:0:68
sp_v1 rose vrose:7:rise:1:0:0:147 heal:12:star:5:1:0:59 blade:18:orbit:3:2:0:86
sp_v3 fountain drop:7:rain:3:3:0:76 xheal:15:rise:1:0:0:155 heal:19:out:2:0:0:87
sp_x1 spear blade:6:fan:5:3:-26:99 defup:17:thrust:1:0:0:138
sp_x2 split ice:6:out:2:0:0:92 astral:12:thrust:1:0:0:141 bolt:17:floor:3:1:0:87
sp_x3 cathedral cast:6:still:1:0:0:154 bolt:12:fan:6:1:0:90 astral:19:rise:1:0:0:145
sp_a1 constellation astral:6:star:8:1:0:54 bolt:14:radial:5:1:0:85 heal:20:still:1:0:0:124
sp_a2 stage heal:6:floor:5:3:0:75 astral:10:wings:4:2:0:64
sp_a3 twins blade:7:pair:2:1:-10:110 blade:14:cross:2:0:0:123 astral:17:still:1:0:0:113
sp_f1 gear fire:7:orbit:5:2:0:65 astral:16:fall:1:0:0:118 sleep:20:rise:1:0:0:89
sp_f2 collapse sleep:6:still:1:0:0:108 fire:12:still:1:0:0:153 blade:15:radial:5:1:0:122
sp_f3 spiral sleep:6:orbit:3:3:0:79 blade:13:orbit:4:2:0:80
sp_d1 rain blade:5:rain:7:2:57:101 ice:19:floor:3:0:0:69
sp_d2 ray cast:6:still:1:0:0:103 blade:13:thrust:1:0:-32:147 bolt:15:thrust:1:0:90:109
sp_d3 steam drop:6:still:1:0:0:100 heal:11:floor:3:2:0:55 xheal:17:rise:1:0:0:120
sp_u1 moon void:6:rise:1:0:0:137 blade:13:claw:3:2:120:113
sp_u2 blood blade:5:claw:3:1:0:108 blade:12:claw:3:1:110:119 void:17:recoil:4:1:0:71
sp_u3 eclipse void:6:still:1:0:0:148 bolt:12:cross:2:0:0:111 blade:17:fall:1:0:58:154 ice:19:out:2:0:0:81
bsp0 crater astral:11:fall:1:0:0:146 fire:14:floor:4:1:0:76
bsp1 echo blade:6:fan:4:4:12:120 fire:19:still:1:0:0:90
bsp2 breath fire:6:thrust:7:2:0:91
bsp3 bones void:7:floor:3:5:0:80 ice:17:rise:1:0:0:89
bsp4 cleavage void:7:fall:1:0:0:117 blade:14:fall:1:0:57:143
bsp5 cage ice:7:radial:8:1:0:68 ice:17:still:1:0:45:144
bsp6 storm bolt:6:rain:5:2:0:97 astral:17:floor:1:0:0:127
bsp7 wings blade:8:wings:6:1:0:92 bolt:16:fan:3:2:0:109
bsp8 siphon void:6:orbit:6:2:0:82 void:18:still:1:0:0:138
bsp9 ridge fire:6:floor:6:2:0:91 astral:17:fall:1:0:0:150
bsp10 horns blade:8:thrust:2:0:-53:109 astral:12:thrust:1:0:0:93
bsp11 cyclone evade:6:orbit:3:3:0:92 blade:12:thrust:3:3:8:94
bsp12 roots blade:6:fan:3:5:-40:106 heal:17:floor:2:0:0:67
bsp13 blood blade:8:claw:3:0:14:136 fire:12:fall:1:0:0:76
bsp14 petal sleep:8:wings:4:3:0:82 vrose:15:still:1:0:0:112
bsp15 chains heal:6:floor:4:2:0:54 void:15:pair:2:0:0:96
bsp16 tide void:6:rise:1:0:0:125 blade:12:fan:3:1:60:111
bsp17 tentacle void:5:radial:8:2:0:68
bsp18 crescent blade:6:orbit:4:3:0:107 void:17:recoil:2:2:0:67
bsp19 cathedral bolt:8:fall:1:0:0:137 heal:13:floor:4:1:0:77
bsp20 nova fire:7:radial:5:1:0:70 astral:13:thrust:1:0:0:126
bsp21 storm bolt:5:orbit:6:2:0:94 bolt:18:thrust:1:0:90:117
bsp22 split astral:6:rise:1:0:0:102 blade:13:cross:2:3:38:136
bsp23 eclipse void:6:out:2:0:0:93 void:14:still:1:0:0:136
bsp24 constellation blade:5:star:5:3:0:93 bolt:18:still:1:0:0:121
bsp25 crater ice:9:fall:1:0:0:124 astral:14:out:2:1:0:90
bsp26 breath ice:6:thrust:6:2:0:86 ice:18:radial:4:1:0:76
bsp27 shard ice:6:rain:6:2:0:76 fire:18:fall:1:0:0:126
tf0 ridge ice:8:floor:4:2:0:57 astral:15:rise:1:0:0:89
tf1 horns fire:9:rise:2:2:0:72
tf2 phoenix fire:7:wings:4:2:0:64
tf3 bones void:9:rise:3:3:0:63
tf4 sigil blade:9:cross:2:2:0:89 void:15:rise:1:0:0:78
tf5 cage ice:8:rise:3:3:0:74
tf6 fork bolt:8:rise:2:4:180:89
tf7 wings vshield:9:rise:1:0:0:126
tf8 spiral void:8:orbit:4:2:0:57
tfb0 hammer ice:6:pair:2:1:0:72 astral:13:floor:1:0:0:122
tfb1 rush blade:6:pair:4:4:24:97
tfb2 plume fire:6:fan:5:3:0:84
tfb3 siphon void:6:recoil:3:5:0:79 heal:19:recoil:1:0:0:72
tfb4 crescent blade:8:orbit:2:3:0:115 void:15:fall:1:0:0:116
tfb5 shard ice:6:floor:5:2:0:76 ice:16:fall:1:0:0:107
tfb6 echo bolt:7:floor:4:3:0:85
tfb7 spear blade:7:rain:3:5:62:112 vshield:18:still:1:0:0:98
tfb8 tentacle void:5:pair:6:3:0:83
"""
guards='c1 w1 d1 d2 d3 gd1 iga du1 du2 mb1 sp_v2'.split()
original='a1 grv wend sp_w1 sp_m1 sp_m2 sp_m3 sp_p1'.split()
plans={}
for line in shots.strip().splitlines():
    key,path,*specs=line.split()
    layers=[]
    for spec in specs:
        src,hit,mode,count,gap,angle,size=spec.split(':')
        for i in range(int(count)):
            layers.append((src,round(int(hit)+i*float(gap)),mode,i,int(count),int(angle),int(size)/100))
    plans[key]=(path,layers)
assert set(plans)==set(profiles)-set(guards+original)
for name in ('cast','defup','drop','evade','para','poison','poison2','sleep','vrose','vshield','xheal'):
    a=cv.imread('images/fx/sh_'+name+'.webp',-1)
    rows=8 if name=='drop' else 7
    assert a.shape[0]==rows*(240 if rows==8 else 209)
    tiles=[cv.resize(cv.multiply(f[:,:,:3],cv.merge([f[:,:,3]]*3),scale=1/255),(324,164)) for f in np.vsplit(a,rows)]
    masters[name]=[]
    for u in np.linspace(0,rows-1,30):
        i=int(u)
        masters[name].append(cv.addWeighted(tiles[i],1-u+i,tiles[min(i+1,rows-1)],u-i,0))

# Feather all four texture edges before rotating or moving a layer.
for frames in masters.values():
    h,w=frames[0].shape[:2]
    y,x=np.mgrid[:h,:w]
    mask=np.clip(np.minimum.reduce([x,w-1-x,y,h-1-y])/(h*.13),0,1)[:,:,None]
    for i,a in enumerate(frames):
        frames[i]=np.uint8(a*mask)

def expose(dst,j,src,hit,mode,i,n,r,s):
    dt=j-hit
    peak=14 if src=='void' else 10 if src not in ('blade','fire','astral','bolt','heal','ice') else 6
    f=round(peak+dt*(peak/6 if dt<0 else max(1,(29-peak)/min(29-hit,12 if n>2 else 21))))
    if not 0<=f<30:return
    a=masters[src][f]
    t=dt/6
    sign=1 if i%2 else -1
    z=(i-(n-1)/2)
    q=i*math.tau/n-1.57
    x=y=0
    if mode=='fall':y=min(t*135,26)
    if mode=='rise':y=-t*51
    if mode in ('thrust','recoil'):
        x=z*16
        y=-min(28,t*32) if mode=='thrust' else min(t*22,20)
        s*=1+.15*min(t,1)
        if src=='blade':r+=64
    if mode=='pair':x=sign*(84-31*t);r*=sign
    if mode=='fan':r+=z*23;x=z*28
    if mode=='cross':r+=sign*44;y=z*14
    if mode=='rain':x=(((i*3)%n)-(n-1)/2)*47-t*39;y=min(105*t,22)
    if mode=='claw':x=z*37;y=z*9
    if mode=='floor':x=z*59;y=56-t*17
    if mode=='out':x=sign*(60+60*t)
    if mode=='wings':x=sign*(64+16*i+32*t);y=20-i*17-37*t;r=-sign*37
    if mode in ('star','radial','orbit'):
        if mode=='orbit':q+=t*1.1
        x=111*math.cos(q);y=79*math.sin(q)
        if mode=='radial':r+=math.degrees(-q);x*=.44;y*=.44
        if mode=='orbit':r+=math.degrees(-q)
    h,w=a.shape[:2]
    m=cv.getRotationMatrix2D((w/2,h/2),r,s)
    m[:,2]+=[240+x-w/2,150+y-h/2]
    cv.max(dst,cv.warpAffine(a,m,(W,H)),dst)

def trails(path,u,t,i,n):
    a=u*math.tau
    sn,cs=np.sin,np.cos
    b=i*math.tau/n
    side=(-1)**i
    x=cs(a);y=sn(a)
    if path=='rose':return 118*x*cs(5*a+t),106*y*cs(5*a+t)
    if path=='heart':return 104*y**3,-6*(13*x-5*cs(2*a)-2*cs(3*a)-cs(4*a))
    if path in ('phoenix','wings','twins','horns'):
        k={'phoenix':4,'wings':2,'twins':1,'horns':.5}[path]
        return side*(36+110*u+18*sn(k*a)),63-168*u+30*sn(a*k+t*5+i)
    if path in ('moon','crescent','eclipse'):
        return (94+9*i)*cs(a+t),98*sn(a+t)+i*4
    if path in ('gear','sigil','constellation','jackpot'):
        k={'gear':14,'sigil':6,'constellation':7,'jackpot':4}[path]
        rho=97+24*cs(k*a)
        return rho*cs(a+t+b),rho*sn(a+t+b)
    if path in ('blood','cleave','cleavage','split','shard','rain','hammer','spear'):
        return (u-.5)*{'blood':188,'cleave':-141,'cleavage':104,'split':0,'shard':72,'rain':-52,'hammer':10,'spear':-18}[path]+(i-(n-1)/2)*31,290*u-145
    if path in ('storm','cathedral','stage','cage','ridge','plume','fork','roots','bones','crater'):
        return cs(b+t)*194*u+sn(a*3+b)*8,95-u*({'crater':110,'ridge':157,'roots':172,'bones':185}.get(path,245))
    if path in ('venom','cyclone','fumes','steam','spiral','fountain','seed'):
        return (26+u*({'cyclone':133,'steam':18,'spiral':61}.get(path,80)))*sn(a*1.7+b+t*6),109-226*u
    if path in ('tide','rush','breath','blink','ray','comet','wobble','echo','chains','siphon'):
        # Perspective trails radiate from a shared vanishing point.
        twist={'ray':.02,'wobble':.63,'breath':.42,'rush':.12,'blink':.21,'comet':.18,'tide':.56}.get(path,.32)
        dist=(1-u if path=='siphon' else u)**1.5
        theta=b+twist*sn(a+t*5+b)
        return 221*dist*cs(theta),141*dist*sn(theta)
    if path in ('halo','splash'):return 170*x,32*y+62-i*20
    if path=='petal':return 88*sn(a*3+b),76*cs(a*2+t)
    k={'wheel':.65,'tentacle':2,'nova':.2,'collapse':-1.4}[path]
    return 207*u*cs(u*k+b+t),146*u*sn(u*k+b+t)

def render(key):
    path,layers=plans[key]
    rng=np.random.default_rng(zlib.crc32(key.encode()))
    big=key.startswith(('sp_','bsp','tfb')) or key in ('a17','a19','a21','a25','va2','h5')
    n=10 if big else 4
    tone=np.array(list(bytes.fromhex(profiles[key]['col'][1:]))[::-1])/255
    v=np.arange(256)[:,None]/255
    lut=np.uint8(np.clip(v*(tone+.08)+v**5*(1-tone)*.94,0,1)*255).reshape(256,1,3)
    sparks=rng.random((260 if big else 78,5))
    boss=key.startswith(('bsp','tfb'))
    if boss:
        # A pressure front, lens streaks and depth-stretched embers.
        impact=min(l[1] for l in layers)
        y,x=np.mgrid[-150:150,-240:240].astype(np.float32)
        centerline=abs(x)
        radius=np.hypot(x,y)
        azimuth=np.arctan2(y,x)
        haze=sum(cv.resize(rng.standard_normal((k,k*2),dtype=np.float32),(480,300),interpolation=cv.INTER_CUBIC)*(9/k)**.47 for k in [9,18,36,72,144])
        falloff=np.clip(4*(1-(x/240)**2-(y/150)**2),0,1)
        rays=np.maximum(0,np.sin(azimuth*93)+np.cos(azimuth*143)+np.sin(azimuth*39)-1.45)
        debris=rng.random((165,4))
    frames=[]
    for j in range(30):
        out=np.zeros((H,W,3),np.uint8)
        for layer in layers:expose(out,j,*layer)
        t=j/29
        glow=np.zeros((H,W),np.uint8)
        for i in range(n):
            u=np.linspace(0,1,136)
            x,y=trails(path,u,t,i,n)
            pts=np.stack((x+240,y+150),axis=1)
            if path in ('storm','fork','chains','ridge'):pts+=rng.normal(size=pts.shape)*4
            start=int(126*t)-i*3
            for l in range(3):
                seg=pts[max(0,start-19+l*9):max(0,start+12+l*9)]
                if len(seg)<2:continue
                for width in (3,.65):
                    cv.polylines(glow,[np.int32(seg+rng.normal(size=seg.shape)*width)],False,(50 if width==3 else 210)-l*16,1,cv.LINE_AA)
        for a,b,c,d,e in sparks:
            age=(j-4-12*c)/(10+e*11)
            if not 0<age<1:continue
            theta=math.tau*a
            dist=(35+213*b)*age**.65
            if path in ('collapse','eclipse','siphon'):dist=214-dist
            dx,dy=math.cos(theta),math.sin(theta)*.71
            x,y=240+dx*dist,150+dy*dist+46*age**2
            length=1+20*d*(1-age)**3
            cv.line(glow,(int(x),int(y)),(int(x-dx*length),int(y-dy*length)),int(244*(1-age)),1+int(d>.94),cv.LINE_AA)
        blur=cv.resize(cv.GaussianBlur(cv.resize(glow,(120,75)),(9,9),2),(W,H))
        glow=cv.addWeighted(glow,.86,blur,4,0)
        if boss:
            age=j-impact
            wave=(22+age*18 if age>=0 else 12-age*20)
            turbulence=np.roll(haze,j*3,axis=0)
            energy=np.exp(-abs(radius-wave+9*turbulence)/10)*np.maximum(0,.81+.28*turbulence)
            energy+=rays*np.exp(-abs(age-1)/6)*np.minimum(radius/55,1)
            energy+=np.exp(-centerline/9-abs(age)/2.8)*1.15
            glow=cv.add(glow,np.uint8(np.minimum(255,energy*158*falloff)))
            for a,b,c,d in debris:
                phase=max(0,age-d*6)
                distance=(5+phase**1.55)*(1.8+b*6)
                dx,dy=math.cos(6.28*a),.72*math.sin(6.28*a)
                if distance>226:continue
                length=2+phase*2.7
                cv.line(glow,(int(240+dx*distance),int(150+dy*distance)),(int(240+dx*(distance-length)),int(150+dy*(distance-length))),int(225*c),1+int(c>.9),cv.LINE_AA)
        gray=cv.cvtColor(out,cv.COLOR_BGR2GRAY)
        color=cv.LUT(cv.cvtColor(cv.add(gray,glow),cv.COLOR_GRAY2BGR),lut)
        fade=min(1,j/3,(29-j)/5)
        frames.append(cv.addWeighted(color,.68*fade,out,.31*fade,0))
    atlas=np.vstack([np.hstack(frames[i:i+5]) for i in range(0,30,5)])
    assert cv.imwrite(str(root/(key+'.webp')),atlas,[cv.IMWRITE_WEBP_QUALITY,84])

if __name__=='__main__':
    for key in sys.argv[1:] or plans:
        print(key,flush=True)
        render(key)
