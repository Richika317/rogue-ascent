"""Render gravity separately so other skills retain their original void texture."""
from pathlib import Path
import cv2 as cv
import numpy as np

root=Path('stage/vfx')
cv.setNumThreads(1)
rng=np.random.default_rng(733)
y,x=np.mgrid[-200:200,-320:320].astype(np.float32)
r=np.hypot(x,y)
angle=np.arctan2(y,x)
noise=sum(cv.resize(rng.standard_normal((n,2*n),dtype=np.float32),(640,400),interpolation=cv.INTER_CUBIC)*(10/n)**.45 for n in [8,16,32,64,128,256])
stars=rng.random((680,4))
def master(name):
    atlas=cv.imread(str(root/(name+'.webp')),0)
    return [f for row in np.vsplit(atlas,6) for f in np.hsplit(row,5)]
void,burst=map(master,['void','astral'])
frames=[]
for j in range(30):
    t=j/30
    shock=max(0,j-15)
    radius=np.interp(j,[0,4,10,12,14,15,29],[3,42,76,62,14,1,1])
    spin=angle+2.5*np.log1p(r/36)+t*12
    tex=cv.remap(noise,x+320+29*np.cos(spin),y+200+29*np.sin(spin),cv.INTER_LINEAR,borderMode=cv.BORDER_REFLECT)
    field=np.maximum(0,.8+.22*tex+.19*np.cos(7*spin+tex))
    if j<15:
        edge=r-radius+tex*.45
        energy=field*(np.exp(-abs(edge)/33)*.8+np.exp(-abs(edge)/2)*2)
        energy+=(.55+.3*np.sin(5*spin+tex))*np.exp(-abs(edge)/80)
        energy+=void[j].astype(np.float32)/200
        energy*=np.clip(edge*.65+1,0,1)
        # The front edge of the tilted accretion disk occludes the event horizon.
        a=.32-.57*t
        u=x*np.cos(a)-y*np.sin(a)
        v=x*np.sin(a)+y*np.cos(a)
        disk=np.hypot(u,v*5)
        energy+=np.exp(-abs(disk-1.65*radius)/43)*field*(1.2+.48*np.cos(.32*disk+t*60+tex))*(v>0)
        energy+=np.exp(-abs(v)/3-abs(x)/150)*1.4
    else:
        wave=r-33-23*shock+tex*3
        energy=np.exp(-abs(wave)/10)*field*1.25
        energy+=burst[min(29,shock*2+6)].astype(np.float32)/280
        energy+=np.exp(-abs(x)/12-abs(y)/170)*1.8*np.exp(-shock/4)
        energy+=np.exp(-r/100)*np.exp(-shock/2)*1.4
    dust=np.zeros_like(r)
    for phase,b,c,d in stars:
        def location(frame):
            if frame<15:
                f=max(0,1-frame/15)
                rad=(80+b*325)*f**.65
                theta=phase*6.28+frame*(.05+.13*c)+.7*np.log1p(rad/50)
            else:
                rad=(frame-15)**.79*(9+48*b)
                theta=phase*6.28
            return int(320+rad*np.cos(theta)),int(200+rad*np.sin(theta)*.78)
        cv.line(dust,location(j),location(j-d*.82),float(c**3),1+int(d>.97))
    energy+=dust+cv.GaussianBlur(dust,(9,9),2)*3
    energy*=np.clip((1-(x/320)**2-(y/200)**2)*3,0,1)*min(1,j/3,(29-j)/6)
    e=energy[:,:,None]
    cold=np.array([1.65,.32,.77]) if j<15 else np.array([1.4,.76,.5])
    rgb=e*cold+np.maximum(0,e-.57)**2*.78
    frames.append(np.uint8(np.clip(rgb*255,0,255)))
atlas=np.vstack([np.hstack(frames[i:i+5]) for i in range(0,30,5)])
assert cv.imwrite(str(root/'singularity.webp'),atlas,[cv.IMWRITE_WEBP_QUALITY,88])
