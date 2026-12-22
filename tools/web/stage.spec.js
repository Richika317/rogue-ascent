import { test,expect } from '@playwright/test'
test('Card registry, rendering and direct character selection',async({page})=>{
 test.setTimeout(100000)
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8077/')?r.continue():r.abort())
 await page.setViewportSize({width:844,height:390})
 await page.goto('http://127.0.0.1:8077/?lite&nointro',{waitUntil:'domcontentloaded'})
 await page.waitForSelector('.ttl')
 await page.waitForTimeout(600)
 if(await page.locator('#nmi').count()){await page.fill('#nmi','Test');await page.press('#nmi','Enter')}
 const result=await page.evaluate(()=>{
  const ids=[...Object.keys(CARDS),...BSPC.map((_,i)=>'bsp'+i),'grv']
  const missing=ids.filter(id=>!CardFX.profiles[id])
  const cv=document.createElement('canvas');cv.width=cv.height=360
  const c=cv.getContext('2d');c.translate(180,180)
  for(const id of ids)if(!missing.includes(id))for(const t of [.15,.43,.72])CardFX.frame(c,id,t,true)
  return {missing,heroes:Object.keys(CH)}
 })
 expect(result.missing).toEqual([])
 await page.evaluate(()=>CardFX.gallery())
 await expect(page.locator('.gallery')).toBeVisible()
 await page.locator('.gallery button').first().click()
 // Skip the per-character intro movie here; the movie flow is checked separately
 await page.evaluate(ks=>{localStorage.setItem('mf-introOnce','on');ks.concat('war').forEach(k=>localStorage.setItem('mf-seen-'+k,'1'))},result.heroes)
 for(const key of result.heroes){
  await page.evaluate(k=>{showTitle();S.ch=k;S.step=2;selR()},key)
  await page.evaluate(()=>(()=>{const p=document.getElementById('mfPV');if(p){p.click();p.click();p.querySelector('.pvGo').click()}})())
  await page.waitForFunction(k=>G?.ch===k&&G.floor===1&&!!document.querySelector('.fcard'),key)
  await expect(page.locator('.reel')).toHaveCount(0)
 }
 await page.setViewportSize({width:390,height:844})
 await page.evaluate(()=>{showTitle();S.ch='war';sel()})
 await page.locator('.selnav .pri').evaluate(b=>b.click())
 await page.evaluate(()=>(()=>{const p=document.getElementById('mfPV');if(p){p.click();p.click();p.querySelector('.pvGo').click()}})())
 await page.waitForFunction(()=>G?.ch==='war'&&!!document.querySelector('.fcard'))
 await expect(page.locator('.reel')).toHaveCount(0)
 expect(errors).toEqual([])
})
test('Cinema plays without changing the game save',async({page})=>{
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto('http://127.0.0.1:8077/stage/')
 await page.locator('[data-mode=intro]').click()
 await expect(page.locator('button.active')).toHaveAttribute('data-mode','intro')
 await page.waitForTimeout(900)
 expect(await page.evaluate(()=>localStorage.getItem('hyakusou'))).toBeNull()
 expect(errors).toEqual([])
})
test('All composited film strips decode and the previous effect remains selectable',async({page})=>{
 await page.setViewportSize({width:390,height:844})
 await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8077/')?r.continue():r.abort())
 await page.goto('http://127.0.0.1:8077/?effects&card=sp_v1',{waitUntil:'domcontentloaded'})
 await page.waitForSelector('.fxPicks')
 await expect(page.locator('dialog select')).toHaveValue('sp_v1')
 test.setTimeout(150000)
 const frames=await page.evaluate(async()=>{
  const sizes=[]
  for(const id of Array.from(document.querySelectorAll("dialog select option"),o=>o.value)){
   if(!CardFX.films[id])continue
   const img=await CardFX.prepare(id)
   sizes.push([img.src,img.naturalWidth,img.naturalHeight])
  }
  return [...new Map(sizes.map(item=>[item[0],item])).values()]
 })
 expect(new Set(frames.map(([url])=>url)).size).toBe(105)
 expect(frames.filter(([,w,h])=>w===3200&&h===2400)).toHaveLength(8)
 expect(frames.filter(([,w,h])=>w===2400&&h===1800)).toHaveLength(96)
 expect(frames.filter(([,w,h])=>w===2880&&h===3000)).toHaveLength(1)
 await expect(page.locator('.fxPicks button')).toHaveCount(7)
 const guards=await page.evaluate(()=>[...CardFX.guards])
 expect(guards).toHaveLength(11)
 for(const id of guards){
  await page.selectOption('dialog select',id)
  await expect(page.locator('.guardFx')).toHaveAttribute('src','images/fx/shield_cast.webp')
 }
 await page.locator('dialog input').last().check()
 await expect(page.locator('.legacyFx')).toBeVisible()
})
test('Opening requires two rapid taps and reveals the title',async({page})=>{
 await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8077/')?r.continue():r.abort())
 // Stub the media clock so this test also works on builds without H.264.
 await page.addInitScript(()=>{HTMLMediaElement.prototype.play=()=>Promise.resolve()})
 await page.route('**/opening.mp4*',async r=>{await new Promise(resolve=>setTimeout(resolve,3000));await r.abort()})
 await page.goto('http://127.0.0.1:8077/?opening&lite',{waitUntil:'domcontentloaded'})
 const overlay=page.locator('#mfFilm')
 await expect(overlay).toBeVisible()
 const state=await overlay.evaluate(e=>{e.click();const afterOne=e.isConnected;e.click();return [afterOne,e.isConnected]})
 expect(state).toEqual([true,false])
 await expect(page.locator('.ttl')).toBeVisible({timeout:30000})
 await expect(page.locator('.mfDust')).toHaveCount(1)
})

