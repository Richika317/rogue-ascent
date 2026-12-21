// Opening (v1004, cinematic; updated game artwork). 30 s, 24 fps, 960x540. Runs on stage/?export with cinema.js helpers.
// Cuts land on the downbeats of audio/battle (188 BPM, one bar = 1.278 s) started at 1.0 s.
// Style: thin serif type revealed by masks, blurred backdrops, light leaks, thin gold rules.
// Camera: every shot moves (push-ins, pull-outs from a face, tilt-ups, lateral dollies, dutch angles),
// hits get a zoom punch and a short slow motion, and cuts are joined by whip pans.
const BAR=1.278,D=n=>1.3545+BAR*n
// id, name, latin, role, colour, fx sheet, backdrop, face position in the standing art (x,y as a fraction)
const HEROES=[
 ['astral','アストラル','ASTRAL','WARRIOR','#ffb15d','astral','guild',.505,.137],
 ['zev','ゼヴ','ZEV','ROGUE','#acf26a','sp_r2','town',.50,.138],
 ['elfin','エルフィン','ELFIN','MAGE','#af91ff','bolt','night',.51,.21],
 ['iya','イーヤ','IYA','PRIEST','#92f4cd','sp_p2','temple',.505,.151]]
const SPECIALS=[['astral','アストインパクト'],['zev','ベノムスラッシュ'],['elfin','超神聖雷撃エクスライトニング'],['iya','オートフェニックス']]
const more={tower:'bg/title.jpg',dungeon:'bg/dungeon.jpg',meadow:'bg/meadow.jpg',temple:'bg/temple.jpg',guild:'bg/guild2.jpg',town:'bg/town2.jpg',
 B_golem:'bg/golem.jpg',S_golem:'enemies/boss_golem.png',wolf:'enemies/f_wolf.png',gob:'enemies/g_goblin.png',cardA:'cards/attack.png',cardW:'cards/spw4_w1.png',cardR:'cards/spw4_r2.png',cardM:'cards/spw4_m2.png',cardP:'cards/spw4_p2.png'}
for(const [k] of HEROES)for(const p of ['st','an','bu'])more[k+'_'+p]='chars/'+k+'_'+p+'.png'
for(const h of HEROES)more['FX_'+h[5]]='../stage/vfx/'+h[5]+'.webp'
more.FX_blade='../stage/vfx/blade.webp';more.FX_heal='../stage/vfx/heal.webp'
window.loaded=Promise.all(Object.entries(more).map(async([k,u])=>{const i=new Image;i.src='../images/'+u;try{await i.decode();art[k]=i}catch(e){throw new Error('Missing opening asset: '+u)}}))

