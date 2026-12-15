// Burn through the actual enemy silhouette. All visual randomness stays out of combat RNG.
window.DefeatFX=(()=>{
 const clamp=x=>Math.max(0,Math.min(1,x))
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
 const seed=i=>{const n=Math.sin(i*77.73+913)*43758.545;return n-Math.floor(n)}
 const tier=e=>e.boss?(e.bn==='迷宮の主'?3:2):e.mini?1:0
 const durations=[980,1680,3150,5050]
 const textures=new Map(),finishing=new WeakSet()
 function texture(key){
  if(!textures.has(key)){
   const img=new Image()
   img.src='stage/vfx/'+key+'.webp?v=935'
   textures.set(key,img)
   img.decode().catch(()=>textures.delete(key))
  }
  return textures.get(key)
 }
 function prepare(level){
  if(level)texture('fire')
  if(level>=2)texture(level===3?'world_end':'rupture')
 }
 function sound(kind,level){
  try{
   if(kind==='break')level>=2?SE.bossDefeat():SE.defeat()
   else if(kind==='blast')SE.fire()
   if(!level||level===3||mute||!VOL.se)return
   const a=ac()
   if(!a)return
   const blast=kind==='blast',len=blast?.32:.82
   const osc=a.createOscillator(),gain=a.createGain(),t=a.currentTime
   osc.frequency.setValueAtTime(blast?114:158,t)
   osc.frequency.exponentialRampToValueAtTime(28,t+len)
   gain.gain.setValueAtTime(.0001,t)
   gain.gain.exponentialRampToValueAtTime(VOL.se*(blast?.09:.18)+.0001,t+.018)
   gain.gain.exponentialRampToValueAtTime(.0001,t+len)
   osc.connect(gain);gain.connect(seBus(a));osc.start();osc.stop(t+len)
  }catch{}
 }
 function silhouette(img,limit){
  const surface=document.createElement('canvas'),ctx=surface.getContext('2d')
  const w=surface.width=Math.max(1,Math.round(limit*Math.min(1,img.naturalWidth/img.naturalHeight)))
  const h=surface.height=Math.max(1,Math.round(w*img.naturalHeight/img.naturalWidth))
  ctx.drawImage(img,0,0,w,h)
  const frame=ctx.getImageData(0,0,w,h),pixels=frame.data,src=pixels.slice()
  const erosion=new Float32Array(w*h),sparks=[]
  const points=new Map()
  for(let gy=-5;gy<=5;gy++)for(let gx=-6;gx<=6;gx++){
   const n=gx+gy*53
   points.set(n,[gx+seed(n),gy+seed(n+904)])
  }
  // Distance between the two nearest fracture seeds creates branching seams.
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=y*w+x
   if(!src[i*4+3])continue
   const u=x/w-.5,v=y/h-.5,px=u*8+.09*Math.sin(y*.42),py=v*6+.08*Math.sin(x*.29)
   let a=10,b=10
   for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
    const gx=Math.floor(px)+j,gy=Math.floor(py)+k,n=gx+gy*53
    const point=points.get(n),dx=px-point[0],dy=py-point[1]
    const d=dx*dx+dy*dy
    if(d<a){b=a;a=d}else if(d<b)b=d
   }
   const r=Math.hypot(u,v)
   erosion[i]=.42*r+.61*Math.min(1,Math.sqrt(b-a))+.09*seed(i)
   if(src[i*4+3]>150&&seed(i+101)<.013)sparks.push([u,v,erosion[i],seed(i+4),seed(i+8)])
  }
  return {surface,sparks,burn(amount,final){
   for(let i=0;i<erosion.length;i++){
    const j=i*4
    if(!src[j+3])continue
    const d=erosion[i]-amount
    if(d<0){pixels[j+3]=0;continue}
    const light=clamp(1-d/.105)
    pixels[j]=src[j]+light*(final?185:400)
    pixels[j+1]=src[j+1]+light*light*300
    pixels[j+2]=src[j+2]+(final?light*380:light**4*255)
   }
   ctx.putImageData(frame,0,0)
  }}
 }
 function run(img,level,done,valid=()=>true){
  const cv=document.createElement('canvas'),c=cv.getContext('2d')
  if(!c||!img?.naturalWidth)return false
  const lite=Stage.lite,boss=level>=2,final=level===3
  const duration=level===0&&Stage.quickDefeat()?480:durations[level],impact=[.23,.38,.52,.62][level]
  const world=final?'world_end':'rupture'
  prepare(level)
  const sprite=silhouette(img,lite?280:440)
  const r=img.getBoundingClientRect(),W=innerWidth,H=innerHeight
  const ratio=Math.min(devicePixelRatio,(lite?920:1540)/Math.max(W,H))
  cv.width=Math.round(W*ratio);cv.height=Math.round(H*ratio)
  cv.className='defeatFilm'
  cv.dataset.tier=level
  cv.setAttribute('aria-hidden','true')
  c.scale(ratio,ratio)
  const x=r.x+r.width*.5,y=r.y+r.height*.5
  const unit=Math.min(W,H),span=Math.min(Math.max(r.width,r.height),unit*1.2)
  // Render the black-backed film strips separately so their borders disappear
  // against the arena as well as against opaque pixels of the sprite.
  const fx=cv.cloneNode(),f=fx.getContext('2d')
  fx.className='defeatLight'
  f.scale(ratio,ratio)
  const actor=img.closest('.aenemy')||img
  const visibility=actor.style.visibility
  actor.style.visibility='hidden'
  document.body.append(cv,fx)
  function glow(X,Y,radius,hue,alpha){
   if(alpha<=0||radius<=0)return
   c.save();c.globalCompositeOperation='lighter';c.globalAlpha=clamp(alpha)
   const g=c.createRadialGradient(X,Y,0,X,Y,radius)
   g.addColorStop(0,'white');g.addColorStop(.1,hue);g.addColorStop(1,hue+'00')
   c.fillStyle=g;c.fillRect(X-radius,Y-radius,2*radius,2*radius);c.restore()
  }
  // Isolate the atlas cell before scaling. The outer glow must reach zero
  // before the edge even when the entire blast fits inside the viewport.
  const cell=final&&document.createElement('canvas'),buffer=cell&&cell.getContext('2d')
  let feather
  if(final){
   cell.width=480;cell.height=300
   feather=buffer.createRadialGradient(.5,.5,.29,.5,.5,.49)
   feather.addColorStop(0,'#fff')
   feather.addColorStop(.25,'#ffffffdc')
   feather.addColorStop(.75,'#ffffff23')
   feather.addColorStop(1,'#ffffff00')
  }
  function film(key,t,X,Y,size,opacity=1){
   const sheet=textures.get(key)
   if(t<0||t>=1||!sheet?.complete||!sheet.naturalWidth)return
   const cols=key==='world_end'?6:5,n=Math.floor(t*(cols===6?60:30))
   const sw=sheet.naturalWidth/cols,sh=sheet.naturalHeight/(cols===6?10:6)
   f.save();f.globalCompositeOperation='screen';f.globalAlpha=opacity*clamp(Math.min(t*12,(1-t)*8))
   if(final){
    buffer.save()
    buffer.scale(cell.width,cell.height)
    buffer.clearRect(0,0,1,1)
    buffer.drawImage(sheet,n%cols*sw+1,Math.floor(n/cols)*sh+1,sw-2,sh-2,0,0,1,1)
    buffer.globalCompositeOperation='destination-in'
    buffer.fillStyle=feather
    buffer.fillRect(0,0,1,1)
    buffer.restore()
    f.drawImage(cell,X-size/2,Y-size*.3125,size,size*.625)
   }else f.drawImage(sheet,n%cols*sw,Math.floor(n/cols)*sh,sw,sh,X-size/2,Y-size*.3125,size,size*.625)
   f.restore()
  }
  let start,last=-100,ended=false,broken=false,flashes=0,raf
  const bursts=level===3?7:boss?4:level?2:0
  function end(){
   if(ended)return
   ended=true;cancelAnimationFrame(raf);clearTimeout(timeout)
   cv.remove();fx.remove()
   if(valid())done()
   else actor.style.visibility=visibility
  }
  const timeout=setTimeout(end,duration+550)
  function draw(t){
   const after=t-impact,phase=clamp(after/(1-impact))
   const charge=clamp(t/impact),pull=final?smooth((t-.33)/.27)*(1-smooth(after/.07)):0
   const flash=Math.exp(-Math.abs(after)*duration/(after<0?26:124))
   const burn=charge*(boss?.19:.10)+smooth(phase*1.8)*1.05
   c.clearRect(0,0,W,H);f.clearRect(0,0,W,H)
   c.fillStyle='rgba(4,2,18,'+((boss?.73:.27)*smooth(charge*4)+pull*.24)*(1-smooth(phase*1.22))+')'
   c.fillRect(0,0,W,H)
   if(phase<.56){
    sprite.burn(burn,final)
    const scale=(1+.042*charge+.22*phase)*(final?1-.97*smooth((t-.33)/.25):1)
    const shake=SV.shk===0?0:span*(boss?.012:.006)*charge
    c.save();c.translate(x+Math.sin(t*283)*shake,y+Math.sin(t*228)*shake)
    c.scale(scale,scale);c.globalAlpha=1-smooth(phase*2.1)
    c.drawImage(sprite.surface,-r.width/2,-r.height/2,r.width,r.height);c.restore()
   }
   for(let i=0;i<bursts;i++){
    const a=i*2.4+.5,k=(t-.04-i*(final?.05:.082))*duration/720
    if(k>=0&&flashes<=i){if(k<.48)sound('blast',level);flashes=i+1}
    film('fire',k,x+Math.cos(a)*span*.25,y+Math.sin(a)*span*.16,span*(.79+.26*seed(i)))
   }
   if(after>=0&&!broken){
    broken=true;sound('break',level)
    if(boss&&SV.shk!==0)scrShake(final?22:13,final?580:310)
   }
   if(boss){
    const speed=final?.88:.78
    const collapse=final?smooth((t-.39)/.18):0
    const eruption=final?smooth((after+.012)/.09):1
    const size=final?(1-collapse*.92+eruption*.98)*Math.min(1.68*W,2.55*H):Math.min(1.64*W,2.15*H)
    film(world,after/speed+(final?34/60:13/30),x,y,size,final?.86:.92)
   }
   const hue=final?'#93bcff':'#ffad43'
   if(final&&pull>0){
    c.save();c.translate(x,y);c.globalCompositeOperation='lighter'
    for(let i=0;i<(lite?90:180);i++){
     const a=i*2.4+pull*1.7,dist=(1-pull)*unit*(.25+seed(i)*1.2)
     c.strokeStyle='rgba(152,202,255,'+pull*seed(i+11)+')';c.lineWidth=1+seed(i)*2
     c.beginPath();c.moveTo(dist*Math.cos(a),dist*Math.sin(a));c.lineTo(dist*.8*Math.cos(a-.065),dist*.8*Math.sin(a-.065));c.stroke()
    }
    c.restore()
   }
   glow(x,y,span*.48*(1-pull*.94),hue,charge*(1-smooth(phase*2))*.62)
   glow(x,y,(boss?1.45:.68)*span,hue,flash)
   c.save();c.globalCompositeOperation='lighter'
   for(const [u,v,delay,p,q] of sprite.sparks){
    const life=(phase-.32*delay)/(q*.35+.39)
    if(life<0||life>1)continue
    const z=1+life*(.8+p*3.5)
    const X=x+u*r.width*z,Y=y+v*r.height*z+span*(life*life*.42-life*q*.55)
    const size=(.8+p*p*3.2)*(1-life)
    c.globalAlpha=(1-life)*.97;c.fillStyle=q>.55?'#fff7c6':hue
    c.beginPath();c.arc(X,Y,size,0,Math.PI*2);c.fill()
   }
   c.restore()
  }
  function tick(now){
   if(!valid()||!cv.isConnected)return end()
   start??=now
   const ms=now-start
   if(ms>=duration)return end()
   if(ms-last>=(lite?31:15)){
    last=ms
    draw(ms/duration)
   }
   raf=requestAnimationFrame(tick)
  }
  raf=requestAnimationFrame(tick)
  return true
 }
 function battle(){
  const session=B,img=document.querySelector('.arena .aenemy img')
  if(finishing.has(session))return true
  if(!img?.naturalWidth)return false
  finishing.add(session)
  const level=tier(B.e),valid=()=>B===session&&!session.abort&&!!G
  prepare(level)
  B.over=1;clearInterval(IV);bt()
  const start=performance.now()
  function launch(){
   if(!valid())return
   if(window.GaugeFX?.pending('e')&&performance.now()-start<1400)return requestAnimationFrame(launch)
   const target=document.querySelector('.arena .aenemy img')
   const finish=()=>{if(valid()){session.dead=2;win()}}
   try{
    if(run(target,level,finish,valid)){session.dead=2;return}
   }catch(err){console.warn(err)}
   finish()
  }
  requestAnimationFrame(launch)
  return true
 }
 return {battle,run,tier,prepare}
})()