test('Impact audio starts on the painted contact frames at both speeds',async({page})=>{
 test.setTimeout(60000)
 await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8077/')?r.continue():r.abort())
 await page.goto('http://127.0.0.1:8077/?effects&card=d1',{waitUntil:'domcontentloaded'})
 await page.waitForSelector('.fxPicks')
 await page.locator('dialog .pri').click()
 await page.evaluate(async()=>{
  await Promise.all(['slash','fire','crit','heal2'].map(k=>smp(k)))
  const draw=CanvasRenderingContext2D.prototype.drawImage
  const start=AudioBufferSourceNode.prototype.start
  window.contacts=[]
  CanvasRenderingContext2D.prototype.drawImage=function(img,x,y,...rest){
   if(img.src?.includes('/vfx/'))window.filmFrame=Math.round(x*5/img.naturalWidth+y*30/img.naturalHeight)
   return draw.call(this,img,x,y,...rest)
  }
  AudioBufferSourceNode.prototype.start=function(...args){
   if(args.length===2)window.contacts.push([window.filmFrame,Object.keys(SMP).find(k=>SMP[k]===this.buffer)])
   return start.apply(this,args)
  }
 })
 for(const id of ['sp_w2','sp_m1','a14']){
  await page.locator('dialog input').first().setChecked(id==='sp_m1')
  await page.evaluate(()=>{window.contacts=[]})
  await page.selectOption('dialog select',id)
  await page.waitForFunction(()=>window.contacts.length>0)
  await page.waitForSelector('.gScene canvas',{state:'detached'})
  const result=await page.evaluate(k=>({actual:window.contacts,expected:CardFX.cues[k].map(([j,s])=>[j,s==='heal'?'heal2':s])}),id)
  expect(result.actual).toEqual(result.expected)
 }
})

test('Support effects use the caster and transformation switches at the flash',async({page})=>{
 test.setTimeout(90000)
 await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8077/')?r.continue():r.abort())
 await page.goto('http://127.0.0.1:8077/?effects&card=tf2',{waitUntil:'domcontentloaded'})
 await page.waitForSelector('.fxPicks')
 const data=await page.evaluate(async()=>{
  const ids=Object.keys(CardFX.profiles).filter(CardFX.morph)
  for(const id of ids)if(!(await CardFX.prepare(id))?.naturalWidth)throw Error(id)
  return [ids,Object.keys(CardFX.buffs)]
 })
 expect(data[0]).toHaveLength(10)
 for(const id of data[1]){
  await page.selectOption('dialog select',id)
  await expect(page.locator('.blessing>span')).not.toBeEmpty()
  if(id!=='sp_p1')await expect(page.locator('.gScene canvas')).toHaveCount(0)
 }
 for(const [id,before,after] of [['tf2','slime_st','boss_dragon'],['sp_u1','wulfia_st','wulfiaw_st']]){
  await page.selectOption('dialog select',id)
  const actor=page.locator('.gScene>img').first()
  await expect(actor).toHaveAttribute('src',new RegExp(before))
  await expect(actor).toHaveAttribute('src',new RegExp(after))
  await expect(page.locator('.awakening .ffo')).toBeHidden()
 }
 await page.selectOption('dialog select','tf0')
 await page.selectOption('dialog select','ap1')
 await page.waitForTimeout(1500)
 await expect(page.locator('.gScene>img').first()).toHaveAttribute('src',/astral_st/)
})

