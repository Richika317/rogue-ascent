// Portrait opening v1005. A separate 540x960 composition, on the same 30-second beat grid.
// Reuses the current game art loaded by anime_op.js, not a crop of the landscape movie.
const PW=540,PH=960
const portraitCanvas=document.createElement('canvas')
portraitCanvas.width=PW;portraitCanvas.height=PH
const pc=portraitCanvas.getContext('2d')
function pf(c,a=1,x=0,y=0,w=PW,h=PH){pc.save();pc.globalAlpha=clamp(a);pc.fillStyle=c;pc.fillRect(x,y,w,h);pc.restore()}
function pPic(id,x,y,h,a=1,rot=0,flip=false,maxW=Infinity,filter=''){
 const im=art[id];if(!im)return
 const scale=Math.min(h/im.height,maxW/im.width),w=im.width*scale,hh=im.height*scale
 pc.save();pc.translate(x,y);pc.rotate(rot);if(flip)pc.scale(-1,1);pc.globalAlpha=clamp(a);if(filter)pc.filter=filter
 pc.drawImage(im,-w/2,-hh/2,w,hh);pc.restore()
}
function pBg(id,z=1,fx=.5,fy=.5,filter=''){
 const im=art[id];if(!im)return
 const s=Math.max(PW/im.width,PH/im.height)*z,w=im.width*s,h=im.height*s
 pc.save();pc.filter=filter||'none';pc.drawImage(im,(PW-w)*fx,(PH-h)*fy,w,h);pc.restore()
}
function pShade(a=.75){const g=pc.createLinearGradient(0,0,0,PH);g.addColorStop(0,'#05060dcf');g.addColorStop(.22,'#06091408');g.addColorStop(.64,'#090b1400');g.addColorStop(1,'#03050de8');pf(g,a)}
function pVignette(a=.8){const g=pc.createRadialGradient(270,440,150,270,475,600);g.addColorStop(0,'#0000');g.addColorStop(1,'#000');pf(g,a)}
function pGlow(x,y,r,col,a=.4){pc.save();pc.globalCompositeOperation='screen';const g=pc.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#0000');pf(g,a);pc.restore()}
function pDust(t,n=65,col='#ffe4ac',seed=0,a=.5){pc.save();pc.globalCompositeOperation='screen';for(let i=0;i<n;i++){let x=((R(i+seed)*PW+t*(8+R(i)*13))%PW+PW)%PW,y=((R(i+seed+5)*PH-t*(14+R(i+3)*25))%PH+PH)%PH;pc.globalAlpha=a*(.3+.7*(.5+.5*Math.sin(t*2+i)));pc.fillStyle=col;pc.beginPath();pc.arc(x,y,.7+R(i+2)*1.8,0,7);pc.fill()}pc.restore()}
function pText(s,x,y,size,u,col=white,opts={}){
 const alpha=clamp(u*3);if(!alpha)return
 pc.save();pc.textAlign=opts.align||'center';pc.textBaseline='middle';pc.fillStyle=col;pc.globalAlpha=alpha
 pc.font=(opts.weight||700)+' '+size+'px '+(opts.sans?SANS:SERIF)
 while(pc.measureText(s).width>(opts.max||480)&&size>12){size--;pc.font=(opts.weight||700)+' '+size+'px '+(opts.sans?SANS:SERIF)}
 if(pc.letterSpacing!==undefined)pc.letterSpacing=(opts.sp||0)+'px'
 pc.shadowColor='#000d';pc.shadowBlur=10;pc.fillText(s,x,y+(1-outq(u*2))*8);pc.restore()
}
function pRule(y,w,u,c=gold){const q=w*inout(u);pf(c,.8,270-q/2,y,q,1)}
function pFlash(u,d=.12,a=.45,c='#fff'){if(u>=0&&u<d)pf(c,a*(1-u/d))}
function pFx(id,u,x,y,w,rot=0,a=1){
 const im=art['FX_'+id];if(!im||u<0||u>=1)return
 const fw=im.width/5,fh=im.height/6,f=Math.min(29,Math.floor(u*30))
 pc.save();pc.globalCompositeOperation='screen';pc.globalAlpha=a*.9;pc.translate(x,y);pc.rotate(rot)
 pc.drawImage(im,f%5*fw,Math.floor(f/5)*fh,fw,fh,-w/2,-w*fh/fw/2,w,w*fh/fw);pc.restore()
}
function pHeroFace(h,x,y,height,a=1){
 const im=art[h[0]+'_st'],s=Math.min(height/im.height,520/im.width),hh=im.height*s,w=im.width*s
 pPic(h[0]+'_st',x+(.5-h[7])*w,y+(.5-h[8])*hh,hh,a,0,false,520)
}
function pName(h,u){
 // Dedicated top title area; face and full figure remain underneath.
 pText(h[3],270,66,15,u-.15,h[4],{sans:true,weight:400,sp:6})
 pText(h[1],270,115,40,u-.24,white,{sp:3,max:450})
 pText(h[2],270,158,14,u-.32,'#eee7db',{sans:true,weight:400,sp:6})
 pRule(181,160,(u-.28)*2,h[4])
}
function pBattle(k,foe,fx,u,{bg='B_golem',alpha=1,support=false}={}){
 const h=HEROES.find(h=>h[0]===k),p=outq(u*2.6),hit=.18,shake=u>hit&&u<hit+.2?Math.sin((u-hit)*64)*7*(1-(u-hit)/.2):0
 pBg(bg,1.12,.5,.5,'brightness(.44) saturate(.8) blur(1px)');pGlow(270,180,370,h[4],.34);pDust(u,45,h[4],7,.4)
 if(foe)pPic(foe,305-shake,307,410,alpha,0,false,450,'brightness(.75)')
 const heroX=k==='zev'?320-p*65:220+p*35,heroY=635-p*32
 pPic(k+(support?'_st':'_an'),heroX+shake,heroY,580,1,-.03*(1-p),false,420)
 if(support){pGlow(265,500,270,'#a8ffd2',.42);pFx(fx,u*1.55,274,510,640,0,.95)}
 else{pFx(fx,u*1.55,285,444,660,-.16);pFlash(u-hit,.1,.25)}
 pVignette(.63);pShade(.38)
}
function pSpecial(i,v,t){
 const [k,move]=SPECIALS[i],h=HEROES[i],col=h[4]
 if(v<.62){
  pBg('B_golem',1.14,.5,.5,'brightness(.25) blur(5px)')
  pGlow(270,360,450,col,.44);pDust(t,48,col,i*11,.57)
  // Portrait-specific separation: readable name, face, and card placed in three vertical zones.
  const q=outq(v*3.2)
  pText('S P E C I A L',270,66,17,v*3,col,{sans:true,weight:400,sp:4})
  if(i===2){pText('超神聖雷撃',270,113,36,v*3-.18);pText('エクスライトニング',270,154,33,v*3-.20)}
  else pText(move,270,124,36,v*3-.18,white,{max:475})
  pRule(182,370,v*2.5,col)
  pc.save();pc.beginPath();pc.rect(0,190,PW,375);pc.clip()
  const faceY=[.30,.38,.39,.31][i],height=405+12*q
  pPic(k+'_bu',270+(i%2?1:-1)*(1-q)*48,332+(.5-faceY)*height,height,q,0,false,478)
  const f=pc.createLinearGradient(0,500,0,565);f.addColorStop(0,'#06080c00');f.addColorStop(1,'#06080c');pf(f,1,0,500,PW,65)
  pc.restore()
  // Entire card is kept inside the frame, rather than over the eyes.
  pc.save();pc.shadowColor=col;pc.shadowBlur=15*q
  pPic(['cardW','cardR','cardM','cardP'][i],270,706+(1-q)*42,274,q,(i%2?1:-1)*.035,false,220)
  pc.restore();pRule(870,180,v*2,col);pText(h[2],270,900,15,v*3-.55,col,{sans:true,weight:400,sp:5})
 }else{
  const w=v-.62
  if(i===3){pBg('temple',1.12,.5,.5,'brightness(.40)');pGlow(270,355,325,'#ffbf65',.64);pPic('iya_st',270,510,760,1,0,false,475);pFx('sp_p2',w*1.5,270,490,720);pDust(t,100,'#fff1c4',3,.85);pVignette(.65);pFlash(w,.1,.35,'#ffe4b0')}
  else pBattle(k,'S_golem',h[5],w,{bg:'B_golem'})
 }
}
function portraitScene(t){
 if(t<D(0)){
  pf('#04050b');pGlow(270,430,330,'#4b361c',.8);pDust(t,50,'#ffe0a0',1,.65)
  pPic('cardA',270,441,365+45*inout(t),inout(t*1.25),.045*(1-t),false,265)
  pRule(707,180,t-.25);pText('A STORY OF MANY FATES',270,752,15,t-.35,gold,{sans:true,weight:400,sp:3});pf('#000',1-t*2)
 }else if(t<D(1)){
  const u=t-D(0);pBg('tower',1.05,.9,.48-.15*inout(u/BAR),'brightness(.62) saturate(.85)');pGlow(270,210,400,'#ffe0a5',.35);pShade(.85);pDust(t,45,'#fff0c8',2,.5)
  pText('百の階層',270,718,48,u-.05,white,{sp:4});pRule(770,210,u*1.8);pText('ONE HUNDRED FLOORS',270,809,14,u-.35,gold,{sans:true,weight:400,sp:4})
 }else if(t<D(2)){
  const u=t-D(1),h=HEROES[0];pBg('dungeon',1.13,.52,.5,'brightness(.42) blur(3px)');pGlow(270,290,380,'#ffbd8e',.53)
  pHeroFace(h,270,280,960-240*outq(u*1.1));pShade(.72);pDust(t,42,'#ffdfad',3,.5)
  pText('千の運命',270,750,48,u-.18);pRule(804,160,u*1.5);pText('A THOUSAND FATES',270,840,14,u-.45,gold,{sans:true,weight:400,sp:4})
 }else if(t<D(6)){
  const i=Math.min(3,Math.floor((t-D(2))/BAR)),u=t-D(2)-i*BAR,h=HEROES[i],p=outq(u*1.2)
  pBg(h[6],1.10,.48,.5,'brightness(.48) blur(4px) saturate(.8)');pGlow(270,320,400,h[4],.42)
  pHeroFace(h,270,315,900-170*p);pShade(.74);pDust(t,48,h[4],i*9,.54);pName(h,u);pVignette(.54)
 }else if(t<D(7)){
  const u=t-D(6);pBattle('astral','wolf','blade',u*.8,{bg:'meadow'})
 }else if(t<D(8)){
  const u=t-D(7),first=u<BAR/2,w=first?u:u-BAR/2
  pBattle(first?'elfin':'zev',first?'gob':null,first?'bolt':'sp_r2',w,{bg:first?'meadow':'town'})
 }else if(t<D(9)){
  const u=t-D(8),first=u<BAR/2,w=first?u:u-BAR/2
  if(first)pBattle('iya',null,'heal',w,{bg:'temple',support:true})
  else{pBg('dungeon',1.15,.5,.5,'brightness(.48)');pGlow(270,270,390,'#ffcc88',.45)
   ;[['elfin',130,565,415],['iya',405,565,415],['zev',160,745,430],['astral',369,745,470]].forEach(([k,x,y,hh])=>pPic(k+'_st',x,y,hh,1,0,false,265,'brightness(.65)'))
   pVignette(.65);pDust(t,50,'#ffe2a0',7,.6)}
 }else if(t<D(11)){
  const u=t-D(9),q=outq(u/(BAR*2))
  pBg('B_golem',1.1,.5,.4,'brightness(.48)');pGlow(270,160,375,'#ffca9a',.35);pPic('S_golem',270,480+180*(1-q),700,1,0,false,525,'brightness(.8)')
  if(u>1.45){pGlow(250,302,70,'#ffe19a',.45);pGlow(284,302,65,'#ffe19a',.45)}
  pShade(.45);pVignette(.77);pDust(t,65,'#d8c5ad',5,.7);pf('#000',Math.max(0,1-u/.32))
 }else if(t<D(13)){
  const u=t-D(11),i=Math.min(3,Math.floor(u/(BAR/2))),w=u-i*BAR/2,k=['astral','elfin','iya','zev'][i]
  if(i===2){pBg('B_golem',1.1,.5,.5,'brightness(.38) blur(3px)');pPic('astral_st',345,400,500,1,0,false,300);pGlow(345,350,220,'#b8ffce',.5);pPic('iya_st',170,670,590,1,0,false,315);pFx('heal',w*1.6,345,390,620);pVignette(.6)}
  else pBattle(k,'S_golem',['blade','bolt','heal','sp_r2'][i],w)
 }else if(t<D(17)){
  const u=t-D(13),i=Math.min(3,Math.floor(u/BAR));pSpecial(i,u-i*BAR,t)
 }else if(t<D(19)){
  const u=t-D(17),p=inout(u/(2*BAR));pBg('tower',1.03,.9,.50,'brightness(.45)');pGlow(270,320,450,'#fff0cc',.28+.42*p)
  ;[['elfin',138,381,460],['iya',405,381,460],['zev',154,692,480],['astral',390,692,490]].forEach(([k,x,y,hh])=>pPic(k+'_st',x,y,hh,1,0,false,276,'brightness('+(.45+.35*p)+')'))
  pShade(.72);pDust(t,65,'#fff0b6',7,.6);pText('その先へ',270,92,36,u-.30,white,{sp:6});pText('BEYOND THE HUNDREDTH FLOOR',270,137,12,u-.45,gold,{sans:true,weight:400,sp:2});pf('#fff',inout((u-2.1)*2.5))
 }else{
  const u=t-D(19),q=inout((u-.15)*1.1);pBg('tower',1.02,.9,.5,'brightness(.49) saturate(.8)');pShade(.7);pVignette(.62);pDust(t,90,gold,8,.7)
  pc.save();pc.shadowColor='#ffcf7377';pc.shadowBlur=25;pPic('logo',270,470,500/art.logo.width*art.logo.height,q,0,false,500);pc.restore()
  const sx=-180+inout((u-1)*.9)*900;const glow=pc.createLinearGradient(sx-45,0,sx+45,0);glow.addColorStop(0,'#fff0');glow.addColorStop(.5,'#fff6');glow.addColorStop(1,'#fff0');pc.save();pc.globalCompositeOperation='screen';pf(glow,.5,25,388,490,165);pc.restore()
  pRule(615,210,(u-1.2)*.8);pText('百の階層、千の運命',270,653,19,(u-1.3)*.8,'#f5e6c8',{sp:2});pf('#fff',1-u*1.8)
 }
}
window.portraitFrame=function(t){pc.resetTransform();pc.filter='none';pf('#04050b');portraitScene(t);return portraitCanvas}
