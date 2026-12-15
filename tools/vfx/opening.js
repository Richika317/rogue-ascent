// Offline canvas timeline; uses the same illustrations as gameplay.
const shots={town:'bg/town.jpg',shop:'shop_bg2.jpg',merchant:'chars/shop_owner.png',forest:'forest_4.jpg',field:'bg/meadow.jpg',cave:'bg/cave.jpg',pit:'bg/golem.jpg',rock:'enemies/boss_golem.png',wolf:'enemies/f_wolf.png',gob:'enemies/g_goblin.png',coin:'gold.png',fist:'fx/fist.png',laugh:'chars/astral_lg.png',hurt:'chars/astral_dmg.png',heal:'cards/heal.png',sword:'cards/attack.png',magic:'cards/magic.png',title:'bg/title.jpg'}
for(let i=1;i<=3;i++)shots['w'+i]='cards/spw4_w'+i+'.png'
for(const id of ['blade','fire','astral','bolt','heal'])shots[id+'FX']='../stage/vfx/'+id+'.webp'
window.loaded=Promise.all(Object.entries(shots).map(async([key,url])=>{let i=new Image;i.src='../images/'+url;await i.decode();art[key]=i}))
function fx(id,t,x,y,w,angle=0){
 if(t<0||t>=1)return
 const f=Math.floor(t*30)
 ctx.save();ctx.globalCompositeOperation='screen';ctx.translate(x,y);ctx.rotate(angle)
 ctx.drawImage(art[id+'FX'],f%5*640,Math.floor(f/5)*400,640,400,-w*.5,-w*.3125,w,w*.625);ctx.restore()
}
function track(z,x=480,y=270,r=0){ctx.translate(480,270);ctx.rotate(r);ctx.scale(z,z);ctx.translate(-x,-y)}
function hit(t){if(t>=0&&t<.45)ctx.translate(21*Math.sin(t*110)*Math.exp(-9*t),18*Math.cos(t*81)*Math.exp(-8*t))}
function sweep(u){
 if(u<0||u>1)return
 ctx.save();ctx.translate(-500+u*1920,265);ctx.rotate(.29)
 for(let i=0;i<12;i++)fill('#080a18',.43,-152+i*22,-450,178,960)
 fill(gold,.6,280,-440,3,925);ctx.restore()
}
function stones(t){
 if(t<0)return
 for(let i=0;i<51;i++){
 const x=(i*341%970),y=530-(i%9*56+140)*t+310*t*t
 ctx.save();ctx.translate(x,y);ctx.rotate(t*i);ctx.fillStyle=['#231d27','#8a706e','#4a3f49'][i%3]
 const r=3+i%15;ctx.beginPath();ctx.moveTo(-r,r);ctx.lineTo(-r*.45,-r*.76);ctx.lineTo(r*.92,-r*.2);ctx.lineTo(r*.5,r);ctx.fill();ctx.restore()}
}
function journey(t){
 ctx.resetTransform();fill(ink);ctx.save()
 if(t<3){
 track(1.1+t*.09,460+t*16,258+t*6,-.025+t*.012);bg('town');shade()
 img('astral',253+t*33,361+Math.sin(t*4)*3,470)
 img('elfin',-290+ease(t*.57)*370,450,730,.87,-.06)
 ember(t);fill(ink,1-t*1.4, -200,-200,1500,960)
 }else if(t<6.8){
 const u=t-3,deal=ease((u-1.9)*.65)
 track(1.24-.16*ease(u)+.13*deal,565-93*ease(u*.8)-34*deal,246+28*ease(u),.026*Math.cos(u*1.5))
 bg('shop',1.13);shade()
 img('merchant',695-57*ease(u*1.3),437+8*Math.sin(u*3)-15*deal,736+36*deal,1,-.06+.07*ease(u*1.8))
 img('laugh',154+19*u,370,546,1,.065*Math.sin(u*2.1))
 ember(t,32)
 for(let i=2;i>=0;i--){
 const q=ease((u-i*.15)*1.8),take=i===1?ease((u-2.4)*1.15):0
 const x=435+i*149-take*315,y=744-368*q+6*Math.sin(3*u+i)-Math.sin(take*Math.PI)*112+take*110
 ctx.save();ctx.shadowColor=gold;ctx.shadowBlur=i===1?26:8
 img(['heal','sword','magic'][i],x,y,(190+take*80)*(1-.85*take**4),1-take**6,(i-1)*.13+take*.5)
 ctx.restore()
 }
 for(let i=0;i<6;i++){
 const p=clamp((u-1.4-i*.095)/.82)
 img('coin',255+423*p,371-176*Math.sin(p*Math.PI),48,p===0?0:1-p**6,p*8)
 }
 fx('heal',(u-2.37)*1.22,584,367,448)
 }else if(t<10.5){
 const u=t-6.8
 track(1.14+u*.29,472+u*17+29*Math.sin(u*1.8),270+12*Math.sin(u*2.1),.045*Math.sin(2.7*u));bg('forest',1.08)
 fill('#09111c',.12);ember(t,90)
 for(let i=0;i<43;i++){
 const a=(u*.5+i*.17)%1
 ctx.save();ctx.translate(480+Math.cos(i*9)*a*690,288+Math.sin(i*9)*a*367);ctx.rotate(a*7+i);ctx.fillStyle=i%3?'#5e922f':'#fbdb5d';ctx.beginPath();ctx.ellipse(0,0,12*a,3*a,0,0,7);ctx.fill();ctx.restore()
 }
 if(u>2.25)img('wolf',586-62*(u-2.25),307-27*Math.sin(u*5),17+ease((u-2.25)*.83)*167,ease(u-2.25))
 }else if(t<14.9){
 const u=t-10.5
 hit(u-1.06);hit(u-2.91);track(1.15+.07*Math.sin(u*3),490+46*Math.cos(u*2.4),270,.041*Math.sin(4*u))
 bg('field',1.15);shade()
 const lunge=Math.sin(Math.PI*clamp((u-.66)*1.25))
 img('gob',803-56*u+ease((u-2.9)*2)*322,326-72*Math.sin(u*3)**4,256,1-clamp((u-2.9)*2),ease((u-2.9)*2))
 img('wolf',763-363*ease(u)+465*ease((u-1.06)*1.65),354-85*Math.sin(Math.PI*clamp(u)),254,1-clamp((u-1.16)*2),.42*ease((u-1.06)*2))
 img(lunge?'strike':'astral',197+176*lunge,318-34*lunge,395,1,.17*lunge)
 fx('blade',(u-.91)*1.43,476,287,840)
 if(u>1.67)img('elfin',40+344*ease((u-1.67)*2),390,604)
 fx('fire',(u-2.63)*.86,659,262,968);ember(t)
 }else if(t<17.5){
 const u=t-14.9;track(1.12+.25*u,500-11*u,263+7*u,.047*Math.cos(u*2))
 bg('cave');shade();img('astral',212+60*u,346,353-u*25);img('elfin',65+65*u,392,435-u*27)
 fill(ink,clamp((u-1.4)*.86));ember(t)
 }else if(t<21.7){
 const u=t-17.5;hit(u-.8);hit(u-1.58)
 track(1.7-.64*ease(u*.53)+.34*ease((u-2.45)*.75),490,384-ease(u*.47)*174,.025*Math.cos(u*3))
 bg('pit',1.15);img('rock',483,610-322*ease(u*1.18),538+22*Math.sin(2*u))
 shade();stones(u-.8);ember(t,97);fill(ink,1-u*2)
 }else if(t<24.3){
 const u=t-21.7;hit(u-.77);track(1.14+.23*Math.sin(Math.PI*clamp(u*1.24)),480-60*Math.sin(u*3),268,-.056*Math.cos(u*4))
 bg('pit',1.2);img('rock',729,284,447)
 img(u>.78?'hurt':'astral',261-167*ease((u-.78)*1.75),319,359,1,-.27*ease((u-.78)*1.6))
 const p=ease((u-.38)*2.3)
 img('fist',667-p*349,185+p*144,101+286*p,1-clamp((u-.85)*1.8),-.64)
 fx('astral',(u-.64)*1.28,278,342,904);stones(u-.76);shade()
 }else if(t<25.65){
 const u=t-24.3;bg('pit');fill('#220717',.75)
 img('portrait',399+173*ease(u*2.8),686-u*64,1330+148*u,1,-.14)
 img('w1',172+30*u,322,364,.98,-.19+.1*u);ember(t,124)
 }else if(t<27.55){
 const u=t-25.65;hit(u-.54);track(1.08+.33*ease(u),476+u*54,270,.045*Math.sin(u*7))
 bg('pit',1.24);img('rock',667+94*ease((u-.54)*3),265,450)
 img('strike',-80+535*ease(u*1.68),317-72*Math.sin(u*3),441,1,.17)
 fx('blade',(u-.12)*1.8,598,249,1080,-.47);fx('astral',(u-.32)*.8,623,233,1260)
 stones(u-.55);fill(white,clamp((u-1.37)*2))
 }else{
 const u=t-27.55;bg('title',1.32-.32*ease(u*.48));fill(ink,.55);shade()
 img('logo',480,259,Math.min(345,854*art.logo.height/art.logo.width)*(1.56-.56*ease(u*1.53)))
 ember(t,100);fill(white,1-u*1.72)
 }
 ctx.restore();for(const cut of [3,6.8,14.9,24.3])sweep((t-cut+.19)/.38)
 const bars=22*(1-ease((t-27.55)*1.2));fill(ink,1,0,0,960,bars);fill(ink,1,0,540-bars,960,bars)
}
function showcase(t){
 if(t<1.35){draw('hero',t,0);return}
 const n=Math.min(2,Math.floor((t-1.35)/2.1)),u=t-1.35-n*2.1
 if(t>=7.65){
 const q=t-7.65;bg('night',1.2);fill(ink,.49)
 img('portrait',675,428,960-146*ease(q*.72));shade()
 label('◆　 W A R R I O R 　◆',232,217,16,gold);label('アストラル',234,300,65,white,418)
 ember(Math.min(t,9.5));fill(white,.8-q*2);return
 }
 ctx.save();hit(u-1.02);track(1.12+.08*ease(u),472+u*23,262,(n-1)*.04)
 bg('pit',1.22);img('rock',706+34*ease((u-1)*4),267,375)
 const force=Math.sin(Math.PI*clamp((u-.62)/.95))
 img('strike',293+150*force,306-force*33,424,1,force*.14)
 shade()
 if(n===0)fx('astral',(u-.7)*.78,640,251,1010)
 if(n===1)for(let k=0;k<3;k++)fx('blade',(u-.54-k*.31)*1.48,646,195+61*k,843,k%2?1.1:-.1)
 if(n===2){
 fx('heal',(u-.23)*1.3,428,262,554)
 img('w3',350+264*ease((u-.31)*1.22),257,221,clamp(1.23-u)*2,.15)
 fx('bolt',(u-.91)*1.02,626,259,900);stones(u-1.06)
 }
 ctx.restore()
 img('w'+(n+1),116-258*(1-ease(u*2.3)),290,252,1,-.07)
 label(['アストインパクト','トリプルラッシュ','シールドバッシュ'][n],470,483,42,white)
 label('S P E C I A L   /   0'+(n+1),473,427,15,gold)
 fill(white,.6-u*2.9)
}
