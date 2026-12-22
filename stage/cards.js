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
sp_y1 drain e53869 10 15 claw
sp_y2 eclipse ff436e 12 35 slash
sp_y3 seal a91b57 8 0 drain
bt1 shield d6ba87 4 0 tea
bt2 shield ffda84 9 0 seal
lm1 moon 8062bd 4 0 eclipse
lm2 moon ffce82 8 0 up
bi1 claw c93258 2 -18
bi2 frost 9ceaff 7 0 drain
wend eclipse ff6622 10 0 meteor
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
const featured={sp_w1:'astral',sp_m1:'fire',sp_m2:'bolt',sp_m3:'ice',sp_p1:'heal',grv:'singularity',a1:'blade'}
const guards=new Set(["c1", "w1", "d1", "d2", "d3", "gd1", "iga", "du1", "du2", "mb1", "sp_v2"])
// Contact frames from tools/vfx/expand.py. Tied to the frame actually presented.
const cues={
 a1:[[6,"slash"]],
 sp_w1:[[6,"crit"]],
 sp_m1:[[6,"fire"]],
 sp_m2:[[3,"bolt"],[7,"bolt"]],
 sp_m3:[[6,"ice"]],
 sp_p1:[[6,"heal"]],
 grv:[[3,"grv"],[15,"crit"]],
 wend:[[2,"grv"],[11,"bolt"],[24,"ice"],[34,"crit"],[39,"fire"]],
 a2:[[8,"crit"],[10,"fire"]],
 a3:[[9,"slash"]],
 a4:[[11,"fire"]],
 a5:[[6,"bolt"],[8,"bolt"]],
 a6:[[7,"pierce"]],
 a7:[[7,"grv"],[10,"grv"],[13,"grv"]],
 a8:[[6,"pierce"],[12,"pierce"],[18,"pierce"]],
 a9:[[8,"cast"],[10,"grv"],[13,"grv"],[16,"grv"]],
 a10:[[5,"slash"],[9,"slash"],[13,"slash"],[17,"slash"]],
 a11:[[6,"fire"],[8,"fire"],[10,"fire"],[12,"fire"],[14,"fire"],[16,"fire"]],
 a12:[[6,"slash"],[9,"slash"],[12,"slash"],[15,"slash"],[18,"slash"]],
 a13:[[6,"crit"],[8,"crit"],[10,"crit"],[12,"crit"],[14,"crit"],[16,"crit"],[18,"crit"],[20,"slash"]],
 a14:[[5,"slash"],[7,"slash"],[9,"slash"],[10,"slash"],[12,"slash"],[14,"slash"],[16,"slash"],[18,"slash"],[19,"slash"],[21,"slash"]],
 a15:[[6,"grv"],[9,"slash"],[13,"slash"],[17,"slash"]],
 a16:[[11,"ice"]],
 a17:[[8,"fire"],[12,"fire"],[16,"fire"],[20,"fire"],[21,"crit"]],
 a18:[[11,"slash"]],
 a19:[[7,"bolt"],[8,"bolt"],[9,"bolt"],[14,"crit"],[18,"slash"],[20,"slash"]],
 a20:[[10,"cast"]],
 a21:[[6,"grv"],[13,"ice"],[18,"fire"]],
 a22:[[7,"slash"]],
 a23:[[6,"pierce"],[10,"pierce"]],
 a24:[[8,"slash"],[12,"fire"],[14,"fire"],[16,"fire"]],
 a25:[[10,"slash"],[14,"crit"]],
 sb1:[[7,"ice"],[9,"slash"],[10,"slash"]],
 h1:[[8,"heal"]],
 h2:[[6,"heal"],[10,"heal"],[15,"heal"]],
 h3:[[10,"drop"],[16,"heal"]],
 h4:[[11,"heal"]],
 h5:[[8,"cast"],[14,"heal"],[16,"heal"],[18,"heal"]],
 ap1:[[7,"slash"],[10,"slash"],[12,"fire"]],
 mu1:[[8,"cast"],[13,"cast"]],
 dn1:[[8,"grv"],[11,"slash"]],
 po1:[[9,"cast"]],
 po2:[[7,"cast"],[14,"grv"],[16,"grv"],[18,"grv"]],
 pa1:[[8,"bolt"],[11,"bolt"],[16,"bolt"]],
 fz1:[[7,"ice"],[10,"ice"],[13,"ice"],[16,"ice"],[17,"ice"]],
 sl1:[[10,"cast"]],
 fk1:[[6,"cast"],[11,"cast"],[13,"slash"]],
 fk2:[[6,"heal"],[8,"heal"],[10,"heal"],[12,"heal"],[14,"heal"]],
 fk3:[[6,"slash"],[9,"slash"],[13,"fire"]],
 fk4:[[11,"crit"],[12,"crit"],[13,"crit"],[14,"ice"]],
 gl1:[[9,"grv"],[16,"grv"]],
 gl2:[[6,"bolt"],[9,"bolt"],[12,"bolt"],[15,"bolt"],[18,"bolt"],[21,"bolt"]],
 va1:[[6,"slash"],[14,"slash"]],
 va2:[[6,"cast"],[12,"slash"],[14,"slash"],[16,"slash"],[18,"slash"]],
 sp_w2:[[6,"slash"],[12,"slash"],[18,"slash"],[19,"crit"]],
 sp_w3:[[6,"def"],[11,"crit"],[15,"fire"]],
 sp_p2:[[7,"fire"],[8,"fire"],[9,"fire"],[12,"fire"],[13,"fire"],[14,"fire"],[15,"fire"],[16,"fire"],[17,"fire"],[19,"heal"]],
 sp_p3:[[8,"cast"],[14,"heal"],[15,"heal"],[16,"heal"],[17,"heal"],[18,"heal"]],
 sp_r1:[[5,"cast"],[7,"pierce"],[10,"pierce"],[13,"pierce"],[15,"bolt"]],
 sp_r2:[[6,"slash"],[10,"slash"],[14,"slash"],[16,"cast"]],
 sp_r3:[[6,"grv"],[14,"slash"],[18,"fire"]],
 sp_g1:[[5,"fire"],[8,"fire"],[11,"fire"],[14,"fire"],[17,"fire"],[20,"fire"],[21,"crit"]],
 sp_g2:[[6,"heal"],[12,"crit"],[15,"crit"],[19,"heal"]],
 sp_g3:[[6,"crit"],[9,"crit"],[12,"crit"],[15,"bolt"],[18,"fire"],[19,"fire"],[20,"fire"],[21,"fire"],[22,"fire"]],
 sp_v1:[[7,"cast"],[12,"heal"],[13,"heal"],[14,"heal"],[15,"heal"],[16,"heal"],[18,"slash"],[20,"slash"],[22,"slash"]],
 sp_v3:[[7,"drop"],[10,"drop"],[13,"drop"],[15,"heal"],[19,"heal"]],
 sp_x1:[[6,"slash"],[9,"slash"],[12,"slash"],[15,"slash"],[17,"def"],[18,"slash"]],
 sp_x2:[[6,"ice"],[12,"crit"],[17,"bolt"],[18,"bolt"],[19,"bolt"]],
 sp_x3:[[6,"cast"],[12,"bolt"],[13,"bolt"],[14,"bolt"],[15,"bolt"],[16,"bolt"],[17,"bolt"],[19,"crit"]],
 sp_a1:[[6,"crit"],[7,"crit"],[8,"crit"],[9,"crit"],[10,"crit"],[11,"crit"],[12,"crit"],[13,"crit"],[14,"bolt"],[15,"bolt"],[16,"bolt"],[17,"bolt"],[18,"bolt"],[20,"heal"]],
 sp_a2:[[6,"heal"],[9,"heal"],[10,"crit"],[12,"heal"],[14,"crit"],[15,"heal"],[16,"crit"],[18,"heal"]],
 sp_a3:[[7,"slash"],[8,"slash"],[14,"slash"],[17,"crit"]],
 sp_f1:[[7,"fire"],[9,"fire"],[11,"fire"],[13,"fire"],[15,"fire"],[16,"crit"],[20,"cast"]],
 sp_f2:[[6,"cast"],[12,"fire"],[15,"slash"],[16,"slash"],[17,"slash"],[18,"slash"],[19,"slash"]],
 sp_f3:[[6,"cast"],[9,"cast"],[12,"cast"],[13,"slash"],[15,"slash"],[17,"slash"],[19,"slash"]],
 sp_d1:[[5,"pierce"],[7,"pierce"],[9,"pierce"],[11,"pierce"],[13,"pierce"],[15,"pierce"],[17,"pierce"],[19,"ice"]],
 sp_d2:[[6,"cast"],[13,"pierce"],[15,"bolt"]],
 sp_d3:[[6,"drop"],[11,"heal"],[13,"heal"],[15,"heal"],[17,"heal"]],
 sp_u1:[[6,"grv"],[13,"slash"],[15,"slash"],[17,"slash"]],
 sp_u2:[[5,"slash"],[6,"slash"],[7,"slash"],[12,"slash"],[13,"slash"],[14,"slash"],[17,"grv"],[18,"grv"],[19,"grv"],[20,"grv"]],
 sp_u3:[[6,"grv"],[12,"bolt"],[17,"slash"],[19,"ice"]],
 bsp0:[[11,"crit"]],
 bsp1:[[6,"slash"],[10,"slash"],[14,"slash"],[18,"slash"],[19,"fire"]],
 bsp2:[[6,"fire"],[8,"fire"],[10,"fire"],[12,"fire"],[14,"fire"],[16,"fire"],[18,"fire"]],
 bsp3:[[7,"grv"],[12,"grv"],[17,"grv"]],
 bsp4:[[7,"grv"],[14,"slash"]],
 bsp5:[[7,"ice"],[8,"ice"],[9,"ice"],[10,"ice"],[11,"ice"],[12,"ice"],[13,"ice"],[14,"ice"],[17,"ice"]],
 bsp6:[[6,"bolt"],[8,"bolt"],[10,"bolt"],[12,"bolt"],[14,"bolt"],[17,"crit"]],
 bsp7:[[8,"slash"],[9,"slash"],[10,"slash"],[11,"slash"],[12,"slash"],[13,"slash"],[16,"bolt"],[18,"bolt"],[20,"bolt"]],
 bsp8:[[6,"grv"],[8,"grv"],[10,"grv"],[12,"grv"],[14,"grv"],[16,"grv"],[18,"grv"]],
 bsp9:[[4,"fire"],[9,"fire"],[13,"crit"]],
 bsp10:[[8,"pierce"],[12,"crit"]],
 bsp11:[[6,"cast"],[9,"cast"],[12,"cast"],[15,"slash"],[18,"slash"]],
 bsp12:[[6,"pierce"],[11,"pierce"],[16,"pierce"],[17,"heal"]],
 bsp13:[[8,"slash"],[12,"fire"]],
 bsp14:[[8,"cast"],[11,"cast"],[14,"cast"],[15,"cast"],[17,"cast"]],
 bsp15:[[6,"heal"],[8,"heal"],[10,"heal"],[12,"heal"],[15,"grv"]],
 bsp16:[[6,"grv"],[12,"slash"],[13,"slash"],[14,"slash"]],
 bsp17:[[5,"grv"],[7,"grv"],[9,"grv"],[11,"grv"],[13,"grv"],[15,"grv"],[17,"grv"],[19,"grv"]],
 bsp18:[[6,"slash"],[9,"slash"],[12,"slash"],[15,"slash"],[17,"grv"],[19,"grv"]],
 bsp19:[[8,"bolt"],[13,"heal"],[14,"heal"],[15,"heal"],[16,"heal"]],
 bsp20:[[7,"fire"],[8,"fire"],[9,"fire"],[10,"fire"],[11,"fire"],[13,"crit"]],
 bsp21:[[5,"bolt"],[7,"bolt"],[9,"bolt"],[11,"bolt"],[13,"bolt"],[15,"bolt"],[18,"bolt"]],
 bsp22:[[6,"crit"],[13,"slash"],[16,"slash"]],
 bsp23:[[6,"grv"],[14,"grv"]],
 bsp24:[[5,"pierce"],[8,"pierce"],[11,"pierce"],[14,"pierce"],[17,"pierce"],[18,"bolt"]],
 bsp25:[[9,"ice"],[14,"crit"],[15,"crit"]],
 bsp26:[[6,"ice"],[8,"ice"],[10,"ice"],[12,"ice"],[14,"ice"],[16,"ice"],[18,"ice"],[19,"ice"],[20,"ice"],[21,"ice"]],
 bsp27:[[6,"ice"],[8,"ice"],[10,"ice"],[12,"ice"],[14,"ice"],[16,"ice"],[18,"fire"]],
 tf0:[[8,"ice"],[10,"ice"],[12,"ice"],[14,"ice"],[15,"crit"]],
 tf1:[[9,"fire"],[11,"fire"]],
 tf2:[[7,"fire"],[9,"fire"],[11,"fire"],[13,"fire"]],
 tf3:[[9,"grv"],[12,"grv"],[15,"grv"]],
 tf4:[[9,"slash"],[11,"slash"],[15,"grv"]],
 tf5:[[8,"ice"],[11,"ice"],[14,"ice"]],
 tf6:[[8,"bolt"],[12,"bolt"]],
 tf7:[[9,"cast"]],
 tf8:[[8,"grv"],[10,"grv"],[12,"grv"],[14,"grv"]],
 tfb0:[[6,"ice"],[7,"ice"],[13,"crit"]],
 tfb1:[[6,"slash"],[10,"slash"],[14,"slash"],[18,"slash"]],
 tfb2:[[6,"fire"],[9,"fire"],[12,"fire"],[15,"fire"],[18,"fire"]],
 tfb3:[[6,"grv"],[11,"grv"],[16,"grv"],[19,"heal"]],
 tfb4:[[8,"slash"],[11,"slash"],[15,"grv"]],
 tfb5:[[6,"ice"],[8,"ice"],[10,"ice"],[12,"ice"],[14,"ice"],[16,"ice"]],
 tfb6:[[7,"bolt"],[10,"bolt"],[13,"bolt"],[16,"bolt"]],
 tfb7:[[7,"slash"],[12,"slash"],[17,"slash"],[18,"cast"]],
 tfb8:[[5,"grv"],[8,"grv"],[11,"grv"],[14,"grv"],[17,"grv"],[20,"grv"]]
}
const samples={ice:['ice',1],bolt:['bolt',2],fire:['fire',1.5],slash:['slash',1],crit:['crit',2],def:['def2',2],heal:['heal2',1.5],grv:['grv2',1],cast:['cast',1],drop:['drop',1],pierce:['pierce',1]}
function preloadSound(id){
 if(typeof smp!=='function'||mute||VOL.se<=0)return
 const keys=new Set(cues[id]?.map(([,name])=>samples[name][0])||['def2'])
 return Promise.all([...keys].map(k=>smp(k)))
}
const onsets=new WeakMap()
function hitSound(name,count){
 if(typeof SE==='undefined'||mute||VOL.se<=0)return
 const [key,rate]=samples[name],buf=SMP[key]
 if(!buf){SE.cast?.();return}
 if(!onsets.has(buf)){
  const data=buf.getChannelData(0)
  let i=0
  while(i<Math.min(data.length,buf.sampleRate*.28)&&Math.abs(data[i])<.035)i++
  onsets.set(buf,Math.max(0,i/buf.sampleRate-.004))
 }
 const ctx=ac(),src=ctx.createBufferSource(),gain=ctx.createGain()
 // Cue offsets follow combat time. Sample pitch is always the 1x pitch.
 const fast=Stage.speed()>1
 src.buffer=buf;src.playbackRate.value=rate
 if(fast){
  const end=ctx.currentTime+(count>2?.24:.46)
  gain.gain.setValueAtTime(VOL.se*(SEG[name]||1)/Math.sqrt(Math.min(count,6)),end-.085)
  gain.gain.linearRampToValueAtTime(0,end)
  src.onended=()=>gain.disconnect()
 }
 gain.gain.value=VOL.se*(SEG[name]||1)/Math.sqrt(Math.min(count,6))
 src.connect(gain);gain.connect(seBus(ctx));src.start(0,onsets.get(buf));if(fast)src.stop(ctx.currentTime+(count>2?.25:.47))
}

