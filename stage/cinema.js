// The same deterministic timeline drives the live preview and the video export.
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
const gold='#ffda89',white='#fff8eb',ink='#080c19'
const art={}, assets={sky:'bg/sky.jpg',night:'bg/night.jpg',arena:'bg/boss_dragon.jpg',logo:'ui/title_logo.png',dragon:'enemies/boss_dragon.webp',portrait:'chars/astral_bu.png',strike:'chars/astral_an.png'}
const heroes=['astral','elfin','zev','iya']
heroes.forEach(h=>assets[h]='chars/'+h+'_st.png')
const languages=['ja','en','zh','ko']
let lang=languages.indexOf((localStorage.getItem('mf-locale')||navigator.language).slice(0,2))
if(lang<0)lang=1
const L=(...words)=>words[lang]
const names=()=>[L('アストラル','Astral','阿斯特拉尔','아스트랄'),L('エルフィン','Elfin','艾尔芬','엘핀'),L('ゼヴ','Zev','泽夫','제브'),L('イーヤ','Iya','伊娅','이야')]
const move=()=>L('アストインパクト','Astro Impact','星辰冲击','아스트 임팩트')
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-(1-clamp(x))**3
function fill(color,a=1,x=0,y=0,w=960,h=540){
 ctx.save();ctx.globalAlpha*=clamp(a);ctx.fillStyle=color;ctx.fillRect(x,y,w,h);ctx.restore()
}
function img(id,x,y,h,a=1,r=0){
 const im=art[id],w=h*im.width/im.height
 ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.globalAlpha*=clamp(a);ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore()
}
function bg(id,z=1){
 const h=Math.max(540,960*art[id].height/art[id].width)
 img(id,480,270,h*z)
}
function label(s,x,y,size,color=white,max=870,align='center'){
 ctx.save();ctx.textAlign=align;ctx.font='bold '+size+'px "Noto Serif CJK JP",serif'
 ctx.shadowBlur=9;ctx.shadowColor='#040414';ctx.fillStyle=color;ctx.fillText(s,x,y,max);ctx.restore()
}
function shade(){
 const g=ctx.createLinearGradient(0,0,0,540)
 g.addColorStop(0,'#050817d9');g.addColorStop(.42,'#0c122200');g.addColorStop(1,'#060a1bf5');fill(g)
}
function ember(t,n=65){
 for(let i=0;i<n;i++){
 const x=(i*941.35+21*Math.sin(i+t))%960,y=560-((i*67+t*(10+i%33))%590)
 fill(gold,.55+.4*Math.sin(i+t*3),x,y,1+i%3,1+i%3)
 }
}
function mark(x,y,r,t,color=gold){
 ctx.save();ctx.translate(x,y);ctx.rotate(t);ctx.strokeStyle=color
 for(const k of [1,.94,.77]){ctx.beginPath();ctx.arc(0,0,r*k,0,7);ctx.stroke()}
 for(let i=0;i<48;i++){ctx.rotate(Math.PI/24);fill(color,1,-1,.81*r,2,r*(i%4?.04:.1))}
 for(let i=0;i<2;i++){ctx.rotate(Math.PI/4);ctx.strokeRect(-r*.54,-r*.54,r*1.08,r*1.08)}
 ctx.restore()
}
function card(x,y,s,a=0){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(s,s)
 ctx.shadowColor='#ff933b';ctx.shadowBlur=16;fill('#f8d48e',1,-53,-81,106,162);ctx.shadowBlur=0
 fill('#351127',1,-51,-79,102,158);fill('#92262d',1,-47,-75,94,110)
 ctx.save();ctx.beginPath();ctx.rect(-47,-75,94,110);ctx.clip();img('portrait',0,12,178);ctx.restore()
 fill(gold,1,-47,35,94,1);label('✦  S P  ✦',0,51,10,gold);label(move(),0,69,13,white,94);ctx.restore()
}
function nova(t,x,y){
 if(t<0||t>1.4)return
 ctx.save();ctx.translate(x,y);ctx.globalCompositeOperation='lighter'
 const r=25+ease(t*1.7)*280,g=ctx.createRadialGradient(0,0,0,0,0,r)
 g.addColorStop(0,'#fff4c7');g.addColorStop(.33,'#ff9a29ba');g.addColorStop(1,'#f4121800')
 ctx.globalAlpha=clamp(1-t*1.3);fill(g,1,-r,-r,r*2,r*2)
 ctx.globalAlpha=clamp(1-t);mark(0,0,r*.87,t*2)
 for(let i=0;i<96;i++){
 ctx.rotate(2.4);const k=1+i%7
 fill(i%2?gold:white,1-t,-k/2,(.25+ease(t)*k*.25)*r,k,(8+i%55)*(1-t*.7))
 }
 ctx.restore()
}
function draw(mode,t,hero=0){
 ctx.resetTransform();fill(ink)
 if(mode==='opening'){
 if(t<3.8){
 bg('night',1+t*.04);shade();ember(t)
 ctx.globalAlpha=ease(t)*clamp((3.8-t)*2)
 label('✦     R O G U E    A S C E N T     ✦',480,214,16,gold)
 label(L('百階の先に、何が待つ？','What lies beyond floor 100?','百层之后，等待你的是什么？','100층 너머에는 무엇이 기다릴까?'),480,285,40)
 ctx.globalAlpha=1;fill(ink,1-t*1.5)
 }else if(t<8.6){
 const k=Math.floor((t-3.8)/1.2),u=t-3.8-k*1.2
 bg(['arena','sky','night','sky'][k],1.1+u*.09);fill(ink,.48)
 mark(620,277,242,t*.33);img(heroes[k],635+170*(1-ease(u*3)),416,785+40*u)
 shade();label('0'+(k+1)+'    /    0 4',215,236,17,gold);label(names()[k],215,306,50,white,355)
 ember(t);fill(white,.48-u*3)
 }else{
 const u=t-8.6;bg('sky',1.14-ease(u*.38)*.12);fill(ink,.46);shade()
 img('logo',480,238,Math.min(320,820*art.logo.height/art.logo.width)*(1.3-.3*ease(u*1.7)))
 label('◆     M A N Y    F A T E S     ◆',480,440,18,gold)
 ember(t);fill(white,1-u*2);fill(ink,t-11.99)
 }
 return
 }
 if(mode==='hero'||(mode==='intro'&&t<3.6)){
 bg('night',1.08);fill(ink,.47);mark(653,264,226,t*.19)
 img(heroes[hero],648+130*(1-ease(t*2)),298,564+Math.sin(t)*6)
 shade();label('C H A R A C T E R    /    0'+(hero+1),220,173,15,gold)
 label(names()[hero],220,261,59,white,368)
 fill(gold,.8,85,289,270,1)
 label(['ASTRAL','ELFIN','ZEV','IYA'][hero].split('').join('  '),220,330,20,gold)
 if(!hero)label(L('戦士   ・   HP 80','Warrior   ・   HP 80','战士   ・   HP 80','전사   ・   HP 80'),220,389,20)
 ember(t);fill(ink,1-t*2);return
 }
 if(mode==='intro')t-=3.6
 const u=t-3.15,q=clamp(1-u*2.4)*(u>=0?1:0)
 ctx.save();ctx.translate(q*Math.sin(91*u)*9,q*Math.cos(72*u)*6)
 bg('arena',1.06);shade();img('dragon',707+q*Math.sin(u*83)*21,231,325+6*Math.sin(t*2))
 img(u>-.29&&u<.6?'strike':'astral',196,250,337)
 fill(ink,.85,0,0,960,70);label('ASTRAL',115,29,17,gold);label('B O S S',480,42,18,gold);label('DRAGON',830,29,17,gold)
 fill('#293243',1,54,43,270,9);fill('#64e6bc',1,54,43,239,9)
 fill('#293243',1,636,43,270,9);fill('#fe645b',1,636,43,270-165*ease(u*2),9)
 fill(ink,.78,0,432,960,108);label('S P E C I A L',102,488,14,gold)
 for(let i=-2;i<=2;i++)if(i)card(480+i*107,513+6*i*i,.86,.09*i)
 ember(t)
 if(t<2.25)card(480,454,1)
 if(t>.48&&t<2.4){
 const k=t-.48;fill('#020718',.84*clamp(k*4)*clamp((2.4-t)*4))
 ctx.save();ctx.beginPath();ctx.moveTo(0,141);ctx.lineTo(960,60);ctx.lineTo(960,391);ctx.lineTo(0,472);ctx.closePath();ctx.clip()
 fill('#611830');for(let i=0;i<54;i++)fill('#ffb353',.14,((i*155+k*800)%1500)-520,i*10,500,2+i%4)
 mark(266,266,244,t);img('portrait',258-410*(1-ease(k*2.3)),456-k*20,839)
 ctx.restore();ctx.save();ctx.rotate(-.083);fill(gold,1,-48,140,1050,3);fill(gold,1,-48,469,1050,3);ctx.restore()
 label('✦   S P E C I A L   ✦',704,201,18,gold);label(move(),701+380*(1-ease(k*2)),282,49,white,455)
 label(names()[0],705,336,22,gold);ember(t,35);fill(ink,clamp((t-2.2)*5))
 }
 if(t>=2.25&&u<0){
 const p=clamp((t-2.25)/.9);mark(707,238,133*ease(p*2),t*3)
 card(480+227*p*p,455-217*p-137*Math.sin(p*3.14),1+.55*Math.sin(p*3.14)-.65*p,.24*Math.sin(p*6.28))
 }
 nova(u,707,230)
 if(u>0&&u<1.9){ctx.globalAlpha=clamp((1.9-u)*2);label('CRITICAL',714,164-32*u,22,gold);label('−128',710,248-32*u,84,white);ctx.globalAlpha=1}
 ctx.restore()
 if(mode==='promo'&&t>4.65){fill(ink,clamp((t-4.65)*2)*.93);img('logo',480,267,Math.min(315,820*art.logo.height/art.logo.width),ease((t-4.65)*2))}
}
window.draw=draw
window.ready=Promise.all(Object.entries(assets).map(async ([k,path])=>{const i=new Image();i.src='../images/'+path;await i.decode();art[k]=i})).then(()=>draw('hero',1))
