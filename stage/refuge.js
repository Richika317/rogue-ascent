// Short floor scenes. The game retains ownership of rewards and navigation.
window.Refuge=(()=>{
 const clamp=x=>Math.min(1,Math.max(0,x))
 const ease=x=>{x=clamp(x);return x*x*(3-2*x)}
 const frac=x=>x-Math.floor(x)
 const noise=i=>frac(Math.sin(63.71*i+17)*43758.54)
 function scene(host,inn,finish){
  const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
  if(!c)return false
  canvas.className='refuge'
  canvas.setAttribute('aria-hidden','true')
  const art=(url)=>{
   const img=new Image()
   img.src='images/'+url+'.jpg'
   return img
  }
  const bg=art(inn?'bg/town':'bg/temple'),room=inn&&art('inn_bg')
  const duration=inn?2800:2350
  const lite=Stage.lite
  let w,h,s,start,last=-100,raf,ended=false,sounded=false
  function light(x,y,r,color,power){
   if(power<=0||r<=0)return
   c.save()
   c.globalCompositeOperation='lighter'
   c.globalAlpha=clamp(power)
   const grad=c.createRadialGradient(x,y,0,x,y,r)
   grad.addColorStop(0,'#fff')
   grad.addColorStop(.16,color)
   grad.addColorStop(1,color+'00')
   c.fillStyle=grad;c.fillRect(x-r,y-r,r*2,r*2)
   c.restore()
  }
  function view(img,zoom,focus=.5,alpha=1){
   if(!img.naturalWidth||!img.complete||!alpha)return
   const k=zoom*Math.max(w/img.naturalWidth,h/img.naturalHeight)
   const a=img.naturalWidth*k,b=img.naturalHeight*k
   c.globalAlpha=alpha
   c.drawImage(img,Math.min(0,Math.max(w-a,w*.5-focus*a)),(h-b)*.5,a,b)
   c.globalAlpha=1
  }
  function rays(x,amount){
   c.save()
   c.globalCompositeOperation='lighter'
   const g=c.createLinearGradient(0,0,0,h)
   g.addColorStop(0,'#ffefbc');g.addColorStop(1,'#ffbe6100')
   c.fillStyle=g
   for(let i=0;i<21;i++){
    const d=(noise(i)-.5)*w*1.8
    c.globalAlpha=amount*(.025+.12*noise(i+23))
    c.beginPath();c.moveTo(x+d*.05,-10);c.lineTo(x+d,h)
    c.lineTo(x+d+s*(.01+.14*noise(i+10)),h);c.fill()
   }
   c.restore()
  }
  function motes(t,amount){
   c.save();c.globalCompositeOperation='lighter'
   for(let i=0;i<(lite?48:96);i++){
    const x=w*noise(i)+Math.sin(t*4+i)*s*.044
    const y=h*frac(noise(i+112)-t*(.15+noise(i)*.42))
    const size=s*(.001+noise(i+201)**6*.008)
    c.globalAlpha=amount*(.55+.45*Math.sin(t*14+i))
    c.fillStyle=i%4?'#ffd997':'#fff'
    c.beginPath();c.arc(x,y,size,0,Math.PI*2);c.fill()
   }
   c.restore()
  }
  function night(t){
   const inside=ease((t-.24)/.17),dawn=ease((t-.64)/.28)
   if(inside<1)view(bg,1+.36*t,.34)
   view(room,1.18-.16*t,.5,inside)
   light(w*.5,h*.17,s*.47,'#fd8c28',inside*(.39+.04*Math.sin(t*51)))
   c.fillStyle='rgba(6,4,21,'+(.97*ease((t-.41)/.21)*(1-dawn))+')'
   c.fillRect(0,0,w,h)
   light(w*.68,h*.03,s*.94,'#ffac48',dawn*.61)
   rays(w*.67,dawn)
   motes(t,.32+.68*dawn)
  }
  function prayer(t){
   const x=w/2,y=h*.68,age=clamp((t-.47)/.53)
   view(bg,1.03+t*.19,.68)
   c.fillStyle='rgba(8,16,58,.41)';c.fillRect(0,0,w,h)
   // Mirror the temple in horizontal strips, displacing the reflection at the wavefront.
   for(let j=0;j<h-y;j+=lite?4:2){
    const dx=s*.012*Math.sin(j*.26-t*14)*(1+age*2)
    c.drawImage(canvas,0,y-j-3,w,3,dx,y+j,w,lite?4:2)
   }
   c.fillStyle='#052b53a8';c.fillRect(0,y,w,h-y)
   const burst=Math.sin(Math.PI*Math.sqrt(age))
   rays(x,.38+burst*.62)
   light(x,h*.15,s*.49,'#ffe2a4',.53)
   if(!age){
    const k=t/.47,cy=y*k*k,r=s*.022
    light(x,cy,s*.22,'#64dcff',.8)
    const g=c.createRadialGradient(x-r*.4,cy-r*.45,0,x,cy,r*1.3)
    g.addColorStop(0,'white');g.addColorStop(.47,'#55eaff');g.addColorStop(.75,'#075198');g.addColorStop(1,'white')
    c.fillStyle=g;c.beginPath();c.moveTo(x,cy-r*3)
    c.bezierCurveTo(x,cy-r,x+r,cy-r,x+r,cy)
    c.arc(x,cy,r,0,Math.PI)
    c.quadraticCurveTo(x-r,cy-r,x,cy-r*3);c.fill()
   }else{
    c.save();c.translate(x,y);c.scale(1,.22)
    for(let i=0;i<5;i++){
     const a=clamp(age*1.45-i*.105)
     if(!a)continue
     c.lineWidth=s*.013*(1-a);c.strokeStyle='rgba(158,245,255,'+(1-a)+')'
     c.beginPath();c.arc(0,0,s*.89*Math.sqrt(a),0,Math.PI*2);c.stroke()
    }
    c.restore()
    light(x,y,s*.62,'#62cbff',burst)
    for(let i=0;i<(lite?36:80);i++){
     const u=noise(i),v=noise(i+400)
     light(x+(u-.5)*s*age*1.8,y-s*age*(1.4*v-age),s*.009,'#befaff',1-age)
    }
    light(x,y,s*1.35,'#ffe69b',ease((age-.42)/.47))
   }
   motes(t,.55+burst*.45)
  }
  function paint(t){
   const scale=Math.min(devicePixelRatio,(lite?840:1440)/Math.max(innerWidth,innerHeight))
   w=Math.round(innerWidth*scale);h=Math.round(innerHeight*scale);s=Math.min(w,h)
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
   c.fillStyle='#060918';c.fillRect(0,0,w,h)
   if(inn)night(t);else prayer(t)
   const shade=c.createRadialGradient(w/2,h/2,s*.24,w/2,h/2,Math.hypot(w,h)*.52)
   shade.addColorStop(0,'#03021600');shade.addColorStop(1,'#030216bd')
   c.fillStyle=shade;c.fillRect(0,0,w,h)
  }
  function stop(){
   ended=true;cancelAnimationFrame(raf);clearTimeout(timer)
   host.removeEventListener('click',complete);tip.remove()
  }
  function complete(){
   if(ended)return
   stop()
   if(!host.isConnected)return
   if(inn){
    if(!room.naturalWidth)return finish()
    paint(1)
   }
   finish(canvas)
  }
  function tick(now){
   if(!host.isConnected)return stop()
   start??=now
   const elapsed=now-start,t=clamp(elapsed/duration)
   if(t===1||elapsed-last>=(lite?32:15)){
    last=elapsed;paint(t)
    if(!sounded&&t>=(inn?.30:.47)){
     sounded=true
     try{if(inn)SE.shopin();else SE.drop()}catch{}
    }
   }
   if(t===1)complete()
   else raf=requestAnimationFrame(tick)
  }
  host.append(canvas)
  const tip=document.createElement('span')
  tip.className='restSkip'
  tip.textContent=Stage.t('タップでスキップ')
  if(host.id==='pry'||host.classList.contains('innFilm'))host.append(tip)
  const timer=setTimeout(complete,duration+1200)
  if(inn)host.addEventListener('click',()=>{complete();window.tapGuard?.(700)})
  raf=requestAnimationFrame(tick)
  return stop
 }
 function gains(hp,fullHP,mp,fullMP){
   const gains=document.createElement('div')
   gains.className='restGains'
   for(const [key,old,current] of [['HP',hp,fullHP],['MP',mp,fullMP]]){
    const row=document.createElement('div')
    row.style.setProperty('--before',Math.min(1,old/Math.max(1,current)))
    row.innerHTML='<b>'+key+'</b><i></i><strong>+'+Math.max(0,current-old)+'</strong>'
    gains.append(row)
   }
   return gains
 }
 function stay(){
  const session=window.INN={st:0}
  const run=G,hp=G.hp,mp=G.mp
  setMode('inn')
  ui('<div data-inn=1 class="innFilm"></div>')
  const host=document.querySelector('.innFilm')
  function finish(canvas){
   if(INN!==session||G!==run||mode!=='inn'||session.st)return
   G.hp=maxHP();G.mp=maxMP();persist();session.st=1
   ui(hud()+innBody(1))
   const result=document.querySelector('[data-inn]')
   result.classList.add('innDawn')
   if(canvas)result.prepend(canvas)
   result.querySelector('button').before(gains(hp,G.hp,mp,G.mp))
   try{SE.heal()}catch{}
  }
  if(!scene(host,true,finish))finish()
 }
 return {scene,stay,gains}
})()
