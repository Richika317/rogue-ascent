# From repo root with numpy and opencv-python-headless: python tools/vfx/render.py astral fire bolt ice heal void blade
import numpy as np, cv2 as cv, random, math,sys
from math import sin,cos,exp,pi
cv.setNumThreads(1)
W,H=640,400
Y,X=np.mgrid[:H,:W].astype('f');X-=320;Y-=211
R=np.hypot(X,Y)
clip=lambda a:np.clip(a,0,1)
rs=np.random.default_rng(33)
tex=rs.standard_normal((512,512)).astype('f')
def noise(x,y):
 v=0
 for f,a in [(1,.55),(2.1,.3),(4.4,.19),(9,.11),(18,.065),(36,.04)]:
  v=v+a*cv.remap(tex,x*f+160,y*f+228,cv.INTER_CUBIC,borderMode=cv.BORDER_WRAP)
 return v
def line(im,x,y,u,v,w,b):
 cv.line(im,(int(x+320),int(y+211)),(int(u+320),int(v+211)),float(b),w)
def blur(im,r):
 k=max(1,int(r/3))
 if k==1:return cv.GaussianBlur(im,(0,0),r)
 return cv.resize(cv.GaussianBlur(cv.resize(im,(W//k,H//k),interpolation=cv.INTER_AREA),(0,0),r/k),(W,H),interpolation=cv.INTER_LINEAR)
def sparks(im,t,N,seed,up=False):
 rng=random.Random(seed);u=rng.uniform
 for i in range(N):
  age=t-u(0,.23)
  if age<0:continue
  a=u(0,6.28);s=u(45,350);vx,vy=cos(a)*s,sin(a)*s*.7
  drag=1-exp(-age*4);x=vx*drag;y=vy*drag+(-135 if up else 130)*age**2
  l=u(.008,.25)*exp(-age*6)
  line(im,x,y,x-vx*l,y-vy*l,1 if rng.random()<.93 else 2,u(.22,2.1)*max(0,1-age*1.15))
def fork(im,r,x,y,tx,ty,size):
 pts=[(x,y),(tx,ty)]
 for step in range(5):
  arr=[]
  for (x,y),(u,v) in zip(pts,pts[1:]):
   q=r.uniform(-.32,.32)
   arr.extend([(x,y),((x+u)/2+(v-y)*q,(y+v)/2-(u-x)*q)])
  pts=arr+[pts[-1]]
 for i,((x,y),(u,v)) in enumerate(zip(pts,pts[1:])):
  line(im,x,y,u,v,size,3.8 if size>1 else r.uniform(.3,1.35))
  if size>1 and i%5==2:fork(im,r,x,y,x+r.uniform(-87,87),y+r.uniform(-20,66),1)
def render(name,j):
 t=j/29
 base=np.zeros_like(R); hot=base.copy();p=base.copy()
 a=max(0,t-.19);e=1-exp(-6*a)
 rng=random.Random(42)
 x=X/60;y=Y/60
 n=noise(x*.9+2*t,y*.96+t*3)
 m=noise(x*1.3-3*t+n*.41,y*1.2+t*4+n*.46)
 f=noise(x*1.85+.8*m+t,y*1.5+n*.55+5*t)
 if name=='void':
  col=(.55,.1,1)
  theta=np.arctan2(Y*1.85,X)
  d=np.hypot(X,Y*1.85)
  w=sin(t*pi)**.7
  radius=103*w
  gas=noise(np.cos(theta-d/73+t*5)*d/48,np.sin(theta-d/73+t*5)*d/48)
  disk=abs(d-radius+gas*12)
  base+=np.exp(-disk/33)*clip(gas*.75+.85)*w*2
  hot+=np.exp(-abs(d-radius+gas*5)/4)*w*2
  for i in range(125):
   a0=i*2.4+t*3;rr=(rng.random()*210+37)*(1-t*.84)
   line(p,cos(a0)*rr,sin(a0)*rr*.54,cos(a0+.15)*rr*.9,sin(a0+.15)*rr*.54,1,rng.random()*w)
  a=0
 elif name=='blade':
  col=(.33,.78,1)
  b=t-.02
  u=X*.89-Y*.46
  d=Y*.89+X*.46+.0011*u**2+2*f
  power=clip(1-(u/310)**2)*clip((b*2100-195-u)/35)*exp(-max(0,b-.16)*4.4)
  hot+=np.exp(-abs(d)/3)*power*8
  base+=power*(np.exp(-abs(d)/19)*2+clip(m*.85+.33-abs(d)/42))
  sparks(p,max(0,t-.11),240,555)
 elif name=='fire':
  col=(1,.32,.037)
  if t<.29:
   dx=X+245*max(0,1-t/.22);dy=Y+78*max(0,1-t/.22)
   plume=np.hypot(dx*.41,dy-.29*dx)
   base+=np.maximum(0,1-plume/46+m*.42)*clip(-dx/22+.6)*2.4
   hot+=6*np.exp(-(dx**2+dy**2)/440)
  if a:
   d=np.hypot(X*.85,Y+68*a)
   r=125*e+5
   flame=(1-d/r+.29*f+.18*n)*clip(2-d/r)
   base+=np.maximum(0,flame)*4*(1-a)**1.6
   hot+=np.maximum(0,flame-.26)*5*(1-a)**3
   base+=np.exp(-((np.hypot(X*.63,Y*3-65)-166*e+4*m)/9)**2)*1.7*(1-a)**4
   sparks(p,a,440,721,True)
 elif name=='astral':
  col=(1,.47,.085)
  for i,delay in enumerate([.025,.173]):
   b=t-delay
   if b<=0:continue
   k=[-.51,.62][i];dx=X*cos(k)+Y*sin(k);dy=-X*sin(k)+Y*cos(k)
   v=dy+.00132*dx**2+3*m
   fall=clip(1-(dx/295)**2)**2*clip((b*2900-160-dx)/36)*exp(-max(0,b-.12)*5)
   base+=fall*(2.8*np.exp(-abs(v)/(14+4*m.clip(-1,1)))+np.maximum(0,.75+f-abs(v)/52))
   hot+=fall*8*np.exp(-abs(v)/3.2)
   for z in range(3):hot+=fall*.86*np.exp(-abs(v-14*z-8*n)/1.5)
  if a:
   rr=np.hypot(X*.78,Y*1.46)
   base+=3*np.exp(-abs(rr-206*e+6*n)/11)*exp(-a*4)*clip(.95+m*.64)
   base+=np.maximum(0,1-R/(100*e+2)+f*.45)*clip(1.8-R/(100*e+2))*3*exp(-4*a)
   for i in range(125):
    u=rng.uniform(-pi,pi);rad=rng.uniform(65,387)*e
    line(hot,cos(u)*rad*.17,sin(u)*rad*.1,cos(u)*rad,sin(u)*rad*.63,1,rng.uniform(.1,1.8)*exp(-a*7))
   sparks(p,a,510,678)
 elif name=='bolt':
  col=(.36,.27,1)
  rng=random.Random(j//2)
  for i in range(4):
   b=t-.1-i*.123
   if 0<=b<.24:
    layer=base*0
    for k in range(3):
     fork(layer,rng,rng.uniform(-172,172),-214,rng.uniform(-24,24),8,k+1)
    hot+=layer*exp(-b*12)
    base+=np.exp(-R/80)*exp(-b*10)*clip(1+n*.8)*1.76
  if a:
   for i in range(7):
    b=i*.9+t
    fork(base,rng,0,10,cos(b)*216*e,sin(b)*107*e,1)
   sparks(p,a,256,305)
 elif name=='ice':
  col=(.105,.66,1)
  if a:
   base+=np.maximum(0,.96+m*.4-R/140)*clip(1.5-R/170)*(1-a)
   for i in range(95):
    k=rng.uniform(0,2*pi);s=rng.uniform(25,176);z=rng.uniform(0,1)
    u=clip((a-.13*z)*7)
    h=(rng.uniform(24,123) if i<18 else rng.uniform(4,30))*u
    w=h*rng.uniform(.09,.28)
    cx=cos(k)*s*e*1.31;cy=sin(k)*s*e*.75+40*a*a
    k+=a*(.27 if i<18 else 4)*sin(i)
    def at(l,v):return (int(320+cx+cos(k)*l-sin(k)*v),int(211+cy+sin(k)*l+cos(k)*v))
    pts=[at(h,0),at(h*.35,w),at(-h*.59,0),at(h*.38,-w)]
    for q in range(4):
     cv.fillConvexPoly(base,np.array([pts[q],pts[(q+1)%4],at(h*.23,-w*.27)]),float((.18+.9*abs(sin(q*4+i+t*5))**4)*(1-a*.7)))
    cv.polylines(hot,[np.array(pts)],True,float(1.3*abs(cos(t*6+i))**3),1)
   sparks(p,a,265,80)
  else:base+=np.exp(-R/61)*clip(.8+n)*t*6
 else:
  col=(.17,1,.64)
  for i in range(4):
   angle=np.arctan2(Y,X)
   rr=R+12*n
   base+=np.exp(-abs(rr-(90+35*sin(4*t+i)+28*np.sin(angle*3+i+5*t)))/7)*clip(.7+f*.6)*.57
  sparks(p,t,270,98,True)
 if a:
  hot+=np.exp(-R/18)*exp(-a*7)*19+np.exp(-abs(Y)/2.7-abs(X)/140)*exp(-a*7)*4
  base+=np.exp(-R/94)*clip(n*.55+.6)*exp(-3*a)*1.1
 hot+=p*.8
 lum=hot+base
 light=blur(lum,2)*.43+blur(lum,10)*.72+blur(lum,32)*.83
 val=(base+light)*clip((1-t)*3.6)
 core=hot*clip((1-t)*3.6)
 rgb=np.stack([val*c+core*(.48+c*.4)+val**2*(.04+c*.02) for c in col],2)
 alpha=clip((320-abs(X))/52)*clip((200-abs(Y+11))/46)*clip((1-t)*6)*clip(t*18)
 return (255*(1-np.exp(-rgb))*alpha[:,:,None]).astype('uint8')[:,:,::-1]
for name in sys.argv[1:]:
 sheet=np.vstack([np.hstack([render(name,j*5+i) for i in range(5)]) for j in range(6)])
 cv.imwrite('stage/vfx/'+name+'.webp',sheet,[cv.IMWRITE_WEBP_QUALITY,86])
 print(name,flush=True)
