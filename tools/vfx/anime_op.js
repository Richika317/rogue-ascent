// Anime-style opening (v986). 30 s, 24 fps, 960x540. Runs on stage/?export with cinema.js helpers.
// Cuts land on the downbeats of audio/battle (188 BPM, one bar = 1.278 s) started at 1.0 s.
const BAR=1.278,D=n=>1.3545+BAR*n
const HEROES=[
 ['astral','アストラル','ASTRAL','Warrior','#ffb15d','astral'],
 ['elfin','エルフィン','ELFIN','Mage','#af91ff','bolt'],
 ['iya','イーヤ','IYA','Priest','#92f4cd','heal'],
 ['zev','ゼヴ','ZEV','Rogue','#acf26a','sp_r2'],
 ['val','ヴァルキュリア','VALKYRIA','Valkyrie','#ffe99b','va2'],
 ['gra','グラジエル','GRAZIEL','Paladin','#6ddfff','sp_x2'],
 ['ast','アステラ','ASTELLA','Magical girl','#ff93d4','sp_a1'],
 ['gard','ガルド','GARD','Butler','#c0daff','sp_d2'],
 ['wulfia','ウルフィア','WULFIA','Noble','#fc779f','sp_u2'],
 ['slime','スライム','SLIME','Monster','#80eaff','tf2'],
 ['gori','ゴライナウォ','GORAINAWO','Performer','#ffd764','sp_g3'],
 ['fari','ファリシオ','FARISIO','Mechanic','#ff9059','a24']]
const SPECIALS=[['astral','アストインパクト'],['elfin','エクスライトニング'],['zev','ヴェノムエッジ'],['val','ヴァルハラ'],['gra','グラジエルバッシュ'],['ast','スターライト'],['wulfia','ウルフィアルカーネイジ'],['fari','バシア']]
const more={tower:'bg/title.jpg',dungeon:'bg/dungeon.jpg',meadow:'bg/meadow.jpg',temple:'bg/temple.jpg',sky2:'bg/sky.jpg',
 wolf:'enemies/f_wolf.png',gob:'enemies/g_goblin.png',boar:'enemies/g_boar.png',cardA:'cards/attack.png',cardM:'cards/magic.png',cardH:'cards/heal.png'}
for(const [k] of HEROES)for(const p of ['st','an','bu','fc'])more[k+'_'+p]='chars/'+k+'_'+p+'.png'
more.B_golem='bg/golem.jpg';more.S_golem='enemies/boss_golem.png'
for(const h of HEROES)more['FX_'+h[5]]='../stage/vfx/'+h[5]+'.webp'
more.FX_fire='../stage/vfx/fire.webp';more.FX_blade='../stage/vfx/blade.webp';more.FX_world='../stage/vfx/world_end.webp'
window.loaded=Promise.all(Object.entries(more).map(async([k,u])=>{const i=new Image;i.src='../images/'+u;try{await i.decode();art[k]=i}catch(e){console.log('missing',u)}}))

