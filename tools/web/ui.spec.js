import {test,expect} from '@playwright/test'

test.use({viewport:{width:390,height:844},hasTouch:true,locale:'ja-JP'})
test.beforeEach(async({page})=>{
 test.setTimeout(100000)
 await page.route('https://**',r=>r.abort())
 await page.goto('http://127.0.0.1:8077/?lite&nointro',{waitUntil:'domcontentloaded'})
 await page.waitForSelector('.ttl')
 await page.waitForTimeout(750)
 if(await page.locator('#nmi').count()){
  await page.fill('#nmi','Test')
  await page.press('#nmi','Enter')
 }
 await page.waitForTimeout(500)
})
test('Settings, fast back and compact gallery',async({page})=>{
 await page.locator('[onclick="settings()"]').first().tap()
 expect(await page.locator('#st').evaluate(el=>el.scrollWidth-el.clientWidth)).toBe(0)
 await page.locator('#shkb').tap()
 await expect(page.locator('#shlb')).toBeDisabled()
 await page.locator('[data-pref=quickDefeat]').check()
 expect(await page.evaluate(()=>Stage.quickDefeat())).toBe(true)
 await page.locator('#st>button').first().tap()
 await page.locator('[onclick="simScr()"]').tap()
 await expect(page.locator('#gban')).toHaveCount(0)
 await page.locator('[onclick="showTitle()"]').first().tap()
 await page.evaluate(()=>{
  document.querySelector('[onclick="sel()"]').click()
  document.querySelector('.selnav button').click()
 })
 await expect(page.locator('.ttl')).toBeVisible()
 await page.setViewportSize({width:568,height:320})
 await page.evaluate(()=>CardFX.gallery())
 await page.locator('.gScene').tap()
 await expect(page.locator('.gallery.expanded')).toBeVisible()
 await page.keyboard.press('Escape')
 await expect(page.locator('.gallery select')).toBeVisible()
})
test('Repeat upgrades without dialogs and optionally confirm swaps',async({page})=>{
 await page.evaluate(()=>{S.ch='war';S.d=0;start()})
 await page.waitForTimeout(900)
 await page.evaluate(()=>{G.gold=3000;G.opts=[{k:'s'}];G.lock=0;choose(0)})
 await page.waitForTimeout(1800)
 await page.evaluate(()=>enhOpen())
 const pick=page.locator('.enc[data-i="0"] .card2')
 const back=page.locator('.reviewChoice footer button').first()
 const accept=page.locator('.reviewChoice footer .pri')
 const state=()=>page.evaluate(()=>[G.gold,G.deck[0],G.deck.length])
 const cost=await page.evaluate(()=>enhCost(G.deck[0]))
 await pick.tap()
 await expect(page.locator(".reviewChoice")).toHaveCount(0)
 expect(await state()).toEqual([3000,'a1',20])
 await pick.tap()
 await expect(page.locator('.reviewChoice')).toHaveCount(0)
 expect(await state()).toEqual([3000-cost,'a1+1',20])
 const second=await page.evaluate(()=>enhCost(G.deck[0]))
 await pick.tap()
 expect(await state()).toEqual([3000-cost-second,'a1+2',20])
 await page.evaluate(()=>{enhClose();ask('c',0)})
 const pending=await state()
 const price=await page.evaluate(()=>DISX.c.p)
 const swap=page.locator('.dnw [onclick="dis(0)"]').first()
 await swap.tap()
 await back.tap()
 expect(await state()).toEqual(pending)
 await swap.tap()
 await accept.tap()
 expect(await page.evaluate(()=>[G.gold,G.deck.length])).toEqual([3000-cost-second-price,20])
 await page.evaluate(()=>{Stage.save('confirmSwap','off');ask('c',1)})
 await page.locator('.dnw [onclick="dis(1)"]').first().tap()
 await expect(page.locator('.reviewChoice')).toHaveCount(0)
 expect((await state())[2]).toEqual(20)
})
test('Valkyria plays support effects, skip preference is per hero',async({page})=>{
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.evaluate(()=>{Stage.save('introOnce','on');S.ch='val';S.step=2;selR()})
 await page.waitForTimeout(7900)
 await page.evaluate(()=>{const clip=document.querySelector('#ci');for(let i=0;i<3;i++)clip.click()})
 await expect(page.locator('.depart')).toBeEnabled()
 expect(await page.evaluate(()=>[Stage.skipIntro('val'),Stage.skipIntro('war')])).toEqual([true,false])
 await page.locator('.reel .rb').tap()
 await page.locator('.selnav .pri').tap()
 await expect(page.locator('.fcard').first()).toBeVisible()
 expect(errors).toEqual([])
})

