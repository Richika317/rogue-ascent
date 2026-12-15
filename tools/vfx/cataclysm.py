"""Offline 60-frame planet destruction and 30-frame fault rupture."""
from pathlib import Path
import numpy as np
import cv2 as cv

cv.setNumThreads(1)
rng=np.random.default_rng(934)
root=Path('stage/vfx')
y,x=np.mgrid[-200:200,-320:320].astype(np.float32)
r=np.hypot(x,y)
angle=np.arctan2(y,x)
def noise():
    return sum(cv.resize(rng.standard_normal((n,n*2),dtype=np.float32),(640,400),interpolation=cv.INTER_CUBIC)*(9/n)**.34 for n in [8,17,34,68,137,271])
rock,gas,cloud=noise(),noise(),noise()
def master(name):
    a=cv.imread(str(root/(name+'.webp')))
    return [f.astype(np.float32)/255 for row in np.vsplit(a,6) for f in np.hsplit(row,5)]
sun,fire,bolt=map(master,['astral','fire','bolt'])
def tint(v,bgr):
    return v[:,:,None]*np.array(bgr,np.float32)
def glow(v):
    return v+cv.GaussianBlur(v,(9,9),2)*1.6+cv.resize(cv.GaussianBlur(cv.resize(v,(160,100)),(19,19),6),(640,400))*2.7
def faults(n):
    field=np.zeros_like(x)
    def run(pos,a,size,depth):
        for i in range(size):
            p=pos.copy()
            th=a+rng.normal()*.55
            pos+=np.array([np.cos(th),np.sin(th)])*rng.uniform(2,6)
            cv.line(field,tuple(p.astype(int)),tuple(pos.astype(int)),float(rng.uniform(.4,1)),depth)
            if depth>1 and rng.random()<.14:
                run(pos.copy(),a+rng.choice([-1,1])*.86,14,depth-1)
    for a in np.linspace(0,np.pi*2,n,endpoint=False):
        run(np.array([320.,200.]),a,94,2)
    return field
crack=faults(11)
stars=np.zeros_like(r)
for _ in range(1300):
    stars[rng.integers(400),rng.integers(640)]=rng.uniform(.2,1.4)
stars=glow(stars)
chunks=rng.uniform(size=(390,5))
def fragments(img,t):
    for a,b,c,d,e in chunks:
        phi=a*np.pi*2
        dist=(12+42*b)*t**.73
        center=[320+np.cos(phi)*dist,200+np.sin(phi)*dist*.77+.39*t*t]
        th=phi+t*(d-.5)
        rad=(1+13*c**5)*min(1,t*.5)
        angles=th+np.array([0,1.7,3.3,4.9])
        pts=np.int32(center+np.stack([np.cos(angles),np.sin(angles)*.54],1)*rad)
        cv.fillConvexPoly(img,pts,(.045,.045,.13))
        cv.polylines(img,[pts[:3]],False,(.18,.46,1.15),1)
def nova(t):
    ring=r-20-18*t+gas*4
    v=np.exp(-abs(ring)/9)*np.maximum(0,1+cloud*.48)
    v+=np.maximum(0,.7+np.sin(angle*74+rock)*.55)*np.exp(-r/190-t/7)
    rgb=tint(v,(.46,.72,1.2))
    rgb+=sun[min(29,6+int(t*1.28))]*1.2
    rgb+=tint(np.exp(-abs(y)/5-t/8),(1,.8,.8))
    fragments(rgb,t)
    return rgb

world=[]
for j in range(60):
    t=j/60
    img=tint(stars*(.7+.25*np.cos(gas+j*.4))+np.maximum(0,cloud)*.055,(1,.43,.71))
    if j<34:
        radius=np.interp(j,[0,9,23,29,33],[21,92,107,117,81])
        q=r/radius
        z=np.sqrt(np.clip(1-q*q,0,1))
        u=320+145*np.arctan2(x/radius,z)+j*3
        v=200+142*np.arcsin(np.clip(y/radius,-1,1))
        u,v=u.astype(np.float32),v.astype(np.float32)
        terrain=cv.remap(rock,u,v,cv.INTER_LINEAR,borderMode=cv.BORDER_WRAP)
        clouds=cv.remap(cloud,u-j*1.5,v,cv.INTER_LINEAR,borderMode=cv.BORDER_WRAP)
        light=np.clip(.66*z-.67*x/radius-.55*y/radius,.05,1)
        planet=tint(light,(.47,.2,.085))+tint(light*np.clip(terrain*4,0,1),(-.18,.22,.065))
        planet+=tint(light*np.clip(clouds-.35,0,1)*.93,(1,1,1))
        planet+=tint((1-z)**2,(1.2,.84,.36))
        img=np.where((q<1)[:,:,None],planet,img)
        img+=tint(np.exp(-abs(r-radius)/9),(1,.44,.18))
        hot=np.clip((j-12)*10-r+gas*14,0,16)/16
        img+=tint(glow(crack*hot*(q<1))*(.8+t),(.18,.52,1.8))
        if 9<j<33:
            img+=bolt[3+(j-10)%12]*.42
            width=1+(j-10)**2*.035
            img+=tint(np.exp(-abs(x+gas*1.4)/width)*(y<0),(1.1,.7,1.35))
        if j>25:img+=tint(np.exp(-r/((j-25)*8))*(j-25)*.55,(.6,1,1.4))
    else:
        k=j-34
        img+=nova(k)
        img+=tint(np.exp(-abs(x)/(4+3*k)-k/5),(1.7,1.5,2))
        if k>=4:
            img+=fire[min(29,k+2)]*.72
    world.append(cv.resize(np.uint8(np.clip(img*255*min(1,j/4,(59-j)/9),0,255)),(480,300),interpolation=cv.INTER_AREA))

quake=[]
for j in range(30):
    h=np.hypot(x,y*2.45)
    mask=np.clip((j*39-h+rock*20)/55,0,1)
    magma=cv.remap(crack,x+320,200+y*2.45,cv.INTER_LINEAR)
    img=tint(glow(magma*mask)*np.maximum(.1,1+gas*.25),(.13,.52,1.3))
    img+=tint(mask*np.maximum(0,gas+.8)*.12,(.09,.32,.64))
    for i,px in enumerate([-155,140,-73,68,0]):
        k=j-4-2*i
        if k>=0:
            v=np.exp(-abs(x-px+cloud*4)/(5+k*1.2))*np.clip((k*31+y)/30,0,1)*(y<42)
            img+=tint(v*np.exp(-k*.115),(.26,.84,1.6))
    if j>=13:img+=nova(j-13)
    edge=np.clip((1-(x/320)**2-(y/200)**2)*4,0,1)
    quake.append(np.uint8(np.clip(img*255*min(1,j/3,(29-j)/6)*edge[:,:,None],0,255)))
for name,frames,n in [('world_end',world,6),('rupture',quake,5)]:
    atlas=np.vstack([np.hstack(frames[i:i+n]) for i in range(0,len(frames),n)])
    assert cv.imwrite(str(root/(name+'.webp')),atlas,[cv.IMWRITE_WEBP_QUALITY,87])
cv.imwrite('../cat.jpg',np.vstack([np.hstack([cv.resize(seq[k],(190,118)) for k in nums]) for seq,nums in [(world,[8,15,23,32]),(world,[34,40,46,53]),(quake,[6,12,17,22])]]))