test('Final boss impacts and actual status changes',async({page})=>{
 test.setTimeout(60000)
 await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8077/')?r.continue():r.abort())
 await page.goto('http://127.0.0.1:8077/?effects&card=wend',{waitUntil:'domcontentloaded'})
 await page.waitForSelector('.fxPicks')
 await expect(page.locator('dialog select')).toHaveValue('wend')
 expect(await page.evaluate(()=>[WEND(),gcard(5),bspCard(9,1)].map(CardFX.resolve))).toEqual(['wend','grv','bsp9'])
 for(const id of ['grv','bsp9','wend']){
  await page.selectOption('dialog select',id)
  await expect(page.locator('.catastrophe canvas')).toBeVisible()
  await expect(page.locator('.catastrophe')).toHaveCount(0,{timeout:8000})
 }
 await page.locator('.gallery button').first().click()
 const states=await page.evaluate(()=>{
  const T={left:100,top:100,width:100,height:100}
  const read=()=>document.querySelector('.affliction>span')?.textContent||''
  const old={poison:3,para:0}
  CardFX.changes('po1',old,{...old},T,false)
  const blocked=read()
  CardFX.changes('po2',old,{poison:7},T,false)
  const poison=read()
  CardFX.changes('gl2',old,{frz:10},T,false)
  return [blocked,poison,document.querySelector('.affliction img').src]
 })
 expect(states[0]).toBe('')
 expect(states[1]).toContain('×7')
 expect(states[2]).toContain('freeze.png')
})

test('Opening hands its final logo to the title before the name prompt',async({page})=>{
 test.setTimeout(55000)
 await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8077/')?r.continue():r.abort())
 await page.addInitScript(()=>{
  HTMLMediaElement.prototype.play=()=>Promise.resolve()
  Object.defineProperty(HTMLMediaElement.prototype,'src',{set(){}})
 })
 await page.goto('http://127.0.0.1:8077/?opening&lite',{waitUntil:'domcontentloaded'})
 await page.locator('#mfFilm video').dispatchEvent('ended')
 // v1024: the movie ends in white, the logo fades in and that same logo travels to the title
 await expect(page.locator('#mfFilm .endLogo')).toBeVisible({timeout:30000})
 await expect(page.locator('#nmd')).toHaveCount(0)
 await expect(page.locator('#mfFilm')).toHaveCount(0,{timeout:10000})
 await expect(page.locator('.ttl .tlogo')).toBeVisible()
})

test('Boss and copied skills show their names and portraits, then clear on replay',async({page})=>{
 test.setTimeout(100000)
 await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8077/')?r.continue():r.abort())
 await page.goto('http://127.0.0.1:8077/?effects&card=bsp0',{waitUntil:'domcontentloaded'})
 await page.waitForSelector('.fxPicks')
 const cases=await page.evaluate(()=>Object.keys(CardFX.profiles).filter(id=>/^(bsp|tfb)\d+$/.test(id)).map(id=>[id,Stage.t(BSPC[+id.slice(3)].n),BI[id]]))
 expect(cases).toHaveLength(84+9)
 for(const [id,name,file] of cases){
  await page.selectOption('dialog select',id)
  const title=page.locator('.gScene .catTitle')
  await expect(title).toHaveText(name)
  if(id!=='bsp9')expect(await title.evaluate(t=>t.style.backgroundImage)).toContain(file)
 }
 await page.selectOption('dialog select','a1')
 await expect(page.locator('.catTitle')).toHaveCount(0)
})

