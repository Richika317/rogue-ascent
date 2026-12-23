// Character, music key, backdrop, accent, emblem, signature card, two captions.
const cast={
 war:['war','guild','#ffb15d','⚔','sp_w1','刃が重くなるほど、強くなる。','残りわずかな命を、一撃に懸ける。','Astral','Warrior'],
 mage:['mage','night','#af91ff','✦','sp_m2','小さな杖に、三つの力。','炎、氷、雷。次はどれにする？','Elfin','Mage'],
 priest:['priest','temple','#92f4cd','✚','sp_p1','傷ついた命に、光を。','倒れても、もう一度立ち上がれる。','Iya','Priest'],
 rogue:['rogue','town','#acf26a','♠','sp_r2','お宝の匂いを逃さない。','毒を仕込んだ刃で、先手を取る。','Zev','Rogue'],
 val:['val','sky','#ffe99b','✧','va2','翼を広げ、空を駆ける。','剣と魔法、二つの力で突破する。','Valkyria','Valkyrie'],
 gra:['gra','dungeon','#6ddfff','⬡','sp_x2','一歩も、ここは譲らない。','守り抜いた盾が、力に変わる。','Graziel','Paladin'],
 ast:['idol','sky','#ff93d4','★','sp_a1','小さな体に、大きな魔力。','傷を受け止めるのも、私の魔法！','Astella','Magical girl'],
 gard:['gra','guild','#c0daff','♜','sp_d2','お茶の支度は、抜かりなく。','迷宮の道も、私がお開けします。','Gard','Butler'],
 wulf:['rogue','night','#fc779f','☾','sp_u2','月の下、貴族の仮面が外れる。','今宵は、獣の姿で。','Wulfia','Noble'],
 noct:['rogue','night','#ff4f6d','🦇','sp_y1','わらわは、美味しい血を欲しておる。','くるしゅうない、かかってまいれ。','Noctilia','Vampire'],
 slime:['gori','meadow','#80eaff','●','tf2','小さな体に、ひとつの秘密。','倒したボスの姿に変身！','Slime','Monster'],
 gori:['gori','sea','#ffd764','♣','sp_g3','勝負は、五ターンに一度。','今だ！　大きく賭けるぞ！','Gorainawo','Performer'],
 far:['war','dungeon','#ff9059','⚙','a24','整備完了。出力、最大。','道がないなら、正面から切り開く。','Farisio','Mechanic']
}
window.stageIntro=function(k=S.ch,exitPreview){
 const c=CH[k],d=cast[k]
 if(!d)return charIntro()
 const [music,bg,color,icon,id,line1,line2,en,role]=d
 const file='images/chars/'+c.st.replace(/_st$/,'')
 const pose=k==='wulf'?'images/chars/wulfiaw_an':k==='slime'?'images/chars/slime_g_an':file+'_an'
 const tr=(...v)=>v[['ja','en','zh','ko'].indexOf(document.documentElement.lang)]||v[0]
 const name=tr(c.n,en,Stage.t(c.n),Stage.t(c.n))
 const caption=Stage.t(line1)

 if(!exitPreview)S.d=0
 ui(`<section id="ci" class="reel" style="--accent:${color};background-image:url(images/bg/${bg}.jpg)">
 <div class="halo">${icon}</div><img class="pose" src="${file}_st.png" alt=""><img class="pose" src="${pose}.png" alt=""><img class="pose" src="${file}_bu.png" alt="">
 <div class="line"><small>◆　${en.toUpperCase()}　◆</small><strong></strong></div>
 <button class="rb">${Stage.t('戻る')}</button><span class="skip">${tr('3回タップでスキップ','Tap 3 times to skip','连点3次跳过','세 번 탭하여 건너뛰기')}</span>
 <button class="pri depart" hidden disabled>${tr('冒険へ出る','Start adventure','开始冒险','모험 시작')}  ›</button><div class="progress"></div></section>`)
 const e=document.getElementById('ci'),poses=e.querySelectorAll('img'),go=e.querySelector('.depart'),line=e.querySelector('.line'),back=e.querySelector('.rb')
 const timers=[],hits=[],pool=SPOOL[k].slice()
 const display=document.createElement('div')
 display.className='skillArt'+(k==='slime'?' trio':'')
 const dragon=document.createElement('img')
 dragon.className='redDragon';dragon.src='images/enemies/boss_dragon.webp';dragon.alt=''
 e.append(dragon,display)
 // The dragon stays in the distance. A spell travels upfield from the hero.
 const arena=new Image();arena.src='images/bg/boss_dragon.jpg'
 const motion=Stage.enabled()
 const {lift,reach}={
  war:{lift:12,reach:20},mage:{lift:8,reach:3},priest:{lift:4,reach:1},
  rogue:{lift:15,reach:26},val:{lift:22,reach:17},gra:{lift:5,reach:10},
  ast:{lift:14,reach:5},gard:{lift:3,reach:8},wulf:{lift:16,reach:22},
  slime:{lift:18,reach:8},gori:{lift:7,reach:13},far:{lift:4,reach:18}
 }[k]
 const imgFor=key=>key.startsWith('tf')?'images/enemies/'+BI['bsp'+key.slice(2)]:'images/cards/'+(key.startsWith('sp_g')?'spw3_':'spw4_')+key.slice(3)+'.png'
 for(const key of pool){const pre=new Image();pre.src=imgFor(key)}
 const clearFX=()=>e.querySelectorAll('.card-particles,.supportFx,.demoFloat').forEach(cv=>cv.remove())
 // The preview runs in an isolated demonstration, never mutating the active run.
 const examples={
  war:['HP 25%  •  ×2','3 HIT','🛡 +30'],
  mage:['🔥 140','⚡ 156  •  35%','❄ 5s'],
  priest:['HP +3.5% / s','HP 0 → 60%','HP +45%'],
  rogue:['CT 0.5s','☠ +2','CRITICAL ×2'],
  val:['50%  •  +2 HIT','🛡 150','1 HIT → HP +1%'],
  gra:['🛡 +10','🛡 30 → 60','HP 120 → −120'],
  ast:['MP 160 → 80','MP 0  •  5T','ATK ×20  •  CT 1s'],
  gard:['🛡 BYPASS','🛡 ×2','ATK ↑  •  MAGIC ↑  •  HP ↑'],
  wulf:['HP +30%','FLOOR ×2','HP ↑  •  CT 5s → 3s'],
  gori:['COUNTER ×5','ATK ×5  •  5T','−10% G  •  555'],
  far:['💤','💤 → ×2','💤']
 }
 const captions={
  war:'瀕死で威力が増す。攻撃と同時に盾を得る。',
  mage:'炎で焼き、雷で痺れさせ、氷で止める。',
  priest:'自動回復と復活で、何度でも立ち上がる。',
  rogue:'素早く毒を仕込み、会心の一撃で仕留める。',
  val:'追撃を重ね、一撃ごとに傷を癒やす。',
  gra:'自分の盾と残りHPを一撃の威力に変える。',
  ast:'残りMPを威力に変える魔法と、次の一撃を強める歌。',
  gard:'盾を貫く槍と、味方を強くする一杯。',
  wulf:'5ターンごとに変身。狼になるとHPを回復し、攻撃は2倍。',
  slime:'ボスの姿と技を借りて戦う。',
  gori:'反撃と大博打。5ターン目が勝負だ。',
  far:'敵が激昂したら、睡眠と追撃で逆転する。'
 }
 const portrait=()=>e.clientWidth<e.clientHeight
 const hud=document.createElement('div')
 hud.className='demoStatus'
 hud.innerHTML='<div class="foeMeter"><span></span><i></i></div><div class="heroMeter"><span></span><i></i></div><div class="demoResult"></div>'
 e.append(hud)
 const foe=hud.firstChild,hero=foe.nextSibling,result=hud.lastChild
 let hp=600,life=({priest:35,war:25,val:60,gard:65,wulf:60})[k]||100
 function meter(node,label,n){
  node.firstChild.textContent=label
  node.lastChild.style.transform='scaleX('+Math.min(1,n/100)+')'
 }
 function refresh(){
  meter(foe,Stage.t('炎竜')+'   '+hp+' / 600',hp/6)
  meter(hero,name+'   HP '+life+'%',life)
 }
 function float(target,text,healing=false){
  const el=document.createElement('b')
  el.className='demoFloat'
  el.textContent=text
  el.style.color=healing?'#9dffcf':'#ffdf95'
  const r=target.getBoundingClientRect()
  el.style.left=Math.max(innerWidth*.16,Math.min(innerWidth*.84,r.left+r.width*.5))+'px'
  el.style.top=(r.top+r.height*.4)+'px'
  e.append(el)
  el.animate([{opacity:0,scale:.6},{opacity:1,scale:1.26,offset:.17},{opacity:1,scale:1,translate:'0 -40%',offset:.72},{opacity:0,translate:'0 -95%'}],780).onfinish=()=>el.remove()
 }
 function strike(damage,tag){
  hp=Math.max(0,hp-damage);refresh()
  float(dragon,tag||'−'+damage)
  if(!motion)return
  dragon.animate([{filter:'brightness(3.2)',translate:'0 -5%'},{translate:'0 4%'},{translate:'0 -2%'},{filter:'brightness(1)',translate:'0 0'}],390)
  if(SV.shk!==0)e.animate([{translate:'0 0'},{translate:'0 5px'},{translate:'0 -3px'},{translate:'0 0'}],180)
 }
 function apply(key,i){
  if(stopped||!e.classList.contains('skills'))return
  result.textContent=examples[k]?.[i]||Stage.t(CARDS[key].n)
  result.animate([{scale:.65,opacity:0},{scale:1.12,opacity:1},{scale:1}],260)
  const status=(symbol)=>{foe.dataset.status=symbol}
  const heal=n=>{life=Math.min(100,life+n);refresh();float(poses[1],'+'+n+'%',true)}
  const follow=(amount,delay=530)=>wait(delay,()=>{
   const r=dragon.getBoundingClientRect()
   if(motion)CardFX.show('a2',r,true,e)
   wait(210,()=>strike(amount))
  })
  if(key.startsWith('tf')){
   poses[1].src=imgFor(key)
   const form=+key.slice(2)
   meter(hero,Stage.t(BOSS[form][0])+'   HP '+TFH[form]+'  MP '+TFM[form],100)
   poses[1].animate([{filter:'brightness(4)',scale:.6},{scale:1.2,offset:.6},{filter:'brightness(1)',scale:1}],320)
   return
  }
  switch(key){
   case 'sp_w2':for(let j=0;j<3;j++)wait(155*j,()=>strike(15));break
   case 'sp_w3':strike(10);float(poses[1],'🛡 +30',true);break
   case 'sp_m2':strike(156);status('⚡');break
   case 'sp_m3':status('❄');dragon.style.filter='saturate(.45) hue-rotate(185deg) brightness(1.7)';float(dragon,'❄ 5s');break
   case 'sp_r2':strike(20);status('☠ +2');break
   case 'sp_p1':heal(3.5);wait(880,()=>heal(3.5));break
   case 'sp_p2':life=0;refresh();poses[1].animate([{opacity:1},{opacity:.05,offset:.45},{opacity:1,filter:'brightness(2)'}],780);wait(420,()=>heal(60));break
   case 'sp_p3':heal(45);break
   case 'sp_v1':follow(12,160);wait(570,()=>strike(12));wait(790,()=>strike(12));break
   case 'sp_v2':float(poses[1],'🛡 150',true);break
   case 'sp_v3':follow(12);wait(740,()=>heal(1));break
   case 'sp_x1':strike(20);float(poses[1],'🛡 +10',true);break
   case 'sp_a3':follow(200);break
   case 'sp_g1':float(poses[1],'−10');life-=10;refresh();follow(50,270);wait(630,()=>{life=100;refresh();float(poses[1],'+555',true)});break
   case 'sp_g2':follow(50);break
   case 'sp_u1':poses[1].src='images/chars/wulfiaw_an.png';heal(30);break
   case 'sp_u3':life=70;refresh();wait(420,()=>healWolf());break
   case 'sp_f1':case 'sp_f3':strike(60);status('💤');break
   case 'sp_f2':status('');strike(120);break
   case 'sp_d3':float(poses[1],examples[k][i],true);wait(400,()=>heal(15));follow(30);break
   case 'sp_a2':float(poses[1],'MP −0',true);wait(400,()=>{const r=dragon.getBoundingClientRect();if(motion)CardFX.show('a4',r,true,e);wait(260,()=>strike(14))});break
   default:strike(({war:[60],mage:[140],gra:[20,60,120],gard:[40,60],ast:[160],rogue:[15,20,100],wulf:[0,90],gori:[0,0,555]})[k]?.[i]||30)
  }
 }
 function healWolf(){life=80;refresh();float(poses[1],'HP ↑',true)}
 function special(i){
  const group=k==='slime'?pool.slice(3*i,3*i+3):[pool[i]]
  clearFX()
  e.classList.add('skills')
  e.style.backgroundImage='url('+arena.src+')'
  display.replaceChildren()
  result.textContent=''
  if(k==='gard')foe.dataset.status=i<2?'🛡 30':''
  if(k==='gra'&&i===1)float(poses[1],'🛡 30',true)
  if(!i){refresh();if(k==='wulf')poses[1].src=file+'_an.png'}
  for(const key of group){
   const pic=document.createElement('img');pic.dataset.skill=key;pic.src=imgFor(key);pic.alt=Stage.t(CARDS[key].n)
   display.append(pic)
   if(motion)pic.animate([
    {transform:'translate(-75%,80%) scale(.26) rotate(-32deg)',opacity:0},
    {transform:'scale(1.08) rotate(5deg)',opacity:1,offset:.22},
    {transform:'scale(1)',filter:'brightness(1)',opacity:1,offset:.52},
    {transform:'translateY(-86%) scale(.22)',filter:'brightness(3)',opacity:0}
   ],{duration:930,fill:'forwards'})
  }
  line.querySelector('small').textContent='✦  SPECIAL   0'+(i+1)+'   /   03  ✦'
  shot(1,group.map(key=>Stage.t(CARDS[key].n).replace(/へ変身$/,'')).join('  ·  '))
  if(motion){

   const kick=i===1?-1:1
   poses[1].animate([
    {transform:'translate(-23%,18%) scale(.8) rotate(-5deg)'},
    {transform:'translate(0,2%) scale(1.07)',offset:.22},
    {transform:'translate('+reach+'%,-'+lift+'%) scale(1.22) rotate('+kick*5+'deg)',offset:.37},
    {transform:'translate(0,1%) scale(.93)',offset:.61},
    {transform:'scale(1.05)'}
   ],{duration:2060,easing:'ease-in-out'})
   dragon.animate([{transform:'translateY(-8%) scale(.78)'},{transform:'scale(1.16) rotate('+kick*3+'deg)',offset:.39},{transform:'scale(.94)'}],{duration:2020})
   e.animate([{backgroundSize:'135% auto',backgroundPosition:'25% 52%'},{backgroundSize:'165% auto',backgroundPosition:'70% 35%',offset:.38},{backgroundSize:'135% auto',backgroundPosition:'48% 55%'}].map(f=>portrait()?{...f,backgroundSize:f.backgroundSize==='135% auto'?'auto 112%':'auto 145%'}:f),2070)
  }
  for(const [j,key] of group.entries())wait(345+j*455,()=>{
   const self=CardFX.buffs[key]||CardFX.morph(key),target=self?poses[1]:dragon,r=target.getBoundingClientRect()
   const point={left:r.left+r.width*.5,top:r.top+r.height*(self?.35:.48),width:0,height:0}
   let done=false
   const contact=()=>{if(!done&&e.isConnected){done=true;apply(key,i)}}
   if(motion&&group.length===1)CardFX.show(key,point,true,e,false,0,contact)
   wait(group.length>1?65:self?300:625,contact)
  })
  if(i<2)wait(1450,()=>CardFX.prepare(pool[(i+1)*(k==='slime'?3:1)]))
 }
 let stopped=false
 function wait(ms,fn){timers.push(setTimeout(()=>{if(e.isConnected&&!stopped)fn()},ms))}
 function shot(i,word){
  poses.forEach((p,j)=>p.classList.toggle('now',j===i))
  line.querySelector('strong').textContent=word
  line.animate([{opacity:0,translate:'-24px 0'},{opacity:1,translate:'0 0'}],{duration:380})
 }
 function end(skip){
  if(stopped)return
  stopped=true;timers.forEach(clearTimeout);ciBgmStop(1)
  clearFX();display.replaceChildren();e.style.backgroundImage='url(images/bg/'+bg+'.jpg)';e.classList.remove('skills');e.classList.add('done')
  line.querySelector('small').textContent='◆　'+Stage.t(c.cl)+'　◆'
  if(skip)shot(2,name)
  go.hidden=false
  if(!exitPreview)Stage.save('seen-'+k,'1')
  if(skip)setTimeout(()=>{go.disabled=false;go.classList.add('ready')},550)
  else go.disabled=false
 }
 if(exitPreview)go.textContent=Stage.t('再生')
 back.onclick=()=>{timers.forEach(clearTimeout);ciBgmStop(1);if(exitPreview)return exitPreview();S.step=1;selR()}
 go.onclick=()=>{if(!stopped||go.disabled)return;go.disabled=true;back.disabled=true;if(exitPreview)return stageIntro(k,exitPreview);ciGo()}
 e.addEventListener('click',ev=>{
  if(ev.target.closest('button')||stopped)return
  const now=performance.now();hits.push(now)
  while(now-hits[0]>1000)hits.shift()
  if(hits.length>=3){end(true);window.tapGuard?.()}
 })
 shot(0,tr(captions[k],caption,caption,caption));ciBgm(music)
 if(Stage.enabled())CardFX.prepare(pool[0])
 for(let i=0;i<3;i++)wait(1370+i*2070,()=>special(i))
 wait(7600,()=>{e.style.backgroundImage='url(images/bg/'+bg+'.jpg)';clearFX();display.replaceChildren();e.classList.remove('skills');line.querySelector('small').textContent='✦　'+en.toUpperCase()+'　✦';shot(2,name);e.classList.add('closeup')})
 wait(10000,()=>end(false))
}
