// Opening (v986, cinematic). 30 s, 24 fps, 960x540. Runs on stage/?export with cinema.js helpers.
// Cuts land on the downbeats of audio/battle (188 BPM, one bar = 1.278 s) started at 1.0 s.
// Style: thin serif type revealed by masks, blurred backdrops, light leaks, thin gold rules. No outlines, no speed lines.
const BAR=1.278,D=n=>1.3545+BAR*n
const HEROES=[
 ['astral','アストラル','ASTRAL','WARRIOR','#ffb15d','astral','guild'],
 ['zev','ゼヴ','ZEV','ROGUE','#acf26a','sp_r2','town'],
 ['elfin','エルフィン','ELFIN','MAGE','#af91ff','bolt','night'],
 ['iya','イーヤ','IYA','PRIEST','#92f4cd','sp_p2','temple']]
const SPECIALS=[['astral','アストインパクト'],['zev','ベノムスラッシュ'],['elfin','超神聖雷撃エクスライトニング'],['iya','オートフェニックス']]
const more={tower:'bg/title.jpg',dungeon:'bg/dungeon.jpg',meadow:'bg/meadow.jpg',temple:'bg/temple.jpg',sky2:'bg/sky.jpg',guild:'bg/guild.jpg',town:'bg/town.jpg',sea:'bg/sea.jpg',
 B_golem:'bg/golem.jpg',S_golem:'enemies/boss_golem.png',wolf:'enemies/f_wolf.png',gob:'enemies/g_goblin.png',cardA:'cards/attack.png',ast_st:'chars/ast_st.png'}
for(const [k] of HEROES)for(const p of ['st','an','bu'])more[k+'_'+p]='chars/'+k+'_'+p+'.png'
for(const h of HEROES)more['FX_'+h[5]]='../stage/vfx/'+h[5]+'.webp'
more.FX_fire='../stage/vfx/fire.webp';more.FX_heal='../stage/vfx/heal.webp';more.FX_blade='../stage/vfx/blade.webp'
window.loaded=Promise.all(Object.entries(more).map(async([k,u])=>{const i=new Image;i.src='../images/'+u;try{await i.decode();art[k]=i}catch(e){console.log('missing',u)}}))

const R=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
const SERIF='"Noto Serif CJK JP"',SANS='"Noto Sans CJK JP"'
const inout=x=>{x=clamp(x);return x<.5?4*x*x*x:1-(-2*x+2)**3/2}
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
 const im=art[id];if(!im)return;const s=Math.max(960/im.width,540/im.height)*z
 ctx.save();if(filter)ctx.filter=filter;ctx.drawImage(im,480-im.width*s/2+ox,270-im.height*s/2+oy,im.width*s,im.height*s);ctx.restore()
}
function vignette(a=.75){const g=ctx.createRadialGradient(480,270,180,480,270,620);g.addColorStop(0,'#00000000');g.addColorStop(1,'#000000');fill(g,a)}
function leak(t,x,y,r,color,a=.5){
 ctx.save();ctx.globalCompositeOperation='screen';const g=ctx.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,'#00000000');ctx.globalAlpha=clamp(a);ctx.fillStyle=g;ctx.fillRect(0,0,960,540);ctx.restore()
}
function tone(color,a){ctx.save();ctx.globalCompositeOperation='color';fill(color,a);ctx.restore()}
function dust(t,n=70,color='#ffe6b0',seed=0,a=.6){
 ctx.save();ctx.globalCompositeOperation='screen'
 for(let i=0;i<n;i++){const x=(R(i+seed)*1000+t*(8+R(i)*30))%1000-20,y=(R(i+seed+1)*580-t*(6+R(i+2)*22)+5800)%580-20,s=.6+R(i+4)*2.2
  ctx.globalAlpha=a*(.3+.7*(.5+.5*Math.sin(t*1.7+i)));ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,s,0,7);ctx.fill()}
 ctx.restore()
}
function rule(x,y,w,u,color=gold,th=1){if(u>0)fill(color,.9,x,y,w*inout(u),th)}
// text revealed by a sliding mask (no outlines)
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