test('Front and back casts stay on axis and resolve once at contact',async({page})=>{
 test.setTimeout(55000)
 await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8077/')?r.continue():r.abort())
 await page.goto('http://127.0.0.1:8077/?effects',{waitUntil:'domcontentloaded'})
 await page.locator('dialog button').first().click()
 for(const incoming of [true,false]){
  const result=await page.evaluate(async incoming=>{
   const id=incoming?'bsp2':'tfb2'
   await CardFX.prepare(id)
   const T={left:150,top:185,width:80,height:90}
   let hits=0,at=0
   const width=()=>canvas.getBoundingClientRect().width
   CardFX.show(id,T,false,document.body,incoming,0,()=>{hits++;at=width()})
   const canvas=document.querySelector('body>canvas.card-particles')
   let first,drift=0
   const observer=new MutationObserver(()=>{if(canvas.style.transform.includes("scale("))first??=width()})
   observer.observe(canvas,{attributes:true,attributeFilter:["style"]})
   while(canvas.isConnected){
    await new Promise(requestAnimationFrame)
    if(!canvas.isConnected||!canvas.style.transform.includes('scale('))continue
    const rect=canvas.getBoundingClientRect()
    first??=rect.width
    drift=Math.max(drift,Math.abs(rect.x+rect.width/2-(incoming?innerWidth/2:190)))
   }
   observer.disconnect()
   return {hits,first,at,drift}
  },incoming)
  expect(result.hits).toBe(1)
  expect(result.drift).toBeLessThan(1)
  expect(result.first).toBeGreaterThan(0)
  if(incoming)expect(result.first).toBeLessThan(result.at)
  else expect(result.first).toBeGreaterThan(result.at)
 }
})

test('Battle hand, enemy exit and damage fragments in both orientations',async({page})=>{
 test.setTimeout(90000)
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 await page.route('https://**',r=>r.abort())
 for(const [width,height] of [[844,390],[390,844]]){
  await page.setViewportSize({width,height})
  await page.goto('http://127.0.0.1:8077/?lite&nointro',{waitUntil:'domcontentloaded'})
  await page.waitForSelector('.ttl')
  await page.waitForTimeout(700)
  if(await page.locator('#nmi').count()){await page.fill('#nmi','Test');await page.press('#nmi','Enter')}
  await page.evaluate(()=>{S.ch='war';S.d=0;start()})
  await page.waitForTimeout(500)
  await page.evaluate(()=>{G.floor=10;fight(true)})
  await page.waitForSelector('.arena .apanel')
  await page.waitForTimeout(1400)
  const result=await page.evaluate(()=>{
   clearInterval(IV)
   B.anim=0;B.intent=bspCard(0,1);B.hand=['a1','h1','a3','d1','a2'];SV.cutin=0
   B.pB=20;B.eB=15;bt()
   const count=s=>document.querySelectorAll(s).length
   const backs=count('.portraitBack')
   const delays=[...document.querySelectorAll('.hand .card2')].map(c=>c.getAnimations().find(a=>a.id==='handFront').effect.getTiming().delay)
   B.pB=10;bt()
   const guard=count('.gaugeBreak.guard[data-side=p]')
   const noHP=count('.gaugeBreak.hp')
   B.eB=0;B.e.hp-=8;G.hp-=5;bt();bt()
   return {backs,delays,guard,noHP,hp:count('.gaugeBreak.hp'),enemy:count('.gaugeBreak.guard[data-side=e]')}
  })
  expect(result).toEqual({backs:5,delays:[328,385,442,499,556],guard:1,noHP:0,hp:2,enemy:1})
  await expect(page.locator('.portraitBack,.gaugeBreak')).toHaveCount(0)
  expect(await page.evaluate(()=>{
   tap(2)
   return [...document.querySelectorAll('.handFlight [data-exit]')].map(c=>c.dataset.exit)
  })).toEqual(['down','down','up','down','down'])
  await page.waitForFunction(()=>!B.anim)
  await expect(page.locator('.handFlight')).toHaveCount(0)
  expect(await page.evaluate(()=>{
   enemyAct()
   const card=document.querySelector('.handFlight [data-exit=up]')
   return card.getAnimations().some(a=>a.effect.getKeyframes().at(-1).translate?.includes('-110%'))
  })).toBe(true)
  await page.waitForFunction(()=>!B.anim)
  await expect(page.locator('.handFlight')).toHaveCount(0)
 }
 expect(errors).toEqual([])
})