const R=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
const SERIF='"Noto Serif CJK JP"',SANS='"Noto Sans CJK JP"'
const inout=x=>{x=clamp(x);return x<.5?4*x*x*x:1-(-2*x+2)**3/2}
const outq=x=>1-(1-clamp(x))**4
// slow motion around a hit: time runs at 25% for `len` seconds after `at`
const slow=(u,at,len=.25,k=.25)=>u<at?u:u<at+len?at+(u-at)*k:u-len*(1-k)
function cam(z,cx=480,cy=270,r=0){ctx.translate(480,270);ctx.rotate(r);ctx.scale(z,z);ctx.translate(-cx,-cy)}
function punch(u,at,amt=.08,len=.35){const p=u-at;return p<0||p>len?1:1+amt*(1-outq(p/len))}
function sheet(id,u,x,y,w,ang=0,alpha=1){
 const im=art['FX_'+id];if(!im||u<0||u>=1)return
 const fw=im.width/5,fh=im.height/6,f=Math.min(29,Math.floor(u*30))
 ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=alpha*.85;ctx.translate(x,y);ctx.rotate(ang)
 ctx.drawImage(im,f%5*fw,Math.floor(f/5)*fh,fw,fh,-w/2,-w*fh/fw/2,w,w*fh/fw);ctx.restore()
}
function pic(id,x,y,h,a=1,r=0,flip=false,filter=''){
 const im=art[id];if(!im)return;const w=h*im.width/im.height
 ctx.save();ctx.translate(x,y);ctx.rotate(r);if(flip)ctx.scale(-1,1);ctx.globalAlpha*=clamp(a);if(filter)ctx.filter=filter
 ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore()
}
function cover(id,z=1,ox=0,oy=0,filter=''){
 const im=art[id];if(!im)return;const s=Math.max(1100/im.width,640/im.height)*z
 ctx.save();if(filter)ctx.filter=filter;ctx.drawImage(im,480-im.width*s/2+ox,270-im.height*s/2+oy,im.width*s,im.height*s);ctx.restore()
}
function vignette(a=.75){const g=ctx.createRadialGradient(480,270,180,480,270,620);g.addColorStop(0,'#00000000');g.addColorStop(1,'#000000');fill(g,a)}
function leak(x,y,r,color,a=.5){
 ctx.save();ctx.globalCompositeOperation='screen';const g=ctx.createRadialGradient(x,y,0,x,y,Math.max(1,r))
 g.addColorStop(0,color);g.addColorStop(1,'#00000000');ctx.globalAlpha=clamp(a);ctx.fillStyle=g;ctx.fillRect(-200,-200,1360,940);ctx.restore()
}
function tone(color,a){ctx.save();ctx.globalCompositeOperation='color';fill(color,a,-200,-200,1360,940);ctx.restore()}
// particles in three depths; `drift` moves the near layer with the camera for parallax
function dust(t,n=70,color='#ffe6b0',seed=0,a=.6,drift=0){
 ctx.save();ctx.globalCompositeOperation='screen'
 for(let i=0;i<n;i++){const depth=1+(i%3),x=((R(i+seed)*1100+t*(8+R(i)*30)*depth+drift*depth)%1100+1100)%1100-70,y=(R(i+seed+1)*600-t*(6+R(i+2)*22)*depth+6000)%600-30,s=(.5+R(i+4)*1.6)*depth*.8
  ctx.globalAlpha=a*(.25+.6*(.5+.5*Math.sin(t*1.7+i)))/(depth==3?1.4:1);ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,s,0,7);ctx.fill()}
 ctx.restore()
}
function feathers(t,u,x,y,n=26){ // rising golden feathers for the phoenix buff
 ctx.save();ctx.globalCompositeOperation='screen'
 for(let i=0;i<n;i++){const p=(u*.7+R(i))%1,px=x+(R(i+3)-.5)*420+Math.sin(t*2+i)*30,py=y+160-p*420
  ctx.globalAlpha=Math.sin(p*Math.PI)*.8;ctx.fillStyle=i%3?'#ffd27a':'#fff3d6';ctx.save();ctx.translate(px,py);ctx.rotate(Math.sin(t*3+i));ctx.beginPath();ctx.ellipse(0,0,10,3,0,0,7);ctx.fill();ctx.restore()}
 ctx.restore()
}
function rule(x,y,w,u,color=gold,th=1){if(u>0)fill(color,.9,x,y,w*inout(u),th)}
function type(s,x,y,size,u,{font=SERIF,color=white,align='left',sp=0,weight=700}={}){
 if(u<=0)return;ctx.save();ctx.font=weight+' '+size+'px '+font;ctx.textAlign=align;ctx.textBaseline='middle'
 if(ctx.letterSpacing!==undefined)ctx.letterSpacing=sp+'px'
 const w=ctx.measureText(s).width+sp,x0=align==='center'?x-w/2:align==='right'?x-w:x,p=inout(u*1.6)
 ctx.beginPath();ctx.rect(x0-4,y-size,w*p+8,size*2);ctx.clip()
 ctx.shadowColor='#000a';ctx.shadowBlur=10;ctx.fillStyle=color;ctx.globalAlpha=clamp(u*3);ctx.translate(0,(1-p)*size*.25);ctx.fillText(s,x,y);ctx.restore()
}
function vtype(s,x,y,size,u,color=white){
 if(u<=0)return;ctx.save();ctx.font='700 '+size+'px '+SERIF;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.shadowColor='#000a';ctx.shadowBlur=10
 ;[...s].forEach((ch,i)=>{const q=clamp(u*4-i*.35);ctx.globalAlpha=q;ctx.fillText(ch,x,y+i*size*1.08+(1-q)*10)});ctx.restore()
}
function dip(u,color='#fff',dur=.1,a=.55){if(u>=0&&u<dur)fill(color,a*(1-u/dur))}
function black(u,dur=.2){if(u>=0&&u<dur)fill('#000',1-u/dur)}
function bars(h=40){fill('#000',1,0,0,960,h);fill('#000',1,0,540-h,960,h)}
function grain(t){ctx.save();ctx.globalAlpha=.05;const f=Math.floor(t*24);for(let i=0;i<260;i++){ctx.fillStyle=R(i+f*3)>.5?'#fff':'#000';ctx.fillRect(R(i*7+f)*960,R(i*13+f)*540,2,2)}ctx.restore()}
// standing art placed so that its face sits at (x,y) with the given body height
function hero(h,x,y,height,a=1,filter=''){pic(h[0]+'_st',x+(.5-h[7])*height*art[h[0]+'_st'].width/art[h[0]+'_st'].height,y+(.5-h[8])*height,height,a,0,false,filter)}