test('Ratio changes, rotation, and recovery in the margin',async({page})=>{
 await page.evaluate(()=>settings())
 expect(await page.evaluate(()=>[FIT_ON(),AR_CUR()])).toEqual([true,'auto'])
 await page.evaluate(()=>fitTog())
 const ratios=await page.locator('#arsel optgroup option').evaluateAll(options=>options.map(o=>o.value))
 expect(ratios).toHaveLength(13)
 for(const ratio of ratios){
  const [x,y]=ratio.split(':').map(Number)
  const scale=Math.ceil(360/Math.min(x,y))
  const width=Math.round(x*scale),height=Math.round(y*scale)
  await page.setViewportSize({width,height})
  await expect(page.locator('#arinfo')).toContainText(width+'×'+height)
  await expect(page.locator('#arinfo')).toContainText('ゲーム画面比 '+ratio)
  await page.selectOption('#arsel',ratio)
  await expect(page.locator('#arAuto')).toHaveCount(0)
  await page.setViewportSize({width:height,height:width})
  const recover=page.locator('#arAuto')
  await expect(recover).toBeInViewport({ratio:1})
  const box=await recover.boundingBox()
  const game=await page.locator('body').boundingBox()
  expect(box.x+box.width<=game.x+1||box.y+box.height<=game.y+1).toBeTruthy()
  await recover.tap()
  await expect(page.locator('#arsel')).toHaveValue('auto')
  await expect(recover).toHaveCount(0)
  await expect(page.locator('#arinfo')).toContainText(height+'×'+width)
  if(ratio==='9:19.5')await page.screenshot({path:test.info().outputPath('rotation.jpg')})
 }
})

test('The combat clock stays together and the fatal card fits on narrow screens',async({page})=>{
 await page.evaluate(()=>{S.ch='war';S.d=0;start()})
 await page.waitForSelector('.fcard')
 await page.evaluate(()=>{G.floor=10;fight(true)})
 await page.waitForSelector('.arena')
 await page.evaluate(()=>{
  clearInterval(IV)
  B.anim=B.lock=B.wt=0
  B.hand=['a3','h1','a5','a8','d1']
  B.intent=bspCard(0,1)
  bt()
 })
 for(const [width,height] of [[1000,800],[320,568]]){
  await page.setViewportSize({width,height})
  const clock=page.locator('.waitClock')
  await expect(clock).toContainText(/\d+秒/)
  expect(await clock.evaluate(el=>el.getClientRects().length===1&&el.parentElement.offsetHeight<=el.offsetHeight+4)).toBe(true)
 }
 await page.evaluate(()=>{
  B.over=1;G.hp=0
  G.kill={e:B.e.n,em:B.e.e,c:B.intent.n,cd:B.intent,dmg:50}
  lose()
 })
 for(const [width,height] of [[390,845],[360,800],[360,840]]){
  await page.setViewportSize({width,height})
  await expect(page.locator('#app .rescols .panel .card2').first()).toBeInViewport({ratio:0.99})
  await expect.poll(()=>page.locator('.rescols .panel').first().evaluate(el=>el.scrollWidth-el.clientWidth)).toBe(0)
 }
})