test('Prayer and inn settle once on completion or skip',async({page})=>{
 test.setTimeout(90000)
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 await page.route('https://**',r=>r.abort())
 await page.setViewportSize({width:844,height:390})
 await page.goto('http://127.0.0.1:8077/?lite&nointro',{waitUntil:'domcontentloaded'})
 await page.waitForSelector('.ttl')
 await page.waitForTimeout(700)
 if(await page.locator('#nmi').count()){await page.fill('#nmi','Test');await page.press('#nmi','Enter')}
 await page.evaluate(()=>{S.ch='war';S.d=0;start()})
 await page.waitForTimeout(600)
 for(const skip of [false,true]){
  if(skip)await page.setViewportSize({width:390,height:844})
  const gold=await page.evaluate(()=>{
   const before=G.gold
   G.opts=[{k:'p',pre:{t:2,g:100}}]
   choose(0)
   return before
  })
  if(skip){
   await page.waitForSelector('#pry canvas',{state:'attached'})
   await page.evaluate(()=>{prySkip();prySkip()})
  }
  await page.waitForSelector('#pryb')
  await page.evaluate(()=>prySkip())
  expect(await page.evaluate(()=>G.gold)).toBe(gold+100)
  await page.locator('#pryb').click()
  await page.waitForFunction(()=>mode==='field'&&!document.getElementById('pry'))
  await page.evaluate(skip=>{
   G.hp=maxHP()-24;G.mp=maxMP()-5;G.opts=[{k:'i'}]
   choose(0)
  },skip)
  // v1024: the inn fades to black for 0.5s before the film starts.
  if(skip){await page.waitForSelector('.innFilm');await page.evaluate(()=>document.querySelector('.innFilm').click())}
  await expect(page.locator('.restGains strong')).toHaveText(['+24','+5'])
  expect(await page.evaluate(()=>innFull())).toBe(true)
  // Taps right after a skip are ignored on purpose (stage/comeback.js).
  await page.waitForTimeout(800)
  await page.locator('#innb').click()
  await page.waitForFunction(()=>mode==='field'&&!document.querySelector('.refuge'))
 }
 expect(errors).toEqual([])
})

test('HP trail keeps its clock across redraws and restarts on consecutive hits',async({page})=>{
 await page.setContent('<div class="apanel"><div class="gg-hp"></div></div>')
 await page.addScriptTag({path:'../../stage/gauges.js'})
 const result=await page.evaluate(()=>{
  window.Stage={enabled:()=>true,lite:true,span:(ms,min)=>Math.max(ms,min),now:()=>performance.now()}
  window.maxMP=()=>20;window.G={hp:100,mp:20}
  window.B={pB:10,e:{hp:50,max:50}}
  window.maxHP=()=>100
  const host=document.querySelector('.gg-hp')
  function render(ms,hp){
   performance.now=()=>ms
   G.hp=hp
   host.innerHTML='<div class="ggb"></div>'
   GaugeFX.update()
   const bar=host.querySelector('.hpTrail')
   if(!bar)return null
   const timing=bar.getAnimations()[0].effect.getTiming()
   return [Math.round(parseFloat(bar.style.width)),timing.delay,timing.duration]
  }
  render(0,100)
  B.pB=0
  return [render(10,100),render(20,80),render(720,80),render(820,60),
   render(1900,60),render(2270,60),render(2400,30),render(2500,50)]
 })
 expect(result).toEqual([null,[20,1000,450],[20,300,450],[40,1000,450],
  [40,-80,450],null,[30,1000,450],null])
})

test('Each combo hit breaks its own HP range, then one trail slides',async({page})=>{
 await page.setContent('<div class="atop"><div class="gg-hp"></div></div>')
 await page.addScriptTag({path:'../../stage/gauges.js'})
 const result=await page.evaluate(()=>{
  window.Stage={enabled:()=>true,lite:true,span:(ms,min)=>Math.max(ms,min),now:()=>performance.now()}
  window.maxMP=()=>20;window.G={hp:100,mp:20}
  window.B={pB:0,e:{hp:100,max:100}}
  window.maxHP=()=>100
  let time=0,tick
  performance.now=()=>time
  window.setTimeout=fn=>{tick=fn;return 1}
  const host=document.querySelector('.gg-hp')
  function redraw(){
   host.innerHTML='<div class="ggb" style="width:200px;height:12px"><div class="ggf"></div></div>'
   GaugeFX.update()
  }
  redraw()
  for(const [loss,delay] of [[10,60],[25,200],[5,340]]){
   B.e.hp-=loss
   GaugeFX.record(true,loss,delay)
  }
  redraw()
  const frames=[]
  for(const ms of [60,120,200,340]){
   time=ms
   if(ms===120)redraw()
   else tick()
   const bar=host.querySelector('.hpTrail')
   frames.push([parseFloat(host.querySelector('.ggf').style.getPropertyValue('--p')),
    Math.round(parseFloat(bar.style.width)),bar.getAnimations()[0]?.effect.getTiming().delay||0])
  }
  return {frames,widths:[...document.querySelectorAll('.gaugeBreak.hp')].map(n=>Math.round(parseFloat(n.style.width)))}
 })
 expect(result.frames).toEqual([[90,10,0],[90,10,0],[65,35,0],[60,40,1000]])
 expect(result.widths).toEqual([20,50,10])
})

