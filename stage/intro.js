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
 const caption=tr(line1,Stage.t(c.cl)+'  /  HP '+c.hp,Stage.t(c.cl)+'  /  HP '+c.hp,Stage.t(c.cl)+'  /  HP '+c.hp)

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
 e.append(display)
 const imgFor=key=>key.startsWith('tf')?'images/enemies/'+BI['bsp'+key.slice(2)]:'images/cards/spw4_'+key.slice(3)+'.png'
 for(const key of pool){const pre=new Image();pre.src=imgFor(key)}
 const clearFX=()=>e.querySelectorAll('.card-particles,.supportFx').forEach(cv=>cv.remove())
 function special(i){
  const group=k==='slime'?pool.slice(3*i,3*i+3):[pool[i]]
  clearFX()
  e.classList.add('skills')
  display.replaceChildren()
  for(const key of group){
   const pic=document.createElement('img');pic.dataset.skill=key;pic.src=imgFor(key);pic.alt=Stage.t(CARDS[key].n)
   display.append(pic)
   if(Stage.enabled())pic.animate([{transform:'translate(-65%,35%) scale(.26) rotate(-29deg)',opacity:0},{transform:'scale(1.1) rotate(7deg)',opacity:1,offset:.34},{transform:'scale(1)'}],{duration:650})
  }
  line.querySelector('small').textContent='✦  SPECIAL   0'+(i+1)+'   /   03  ✦'
  shot(1,group.map(key=>Stage.t(CARDS[key].n).replace(/へ変身$/,'')).join('  ·  '))
  if(Stage.enabled())poses[1].animate([{transform:'translateX(9%) scale(1)'},{transform:'translateX(-6%) scale(1.2)',offset:.37},{transform:'scale(1.07)'}],{duration:1620})
  if(group.length===3){
   if(!mute)SE.cast?.()
   return
  }
  group.forEach((key,j)=>wait(390+j*135,()=>{
   if(!Stage.enabled())return
   const r=e.getBoundingClientRect()
   const px=r.width<r.height?.23:.26
   window.CardFX?.show(key,{left:r.width*px,top:r.height*(r.width<r.height?.47:.36),width:0,height:0},true,e)
  }))
  if(i<2)wait(1680,()=>CardFX.prepare(pool[(i+1)*(k==='slime'?3:1)]))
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
  clearFX();e.classList.remove('skills');e.classList.add('done')
  line.querySelector('small').textContent='◆　'+Stage.t(c.cl)+'　◆'
  if(skip)shot(2,name)
  go.hidden=false
  if(!exitPreview)Stage.save('seen-'+k,'1')
  if(skip)setTimeout(()=>{go.disabled=false;go.classList.add('ready')},550)
  else go.disabled=false
 }
 if(exitPreview)go.textContent='もう一度'
 back.onclick=()=>{timers.forEach(clearTimeout);ciBgmStop(1);if(exitPreview)return exitPreview();S.step=1;selR()}
 go.onclick=()=>{if(!stopped||go.disabled)return;go.disabled=true;back.disabled=true;if(exitPreview)return stageIntro(k,exitPreview);ciGo()}
 e.addEventListener('click',ev=>{
  if(ev.target.closest('button')||stopped)return
  const now=performance.now();hits.push(now)
  while(now-hits[0]>1000)hits.shift()
  if(hits.length>=3)end(true)
 })
 shot(0,caption);ciBgm(music)
 if(Stage.enabled())CardFX.prepare(pool[0])
 for(let i=0;i<3;i++)wait(1370+i*2070,()=>special(i))
 wait(7600,()=>{clearFX();display.replaceChildren();e.classList.remove('skills');line.querySelector('small').textContent='✦　'+en.toUpperCase()+'　✦';shot(2,name);e.classList.add('closeup')})
 wait(10000,()=>end(false))
}