function scene(t){
 // ---- 0: prologue — rack focus on a single card
 if(t<D(0)){
  const u=t;fill('#04050b');ctx.save();cam(1.15-.15*inout(u),480,262,.03*(1-u))
  leak(480,300,380*inout(u)+1,'#3a2a14',.9);dust(t,50,'#ffdca0',1,.7)
  const f=Math.max(0,6*(1-inout(u*1.3)));pic('cardA',480,262,190,inout(u*1.2)*.95,.05-.05*u,false,'blur('+f+'px) saturate(.6) brightness(.9)')
  ctx.restore()
  type('A  STORY  OF  MANY  FATES',480,430,13,u-.3,{font:SANS,color:gold,align:'center',sp:6,weight:400})
  black(u,.5)
 }
 // ---- 1a: the tower — tilt up
 else if(t<D(1)){
  const u=t-D(0);ctx.save();cam(1.2,480,420-inout(u/BAR)*260,-.01)
  cover('tower',1.65,-500,40,'brightness(.55) saturate(.8)');tone('#1b2550',.35);leak(820,0,460,'#ffcf8a',.45);dust(t,60,'#ffe6b0',0,.6,-u*60)
  ctx.restore();vignette(.8)
  vtype('百の階層',780,150,38,u-.05);fill(gold,.8,738,140,1,190*inout(u*1.5))
  type('ONE HUNDRED FLOORS',180,372,12,u-.35,{font:SANS,color:gold,sp:5,weight:400});rule(180,392,140,u-.4)
 }
 // ---- 1b: Astral — pull out from the eyes
 else if(t<D(2)){
  const u=t-D(1),h=HEROES[0],p=outq(u*1.1)
  ctx.save();cam(2.6-1.6*p,300+(1-p)*0,150+120*p,-.05*(1-p))
  cover('dungeon',1.1,-u*30,0,'blur('+(2+4*p)+'px) brightness(.42)');tone('#3a1d10',.3);leak(560,150,420,'#ffb066',.55)
  hero(h,300,150,520)
  ctx.restore();vignette(.7);dust(t,40,'#ffd8a8',2,.6,u*40)
  vtype('千の運命',780,150,38,u-.3);fill(gold,.8,738,140,1,190*inout((u-.25)*1.5))
  type('A THOUSAND FATES',780,372,12,u-.5,{font:SANS,color:gold,sp:5,weight:400,align:'right'});rule(640,392,140,u-.55)
 }
 // ---- 2: roll call — eyes, then a pull-out to a medium shot, one hero per bar
 else if(t<D(6)){
  const i=Math.min(3,Math.floor((t-D(2))/BAR)),u=t-D(2)-i*BAR,h=HEROES[i],right=i%2==1,hx=right?650:310,tx=right?110:850,al=right?'left':'right'
  const p=inout((u-.32)*1.5),z=2.9-1.9*p,fy=150
  ctx.save();cam(z,hx,fy+(1-p)*-10+p*110,(right?1:-1)*.04*(1-p))
  cover(h[6],1.15,(right?1:-1)*(u*24),0,'blur('+(3+4*p)+'px) brightness(.38) saturate(.75)');tone(h[4],.14);leak(hx,40,380,h[4],.3)
  hero(h,hx,fy,560)
  ctx.restore();vignette(.65);dust(t,40,h[4],i*9,.45,(right?-1:1)*u*80)
  fill(gold,.75,right?tx-24:tx+24,200,1,170*inout((u-.4)*1.6))
  type(String(i+1).padStart(2,'0')+'  —  '+h[3],tx,230,12,(u-.38)*1.4,{font:SANS,color:h[4],sp:5,weight:400,align:al})
  type(h[1],tx,282,40,(u-.38)*1.4-.12,{align:al,sp:4});type(h[2],tx,326,12,(u-.38)*1.4-.25,{font:SANS,color:'#ffffffaa',sp:8,weight:400,align:al})
 }
 // ---- 3a: tracking shot — Astral runs, the camera runs with her, slash in slow motion
 else if(t<D(7)){
  const u0=t-D(6),u=slow(u0,.72,.3),bob=Math.sin(u*18)*4
  ctx.save();cam(1.08*punch(u0,.72,.1),480,270+bob,-.03)
  cover('meadow',1.25,-u*260,0,'blur(2px) brightness(.72) saturate(.9)');tone('#203a50',.15)
  pic('wolf',820-u*120,355,210,1,0,true,'brightness(.8)')
  pic('astral_an',300+u*60,305,450)
  if(u0>.66)sheet('blade',(u0-.66)*1.2,600,290,760,-.3)
  ctx.restore();leak(900,40,440,'#fff1c4',.4);vignette(.6);dust(t,50,'#fff4d0',3,.5,-u*400)
 }
 // ---- 3b: Elfin from a low angle, then Zev with a fast push-in
 else if(t<D(8)){
  const v=t-D(7),first=v<BAR/2,w=first?v:v-BAR/2
  ctx.save()
  if(first){cam(1.25-.15*outq(w*2),330,330,.08);cover('meadow',1.3,-w*40,0,'blur(3px) brightness(.5)');tone('#2a1b55',.3);pic('gob',720,350,230,1,0,false,'brightness(.75)');pic('elfin_an',300,300,480);sheet('bolt',w*1.6,690,270,760)}
  else{cam(1+.3*inout(w*1.8),520,290,-.04);cover('town',1.3,w*60,0,'blur(3px) brightness(.48)');tone('#173018',.25);pic('zev_an',360+inout(w*2)*140,300,470);sheet('sp_r2',w*1.6,640,280,720)}
  ctx.restore();vignette(.6)
 }
 // ---- 3c: Iya in a slow orbit of light, then only a shadow of someone new (Astella)
 else if(t<D(9)){
  const v=t-D(8),first=v<BAR/2,w=first?v:v-BAR/2
  ctx.save()
  if(first){cam(1.05+.12*w,480,280,.03-.06*w);cover('temple',1.2,0,0,'brightness(.55)');tone('#0f3a30',.3);leak(480,60,420,'#b8ffe6',.45);sheet('heal',w*1.5,470,280,640);pic('iya_an',470,300,480);ctx.restore();vignette(.65)}
  else{ // the four set off toward the gate, small against the dungeon
   cam(1.1+.15*inout(w*1.6),480,300,0);cover('dungeon',1.25,-w*30,0,'brightness(.42)');tone('#20180e',.3);leak(480,200,360,'#ffcf8a',.5)
   ;[['elfin',380],['astral',450],['zev',520],['iya',590]].forEach(([k,x],j)=>pic(k+'_st',x+w*20,360,200,1,0,false,'brightness(.35)'))
   ctx.restore();vignette(.75);dust(t,50,'#ffd8a8',4,.5)
  }
 }
 // ---- 4a: the first guardian — tilt up from the ground, its eyes light up (no title card)
 else if(t<D(11)){
  const u=t-D(9),q=inout(u/(2*BAR))
  ctx.save();cam(1.9-.75*q,480,520-300*q,.02*Math.sin(u*1.5))
  cover('B_golem',1.25,0,0,'brightness(.42) saturate(.75)');tone('#2a1a10',.3)
  const rise=outq((u-.2)*.9),GY=600-260*rise,GH=480,GW=GH*art.S_golem.width/art.S_golem.height;pic('S_golem',480,GY,GH,1,0,false,'brightness(.82)')
  if(u>BAR*1.2){const e=clamp((u-BAR*1.2)*3)*(.75+.25*Math.sin(u*20));for(const ex of [.435,.49])leak(480+(ex-.5)*GW,GY+(.285-.5)*GH,26,'#ffe08a',e)}
  ctx.restore();leak(480,0,380,'#ffb070',.3);vignette(.85);dust(t,90,'#c9b8a8',5,.7,u*20)
  black(u,.4)
 }
 // ---- 4b: four strikes, each from a new angle, with a zoom punch on contact
 else if(t<D(13)){
  const v=t-D(11),i=Math.min(3,Math.floor(v/(BAR/2))),w0=v-i*BAR/2,w=slow(w0,.18,.18),k=['astral','elfin','iya','zev'][i],L=i%2
  if(k==='iya'){ // support, not an attack: Iya raises her staff, light falls on Astral
   ctx.save();cam(1.08+.1*w0,480,280,.02);cover('B_golem',1.3,0,0,'blur(5px) brightness(.4)');tone('#0f3a30',.3)
   pic('astral_st',650,320,420,1,0,false,'brightness(.85)');leak(650,120,300,'#b8ffe6',.6);sheet('heal',w0*1.6,650,260,560)
   pic('iya_st',290,300,470);ctx.restore();vignette(.65);return}
  ctx.save();cam((1.1+.12*w)*punch(w0,.18,.12),L?560:400,280,(L?1:-1)*.06)
  cover('B_golem',1.25,(L?-1:1)*w*70,0,'blur(3px) brightness(.5)');tone('#2a1a10',.25)
  pic('S_golem',L?250:710,270,390,1,0,false,'brightness(.72)')
  sheet(['blade','bolt','heal','sp_r2'][i],w0*1.6,L?280:680,260,620)
  pic(k+'_an',(L?720:250)+(L?-1:1)*inout(w*2.4)*80,300,470)
  ctx.restore();vignette(.65);dip(w0-.18,'#fff',.06,.35)
 }
 // ---- 5: specials, one per bar — a cinematic band, then the move itself. Iya's is a buff.
 else if(t<D(17)){
  const u=t-D(13),i=Math.min(3,Math.floor(u/BAR)),v=u-i*BAR,[k,move]=SPECIALS[i],h=HEROES.find(x=>x[0]===k),col=h[4],right=i%2==1
  if(v<.62){
   cover('B_golem',1.2,(right?1:-1)*v*30,0,'blur(6px) brightness(.28)');tone(col,.15)
   ctx.save();ctx.beginPath();ctx.rect(0,150,960,240);ctx.clip();fill('#05060c',.55,0,150,960,240)
   // Focus each redesigned bust on the face and reserve a separate space for the card.
   const [fx,fy]=[[.46,.30],[.52,.38],[.52,.39],[.54,.31]][i],reveal=outq(v*2.5)
   const size=400+18*reveal,bust=art[k+'_bu'],width=size*bust.width/bust.height
   const face=right?1-fx:fx,fxPos=(right?720:240)+(right?1:-1)*(1-reveal)*65
   pic(k+'_bu',fxPos+(.5-face)*width,247+(.5-fy)*size,size,reveal,0,right)
   ctx.restore();rule(0,150,960,v*2.5,col,1);rule(0,389,960,v*2.5,col,1)
   // Real, current gameplay card art, framed beside the hero (also inside the mobile crop).
   const cardX=right?540:420,cardY=270,cardIn=outq(v*3.2)
   ctx.save();ctx.shadowColor=col;ctx.shadowBlur=14*cardIn;pic(['cardW','cardR','cardM','cardP'][i],cardX+(right?-1:1)*(1-cardIn)*32,cardY,170,cardIn,right?.045:-.045);ctx.restore()
   const x=right?60:900,al=right?'left':'right'
   type('SPECIAL',x,220,11,v*3,{font:SANS,color:col,sp:8,weight:400,align:al})
   type(move,x,264,move.length>10?24:32,v*3-.2,{align:al,sp:2});type(h[2],x,304,10,v*3-.4,{font:SANS,color:'#ffffffaa',sp:6,weight:400,align:al})
   vignette(.55)
  }else if(k==='iya'){ // Auto Phoenix: a buff — light gathers on Iya, no enemy in frame
   const w=v-.62;ctx.save();cam(1.25-.2*outq(w*1.5),480,250,.04*Math.sin(w*2))
   cover('temple',1.2,0,0,'brightness(.38) saturate(.8)');tone('#5a2a08',.3)
   leak(480,240,200+380*outq(w*1.4),'#ffbe5a',.75);sheet('sp_p2',w*1.5,480,260,760,0,.95)
   pic('iya_st',480,300,520,1,0,false,'brightness('+(1+.25*Math.sin(w*6))+')');feathers(t,w,480,300)
   ctx.restore();vignette(.6);dip(w,'#ffe6b0',.1,.4)
  }else{
   const w0=v-.62,w=slow(w0,.12,.2);ctx.save();cam((1.15+.1*w)*punch(w0,.12,.1),right?400:560,270,(right?1:-1)*.05)
   cover('B_golem',1.25,0,0,'brightness(.45)');tone(col,.2)
   pic('S_golem',right?300:660,260,360,1,0,false,'brightness(.7)')
   sheet(h[5],w0*1.6,right?300:660,260,820)
   pic(k+'_an',(right?700:260)+(right?-1:1)*inout(w*2)*50,300,470)
   ctx.restore();vignette(.6);dip(w0-.12,'#fff',.08,.35)
  }
 }
 // ---- 6: lateral dolly past the four, at different depths, toward the light
 else if(t<D(19)){
  const u=t-D(17),q=inout(u/(2*BAR))
  ctx.save();cam(1.12-.06*q,400+160*q,270,0)
  cover('tower',1.2,-q*40,-20,'brightness(.5) saturate(.7)');tone('#1c2346',.3)
  const glow=inout((u-.3)/1.8);leak(560,180,520*glow+120,'#fff3d0',.4+.5*glow)
  const lay=[['elfin',190,420,330,.6],['iya',760,420,340,.6],['zev',600,440,380,1.1],['astral',380,450,420,1.4]]
  for(const [k,x,y,hh,par] of lay)pic(k+'_st',x-(par-1)*q*160,y,hh,1,0,false,'brightness('+(.15+.55*inout(u*.6))+')')
  ctx.restore();vignette(.7);dust(t,80,'#ffe6b0',0,.6,-q*200)
  type('その先へ',480,110,30,u-.4,{align:'center',sp:10});type('BEYOND THE HUNDREDTH FLOOR',480,148,10,u-.6,{font:SANS,color:gold,align:'center',sp:6,weight:400})
  fill('#fff',inout((u-2.1)*2.5))
 }
 // ---- 7: title — slow push, a gloss sweep over the logo
 else{
  const u=t-D(19);ctx.save();cam(1.12-.08*inout(u*.25),480,262,0)
  cover('tower',1.18,0,0,'brightness(.55)');tone('#141a3a',.2);fill('#05040c',.3,-200,-200,1360,940)
  ctx.restore();vignette(.8);dust(t,90,gold,7,.7)
  const p=inout((u-.15)*1.1),lh=Math.min(320,860*art.logo.height/art.logo.width)
  ctx.save();ctx.translate(480,248);ctx.scale(1.06-.06*p,1.06-.06*p);ctx.globalAlpha=p;ctx.shadowColor='#ffcf7366';ctx.shadowBlur=30;pic('logo',0,0,lh);ctx.restore()
  const sx=-300+inout((u-1)*.9)*1500;ctx.save();ctx.globalCompositeOperation='screen';const g=ctx.createLinearGradient(sx-80,0,sx+80,0);g.addColorStop(0,'#fff0');g.addColorStop(.5,'#fff7');g.addColorStop(1,'#fff0');ctx.fillStyle=g;ctx.fillRect(140,160,680,180);ctx.restore()
  rule(380,398,200,(u-1.2)*.8);type('百の階層、千の運命',480,424,15,(u-1.3)*.8,{align:'center',sp:8,color:'#f5e6c8'})
  fill('#fff',1-u*1.8)
 }
}
// whip pans: a horizontal smear across the cut between these shots
const WHIPS=[D(2),D(3),D(4),D(5),D(6),D(7),D(8),D(13),D(14),D(15),D(16)]
let buf
function anime(t){
 ctx.resetTransform();ctx.filter='none';fill('#000');ctx.save();scene(t);ctx.restore();ctx.filter='none'
 const near=WHIPS.map(c=>t-c).find(d=>d>-.09&&d<.09)
 if(near!==undefined){
  const s=1-Math.abs(near)/.09,dir=near<0?-1:1
  buf=buf||document.createElement('canvas');buf.width=960;buf.height=540;const b=buf.getContext('2d');b.drawImage(canvas,0,0)
  fill('#000');ctx.save();ctx.globalAlpha=.22
  for(let k=-4;k<=4;k++)ctx.drawImage(buf,dir*k*28*s+dir*90*s,0)
  ctx.restore();fill('#fff',.08*s)
 }
 grain(t);if(t<D(19))bars(38)
}
window.anime=anime