test('Lethal combo leads to one boss or final-form defeat and one victory',async({page})=>{
 test.setTimeout(110000)
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 await page.route('https://**',r=>r.abort())
 for(const [floor,width,height,tier] of [[10,844,390,'2'],[100,390,844,'3']]){
  await page.setViewportSize({width,height})
  await page.goto('http://127.0.0.1:8077/?lite&nointro',{waitUntil:'domcontentloaded'})
  await page.waitForSelector('.ttl')
  await page.waitForTimeout(700)
  if(await page.locator('#nmi').count()){await page.fill('#nmi','Test');await page.press('#nmi','Enter')}
  await page.evaluate(()=>{S.ch='war';S.d=0;start()})
  await page.waitForTimeout(500)
  await page.evaluate(floor=>{G.floor=floor;fight(true)},floor)
  await page.waitForSelector('.arena .aenemy img')
  await page.waitForTimeout(1500)
  await page.evaluate(async()=>{
   clearInterval(IV)
   B.anim=0;B.e.hp=44;B.eB=0
   if(B.e.forms){
    B.e.fi=B.e.forms.length-1
    B.e.e='img:'+B.e.forms[B.e.fi][0]
   }
   bt()
   await document.querySelector('.aenemy img').decode()
   window.victories=0
   const savedWin=win
   win=function(){window.victories++;return savedWin()}
   PNQ=0
   hit(1,13,1,0);hit(1,22,1,0);hit(1,24,1,0)
   defeatFx();defeatFx()
  })
  await expect(page.locator('.defeatFilm')).toHaveAttribute('data-tier',tier,{timeout:12000})
  await page.waitForFunction(()=>window.victories>0)
  await expect(page.locator('.defeatFilm,.defeatLight')).toHaveCount(0)
  expect(await page.evaluate(()=>[window.victories,B.dead])).toEqual([1,2])
 }
 expect(errors).toEqual([])
})

test('Debug previews return without starting or changing an adventure',async({page})=>{
 await page.addInitScript(()=>{localStorage.setItem('mf-dev:mf-locale','ja');localStorage.setItem('mf-dev:hyakusou',JSON.stringify({name:'Test',share:false,tutDone:1}))})
 test.setTimeout(90000)
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 await page.route('https://**',r=>r.abort())
 await page.setViewportSize({width:390,height:844})
 await page.goto('http://127.0.0.1:8077/?lite&nointro&dev=1',{waitUntil:'domcontentloaded'})
 await page.waitForSelector('.ttl')
 await page.waitForTimeout(700)
 if(await page.locator('#nmi').count()){await page.fill('#nmi','Test');await page.press('#nmi','Enter')}
 await page.locator('.dbgv').click()
 await page.waitForTimeout(900) // 画面が替わった直後の押し間違い対策を待つ
 await page.getByRole('button',{name:'演出',exact:true}).click()
 const saved=()=>page.evaluate(()=>[localStorage.getItem('hyakusou_run'),JSON.stringify(S),JSON.stringify(G)])
 const before=await saved()
 const tab=page.locator('.previewMenu')
 await expect(tab.locator('[data-hero]')).toHaveCount(13)
 await page.waitForTimeout(1200)
 await tab.getByText('オープニング').click()
 await page.waitForFunction(()=>document.querySelector('#mfFilm video')?.currentTime>0)
 await page.locator('#mfFilm .previewBack').click()
 await page.waitForTimeout(1200)
 await tab.locator('[data-hero=slime]').click()
 await page.evaluate(()=>{for(let i=0;i<3;i++)document.querySelector('#ci').click()})
 await expect(page.locator('.depart')).toHaveText('再生')
 await page.locator('.depart').click()
 await page.locator('.reel .rb').click()
 await page.waitForTimeout(1200)
 await tab.getByText('カード・技エフェクト').click()
 await page.locator('dialog.gallery button').first().click()
 await page.setViewportSize({width:844,height:390})
 for(const name of ['祈り','宿屋','通常敵']){
  await page.waitForTimeout(1200)
  await tab.getByText(name,{exact:true}).click()
  await page.waitForSelector('.previewAgain')
  await page.waitForTimeout(1200)
  await page.locator('.scenePreview .previewBack').click()
 }
 expect(await saved()).toEqual(before)
 expect(errors).toEqual([])
})