test('Description preferences, combat values, landscape shuffle and equipment',async({page})=>{
 await page.evaluate(()=>settings())
 await page.selectOption('#readSize','xl')
 await expect(page.locator('html')).toHaveAttribute('data-reading','xl')
 await page.locator('#st>button').first().tap()
 await page.evaluate(()=>{settings()})
 await expect(page.locator('#readSize')).toHaveValue('xl')
 await page.locator('#st>button').first().tap()
 await page.evaluate(()=>{S.ch='war';S.d=0;start()})
 await page.waitForSelector('.fcard')
 const info=await page.evaluate(()=>{
  const lines=id=>{const c=mk(id);return cdesc(c,c.v).join(' ')}
  const errors=Object.keys(CARDS).filter(id=>{
   const c=mk(id),desc=MFDetails.card(c,c.v)
   return !desc?.length||/NaN|undefined|null/.test(desc.join(' '))
  })
  const base=lines('a8'),poison=lines('po1+3'),cast=lines('sp_m2')
  const ch=G.ch
  G.ch='mage'
  const magic=lines('a5')
  G.ch='rogue'
  const guaranteed=lines('po1')
  G.ch=ch
  return {errors,base,poison,cast,magic,guaranteed}
 })
 expect(info.errors).toEqual([])
 expect(info.base).toContain('5 × 3')
 expect(info.poison).toContain('+3 · 90%')
 expect(info.cast).toContain('詠唱 6秒 · CT 1秒')
 expect(info.magic).toContain('15%')
 expect(info.guaranteed).toContain('100%')
 await page.setViewportSize({width:800,height:360})
 await page.evaluate(()=>{G.floor=10;fight(true)})
 await page.waitForSelector('.arena')
 await page.waitForTimeout(1400)
 await page.evaluate(()=>{
  clearInterval(IV)
  B.anim=B.lock=B.wt=B.noShuf=0
  B.hand=['a5','a1','d1','d2','d3']
  bt()
 })
 await expect(page.locator('.astrip button')).toBeInViewport({ratio:0.99})
 const box=await page.locator('.astrip button').boundingBox()
 const hand=await page.locator('.hand').boundingBox()
 expect(box.x).toBeGreaterThan(hand.x+hand.width)
 await page.locator('.astrip button').tap()
 expect(await page.evaluate(()=>[B.noShuf,B.pd])).toEqual([1,1])
 await page.evaluate(()=>{B.over=1;G.hp=0;G.acc=['tmx','hp'];G.kill={};lose()})
 const gear=page.locator('.gearInfo')
 await expect(gear).not.toHaveAttribute('open','')
 await gear.locator('summary').tap()
 await expect(gear.locator('div').first()).toContainText('20秒')
 await gear.locator('summary').tap()
 await expect(gear.locator('div').first()).toBeHidden()
})

test('Battle speed drives hand and gauge effects, with an in-place boss defeat',async({page})=>{
 await page.evaluate(()=>{S.ch='war';S.d=0;start()})
 await page.waitForSelector('.fcard')
 await page.evaluate(()=>{G.floor=10;fight(true)})
 await page.waitForTimeout(1700)
 await page.evaluate(()=>{clearInterval(IV);B.anim=B.lock=B.wt=0;bt()})
 for(const speed of [1,2,4,8]){
  const result=await page.evaluate(rate=>{
   SV.spd=rate
   Stage.syncSpeed()
   B.hand=['a5','a1','a8','d1','d2']
   B.e.hp-=5
   bt()
   const rates=selector=>[...document.querySelectorAll(selector)].flatMap(el=>el.getAnimations().filter(a=>!a.animationName).map(a=>a.playbackRate))
   const deal=rates('.portraitBack'),trail=rates('.hpTrail'),shards=rates('.gaugeBreak i')
   HandFX.discard(1)
   return [deal,trail,shards,rates('[data-exit]')].map(list=>[...new Set(list)])
  },speed)
  expect(result).toEqual([[speed],[speed],[speed],[speed]])
  await page.waitForTimeout(Math.ceil(1600/speed))
 }
 await page.evaluate(()=>{SV.spd=1;Stage.syncSpeed();B.e.hp=0;defeatFx()})
 await expect(page.locator('.defeatFilm[data-tier="2"]')).toBeVisible()
 await expect(page.locator('.defeatLight')).toBeVisible()
 await expect(page.locator('#rw')).toBeVisible()
})

test('Language and hand settings, localized boss lines and action logs',async({page})=>{
 await expect(page.locator('.ttl .mfMenu')).toHaveCount(0)
 await page.evaluate(()=>settings())
 await page.selectOption('#handSide','left')
 expect(await page.evaluate(()=>Stage.leftHand())).toBe(true)
 for(const lang of ['en','zh','ko']){
  await page.evaluate(l=>Stage.save('locale',l),lang)
  await page.reload({waitUntil:'domcontentloaded'})
  await page.waitForSelector('.ttl')
  const values=await page.evaluate(()=>{
   S.ch='war';S.d=0;start()
   return [Stage.log('ゴーレム【ボス】が現れた！'),Stage.log('あなたの「三段突き」→ 15ダメージ（合計3ヒット）'),Stage.dialogue('……侵入者、確認',0,'b',0),Stage.guide('<h3>⏱ CT</h3><p>敵のゲージは進みます</p>')]
  })
  expect(values.join(' ')).not.toMatch(lang==='zh'?/[ぁ-んァ-ン]/:/[ぁ-んァ-ン一-龯]/)
  expect(values[1]).toContain('15')
 }
})