const sheets=new Map()
function fetchFilm(key){
 if(!sheets.has(key)){
  const img=new Image()
  img.src='stage/vfx/'+key+'.webp?v=935'
  sheets.set(key,img.decode().then(()=>img).catch(()=>{sheets.delete(key);return null}))
  if(sheets.size>(Stage.lite?1:2))sheets.delete(sheets.keys().next().value)
 }
 return sheets.get(key)
}
function skillTitle(id,host,enemy){
 const boss=/^(?:bsp|tfb)(\d+)$/.exec(id)
 const special=id==='wend'||id==='grv'||id==='bsp9'
 if(!boss&&!special)return null
 const banner=document.createElement('div')
 banner.className='catTitle'
 const active=enemy?.e?.startsWith('img:')?enemy.e.slice(4):null
 const asset=active||(special?'boss_lord3.webp':BI[id])
 const file=asset.includes('.')?asset:asset+'.png'
 banner.style.backgroundImage='linear-gradient(90deg,#09021500,#110420e8 54%,#09021500),url("images/enemies/'+file+'")'
 const labels={grv:['重力','Gravity','重力','중력'],bsp9:['大地崩壊','Earthshatter','大地崩坏','대지 붕괴'],wend:['ワールドエンド','World End','世界终焉','월드 엔드']}
 const lang=Math.max(0,['ja','en','zh','ko'].indexOf(document.documentElement.lang.slice(0,2)))
 banner.textContent=special?labels[id][lang]:Stage.t(BSPC[Number(boss[1])].n)
 host.querySelector(':scope > .catTitle')?.remove()
 host.appendChild(banner)
 return banner
}
// Draw on the film itself. Frame time follows pauses, slow previews and battle speed.
function accent(c,id,j,events,reverse,counter=false){
 if(window.__fsim||!events?.length)return
 const p=profiles[id]
 if(!p||buffs[id]||guards.has(id)||morph(id))return
 let k=events.length-1
 while(k>=0&&events[k][0]>j)k--
 if(k<0)return
 const big=/^(sp_|bsp|tfb|wend|grv)/.test(id),lite=Stage.lite
 const u=(j-events[k][0])/(big?15:11)
 if(u>=1)return
 const tau=Math.PI*2,m=counter?'cross':p.motif,col=counter?'#ffb531':p.col
 const ice=/ice|frost/.test(m),fire=/fire|meteor/.test(m),blood=/drain|rose|vine/.test(m)
 const cut=/slash|claw|cross|lance|twins/.test(m),voids=/eclipse|moon|skull/.test(m)
 const e=1-(1-u)**3,fade=(1-u)**1.55,seed=id.length*7+p.n*5+k*13
 const rnd=i=>{const x=Math.sin(i*73.13+seed)*43758.54;return x-Math.floor(x)}
 c.save()
 try{
  const s=c.canvas.height/400*(big?1.08:1)
  c.translate(c.canvas.width/2,c.canvas.height/2)
  c.scale(reverse?-s:s,s)
  c.globalCompositeOperation='lighter'
  const alpha=events.length>2&&k!==events.length-1?.57:.92
  c.globalAlpha=alpha*fade
  const g=c.createRadialGradient(0,0,0,0,0,105+54*e)
  g.addColorStop(0,'#fffbd9');g.addColorStop(.13,col+'ac');g.addColorStop(.48,col+'38');g.addColorStop(1,col+'00')
  c.fillStyle=g;c.fillRect(-165,-165,330,330)
  const line=(color,width)=>{c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  const gem=(x,y,l,w,color)=>{
   c.beginPath();c.moveTo(x-l,y);c.lineTo(x,y-w);c.lineTo(x+l*.55,y);c.lineTo(x,y+w);c.closePath();c.fillStyle=color;c.fill()
  }
  c.save()
  c.rotate((p.angle+(k%2?-48:0))*Math.PI/180)
  if(cut){
   const n=m==='claw'?3:m==='cross'||m==='twins'?2:1
   for(let i=0;i<n;i++){
    c.save()
    if(m==='claw')c.translate(0,(i-1)*28)
    else if(i)c.rotate(1.52)
    const r=138+110*e,b=m==='lance'?0:38+25*e
    for(const [w,color] of [[23,col+'53'],[10,col],[3,'#fff']]){
     c.beginPath();c.moveTo(-r,b);c.quadraticCurveTo(-8,-b-w*(1-u),r,b);c.quadraticCurveTo(8,-b+w*(1-u),-r,b);c.fillStyle=color;c.fill()
    }
    c.restore()
   }
  }else if(m==='bolt'){
   for(let i=0;i<5;i++){
    c.rotate(tau/5);c.beginPath();c.moveTo(0,0)
    for(let a=1;a<=8;a++)c.lineTo(a*(15+8*e),(rnd(a+i*11+Math.floor(j/2))-.5)*47)
    line(col+'65',10);line(col,4);line('#fff',1.6)
   }
  }else{
   const n=blood||voids?3:2
   for(let i=0;i<n;i++){
    c.save();c.rotate(i*Math.PI/n+e*(blood?1.7:.55))
    const r=blood?155*(1-e)+12:36+e*137-i*14
    c.beginPath();c.ellipse(0,0,r,r*(voids||blood?.39:.77),0,.15,5.8)
    line(col+'55',9);line(col,3);line('#fff',.9);c.restore()
   }
  }
  c.restore()
  const count=lite?10:big?32:22
  for(let i=0;i<count;i++){
   const a=i*tau/count+rnd(i)*.31,d=26+(blood?1-e:e)*(55+112*rnd(i+41))+rnd(i+31)*28
   const l=(ice?39:fire?19:13)*(rnd(i+53)+.45)*(1-u*.6)
   c.save();c.translate(Math.cos(a)*d,Math.sin(a)*d*(cut?.68:.85)+(fire?-56*u:35*u*u))
   c.rotate(a+(blood?e*2:0));gem(0,0,l,ice?7:fire?4:1.7,col)
   gem(0,0,l*.74,ice?2:1,'#fff')
   if(i%5===0){c.rotate(Math.PI/2);gem(0,0,6,1,'#fff')}
   c.restore()
  }
  if(big||/seal|star|gear|dice/.test(m)){
   c.rotate(e*.6);const r=82+66*e
   for(let i=0;i<12;i++){
    c.rotate(tau/12);gem(r,0,i%3?6:19,i%3?2:5,'#ffe6a3')
    c.beginPath();c.arc(0,0,r,.065,.46);line('#ffe6a3',1.4)
   }
  }
  c.globalAlpha=alpha*fade*fade
  gem(0,0,186,3,'#fff');gem(0,0,72,8,'#fff')
 }finally{c.restore()}
}
function movie(cv,id,p,reverse,audible,scene,chain,onContact,counter){
 const key=films[id],w=640,h=400
 cv.width=w;cv.height=h
 cv.style.mixBlendMode='screen'
 cv.style.aspectRatio='8/5'
 cv.style.width=(scene?Math.min(scene.clientWidth*1.3,scene.clientHeight*2.05):Math.min(innerWidth*1.25,innerHeight*1.38,940))+'px'
 const boss=/^(bsp|tfb)\d+$/.test(id)
 if(boss&&reverse&&!scene){
  cv.style.left='50%';cv.style.top='50%'
  cv.style.width=Math.max(innerWidth,Math.min(innerHeight*1.5,innerWidth*2))+'px'
 }
 const incoming=scene?id.startsWith('bsp'):reverse
 const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
 const depth=motion&&!buffs[id]&&!['heal','drop','up'].includes(p.motif)
 const height=scene?.clientHeight||innerHeight
 const origin=cv.style.transform
 // Keep the target's horizontal coordinate fixed. A near hit fills the lens.
 function project(j,contact){
  const approach=Math.min(1,j/contact)
  const after=Math.max(0,j-contact)
  const z=incoming?Math.pow(approach,2):1-Math.pow(1-approach,2)
  const dy=(incoming?-.28:.32)*height*(1-z)
  const peak=boss?1.22:1
  const scale=peak*(incoming?.16+.84*z:1.68-.68*z)
  const shock=after*Math.exp(-after*.38)*(boss?.23:.08)
  cv.style.transform=origin+' translateY('+dy+'px) scale('+(scale+shock)+')'
 }
 const c=cv.getContext('2d')
 let banner,shadow
 function strike(){
  const apply=onContact
  onContact=null
  return apply?.()
 }
 const done=()=>{shadow?.remove();banner?.remove();cv.remove();live.delete(cv);strike()}
 const timer=(window.__RST||setTimeout)(done,4500)
 const ready=audible?preloadSound(id):null
 Promise.all([fetchFilm(key),Promise.race([ready,new Promise(resolve=>setTimeout(resolve,450))])]).then(([img])=>{
  clearTimeout(timer)
  if(!cv.isConnected)return done()
  if(!img){
   if(strike()===false)return done()
   if(audible){const first=cues[id]?.[0]?.[1];if(first)hitSound(first,1);else sound(p,id)}
   cv.width=cv.height=360;c.translate(180,180);frame(c,id,.42,true);setTimeout(done,380);return
  }
  const sw=img.naturalWidth/5,sh=img.naturalHeight/6
  const slow=scene?.closest('dialog')?.querySelector('input')?.checked
  const duration=Stage.span((boss?(scene?2100:1550):id==='a1'?740:scene?1510:1060)*(slow?2:1),boss?650:id.startsWith('sp_')?525:375)
  let start
  const events=cues[id]
  const contactFrame=events[0][0]
  const impactAt=boss?.34:contactFrame/30
  if(boss){
   banner=skillTitle(id,cv.parentElement,!scene&&reverse?B?.e:null)
   banner.animate([{opacity:0,scale:motion?.86:1},{opacity:1,scale:1,offset:.12},{opacity:1,offset:.78},{opacity:0}],{duration:duration*.87,fill:'both'})
   shadow=document.createElement('div')
   shadow.className='bossShade'
   shadow.style.position=scene?'absolute':'fixed'
   cv.before(shadow)
   cv.style.zIndex=900
   shadow.animate([{opacity:0},{opacity:.74,offset:.26},{opacity:.22,offset:.35},{opacity:.58,offset:.52},{opacity:0}],{duration,fill:'both'})
  }
  let cursor=0
  const target=scene?.querySelector('img')
  if(target&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   target.getAnimations().forEach(a=>a.cancel())
   target.animate([{filter:'brightness(1)'},{filter:'brightness(.36)',scale:1.05,offset:.16},{filter:'brightness(1.12)',scale:1.16,offset:.26},{filter:'brightness(.5)',scale:1.1,offset:.46},{filter:'brightness(1)',scale:1}],duration)
   if(!['heal','shield','wall','wing','tea','up','stage','morph','drop'].includes(p.motif)&&key!=='void')target.animate([{translate:'0'},{translate:'-8px 3px'},{translate:'6px -2px'},{translate:'0'}],{duration:95,delay:duration*impactAt,iterations:3})
  }
  let last=-1
  function tick(now){
   now=Stage.now(now);start??=now
   const elapsed=Math.max(0,now-start)/duration
   const frame=elapsed<impactAt?elapsed*contactFrame/impactAt:contactFrame+(elapsed-impactAt)*(30-contactFrame)/(1-impactAt)
   let j=Math.max(last,Math.floor(frame))
   // Preserve contact frames even if the device skipped a render cycle.
   const contact=events[cursor]?.[0]
   if(j>contact)j=contact
   if(j>=30||!cv.isConnected)return done()
   if(last!==j){
    if(depth)project(j,contactFrame)
    last=j;c.clearRect(0,0,w,h);c.drawImage(img,(j%5)*sw,Math.floor(j/5)*sh,sw,sh,0,0,w,h)
    if(depth)try{accent(c,id,j,events,incoming,counter)}catch(err){console.warn(err)}
    if(j>=contact){
     if(strike()===false)return done()
     while(events[cursor]?.[0]===j){
      const name=events[cursor++][1]
      if(audible)hitSound(name,events.length)
     }
    }
    if(chain){
     c.globalCompositeOperation='lighter'
     for(let i=1;i<=Math.min(chain,2);i++){
      const q=j-4*i
      if(q>=0)c.drawImage(img,q%5*sw,Math.floor(q/5)*sh,sw,sh,w*.25,h*(incoming?.17:.33),w*.5,h*.5)
     }
     c.globalCompositeOperation='source-over'
    }
   }
   requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
 })
}

// Support magic follows the caster, including after bt() replaces the battle DOM.
const buffs={
 ap1:['atkup','#ff965c','物理攻撃 ↑','Physical ATK ↑','物攻 ↑','물리 공격 ↑'],
 mu1:['mgup','#d99cff','魔法攻撃 ↑','Magic ATK ↑','魔攻 ↑','마법 공격 ↑'],
 du1:['defup','#72dbff','被ダメージ ↓','Damage taken ↓','受到伤害 ↓','받는 피해 ↓'],
 du2:['defup','#72baff','被ダメージ ↓↓','Damage taken ↓↓','受到伤害 ↓↓','받는 피해 ↓↓'],
 mb1:['mgup shield','#b8a5ff','魔法ダメージ → 盾','Magic DMG → Shield','魔法伤害 → 护盾','마법 피해 → 보호막'],
 c1:['shield atkup','#87faff','反撃待機','Counter ready','反击准备','반격 준비'],
 iga:['evade','#fff0ad','回避率 ↑','Evasion ↑','闪避率 ↑','회피율 ↑'],
 w1:['shield defup','#8cdbff','盾 ＋ 防御 ↑','Shield + DEF ↑','护盾 + 防御 ↑','보호막 + 방어 ↑'],
 sp_p1:['regen','#73ffbc','毎秒 HP 回復','HP per second','每秒恢复 HP','매초 HP 회복'],
 sp_p2:['regen','#ffc279','戦闘不能時に復活','Revive on KO','倒下时复活','쓰러지면 부활'],
 sp_p3:['regen','#ffe9a5','HP 回復','Restore HP','恢复 HP','HP 회복'],
 sp_g1:['shield regen','#ffc787','反撃 ＋ 被弾時回復','Counter + heal on hit','反击 + 受击回血','반격 + 피격 시 회복'],
 sp_g2:['atkup','#ff90cb','物理 ×5・物理CT ↓','ATK ×5 · Physical CT ↓','物攻 ×5 · 物理CT ↓','물리 ×5 · 물리 CT ↓'],
 sp_v1:['atkup','#ff90ba','次の物理に追撃チャンス','Next ATK can repeat','下次物攻可追击','다음 물리 연타 확률'],
 sp_v2:['shield','#94eaff','盾を張り直す','Renew shield','重置护盾','보호막 갱신'],
 sp_v3:['regen','#8bffc2','攻撃命中時に回復','Heal on dealing DMG','造成伤害时回血','피해를 주면 회복'],
 sp_a2:['mgup','#f6a6ff','MP 消費 0','MP cost 0','MP 消耗 0','MP 소모 0'],
 sp_a3:['atkup','#ffdc88','次の物理 ↑・CT 1秒','Next ATK ↑ · CT 1s','下次物攻 ↑ · CT 1秒','다음 물리 ↑ · CT 1초'],
 sp_d3:['atkup mgup regen','#92ffc8','物理・魔法・回復 ↑','ATK · Magic · Heal ↑','物攻 · 魔攻 · 治疗 ↑','물리 · 마법 · 회복 ↑'],
 sp_u3:['regen','#eab0ff','回復 ↑・長いCT → 3秒','Heal ↑ · CT ≥5s → 3s','治疗 ↑ · CT ≥5秒 → 3秒','회복 ↑ · CT ≥5초 → 3초']
}
const morph=id=>/^tf[0-8]$/.test(id)||id==='sp_u1'
const formSrc=id=>id==='sp_u1'?'images/chars/wulfiaw_st.png':'images/enemies/'+BI[id]
function anchor(parent,T,reverse,scene){
 if(scene)return [scene.clientWidth/2,scene.clientHeight/2,Math.min(scene.clientWidth,scene.clientHeight)]
 const actor=parent===document.body?document.querySelector(reverse?'.arena .aenemy':'.arena .aface>img.cst'):null
 const r=actor?.getBoundingClientRect()||T
 return [r.left+r.width/2,r.top+r.height/2,Math.min(r.height||innerHeight*.5,innerHeight*.72,innerWidth*.75)]
}
function blessing(id,parent,T,reverse,audible,scene,rate){
 const info=buffs[id],el=document.createElement('div')
 const [icons,color]=info
 const [x,y,h]=anchor(parent,T,reverse,scene)
 const W=scene?.clientWidth||innerWidth
 el.className='blessing supportFx'
 el.style.cssText='--tint:'+color+';--span:'+Math.min(274,Math.max(112,h*.76))+'px;position:'+(scene?'absolute':'fixed')+';left:'+x+'px;top:'+y+'px'
 el.innerHTML='<div class="aura"></div><div class="boons">'+icons.split(' ').map(n=>'<img alt="" src="images/icons/'+n+'.png">').join('')+'</div><span></span>'
 const label=el.querySelector('span')
 label.textContent=info[2+Math.max(0,['ja','en','zh','ko'].indexOf(document.documentElement.lang.slice(0,2)))]
 ;(scene||parent).appendChild(el)
 const margin=label.offsetWidth/2+6
 label.style.left=Math.max(margin-x,Math.min(0,W-margin-x))+'px'
 const duration=Stage.span((scene?1920:1520)*rate,560)
 for(let i=0;i<16;i++){
  const light=document.createElement('i')
  el.appendChild(light)
  light.style.left=Math.sin(i*2.4)*h*.33+'px'
  light.animate([{opacity:0,translate:'0 30px'},{opacity:1,offset:.25},{opacity:0,translate:'0 '+(-h*.42)+'px'}],{duration:duration*.68,delay:duration*(i%6)*.05})
 }
 const anim=el.animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0',offset:.19},{opacity:1,translate:'0 -5px',offset:.8},{opacity:0,translate:'0 -18px'}],duration)
 anim.onfinish=()=>el.remove()
 if(audible&&!guards.has(id)&&id!=='sp_p1'){
  const sound=icons==='regen'?'heal':'atkup'
  const follow=()=>{
   if(!el.isConnected)return
   if(anim.currentTime>=duration*.17){if(!mute&&VOL.se>0)SE[sound]?.();return}
   requestAnimationFrame(follow)
  }
  requestAnimationFrame(follow)
 }
}
// The enemy's expanding orb, flash, double wave and sparks share one clock here.
function transform(id,parent,T,audible,commit,automatic=false){
 const scene=parent.querySelector('.gScene'),battle=parent===document.body&&!scene
 const host=scene||parent, wolf=id==='sp_u1'
 const target=scene?.querySelector(':scope > img')||(battle?document.querySelector('.arena .aface>img.cst'):null)
 const session=battle?B:null
 const rate=scene?.closest('dialog')?.querySelector('input')?.checked?2:1
 const duration=Stage.span((automatic?1240:scene||battle?2300:1240)*rate,650)
 const img=new Image()
 img.src=automatic&&!session.wf?'images/chars/wulfia_st.png':formSrc(id)
 const fx=document.createElement('div')
 fx.className='supportFx awakening'
 fx.style.setProperty('--tint',wolf?'#dcbfff':profiles[id].col)
 fx.style.position=scene?'absolute':'fixed'
 fx.innerHTML='<div class="ffo"></div><div class="fff"></div><div class="ffr"></div><div class="ffr"></div>'
 for(let i=0;i<30;i++){
  const dot=document.createElement('span'),a=i*2.4,d=46+i%8*6
  dot.className='ffp'
  dot.style.cssText='--dx:'+Math.cos(a)*d+'em;--dy:'+Math.sin(a)*d+'em;animation-delay:'+(1.15+i%5*.03)+'s'
  fx.appendChild(dot)
 }
 host.appendChild(fx)
 const effects=fx.getAnimations({subtree:true})
 for(const a of effects){a.pause();a.currentTime=0}
 const halo=target?.animate([{filter:'brightness(1)'},{filter:'brightness(5) saturate(.2) drop-shadow(0 0 25px white)'}],{duration:1150,easing:'ease-in',fill:'forwards'})
 halo?.pause()
 let switched=false,start
 function step(now){
  if(!fx.isConnected||(battle&&(B!==session||session.abort||session.over))){halo?.cancel();fx.remove();return}
  now=Stage.now(now);start??=now
  let ms=(now-start)*2300/duration
  if(!switched&&ms>=1150){
   if(!img.complete&&ms<1550)ms=1149
   else{
    switched=true
    fx.querySelector(".ffo").style.visibility="hidden"
    start=now-duration/2
    ms=1150
    halo?.cancel()
    if(scene)target.src=img.src
    if(commit)commit()
    if(audible&&!mute&&VOL.se>0)SE.appear?.()
   }
  }
  const [x,y,h]=anchor(parent,T,false,scene)
  fx.style.left=x+'px';fx.style.top=y+'px';fx.style.fontSize=Math.max(1,h*.014)+'px'
  if(!switched&&halo)halo.currentTime=ms
  for(const a of effects)a.currentTime=ms
  if(ms>=2300){fx.remove();return}
  requestAnimationFrame(step)
 }
 if(audible&&!mute&&VOL.se>0)SE.heal?.()
 requestAnimationFrame(step)
}

const specials={wend:"world_end",bsp9:"rupture"}
const films=Object.fromEntries(Object.keys(profiles).filter(id=>cues[id]?.length&&!guards.has(id)&&!morph(id)&&(!buffs[id]||id==='sp_p1')).map(id=>[id,specials[id]||featured[id]||id]))
const calamities={grv:[30,5,15,1650],bsp9:[30,5,13,1950],wend:[60,6,34,3550]}
function calamity(id,parent,T,audible,impact){
 const scene=parent.querySelector('.gScene'),host=scene||parent
 const battle=!!impact,session=battle?B:null
 const [frames,cols,hit,ms]=calamities[id],world=id==='wend'
 const duration=Stage.span(ms,world?1320:775)*(scene?.closest('dialog')?.querySelector('input')?.checked?2:1)
 const layer=document.createElement('div'),cv=document.createElement('canvas')
 layer.className='catastrophe supportFx'
 layer.style.position=scene?'absolute':'fixed'
 host.appendChild(layer)
 layer.appendChild(cv)
 const banner=skillTitle(id,layer,battle?session.e:null)
 const c=cv.getContext('2d')
 const events=cues[id],motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
 let applied=false,finished=false
 function strike(){
  if(applied)return
  applied=true
  if(battle&&B===session&&!B.abort)impact()
 }
 function done(){
  finished=true
  clearTimeout(timer)
  layer.remove()
  strike()
 }
 const timer=(window.__RST||setTimeout)(done,2400)
 const audio=audible?preloadSound(id):null
 Promise.all([fetchFilm(films[id]),Promise.race([audio,new Promise(r=>setTimeout(r,450))])]).then(([img])=>{
  if(finished)return
  clearTimeout(timer)
  if(!img||!c)return done()
  const sw=img.naturalWidth/cols,sh=img.naturalHeight/(frames/cols)
  cv.width=sw;cv.height=sh
  let start,last=-1,cursor=0
  function draw(now){
   if(!layer.isConnected||(battle&&B!==session))return done()
   now=Stage.now(now);start??=now
   let j=Math.max(last,Math.floor((now-start)*frames/duration))
   const next=events[cursor]?.[0]
   // Skip only frames without a sound or damage cue.
   if(j>next)j=next
   if(!applied&&last<hit&&j>hit)j=hit
   if(j>=frames)return done()
   if(j!==last){
    last=j
    const W=layer.clientWidth,H=layer.clientHeight
    if(banner){
     const progress=j/hit
     banner.style.opacity=Math.max(0,Math.min(1,j/2,(.76-progress)*6))
     banner.style.scale=motion?String(.9+.24*progress):'1'
    }
    const fade=Math.min(1,j/4,(frames-1-j)/(world?10:6))
    const size=Math.min(W*1.43,H*2.12)*(world?1.05:1)
    const punch=motion&&j>=hit?Math.exp(-(j-hit)/4):0
    const x=battle||world||scene?W/2:T.left+T.width/2
    const y=battle||world||scene?H/2:Math.max(.25*H,Math.min(.75*H,T.top+T.height/2))
    layer.style.backgroundColor='rgba(3,0,13,'+fade*(world?.97:.60)+')'
    cv.style.width=size+'px'
    cv.style.left=x+'px';cv.style.top=y+'px'
    cv.style.transform='translate(-50%,-50%) translate('+Math.sin(j*4)*punch*14+'px,'+Math.cos(j*3)*punch*9+'px) scale('+(1+punch*.14)+')'
    cv.style.opacity=fade
    c.drawImage(img,j%cols*sw,Math.floor(j/cols)*sh,sw,sh,0,0,sw,sh)
    if(motion)try{accent(c,id,j,events,false)}catch(err){console.warn(err)}
    if(j===hit)strike()
    while(events[cursor]?.[0]===j){
     const name=events[cursor++][1]
     if(audible)try{hitSound(name,2)}catch{}
    }
   }
   requestAnimationFrame(draw)
  }
  requestAnimationFrame(draw)
 }).catch(done)
}
const ailments={
 atkdown:['atkdown','#ff806f','攻撃力 ↓','ATK ↓','攻击力 ↓','공격력 ↓'],
 poison:['poison','#c3ff58','毒','Poison','中毒','중독'],
 severe:['poison','#dd86ff','猛毒','Venom','剧毒','맹독'],
 para:['paralysis','#ffe85b','麻痺','Paralyzed','麻痹','마비'],
 frz:['freeze','#67eaff','氷結','Frozen','冰冻','빙결'],
 slp:['sleep','#c7afff','睡眠','Asleep','睡眠','수면']
}
const previews={dn1:'atkdown',po1:'poison',po2:'severe',pa1:'para',fz1:'frz',sl1:'slp',gl1:'slp',gl2:'para',sp_r2:'poison'}
function adverse(kind,T,player,scene,stack){
 const info=ailments[kind]
 if(!info)return
 const [x,y,h]=anchor(scene||document.body,T,!player,scene)
 const rate=scene?.closest('dialog')?.querySelector('input')?.checked?2:1
 const el=document.createElement('div')
 el.className='supportFx affliction'
 el.style.cssText='position:'+(scene?'absolute':'fixed')+';--tint:'+info[1]+';left:'+x+'px;top:'+Math.max(62,y-h*.12)+'px'
 const locale=Math.max(0,['ja','en','zh','ko'].indexOf(document.documentElement.lang.slice(0,2)))
 el.innerHTML='<img alt="" src="images/icons/'+info[0]+'.png"><span></span>'
 el.querySelector('span').textContent=info[locale+2]+(stack?' ×'+stack:'')
 const root=scene||document.body
 root.querySelectorAll('.affliction[data-side="'+player+'"]').forEach(e=>e.remove())
 el.dataset.side=player
 root.appendChild(el)
 const w=el.offsetWidth/2+6
 el.style.left=Math.max(w,Math.min(x,(scene?.clientWidth||innerWidth)-w))+'px'
 for(let i=0;i<9;i++){
  const mark=document.createElement('i')
  el.appendChild(mark)
  mark.style.left=(i-4)*14+'px'
  mark.animate([{opacity:0,translate:'0 -68px'},{opacity:.95,offset:.4},{opacity:0,translate:'0 38px'}],{duration:700*rate,delay:(200+i%3*90)*rate})
 }
 const a=el.animate([{opacity:0,translate:'0 -35px'},{opacity:1,translate:'0 4px',offset:.19},{translate:'0 0',offset:.26},{opacity:1,offset:.81},{opacity:0,translate:'0 18px'}],{duration:1510*rate,delay:190*rate,fill:'backwards'})
 a.onfinish=()=>el.remove()
}
function changes(id,prior,state,T,player){
 if(!prior||!state)return
 for(const key of ['slp','frz','para','atkdown','poison']){
  const value=state[key]
  if(!value||(key==='atkdown'?value===prior[key]:value<=(prior[key]||0)))continue
  adverse(key==='poison'&&id==='po2'?'severe':key,T,player,null,key==='poison'?value:0)
  break
 }
}

function show(id,T,audible=true,parent=document.body,reverse=false,chain=0,onContact=null,counter=false){
 const p=profiles[id]
 if(!p||!T)return false
 const modern=!parent.classList.contains('legacyFx')&&!location.search.includes('oldfx')
 if(modern&&calamities[id]){
  calamity(id,parent,T,audible)
  return true
 }
 if(modern&&parent.classList.contains('gallery')){
  const special=/^(?:tfb|bsp)([0-9]+)$/.exec(id)
  const status=special?BSPC[+special[1]]?.st:null
  const kind=previews[id]||({freeze:'frz',sleep:'slp'}[status]||status)
  if(kind)adverse(kind,T,false,parent.querySelector('.gScene'))
 }
 if(modern&&morph(id)){
  transform(id,parent,T,audible)
  return true
 }
 if(modern&&buffs[id]){
  const scene=parent.querySelector('.gScene')
  blessing(id,parent,T,reverse,audible,scene,scene?.closest('dialog')?.querySelector('input')?.checked?2:1)
  if(!guards.has(id)&&id!=='sp_p1')return true
 }
 if(guards.has(id)&&modern){
  if(audible)preloadSound(id)
  const scene=parent.querySelector('.gScene')
  const slow=scene?.closest('dialog')?.querySelector('input')?.checked
  const r=scene?{left:0,top:0,width:scene.clientWidth,height:scene.clientHeight}:T
  const shield=FXS.def(r,scene||(parent===document.body?null:parent),slow?2:1)
  let sounded=false
  function follow(){
   if(!shield.isConnected||sounded)return
   const progress=shield.getAnimations()[0]?.effect.getComputedTiming().progress
   if(progress>=.35){sounded=true;if(audible)hitSound('def',1)}
   else requestAnimationFrame(follow)
  }
  requestAnimationFrame(follow)
  return true
 }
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
  movie(cv,id,p,reverse,audible,parent.classList.contains('gallery')?parent.querySelector('.gScene'):null,chain,onContact,counter);return true
 }
 c.translate(cv.width/2,cv.height/2);c.scale((reverse?-1:1)*cv.width/360,cv.height/360)
 if(audible)try{sound(p,id)}catch(err){console.warn(err)}
 const start=Stage.now(),duration=/^(sp_|bsp|tf)/.test(id)?1100:700
 const extra=modern&&/^(bi[12]|sp_y[12])$/.test(id)&&!matchMedia("(prefers-reduced-motion: reduce)").matches
 let prev=-100
 function tick(now){
  const ms=Stage.now(now)-start,t=ms/duration
  if(!cv.isConnected||t>=1){live.delete(cv);cv.remove();return}
  if(ms-prev>=(lite?30:14)){
   prev=ms;c.clearRect(-180,-180,360,360);frame(c,id,t,lite)
   if(extra){c.save();try{c.resetTransform();accent(c,id,t*30,[[8]],reverse)}finally{c.restore()}}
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
 return card.we||id==='wend'?'wend':card.t==='grv'?'grv':id
}
function gallery(){
 const dlg=document.createElement('dialog')
 dlg.className='gallery'
 const items=[...Object.entries(CARDS).map(([id,c])=>[id,c.n]),...BSPC.map((c,i)=>['bsp'+i,c.n]),['grv','重力'],['wend','ワールドエンド']]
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
  dlg.querySelectorAll('canvas,.guardFx,.supportFx,.catTitle,.bossShade').forEach(x=>x.remove())
  const i=select.selectedIndex,id=select.value
  scene.querySelector('b').textContent=(i+1)+' / '+items.length+'　'+select.selectedOptions[0].textContent
  const friendly=id==='lm2'||buffs[id]||guards.has(id)||['heal','shield','wall','wing','tea','up','stage','morph'].includes(profiles[id]?.motif)
  const actor=scene.querySelector(':scope > img')
  actor.getAnimations().forEach(a=>a.cancel())
  actor.src=id.startsWith('bsp')||id==='wend'||id==='grv'?'images/chars/astral_st.png':morph(id)?(id==='sp_u1'?'images/chars/wulfia_st.png':'images/chars/slime_st.png'):friendly?'images/chars/astral_st.png':'images/enemies/boss_dragon.webp'
  show(id,scene.getBoundingClientRect(),true,dlg)
 }
 close.onclick=()=>dlg.close();dlg.onclose=()=>dlg.remove()
 prev.onclick=()=>{select.selectedIndex=(select.selectedIndex+items.length-1)%items.length;play()}
 next.onclick=()=>{select.selectedIndex=(select.selectedIndex+1)%items.length;play()}
 select.onchange=play;replay.onclick=play
 scene.tabIndex=0
 scene.setAttribute('role','button')
 function resize(expand){
  dlg.classList.toggle('expanded',expand)
  scene.setAttribute('aria-expanded',String(expand))
  scene.setAttribute('aria-label',Stage.t(expand?'戻る':'全画面で再生'))
 }
 resize(false)
 scene.onclick=()=>{resize(!dlg.classList.contains('expanded'));play()}
 scene.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();scene.click()}}
 dlg.oncancel=e=>{if(dlg.classList.contains('expanded')){e.preventDefault();scene.click()}}
 document.body.appendChild(dlg);dlg.showModal()
 const requested=new URLSearchParams(location.search).get('card')
 select.value=items.some(([id])=>id===requested)?requested:'sp_w1'
 play()
}
function handles(card){
 const id=resolve(card)
 return !location.search.includes('oldfx')&&!!(films[id]||guards.has(id)||buffs[id]||morph(id))
}
function fistImpact(host,size){
 if(!Stage.enabled()||location.search.includes('oldfx'))return
 const cv=document.createElement('canvas')
 cv.width=cv.height=400
 cv.style.cssText='position:absolute;left:50%;top:50%;translate:-50% -50%;pointer-events:none;width:'+size+'px'
 const c=cv.getContext('2d')
 if(!c)return
 accent(c,'bsp0',2,[[0]],false)
 host.appendChild(cv)
 const a=cv.animate([{scale:'.75',opacity:1},{scale:'1.35',opacity:0}],{duration:Stage.span(420,210),easing:'ease-out'})
 a.onfinish=a.oncancel=()=>cv.remove()
}
return {fistImpact,skillTitle,profiles,changes,calamity,calamities,buffs,morph,transform,frame,show,resolve,gallery,films,guards,cues,handles,prepare(id){
 if(location.search.includes('oldfx'))return
 if(morph(id)){const img=new Image();img.src=formSrc(id);return img.decode().then(()=>img).catch(()=>null)}
 if(buffs[id]&&id!=='sp_p1'){if(!mute)smp(guards.has(id)?'def2':'bup');return}
 if(films[id]||guards.has(id))preloadSound(id)
 return films[id]&&fetchFilm(films[id])
}}
})()