const R=(i)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x)}
const on2=t=>Math.floor(t*12)/12           // anime "on twos"
const back=x=>{x=clamp(x);const c=2.2;return 1+(c+1)*(x-1)**3+c*(x-1)**2}
function sheet(id,u,x,y,w,ang=0,alpha=1){
 const im=art['FX_'+id];if(!im||u<0||u>=1)return
 const cols=5,rows=6,fw=im.width/cols,fh=im.height/rows,f=Math.min(29,Math.floor(u*30))
 ctx.save();ctx.globalCompositeOperation='screen';ctx.globalAlpha=alpha*.9;ctx.translate(x,y);ctx.rotate(ang)
 ctx.drawImage(im,f%cols*fw,Math.floor(f/cols)*fh,fw,fh,-w/2,-w*fh/fw/2,w,w*fh/fw);ctx.restore()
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
// 集中線: radial speed lines, redrawn every other frame
function focusLines(t,cx=480,cy=270,color='#fff',n=90,inner=170,a=.85){
 const k=Math.floor(t*12);ctx.save();ctx.translate(cx,cy);ctx.fillStyle=color;ctx.globalAlpha=a
 for(let i=0;i<n;i++){const ang=(i+R(i+k*7))*Math.PI*2/n,w=.004+R(i*3+k)*.014,r0=inner+R(i*5+k)*140
  ctx.beginPath();ctx.moveTo(Math.cos(ang)*r0,Math.sin(ang)*r0);ctx.lineTo(Math.cos(ang-w)*900,Math.sin(ang-w)*900);ctx.lineTo(Math.cos(ang+w)*900,Math.sin(ang+w)*900);ctx.fill()}
 ctx.restore()
}
function streaks(t,dir=1,color='#fff',n=40,a=.7,vertical=false){
 ctx.save();ctx.globalAlpha=a;ctx.fillStyle=color
 for(let i=0;i<n;i++){const L=120+R(i)*420,sp=2600+R(i+9)*2200,p=((R(i+3)*1800+t*sp)%1800)-400
  const q=R(i+17)*(vertical?960:540),th=1+R(i+5)*3
  if(vertical)ctx.fillRect(q,dir>0?p:540-p,th,L);else ctx.fillRect(dir>0?p:960-p,q,L,th)}
 ctx.restore()
}
function halftone(color,a=.25,s=14,ox=0){
 ctx.save();ctx.globalAlpha=a;ctx.fillStyle=color
 for(let y=0;y<560;y+=s)for(let x=-s;x<980;x+=s){const r=s*.42*(x/960);ctx.beginPath();ctx.arc(x+((y/s)%2)*s/2+ox%s,y,Math.max(0,r),0,7);ctx.fill()}
 ctx.restore()
}
function shake(t,amp=14,dur=.35){if(t>=0&&t<dur){const k=1-t/dur;ctx.translate(amp*k*(R(Math.floor(t*48))-.5)*2,amp*k*(R(Math.floor(t*48)+5)-.5)*2)}}
function flash(t,color='#fff',dur=.12){if(t>=0&&t<dur)fill(color,1-t/dur)}
function slam(s,x,y,size,u,color=white,stroke='#120818',font='Noto Sans CJK JP',skew=-.18,align='center',max=900){
 if(u<0)return;const k=1+1.4*(1-back(u*4.5))
 ctx.save();ctx.translate(x,y);ctx.transform(1,0,skew,1,0,0);ctx.scale(k,k);ctx.globalAlpha=clamp(u*8)
 ctx.font='900 '+size+'px "'+font+'"';ctx.textAlign=align;ctx.textBaseline='middle';ctx.lineJoin='round'
 ctx.lineWidth=size*.16;ctx.strokeStyle=stroke;ctx.strokeText(s,0,0,max);ctx.fillStyle=color;ctx.fillText(s,0,0,max);ctx.restore()
}
function caption(s,x,y,size,color=gold,a=1,align='left',sp=4){
 ctx.save();ctx.globalAlpha=clamp(a);ctx.font='700 '+size+'px "Noto Sans CJK JP"';ctx.textAlign=align;ctx.textBaseline='middle'
 if(ctx.letterSpacing!==undefined)ctx.letterSpacing=sp+'px';ctx.shadowColor='#000';ctx.shadowBlur=8;ctx.fillStyle=color;ctx.fillText(s,x,y);ctx.restore()
}
function impact(t,id,x,y,h,inv,flip){ // impact frame: flat black/white silhouette with lines
 fill(inv?'#fff':'#000');focusLines(t,x,y,inv?'#000':'#fff',70,120,1)
 pic(id,x,y,h,1,0,flip,inv?'brightness(0)':'brightness(0) invert(1)')
}
function ring(u,x,y,r,color=gold,w=6){if(u<0||u>1)return;ctx.save();ctx.globalAlpha=1-u;ctx.strokeStyle=color;ctx.lineWidth=w*(1-u)+1;ctx.beginPath();ctx.arc(x,y,r*ease(u),0,7);ctx.stroke();ctx.restore()}
function sparks(t,n=60,color=gold,seed=0){
 ctx.save();ctx.globalCompositeOperation='lighter'
 for(let i=0;i<n;i++){const x=(R(i+seed)*1100+t*(40+R(i)*160))%1100-70,y=560-((R(i+seed+1)*600+t*(60+R(i+2)*220))%620),s=1+R(i+4)*3
  ctx.globalAlpha=.4+.5*Math.sin(t*6+i);ctx.fillStyle=color;ctx.fillRect(x,y,s,s)}
 ctx.restore()
}
function stones(t){if(t<0||t>1.2)return;for(let i=0;i<40;i++){const x=R(i)*960,y=520-(R(i+1)*300+140)*t+330*t*t;ctx.save();ctx.translate(x,y);ctx.rotate(t*i);ctx.fillStyle=['#231d27','#8a706e','#4a3f49'][i%3];const r=3+i%13;ctx.beginPath();ctx.moveTo(-r,r);ctx.lineTo(-r*.45,-r*.76);ctx.lineTo(r*.92,-r*.2);ctx.lineTo(r*.5,r);ctx.fill();ctx.restore()}}
function bars(h=34){fill('#000',1,0,0,960,h);fill('#000',1,0,540-h,960,h)}
function grade(color,a,mode='soft-light'){ctx.save();ctx.globalCompositeOperation=mode;fill(color,a);ctx.restore()}

function anime(t){
 ctx.resetTransform();ctx.filter='none';fill('#000');ctx.save()
 // ---- 0: cold open
 if(t<D(0)){
  const u=t
  fill('#05030c');focusLines(t,480,270,'#2a1f48',60,200,.6)
  const p=ease(u*1.4);ctx.save();ctx.translate(480,270);ctx.rotate((1-p)*6);ctx.scale(.2+p*.8,.2+p*.8)
  ctx.shadowColor=gold;ctx.shadowBlur=40;pic('cardA',0,0,260);ctx.restore()
  sparks(t,40)
  caption('ROGUE  ASCENT',480,440,16,gold,u*2-.4,'center',10)
  flash(u-1.2,'#fff',.2)
 }
 // ---- 1: the tower
 else if(t<D(2)){
  const u=t-D(0)
  if(u<BAR){
   cover('tower',1.5,0,-160+u*260,'saturate(1.2)');streaks(t,1,'#ffe9b0',50,.5,true);fill('#0b0420',.25)
   pic('astral_an',480+Math.sin(on2(u)*3)*6,700-ease(u*1.3)*330,420,1,0,false,'brightness(.15)')
   slam('百の階層',480,230,92,u-.12,white);caption('ONE HUNDRED FLOORS',480,300,18,gold,(u-.3)*3,'center',8)
  }else{
   const v=u-BAR;shake(v,16)
   cover('dungeon',1.25+v*.1);grade('#ff6a2a',.35,'overlay');focusLines(t,520,260,'#fff',80,180,.75)
   pic('astral_an',430+on2(v)*60,300,500+on2(v)*60,1,-.1)
   sheet('blade',v*1.2,560,250,900,-.4)
   slam('千の運命',480,445,84,v-.05,'#ffe08a');flash(v,'#fff',.15)
  }
 }
 // ---- 2: roll call
 else if(t<D(6)){
  const L=(D(6)-D(2))/12,i=Math.min(11,Math.floor((t-D(2))/L)),u=t-D(2)-i*L,[k,jp,en,cl,col]=HEROES[i],side=i%2
  fill(col);halftone('#ffffff',.22,14,t*80)
  ctx.save();ctx.beginPath();if(side){ctx.moveTo(0,0);ctx.lineTo(560,0);ctx.lineTo(400,540);ctx.lineTo(0,540)}else{ctx.moveTo(960,0);ctx.lineTo(400,0);ctx.lineTo(560,540);ctx.lineTo(960,540)}ctx.clip()
  fill('#0d0a1c');streaks(t,side?1:-1,col,26,.55);ctx.restore()
  const p=back(on2(u)*3.2),cx=side?250:710
  pic(k+'_st',cx+(side?-1:1)*(1-p)*500,300+(1-p)*30,560+u*40)
  slam(jp,side?720:250,250,jp.length>5?58:74,u-.03,white,'#0d0a1c')
  caption(en,side?720:250,322,22,'#0d0a1c',(u-.08)*6,'center',10)
  caption(String(i+1).padStart(2,'0')+' / 12   '+cl.toUpperCase(),side?720:250,360,13,'#0d0a1c',(u-.1)*6,'center',4)
  flash(u,'#fff',.06)
 }
 // ---- 3: action montage
 else if(t<D(9)){
  const u=t-D(6)
  if(u<BAR){ // dash across the meadow
   cover('meadow',1.3,-on2(u)*160,0,'blur(2px) saturate(1.3)');streaks(t,-1,'#fff',55,.6)
   pic('wolf',760-on2(u)*40,330+Math.sin(u*20)*6,230,1,0,true)
   pic('astral_an',220+on2(u)*170,310,430,1,-.08)
   if(u>.85){impact(u,'astral_an',480,280,460,(Math.floor(u*24)%2)==0)}
  }else if(u<2*BAR){ // magic + rogue
   const v=u-BAR;shake(v,10)
   if(v<.64){cover('meadow',1.15+v*.1);grade('#7b3cff',.4,'overlay');pic('gob',700,330,240);pic('elfin_an',260,300,470);sheet('bolt',v*1.5,660,260,820);sheet('fire',v*1.3-.1,690,300,760)}
   else{const w=v-.64;cover('meadow',1.4,-w*80,0,'blur(3px)');focusLines(t,600,280,'#fff',70,150,.6);pic('boar',650,320,230,1-clamp((w-.25)*4),w*2,true);pic('zev_an',300+on2(w)*240,300,440,1,-.15);sheet('sp_r2',w*1.6,600,280,760)}
   flash(v,'#fff',.08);flash(v-.64,'#fff',.08)
  }else{ // shield and claws
   const v=u-2*BAR;shake(v-.64,14)
   if(v<.64){cover('temple',1.2);grade('#3ad0ff',.35,'overlay');sheet('sp_x2',v*1.5,600,280,760);pic('gra_an',360,300,480);slam('守る！',760,140,56,v-.15,'#bff3ff')}
   else{const w=v-.64;fill('#18040c');focusLines(t,480,270,'#fc779f',90,160,.7);sheet('sp_u2',w*1.6,600,270,820);pic('wulfia_an',380,290,500+w*80);flash(w,'#ff4d7a',.1)}
  }
 }
 // ---- 4: the first boss only (no spoilers past floor 10)
 else if(t<D(13)){
  const u=t-D(9)
  if(u<2*BAR){ // the golem rises
   shake(u-.2,16,.5);shake(u-BAR,20,.5)
   cover('B_golem',1.5-ease(u*.5)*.35,0,60-ease(u*.6)*60,'brightness(.55)');grade('#ff5a2a',.3,'overlay')
   pic('S_golem',480,640-ease(u*.9)*370,470+u*40)
   stones(u-.2);stones(u-BAR)
   if(u>BAR){focusLines(t,480,250,'#000',70,240,.5);slam('ゴーレム',480,450,78,u-BAR,'#fff','#2a0a00');caption('FLOOR 10  ―  FIRST GUARDIAN',480,500,14,'#ffb48a',(u-BAR-.2)*4,'center',6)}
   flash(u,'#000',.3)
  }else{ // heroes charge in
   const v=u-2*BAR,i=Math.min(3,Math.floor(v/(BAR/2))),w=v-i*BAR/2,k=['astral','elfin','iya','zev'][i]
   shake(w,12,.25);cover('B_golem',1.3,(i%2?-1:1)*on2(w)*80,0,'blur(2px) brightness(.7)');streaks(t,i%2?1:-1,'#fff',45,.6)
   pic('S_golem',i%2?260:700,260,380,1,0,false,'brightness(.8)')
   pic(k+'_an',(i%2?700:260)+(i%2?-1:1)*on2(w)*90,300,470,1,(i%2?.08:-.08))
   sheet(['blade','bolt','heal','sp_r2'][i],w*1.8,i%2?300:660,260,620)
   flash(w,'#fff',.07)
  }
 }
 // ---- 5: special cut-ins
 else if(t<D(17)){
  const L=BAR/2,u=t-D(13),i=Math.min(7,Math.floor(u/L)),v=u-i*L,[k,move]=SPECIALS[i],h=HEROES.find(x=>x[0]===k),col=h[4]
  if(v<.3){
   fill('#0b0718');ctx.save();ctx.beginPath();ctx.moveTo(0,120);ctx.lineTo(960,60);ctx.lineTo(960,420);ctx.lineTo(0,480);ctx.closePath();ctx.clip()
   fill(col);halftone('#fff',.3,12,t*200);streaks(t,i%2?1:-1,'#fff',30,.6)
   pic(k+'_bu',(i%2?640:320)+(i%2?1:-1)*(1-ease(v*5))*400,300,560,1,0,i%2==1)
   ctx.restore();ctx.save();ctx.rotate(-.06);fill('#fff',1,-20,110,1000,4);fill('#fff',1,-20,470,1000,4);ctx.restore()
   slam(move,i%2?250:710,290,44,v-.04,'#fff','#0b0718',undefined,-.15,'center',420)
   caption('S P E C I A L',i%2?250:710,240,14,'#0b0718',v*8,'center',6)
  }else{
   const w=v-.3;shake(w,18,.3);cover('B_golem',1.2,0,0,'brightness(.5)');grade(col,.35,'overlay')
   pic('S_golem',680,260,330,1,0,false,'brightness(.75)')
   sheet(h[5],w*2.2,640,260,820);pic(k+'_an',250+on2(w)*80,300,470,1,0,false)
   flash(w,'#fff',.1)
  }
 }
 // ---- 6: climax
 else if(t<D(19)){
  const u=t-D(17)
  if(u<BAR){
   cover('tower',1.1+u*.15,0,0,'brightness(.35)');grade('#5d00ff',.35,'overlay')
   focusLines(t,480,150,'#cdb6ff',80,180,.35)
   const row=['astral','elfin','iya','zev','val','gra','ast','gard','wulfia','slime','gori','fari']
   row.forEach((k,j)=>{const x=60+j*76+(j%2?10:-10),d=Math.abs(j-5.5);pic(k+'_st',x,420+d*6-ease(u*1.5)*20,300-d*8,1,0,false,'brightness('+(.25+ease(u)*.75)+')')})
   slam('いざ、頂へ',480,120,64,u-.6,'#fff','#12002a')
  }else{
   const v=u-BAR
   if(v<.5){const f=Math.floor(v*16)%3;if(f==0)impact(v,'astral_an',360,280,520,false);else if(f==1)impact(v,'S_golem',560,240,420,true);else{fill('#fff');focusLines(t,480,270,'#000',90,60,1)}}
   else{const w=v-.5;shake(w,20,.5);fill('#fff');cover('B_golem',1.3,0,0,'brightness(1.4) saturate(.3)');sheet('astral',w*1.4,480,270,1300);fill('#fff',ease((w-.3)*1.8))}
  }
 }
 // ---- 7: title
 else{
  const u=t-D(19)
  cover('tower',1.25-ease(u*.4)*.2,0,0,'brightness(.6)');fill('#06030f',.35);sparks(t,90,gold,7)
  ring(u*1.3-.15,480,250,700,gold,10);ring(u*1.1-.3,480,250,560,'#fff',5)
  const s=u<.2?0:1+.7*(1-back((u-.2)*3.2));if(s>0){shake(u-.2,12,.3);ctx.save();ctx.translate(480,250);ctx.scale(s,s);ctx.shadowColor='#ffcf73';ctx.shadowBlur=30;pic('logo',0,0,Math.min(330,860*art.logo.height/art.logo.width));ctx.restore()}
  caption('百の階層、千の運命',480,410,22,'#fff3d6',(u-1)*2,'center',8);caption('M A N Y    F A T E S',480,450,16,gold,(u-1.3)*2,'center',6)
  fill('#fff',1-u*2.2)
 }
 ctx.restore();ctx.filter='none'
 if(t<D(19))bars(24)
}
window.anime=anime
