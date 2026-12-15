// Each row is id, motif, palette, hit/particle count, orientation, optional second motif.
window.CardFX=(()=>{
const profiles={}
function add(id,style){
 const [motif,tint,hits,angle,second]=style.split(' ')
 profiles[id]={motif,col:'#'+tint,n:+hits,angle:+angle,second}
}
const list=`
a1 slash fff6bd 1 -32
a2 smash ff902d 5 80
a3 slash ff733e 1 64
a4 fire ff6726 1 -18
a5 bolt ffd039 2 7
a6 lance 73faff 1 -5
a7 drain f62c62 9 15
a8 lance e0f9ff 3 -20
a9 wind 55e7c8 5 17
a10 slash f9cb83 4 -12
a11 fire ff3926 6 0
a12 slash 54bbff 5 65
a13 star bbb2ff 7 -15 slash
a14 slash f697ff 10 35
a15 moon 8ab9ff 16 22 slash
a16 ice 7fdaff 5 10
a17 meteor ff631e 4 60
a18 slash c1ccd7 1 -9
a19 impact ffb628 3 16 star
a20 seal 9abaff 3 25
a21 eclipse b870ff 8 60 meteor
a22 slash fdb3ed 1 21
a23 lance fdbbff 2 -55 star
a24 smash f9884a 7 -15 slash
a25 slash ffd481 2 90 quake
sb1 shield ef913d 6 0 break
c1 shield 55efff 4 0 slash
w1 wall 62baff 5 0
d1 shield 6cdafe 4 0
d2 shield 54b2ff 6 0 wall
d3 shield ffe2a0 8 0 seal
gd1 shield a08f90 3 0 break
iga wing fde7ac 8 0 shield
h1 heal 92ffce 5 10
h2 heal 70ff94 9 15 wave
h3 drop 3affea 7 15 heal
h4 heal c8ffad 3 20
h5 wing ffdba8 12 30 heal
ap1 up ff7748 3 0 slash
mu1 up d78aff 4 0 seal
du1 up 7be7ff 2 0 shield
du2 up 407aff 5 0 wall
mb1 seal b8afff 6 0 shield
dn1 down a184ed 4 0
po1 poison aef24a 6 20
po2 poison bf4bfb 12 0 skull
pa1 bolt ffff75 4 28 seal
fz1 ice a4ffff 8 0 seal
sl1 sleep a78aff 4 22
fk1 wind 95fada 3 -15 slash
fk2 vine 62ea64 5 20
fk3 fire ff7d2d 3 45 slash
fk4 quake dfac79 8 90 smash
gl1 voice e98f50 2 16
gl2 voice f6cd51 8 -12 bolt
va1 slash ffe9c8 2 -38
va2 wing ffffca 6 38 lance
sp_w1 impact ffaa32 2 44 slash
sp_w2 slash ff7538 3 12 lance
sp_w3 shield ffbc74 5 0 smash
sp_m1 fire ff4b14 9 12 meteor
sp_m2 seal c686ff 6 0 bolt
sp_m3 ice 70ffff 12 0 frost
sp_p1 heal 62fabb 8 35 seal
sp_p2 wing ff742d 9 45 fire
sp_p3 wing fdebb2 7 0 seal
sp_r1 lance 59fcce 3 7 wind
sp_r2 slash a6ff42 3 -30 poison
sp_r3 eclipse fd3257 2 48 slash
sp_g1 smash fe7d40 6 0 down
sp_g2 pulse ff66bc 6 8 up
sp_g3 dice ffbf2c 3 21 star
sp_v1 rose ff568c 10 20 wing
sp_v2 wing 92dfff 5 0 shield
sp_v3 heal ffcffd 14 18 rose
sp_x1 shield ffda84 3 25 lance
sp_x2 shield 43cdff 8 0 quake
sp_x3 seal ffdc8f 8 0 wall
sp_a1 star ff70dc 8 25 bolt
sp_a2 stage f099ff 5 15 star
sp_a3 twins ffb4bd 2 0 slash
sp_f1 gear ff7038 7 30 smash
sp_f2 smash ff333b 8 0 sleep
sp_f3 gear ffb03f 10 5 slash
sp_d1 lance b4ecff 3 -25
sp_d2 lance fce0a8 1 0 seal
sp_d3 tea 96e7a9 5 0 heal
sp_u1 moon ffa6da 3 -20 claw
sp_u2 claw e62861 6 35 drain
sp_u3 skull b67aff 6 0 eclipse
grv eclipse 9442fc 6 0 down`
for(const line of list.trim().split('\n'))add(line.split(' ')[0],line.slice(line.indexOf(' ')+1))
const bosses=[
 'smash ff9d62 5 0 quake','voice ff5920 4 0 slash','fire ff5508 7 0 wave','skull c4e2ee 3 0 drain','eclipse b67aff 1 54 slash','frost 77eeff 9 0 ice','bolt f6c555 5 -20 quake','wing d7b5ff 3 0 lance','eclipse 963aff 10 0 drain','quake f86a23 12 25 meteor',
 'lance 94e8c4 2 11 smash','wind bdfed6 5 7 slash','lance a6f34c 3 -40 vine','claw ffca74 3 47','sleep fda9ee 7 28 rose','vine 6be877 8 16 wall','wind 48bfff 3 12 lance','vine b683fc 8 28 wave','claw 6795ff 4 12 drain','stage fffff2 4 0 bolt','voice ffcf66 5 20 fire','voice ca9dff 4 30 bolt','slash ffdf67 2 22 fire','eclipse c083ff 6 40 moon','lance aafaff 5 52 star','smash c78fff 6 12 ice','ice 58fff9 7 52 wave','meteor 9765cd 6 71 quake']
bosses.forEach((recipe,i)=>{
 add('bsp'+i,recipe)
 if(i<9){add('tfb'+i,recipe);add('tf'+i,'morph '+recipe.split(' ')[1]+' '+(i+3)+' '+(i*17)+' '+recipe.split(' ')[0])}
})
const tau=Math.PI*2,rad=Math.PI/180,cl=x=>Math.min(1,Math.max(0,x)),out=x=>1-(1-cl(x))**3
function path(c,pts,w,color,fill=false){
 c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
 c.strokeStyle=c.fillStyle=color;c.lineWidth=w
 if(fill)c.fill();else c.stroke()
}
function ring(c,r,w,color,n=0){
 c.beginPath()
 if(n){for(let i=0;i<=n;i++)c.lineTo(r*Math.cos(i*tau/n),r*Math.sin(i*tau/n))}
 else c.arc(0,0,r,0,tau)
 c.lineWidth=w;c.strokeStyle=color;c.stroke()
}
function flare(c,x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,'#fff');g.addColorStop(.25,col);g.addColorStop(1,col+'00')
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function paint(c,key,p,t){
 const {col,n,angle}=p,phase=angle*rad,a=out(t*1.6),h='#fff9ee'
 c.save();c.globalAlpha*=cl(t*13)*cl((1-t)*3);c.lineJoin='round';c.lineCap='round'
 const line=(pts,w=2,color=col)=>path(c,pts,w,color),poly=(pts,color=col)=>path(c,pts,1,color,true)
 const circle=(r,w=2,color=col,s=0)=>ring(c,r,w,color,s)
 function stamp(txt,x,y,size,color=h){
 c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font='bold '+size+'px serif';c.fillText(txt,x,y)
 }
 function times(count,f){for(let i=0;i<count;i++){c.save();f(i,i*tau/count);c.restore()}}
 switch(key){
 case 'slash':case 'claw':case 'lance':case 'break':
 times(n,i=>{
 const u=cl((t-i*.54/n)*3.1);if(!u||u===1)return
 c.globalAlpha*=Math.sin(u*Math.PI)
 c.rotate(phase+(key==='claw'?0:key==='lance'?i*.09:(i%2?-1.45:0)+i*.19))
 c.translate(0,(i-(n-1)/2)*Math.min(22,100/n))
 const l=key==='break'?64:153,x=-l+2*l*out(u)
 c.beginPath();c.moveTo(-l+u*u*l*2,14);c.quadraticCurveTo(0,key==='lance'?8:-44,x,4);c.quadraticCurveTo(0,key==='lance'?21:-12,-l+u*u*l*2,14)
 c.fillStyle=col;c.fill();line([-l+u*u*l*2,14,x,4],2,h);flare(c,x,4,17,col)
 });break
 case 'bolt':
 times(n,(i,b)=>{const u=cl(t*3-i*.53/n);c.rotate(phase+Math.sin(b)*.55);const pts=[]
 for(let j=0;j<=12*u;j++)pts.push((Math.sin(j*19+i*42+Math.floor(t*12))*17+i*8)*(1-j/12),-174+j*15)
 line(pts,9,col);line(pts,2,h)});break
 case 'ice':case 'frost':case 'meteor':case 'fire':
 times(n,(i,b)=>{
 const u=cl((t-i*.34/n)*2.6)
 if(!u)return
 c.rotate(key==='meteor'?phase-1.5:key==='fire'&&n===1?phase-1.57:b+phase)
 if(key==='fire'||key==='meteor'){
 const y=-150+154*out(u)
 c.translate(n===1?0:17*Math.sin(i*41),y)
 for(let j=4;j>=0;j--)flare(c,Math.sin(i+j+t*12)*j,-j*11,Math.max(1,(n===1?44:29)-4*j),col)
 }else{
 const v=key==='frost'?out(u)*90:110-75*out(u)
 c.translate(0,-v);c.scale(u,u);poly([0,-59,15,2,0,42,-15,2]);poly([0,-59,4,0,-15,2],h);line([0,-47,0,30],2,h)
 }});break
 case 'smash':case 'quake':case 'impact':
 if(key==='impact'){c.rotate(phase+t);circle(93*a,3,col,8);circle(71*a,2,h,4)}
 times(n,(i,b)=>{c.rotate(b+phase);line([0,0,13,40*a,-3,65*a,8,(94+i%3*22)*a],4);c.translate(0,(80+i%3*24)*a);c.rotate(t*9);poly([-5,-7,10,-3,6,9,-7,5])})
 circle(116*a,4,h);flare(c,0,0,110*(1-t)+1,col);break
 case 'shield':case 'wall':
 c.scale(a,a)
 if(key==='shield'){
 const shape=[0,-82,68,-54,56,24,0,88,-56,24,-68,-54,0,-82]
 poly(shape,col+'77');line(shape,5,col);c.scale(.86,.86);line(shape,2,h);stamp('✦',0,0,66)
 }else times(n,i=>{c.translate((i-(n-1)/2)*32,0);c.scale(.62,1.65);circle(30,5,col,6);circle(23,1,h,6)})
 break
 case 'heal':case 'poison':case 'sleep':case 'drain':case 'drop':case 'rose':case 'star':
 times(n,(i,b)=>{
 const u=cl((t-i*.22/n)*1.4),r=key==='drain'?120*(1-u):key==='star'||key==='rose'?95*out(u):85
 const x=Math.cos(b+phase+t)*r,y=['star','drain','rose'].includes(key)?Math.sin(b+phase+t)*r:76-168*u+Math.sin(i*17)*25
 c.translate(x,y);flare(c,0,0,16,col)
 if(key==='poison'){circle(10+i%4*3,3);stamp('·',3,-4,18)}
 else if(key==='rose'){c.rotate(b+t*5);poly([0,12,-11,-6,-4,-13,0,-8,6,-12,11,-6])}
 else stamp(({heal:'✚',sleep:'Z',star:'✦',drop:'♦',drain:'♠'})[key],0,0,25+i%3*5)
 });break
 case 'wing':case 'vine':
 times(2,i=>{if(i)c.scale(-1,1);times(n,j=>{c.rotate((-.85+j*1.35/n)*a)
 const x=(140-j*6)*a
 if(key==='vine'){c.beginPath();c.moveTo(0,30);c.bezierCurveTo(56,58,19,-98,x,-69);c.strokeStyle=col;c.lineWidth=4;c.stroke()}
 else poly([0,16,x,-42,x*.72,-8,36,26],j%2?h:col)})});break
 case 'wind':case 'wave':case 'voice':
 times(n,i=>{c.translate(0,key==='wind'?60-i*31:0);c.scale(1,key==='wind'?.23:.68)
 c.beginPath();c.arc(0,0,(30+i*91/n)*a,t*10+i,t*10+i+5.4);c.strokeStyle=i%2?col:h;c.lineWidth=6;c.stroke()});break
 case 'moon':case 'eclipse':
 flare(c,0,0,124*a+.1,col);c.globalCompositeOperation='source-over';c.fillStyle='#100d28';c.beginPath();c.arc(key==='moon'?100*t:0,0,62*a,0,tau);c.fill();circle(62*a,3,col);break
 case 'tea':
 c.translate(0,12+25*(1-a));circle(0,1)
 line([38,6,66,6,62,24,36,30],6,h);poly([-48,0,48,0,30,39,-30,39],h);line([-62,45,62,45],4,col);line([-40,6,40,6],6,col)
 times(3,i=>{c.beginPath();c.moveTo(i*23-23,-9);c.bezierCurveTo(-52+i*25,-31,24+i*21,-36,-28+i*22+8*Math.cos(t*10),-80*a);c.strokeStyle=h;c.lineWidth=3;c.stroke()});break
 case 'dice':
 times(3,i=>{c.translate((i-1)*61,Math.sin(t*10+i)*32*(1-t));c.rotate((1-a)*6+i*.15);c.fillStyle=col;c.fillRect(-25,-25,50,50);stamp(['⚀','⚂','⚅'][i],0,2,49,'#421411')});break
 case 'up':case 'down':
 if(key==='down')c.rotate(Math.PI)
 times(n,i=>{let y=78+i*26-203*t;line([-39,y,0,y-22,39,y],8,col);line([-39,y,0,y-22,39,y],2,h)});break
 case 'stage':
 times(n,i=>{c.translate((i-n/2)*62,-140);c.rotate(Math.sin(t*8+i)*.5);poly([0,0,75,234,-75,234],col+'55')});break
 case 'pulse':line([-135,0,-49,0,-20,-74*a,0,77*a,29,-41*a,47,0,135,0],6);break
 case 'twins':
 times(2,i=>{c.rotate(i*Math.PI+t*4);flare(c,a*83,0,42,i?'#fbc53f':col);circle(a*83,2)});break
 case 'skull':stamp('☠',0,0,132*a,col);break
 case 'gear':case 'seal':case 'morph':
 c.rotate(t*2+phase);circle(98*a,3);circle(86*a,1,h);circle(75*a,3,col,n)
 times(n,(i,b)=>{c.rotate(b);stamp(key==='gear'?'▰':'✦',0,-91*a,24)})
 if(key==='gear')stamp('⚙',0,0,112*a)
 if(key==='morph')circle(105*(1-t),5,h,6)
 break
 default:throw Error('Unknown motif '+key)
 }
 c.restore()
}
const live=new Set()
function frame(c,id,t,small=false){
 const p=profiles[id]
 c.save();c.globalCompositeOperation='lighter'
 const {col,n,angle,motif,second}=p
 paint(c,motif,p,t)
 if(second&&t>.22)paint(c,second,p,(t-.22)/.78)
 c.globalAlpha=cl(t*10)*cl(1-t)
 const seed=angle+parseInt(col,16)%37
 for(let i=0;i<(small?9:23);i++){
  const b=i*2.4+seed,r=(20+(i*17%111))*out(t)
  c.save();c.rotate(b);c.fillStyle=i%2?col:'#fff';c.fillRect(r,0,2+i%14,1+i%3);c.restore()
 }
 if(t>.15&&t<.65)flare(c,0,0,Math.sin((t-.15)*Math.PI*2)*31+.01,col)
 c.restore()
}
function sound(p,id){
 if(typeof SE==='undefined'||mute||VOL.se<=0)return
 const bank={heal:'heal',tea:'heal',wing:'heal',shield:'def',wall:'def',ice:'ice',frost:'ice',fire:'fire',meteor:'fire',lance:'pierce',bolt:'bolt',smash:'crit',eclipse:'grv',slash:'slash',claw:'slash',impact:'crit',quake:'crit',drain:'hurt'}
 const play=k=>{if(!mute&&VOL.se>0)(SE[bank[k]||'cast']||SE.slash)?.()}
 play(p.motif)
 if(p.second&&id.startsWith('sp_'))setTimeout(()=>play(p.second),155)
}
// Offline-rendered light passes. Keep only the most recent decoded sheet on mobile.
const featured={sp_w1:'astral',sp_m1:'fire',sp_m2:'bolt',sp_m3:'ice',sp_p1:'heal',grv:'void',a1:'blade'}
const films=Object.fromEntries(Object.keys(profiles).map(id=>[id,featured[id]||id]))
const sheets=new Map()
function fetchFilm(key){
 if(!sheets.has(key)){
  const img=new Image()
  img.src='stage/vfx/'+key+'.webp'
  sheets.set(key,img.decode().then(()=>img).catch(()=>{sheets.delete(key);return null}))
  if(sheets.size>(Stage.lite?1:2))sheets.delete(sheets.keys().next().value)
 }
 return sheets.get(key)
}
function movie(cv,id,p,reverse,audible,scene,chain){
 const key=films[id],w=640,h=400
 cv.width=w;cv.height=h
 cv.style.mixBlendMode='screen'
 cv.style.aspectRatio='8/5'
 cv.style.width=(scene?Math.min(scene.clientWidth*1.3,scene.clientHeight*2.05):Math.min(innerWidth*1.25,innerHeight*1.38,940))+'px'
 if(reverse)cv.style.scale='-1 1'
 const c=cv.getContext('2d')
 const done=()=>{cv.remove();live.delete(cv)}
 const timer=setTimeout(done,4500)
 fetchFilm(key).then(img=>{
  clearTimeout(timer)
  if(!cv.isConnected)return done()
  if(!img){
   cv.width=cv.height=360;c.translate(180,180);frame(c,id,.42,true);setTimeout(done,380);return
  }
  const sw=img.naturalWidth/5,sh=img.naturalHeight/6
  const slow=scene?.closest('dialog')?.querySelector('input')?.checked
  const duration=(id==='a1'?740:scene?1510:1060)*(slow?2:1)
  const start=performance.now()
  if(audible)try{sound(p,id)}catch{}
  const target=scene?.querySelector('img')
  if(target&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   target.getAnimations().forEach(a=>a.cancel())
   target.animate([{filter:'brightness(1)'},{filter:'brightness(.36)',scale:1.05,offset:.16},{filter:'brightness(1.12)',scale:1.16,offset:.26},{filter:'brightness(.5)',scale:1.1,offset:.46},{filter:'brightness(1)',scale:1}],duration)
   if(!['heal','shield','wall','wing','tea','up','stage','morph','drop'].includes(p.motif)&&key!=='void')target.animate([{translate:'0'},{translate:'-8px 3px'},{translate:'6px -2px'},{translate:'0'}],{duration:95,delay:duration*.25,iterations:3})
  }
  let last=-1
  function tick(now){
   const t=(now-start)/duration,j=Math.floor(Math.max(0,t)*30)
   if(j>=30||!cv.isConnected)return done()
   if(last!==j){
    last=j;c.drawImage(img,(j%5)*sw,Math.floor(j/5)*sh,sw,sh,0,0,w,h)
    if(chain){
     c.globalCompositeOperation='lighter'
     for(let i=1;i<=Math.min(chain,2);i++){
      const q=j-4*i
      if(q>=0)c.drawImage(img,q%5*sw,Math.floor(q/5)*sh,sw,sh,180+(i%2?90:-90),80,w*.5,h*.5)
     }
     c.globalCompositeOperation='source-over'
    }
   }
   requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
 })
}

function show(id,T,audible=true,parent=document.body,reverse=false,chain=0){
 const p=profiles[id]
 if(!p||!T)return false
 const lite=Stage.lite,cv=document.createElement('canvas'),size=Math.min(520,Math.max(220,Math.min(innerWidth,innerHeight)*.87))
 cv.width=cv.height=lite?340:540
 const c=cv.getContext('2d');if(!c)return false
 const x=T.left+T.width/2,y=T.top+T.height/2
 cv.style.cssText='position:fixed;pointer-events:none;z-index:900;transform:translate(-50%,-50%);left:'+x+'px;top:'+y+'px;width:'+size+'px;height:'+size+'px'
 cv.className='card-particles'
 while(live.size>=(lite?3:6)){const first=live.values().next().value;first.remove();live.delete(first)}
 if(parent.classList.contains('gallery')){
   const scene=parent.querySelector('.gScene')
   cv.style.cssText='position:absolute;left:50%;top:50%;translate:-50% -50%;width:'+Math.min(scene.clientHeight*1.28,scene.clientWidth)+'px;aspect-ratio:1;pointer-events:none'
   scene.appendChild(cv)
 }else parent.appendChild(cv)
 live.add(cv)
 if(films[id]&&!parent.classList.contains('legacyFx')&&!location.search.includes('oldfx')){
  movie(cv,id,p,reverse,audible,parent.querySelector('.gScene'),chain);return true
 }
 c.translate(cv.width/2,cv.height/2);c.scale((reverse?-1:1)*cv.width/360,cv.height/360)
 if(audible)try{sound(p,id)}catch(err){console.warn(err)}
 const start=performance.now(),duration=/^(sp_|bsp|tf)/.test(id)?1100:700
 let prev=-100
 function tick(now){
  const ms=now-start,t=ms/duration
  if(!cv.isConnected||t>=1){live.delete(cv);cv.remove();return}
  if(ms-prev>=(lite?30:14)){
   prev=ms;c.clearRect(-180,-180,360,360);frame(c,id,t,lite)
   if(chain>0)for(let j=1;j<=Math.min(chain,3);j++){
    c.save();c.translate(30*Math.cos(j*4),28*Math.sin(j*4));c.scale(.57,.57)
    if(t>j*.16)paint(c,p.motif,p,(t-j*.16)/(1-j*.16))
    c.restore()
   }
  }
  requestAnimationFrame(tick)
 }
 requestAnimationFrame(tick);return true
}
function resolve(card){
 const id=String(card.id||card.fid||'').split('+')[0]
 return card.t==='grv'?'grv':id
}
function gallery(){
 const dlg=document.createElement('dialog')
 dlg.className='gallery'
 const items=[...Object.entries(CARDS).map(([id,c])=>[id,c.n]),...BSPC.map((c,i)=>['bsp'+i,c.n]),['grv','重力']]
 dlg.innerHTML='<div><strong>✦ '+Stage.t('カード演出')+'　'+items.length+'</strong><button>✕</button></div><div class="gScene"><img alt="" src="images/enemies/boss_dragon.webp"><b></b></div><div><button>◀</button><select aria-label="Card"></select><button>▶</button></div><button class="pri">↻ '+Stage.t('再生')+'</button>'
 const [close,prev,next,replay]=dlg.querySelectorAll('button'),select=dlg.querySelector('select'),scene=dlg.querySelector('.gScene')
 for(const [id,name] of items)select.add(new Option((id.startsWith('sp_')?'★ ':'')+Stage.t(name),id))
 const shortcuts=document.createElement('nav')
 shortcuts.className='fxPicks'
 const labels=['斬撃','炎','雷','氷','回復','重力','一閃']
 Object.keys(featured).forEach((key,i)=>{
  const b=document.createElement('button');b.textContent=labels[i];b.dataset.card=key
  b.onclick=()=>{select.value=key;play()};shortcuts.append(b)
 })
 scene.before(shortcuts)
 const opts=document.createElement('div')
 opts.innerHTML='<label><input type="checkbox"> 0.5×</label><label><input type="checkbox"> 旧演出</label>'
 replay.before(opts);opts.querySelectorAll('input')[1].onchange=e=>{dlg.classList.toggle('legacyFx',e.target.checked);play()}
 function play(){
  for(const b of shortcuts.children)b.classList.toggle('selected',b.dataset.card===select.value)
  dlg.querySelectorAll('canvas').forEach(x=>x.remove())
  const i=select.selectedIndex,id=select.value
  scene.querySelector('b').textContent=(i+1)+' / '+items.length+'　'+select.selectedOptions[0].textContent
  const friendly=['heal','shield','wall','wing','tea','up','stage','morph'].includes(profiles[id]?.motif)
  scene.querySelector('img').src=friendly?'images/chars/astral_st.png':'images/enemies/boss_dragon.webp'
  show(id,scene.getBoundingClientRect(),true,dlg)
 }
 close.onclick=()=>dlg.close();dlg.onclose=()=>dlg.remove()
 prev.onclick=()=>{select.selectedIndex=(select.selectedIndex+items.length-1)%items.length;play()}
 next.onclick=()=>{select.selectedIndex=(select.selectedIndex+1)%items.length;play()}
 select.onchange=play;replay.onclick=play;scene.onclick=play
 document.body.appendChild(dlg);dlg.showModal()
 const requested=new URLSearchParams(location.search).get('card')
 select.value=items.some(([id])=>id===requested)?requested:'sp_w1'
 play()
}
return {profiles,frame,show,resolve,gallery,films,prepare:id=>!location.search.includes("oldfx")&&films[id]&&fetchFilm(films[id])}
})()