function anime(t){
 ctx.resetTransform();ctx.filter='none';fill('#000');ctx.save()
 // ---- 0: prologue
 if(t<D(0)){
  const u=t;fill('#04050b');leak(t,480,300,380*inout(u)+1,'#3a2a14',.9);dust(t,50,'#ffdca0',1,.7)
  ctx.save();ctx.translate(480,262);ctx.rotate(.04-.04*inout(u));pic('cardA',0,0,170+30*u,inout(u*1.2)*.95,0,false,'saturate(.6) brightness(.9)');ctx.restore()
  type('A  STORY  OF  MANY  FATES',480,430,13,u-.3,{font:SANS,color:gold,align:'center',sp:6,weight:400})
  black(u,.5)
 }
 // ---- 1: the tower
 else if(t<D(2)){
  const u=t-D(0)
  if(u<BAR){
   cover('tower',1.25-u*.06,0,-40+u*50,'brightness(.55) saturate(.8)');tone('#1b2550',.35);leak(t,820,80,420,'#ffcf8a',.45);vignette(.8);dust(t,60)
   vtype('百の階層',760,150,38,u-.05,white);fill(gold,.8,718,140,1,190*inout(u*1.5))
   type('ONE HUNDRED FLOORS',200,372,12,u-.35,{font:SANS,color:gold,sp:5,weight:400});rule(200,392,140,u-.4)
  }else{
   const v=u-BAR
   cover('dungeon',1.1+v*.05,-v*20,0,'blur(4px) brightness(.45)');tone('#3a1d10',.3)
   pic('astral_st',300-v*10,300,520+v*20,inout(v*3))
   leak(t,620,200,460,'#ffb066',.55);vignette(.7);dust(t,50,'#ffd8a8',2)
   vtype('千の運命',760,150,38,v-.05,white);fill(gold,.8,718,140,1,190*inout(v*1.5))
   type('A THOUSAND FATES',700,372,12,v-.35,{font:SANS,color:gold,sp:5,weight:400,align:'right'});rule(560,392,140,v-.4)
   dip(v,'#fff',.08,.35)
  }
 }
 // ---- 2: roll call, one hero per bar
 else if(t<D(6)){
  const i=Math.min(3,Math.floor((t-D(2))/BAR)),u=t-D(2)-i*BAR,h=HEROES[i],right=i%2==1,hx=right?660:300,tx=right?120:840,al=right?'left':'right'
  cover(h[6],1.15+u*.05,(right?1:-1)*u*16,0,'blur(5px) brightness(.4) saturate(.75)');tone(h[4],.14)
  leak(t,hx,110,360,h[4],.3);vignette(.65)
  const p=inout(u*1.8);pic(h[0]+'_st',hx+(right?1:-1)*(1-p)*50,300,520+u*14,p)
  fill(gold,.75,right?tx-24:tx+24,200,1,170*inout(u*1.6))
  type(String(i+1).padStart(2,'0')+'  —  '+h[3],tx,230,12,u*1.2,{font:SANS,color:h[4],sp:5,weight:400,align:al})
  type(h[1],tx,282,40,u*1.2-.12,{align:al,sp:4});type(h[2],tx,326,12,u*1.2-.25,{font:SANS,color:'#ffffffaa',sp:8,weight:400,align:al})
  dip(u,'#fff',.07,.3)
 }
 // ---- 3: action
 else if(t<D(9)){
  const u=t-D(6)
  if(u<BAR){
   cover('meadow',1.2,-u*70,0,'brightness(.75) saturate(.9)');tone('#203a50',.15)
   pic('wolf',770-u*30,350,210,1,0,true,'brightness(.8)');pic('astral_an',230+inout(u)*150,300,450)
   if(u>.7)sheet('blade',(u-.7)*1.6,560,290,700,-.3)
   leak(t,900,60,420,'#fff1c4',.4);vignette(.6)
  }else if(u<2*BAR){
   const v=u-BAR,first=v<BAR/2,w=first?v:v-BAR/2
   if(first){cover('meadow',1.3,-w*40,0,'blur(3px) brightness(.55)');tone('#2a1b55',.3);pic('gob',700,340,230,1,0,false,'brightness(.75)');pic('elfin_an',260,300,470);sheet('bolt',w*1.6,650,270,760)}
   else{cover('town',1.3,w*40,0,'blur(3px) brightness(.5)');tone('#173018',.25);pic('zev_an',360+inout(w*2)*120,300,470);sheet('sp_r2',w*1.6,640,280,700)}
   vignette(.6);dip(w,'#fff',.07,.3)
  }else{
   const v=u-2*BAR,first=v<BAR/2,w=first?v:v-BAR/2
   if(first){cover('temple',1.2+w*.05,0,0,'brightness(.55)');tone('#0f3a30',.3);sheet('heal',w*1.5,560,270,700);pic('iya_an',360,300,480);leak(t,620,120,380,'#b8ffe6',.35);vignette(.65);dip(w,'#fff',.07,.3)}
   else{ // a glimpse of someone new: Astella, in shadow only
    cover('night',1.3+w*.1,0,0,'brightness(.3) saturate(.6)');tone('#2a1030',.35);leak(t,600,90,300,'#ff93d4',.18)
    const a=clamp(w*5)*clamp((BAR/2-w)*6)
    ctx.save();ctx.shadowColor='#ff93d4';ctx.shadowBlur=18;pic('ast_st',600+w*14,300,470,a,0,false,'brightness(0)');ctx.restore()
    vignette(.85);type('? ? ?',300,300,14,(w-.12)*3,{font:SANS,color:'#ff93d4aa',sp:10,weight:400})
   }
  }
 }
 // ---- 4: the first guardian (no spoilers past floor 10)
 else if(t<D(13)){
  const u=t-D(9)
  if(u<2*BAR){
   cover('B_golem',1.35-inout(u*.4)*.2,0,40-u*20,'brightness(.45) saturate(.75)');tone('#2a1a10',.3)
   pic('S_golem',480,560-inout(u*.7)*290,460+u*30,1,0,false,'brightness(.85)')
   leak(t,480,40,360,'#ffb070',.35);vignette(.85);dust(t,90,'#c9b8a8',5,.7)
   if(u>BAR*.9){type('ゴーレム',480,440,34,(u-BAR*.9)*.9,{align:'center',sp:8});rule(400,466,160,(u-BAR)*.9);type('FLOOR 10  —  THE FIRST GUARDIAN',480,486,10,(u-BAR*1.1)*.9,{font:SANS,color:gold,align:'center',sp:5,weight:400})}
   black(u,.4)
  }else{
   const v=u-2*BAR,i=Math.min(3,Math.floor(v/(BAR/2))),w=v-i*BAR/2,k=['astral','elfin','iya','zev'][i],L=i%2
   cover('B_golem',1.25,(L?-1:1)*w*40,0,'blur(3px) brightness(.5)');tone('#2a1a10',.25)
   pic('S_golem',L?250:710,270,380,1,0,false,'brightness(.7)')
   sheet(['blade','bolt','heal','sp_r2'][i],w*1.8,L?280:680,260,600)
   pic(k+'_an',(L?720:250)+(L?-1:1)*inout(w*2)*60,300,470)
   vignette(.65);dip(w,'#fff',.07,.3)
  }
 }
 // ---- 5: specials, cinematic band, one per bar
 else if(t<D(17)){
  const u=t-D(13),i=Math.min(3,Math.floor(u/BAR)),v=u-i*BAR,[k,move]=SPECIALS[i],h=HEROES.find(x=>x[0]===k),col=h[4],right=i%2==1
  if(v<.62){
   cover('B_golem',1.2,0,0,'blur(5px) brightness(.3)');tone(col,.15)
   ctx.save();ctx.beginPath();ctx.rect(0,150,960,240);ctx.clip()
   fill('#05060c',.55,0,150,960,240);pic(k+'_bu',(right?700:260)+(right?1:-1)*(1-inout(v*2.5))*60,330,520,inout(v*2.5),0,right)
   ctx.restore();rule(0,150,960,v*2.5,col,1);rule(0,389,960,v*2.5,col,1)
   const x=right?60:900,al=right?'left':'right'
   type('SPECIAL',x,220,11,v*3,{font:SANS,color:col,sp:8,weight:400,align:al})
   type(move,x,264,move.length>10?24:32,v*3-.2,{align:al,sp:2});type(h[2],x,304,10,v*3-.4,{font:SANS,color:'#ffffffaa',sp:6,weight:400,align:al})
   vignette(.55)
  }else{
   const w=v-.62;cover('B_golem',1.25+w*.1,0,0,'brightness(.45)');tone(col,.2)
   pic('S_golem',right?300:660,260,360,1,0,false,'brightness(.7)')
   sheet(h[5],w*1.6,right?300:660,260,820)
   pic(k+'_an',(right?700:260)+(right?-1:1)*inout(w*2)*40,300,470)
   vignette(.6);dip(w,'#fff',.08,.35)
  }
  dip(v,'#fff',.06,.25)
 }
 // ---- 6: all twelve, backlit
 else if(t<D(19)){
  const u=t-D(17)
  cover('tower',1.15+u*.04,0,-20,'brightness(.5) saturate(.7)');tone('#1c2346',.3)
  const glow=inout((u-.3)/1.8);leak(t,480,200,520*glow+120,'#fff3d0',.4+.5*glow)
  const row=['elfin','astral','zev','iya']
  row.forEach((k,j)=>{const x=210+j*180,d=Math.abs(j-1.5);pic(k+'_st',x,400+d*8,360-d*16,1,0,false,'brightness('+(.15+.55*inout(u*.6))+')')})
  vignette(.7);dust(t,80)
  type('その先へ',480,110,30,u-.4,{align:'center',sp:10});type('BEYOND THE HUNDREDTH FLOOR',480,148,10,u-.6,{font:SANS,color:gold,align:'center',sp:6,weight:400})
  fill('#fff',inout((u-2.1)*2.5))
 }
 // ---- 7: title
 else{
  const u=t-D(19)
  cover('tower',1.18-inout(u*.25)*.12,0,0,'brightness(.55)');tone('#141a3a',.2);fill('#05040c',.3);vignette(.8);dust(t,90,gold,7,.7)
  const p=inout((u-.15)*1.1),lh=Math.min(320,860*art.logo.height/art.logo.width)
  ctx.save();ctx.translate(480,248);ctx.scale(1.06-.06*p,1.06-.06*p);ctx.globalAlpha=p;ctx.shadowColor='#ffcf7366';ctx.shadowBlur=30;pic('logo',0,0,lh);ctx.restore()
  const sx=-300+inout((u-1)*.9)*1500;ctx.save();ctx.globalCompositeOperation='screen';const g=ctx.createLinearGradient(sx-80,0,sx+80,0);g.addColorStop(0,'#fff0');g.addColorStop(.5,'#fff7');g.addColorStop(1,'#fff0');ctx.fillStyle=g;ctx.fillRect(140,160,680,180);ctx.restore()
  rule(380,398,200,(u-1.2)*.8);type('百の階層、千の運命',480,424,15,(u-1.3)*.8,{align:'center',sp:8,color:'#f5e6c8'})
  fill('#fff',1-u*1.8)
 }
 ctx.restore();ctx.filter='none';grain(t)
 if(t<D(19))bars(38)
}
window.anime=anime