test('Combo contacts survive dropped frames at 1x and 4x without pitch changes',async({page})=>{
 test.setTimeout(90000)
 await page.route('https://**',r=>r.abort())
 await page.goto('http://127.0.0.1:8077/?effects&card=d1',{waitUntil:'domcontentloaded'})
 await page.locator('dialog .pri').click()
 await page.locator('dialog.gallery button').first().click()
 await page.evaluate(async()=>{
  await Promise.all(['slash','crit','fire'].map(k=>smp(k)))
  const draw=CanvasRenderingContext2D.prototype.drawImage
  const start=AudioBufferSourceNode.prototype.start
  window.played=[]
  CanvasRenderingContext2D.prototype.drawImage=function(img,x,y,...rest){
   if(img.src?.includes('/vfx/'))window.frameNo=Math.round(x*5/img.naturalWidth+y*30/img.naturalHeight)
   return draw.call(this,img,x,y,...rest)
  }
  AudioBufferSourceNode.prototype.start=function(...args){
   if(args.length===2)window.played.push([window.frameNo,Object.keys(SMP).find(k=>SMP[k]===this.buffer),this.playbackRate.value])
   return start.apply(this,args)
  }
  // Simulate a busy renderer without slowing down audio or the game clock.
  const raf=window.requestAnimationFrame.bind(window)
  window.requestAnimationFrame=fn=>window.__RST(()=>raf(fn),70)
  mode='battle'
 })
 for(const id of ['sp_w2','a14','bsp9']){
  let normal
  for(const speed of [1,4]){
   const result=await page.evaluate(async({speed,id})=>{
    SV.spd=speed
    Stage.syncSpeed()
    window.played=[]
    await CardFX.prepare(id)
    let hits=0
    const host=document.createElement('div')
    document.body.append(host)
    CardFX.show(id,{left:20,top:100,width:100,height:100},true,host,false,0,()=>{hits++})
    while(host.querySelector('canvas'))await new Promise(resolve=>window.__RST(resolve,30))
    host.remove()
    return {speed:Stage.speed(),hits,played:window.played,expected:CardFX.cues[id]}
   },{id,speed})
   expect(result.speed).toBe(speed)
   expect(result.played.map(([frame,key])=>[frame,key])).toEqual(result.expected)
   if(id!=='bsp9')expect(result.hits).toBe(1)
   if(speed===1)normal=result.played
   else expect(result.played).toEqual(normal)
  }
 }
})

test('Boss control grace lasts two actions and Death Penalty heals immediately',async({page})=>{
 await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:8077/')?r.continue():r.abort())
 await page.goto('http://127.0.0.1:8077/',{waitUntil:'domcontentloaded'})
 const result=await page.evaluate(()=>{
  S.ch='wulf';S.d=0;start()
  G.floor=70;fight(true);clearInterval(IV)
  const p=B.S.p
  p.para=1
  act(mk('d1'),1)
  const probe=(type,key)=>{applyControl(p,type,0,'ok');return [B._ccI.p[key]||0,!!p[key]]}
  const para=[probe('para','para')]
  for(let i=0;i<2;i++){act(mk('d1'),1);para.push(probe('para','para'))}
  B.e.bn='堕天使長';p.para=0;p.slp=1;B.pB=100
  hit(false,5)
  const sleep=[probe('sleep','slp')]
  B.wf=1;B.wc=5;G.hp=1
  const c=mk('sp_u3')
  act(c,1)
  const healed=G.hp===1+Math.max(1,Math.round(maxHP()*c.v/100))
  sleep.push(probe('sleep','slp'))
  act(mk('d1'),1)
  sleep.push(probe('sleep','slp'))
  return {para,sleep,healed,ct:c.ct}
 })
 const expected=[[2,false],[1,false],[0,true]]
 expect(result).toEqual({para:expected,sleep:expected,healed:true,ct:10})
})