test('Prayer and chest return to the same floor without a second blackout',async({page})=>{
 await page.evaluate(()=>{S.ch='war';S.d=0;start()})
 await page.waitForSelector('.fcard')
 await page.waitForTimeout(1000)
 const floor=await page.evaluate(()=>{
  G.opts=[{k:'p',pre:{t:0}},{k:'c',pre:{ids:['hp1','hp2','hp3']}},{k:'s'}]
  G.lock=0;choose(0);prySkip()
  return G.floor
 })
 await expect(page.locator('#pryb')).toBeVisible()
 await page.evaluate(()=>PRYN())
 await page.waitForTimeout(640)
 expect(await page.evaluate(()=>[G.floor,G.lock,Number(getComputedStyle(document.querySelector('#fx')).opacity)])).toEqual([floor,0,0])
 await page.evaluate(()=>choose(1))
 await expect(page.locator('#chbox')).toBeVisible()
 await page.evaluate(()=>chDone())
 expect(await page.evaluate(()=>[G.floor,G.lock])).toEqual([floor,0])
})

test('Device settings, store rotation, upgrade preview and landscape discard',async({page})=>{
 await page.evaluate(()=>{
  window.pulses=[]
  Object.defineProperty(navigator,'vibrate',{value:n=>pulses.push(n)})
  settings()
 })
 await page.locator('#vibration').check()
 await page.selectOption('#arsel','16:9')
 await expect.poll(async()=>Math.round((await page.locator('#st').boundingBox()).width)).toBe(390)
 await page.selectOption('#arsel','auto')
 await page.evaluate(()=>{
  document.querySelector('#st>button').click()
  S.ch='war';S.d=0;start()
 })
 await page.waitForSelector('.fcard')
 await page.evaluate(()=>{G.gold=3000;G.opts=[{k:'s'}];G.lock=0;choose(0)})
 await page.waitForSelector('.shopwrap.v2')
 const stock=()=>page.evaluate(()=>JSON.stringify(G.shop))
 const before=await stock()
 await page.setViewportSize({width:844,height:390})
 await expect(page.locator('.shopwrap:not(.v2)')).toBeVisible()
 expect(await stock()).toBe(before)
 await page.evaluate(()=>enhOpen())
 const card=page.locator('.enc .card2').first()
 const r=await card.boundingBox()
 const client=await page.context().newCDPSession(page)
 await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2}]})
 await expect(page.locator('#enpop')).toBeVisible()
 await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 await expect(page.locator('#enpop')).toHaveCount(0)
 expect(await page.evaluate(()=>[ENHS,G.gold])).toEqual([-1,3000])
 await page.waitForTimeout(220)
 await card.tap();await card.tap()
 expect(await page.evaluate(()=>pulses)).toEqual([16,16])
 await page.evaluate(()=>{enhClose();ask('c',0)})
 await expect(page.locator('.dis-no')).toBeInViewport({ratio:0.99})
 await page.locator('.dg10 .card2').last().scrollIntoViewIfNeeded()
 await expect(page.locator('.dg10 .card2').last()).toBeInViewport({ratio:0.99})
})

test('Wolf form, enemy specials, hand penalty and buff lock',async({page})=>{
 await page.evaluate(()=>{S.ch='wulf';S.d=0;start()})
 await page.waitForSelector('.fcard')
 const decks=await page.evaluate(()=>{
  const list=BOSS.map(([n],i)=>{
   G.floor=10*(i+1)
   const m=mkEnemy(true),forced=fixedCards[n]
   return [m.deck.filter(c=>c.bsp).length,!forced||m.deck.filter(c=>c.id===forced).map(c=>c.enh).join()==='3']
  })
  G.floor=10;fight(true)
  return list
 })
 expect(decks).toEqual(Array.from({length:10},()=>[3,true]))
 await page.waitForTimeout(1800)
 const result=await page.evaluate(()=>{
  clearInterval(IV)
  const first=[G.hp,maxHP(),effCT(mk('a8+3'))]
  hit(false,22,true);wfSet(0,0)
  const normal=[G.hp,effCT(mk('a8+3')),wfHand(['sp_u2','sp_u3'],0).some(x=>x.startsWith('sp_u'))]
  const enemy={deck:[{t:'atkup'}],s:1}
  const draws=Array.from({length:6},()=>enemyDraw(enemy).t)
  enemyImpact(bspCard(9,1),B.S.p)
  B.loss=B.nextLoss
  const short=dealHand().length
  B.loss=0
  return [first,normal,draws,short,dealHand().length,BSPC.length,BSPC.every((_,i)=>!!CardFX.films['bsp'+i])]
 })
 expect(result).toEqual([[80,40,1.5],[40,3,false],['atkup','atk','atk','atk','atk','atkup'],3,5,84,true])
})
