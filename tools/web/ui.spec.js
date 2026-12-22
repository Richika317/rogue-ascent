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
 // v1024 から設定はタブ分け。項目そのものの動きを見るため、全部のタブを開いておく
 await page.addStyleTag({content:'html body #st.mfSet .mfSec.mfOff{display:block!important}'})
})
test('Settings, fast back and compact gallery',async({page})=>{
 await page.locator('[onclick="settings()"]').first().tap()
 expect(await page.locator('#st').evaluate(el=>el.scrollWidth-el.clientWidth)).toBe(0)
 await page.locator('#shkb').tap()
 await expect(page.locator('#shlb')).toBeDisabled()
 await page.locator('[data-pref=quickDefeat]').check()
 expect(await page.evaluate(()=>Stage.quickDefeat())).toBe(true)
 await page.locator('#st>button').first().tap()
 await expect(page.locator('[onclick="simScr()"]')).toHaveCount(0) // 100階を踏破するまで出ない
 await expect(page.locator('[data-title-action=community]')).toHaveCount(0)
 await page.evaluate(()=>{SV.clr=1;showTitle()})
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
// v1020 で動画のキャラ紹介に替わり、この古い紹介は使っていない
test.skip('Valkyria plays support effects, skip preference is per hero',async({page})=>{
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
 await expect(page.locator('#shopblk')).toHaveCount(0)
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
  const first=[G.hp,maxHP(),aV(mk("a2"),true),effCT(mk('a8+3'))]
  hit(false,22,true);wfSet(0,0)
  const normal=[G.hp,effCT(mk('a8+3')),wfHand(['sp_u2','sp_u3'],0).some(x=>x.startsWith('sp_u'))]
  G.hp=25
  wfSet(1,0)
  const again=[G.hp,aV(mk("a2"),true),effCT(mk("sp_u3"))]
  hit(false,5,true);wfSet(0,0)
  again.push(G.hp)
  const enemy={deck:[{t:'atkup'}],s:1}
  const draws=Array.from({length:6},()=>enemyDraw(enemy).t)
  enemyImpact(bspCard(9,1),B.S.p)
  B.loss=B.nextLoss
  const short=dealHand().length
  B.loss=0
  return [first,normal,again,draws,short,dealHand().length,BSPC.length,BSPC.every((_,i)=>!!CardFX.films['bsp'+i])]
 })
 expect(result).toEqual([[50,50,8,3],[28,3,false],[40,20,10,35],['atkup','atk','atk','atk','atk','atkup'],3,5,84,true])
})

test('Skeleton King heals below half only once across forms and does not revive',async({page})=>{
 await page.evaluate(()=>{S.ch='war';S.d=0;start()})
 await page.waitForSelector('.fcard')
 await page.evaluate(()=>{G.floor=40;fight(true)})
 await page.waitForSelector('.arena .aenemy img')
 const values=await page.evaluate(()=>{
  clearInterval(IV)
  const e=B.e
  e.hp=e.max=200
  hit(true,100,true)
  const result=[e.hp]
  hit(true,1,true)
  result.push(e.hp)
  hit(true,50,true)
  result.push(e.hp)
  e.fi++;e.hp=e.max=400
  hit(true,201,true)
  result.push(e.hp)
  B.e=mkEnemy(true)
  hit(true,B.e.max,true)
  result.push(B.e.hp)
  B.e=mkEnemy(true)
  B.e.max=200;B.e.hp=100;B.S.e.poison=2
  poisonTick(false)
  result.push(B.e.hp)
  return result
 })
 expect(values).toEqual([100,149,99,199,0,148])
})

test('Reapplication logs match immunity, boss passives and resistance equipment',async({page})=>{
 await page.evaluate(()=>{S.ch='war';S.d=0;start()})
 await page.waitForSelector('.fcard')
 await page.evaluate(()=>{G.floor=60;fight(true)})
 await page.waitForSelector('.arena .aenemy img')
 const results=await page.evaluate(()=>{
  clearInterval(IV)
  G.bonus=10000;G.hp=maxHP();G.acc=[]
  B.e.hp=B.e.max=10000
  const random=Math.random,results=[]
  try{
   for(const [key,boss,id,i] of [['frz','氷の女王','fz1',5],['para','雷獣','pa1',6],['slp','堕天使長','sl1',MSP['フォレストクイーン']]]){
    B.e.bn=boss
    Math.random=()=>.2
    const cast=c=>[act(c,0),B.S.p[key]]
    const guard=()=>{for(let n=controlGrace('p',key);n>0;n--)act(mk('d1'),1)}
    const first=cast(mk(id,1,1))
    B.S.p[key]=0 // The watcher detects the transition before the next play.
    const regular=cast(mk(id,1,1)),special=cast(bspCard(i,1))
    G.ch='far' // No evasion, so a 1% roll reaches the passive.
    Math.random=()=>.01
    const passive=cast(mk('a2',1,1))
    G.ch='war';Math.random=()=>.2
    guard()
    const next=cast(mk(id,1,1))
    results.push([first,regular,special,passive,next])
    B.S.p[key]=0
    guard()
   }
   G.acc=['nd'];B.e.bn='魔王の影'
   const down=[play(bspCard(8,1),0),B.S.p.atkdown]
   G.acc=['nr_p'];Math.random=()=>.7
   const poison=[play(bspCard(7,1),0),B.S.p.poison]
   act(mk('sp_m3'),1);B.S.e.frz=0
   const ice=[act(mk('sp_m3'),1),B.S.e.frz]
   return {results,down,poison,ice}
  }finally{Math.random=random}
 })
 for(const [i,[first,regular,special,passive,next]] of results.results.entries()){
  const label=['凍結','麻痺','睡眠'][i]+'を防いだ！'
  expect(first[1]).toBeGreaterThan(0)
  for(const [log,state] of [regular,special,passive]){
   expect(state).toBe(0)
   expect(log).toContain(label)
   expect(log).not.toMatch(/凍った！|麻痺した！|眠ってしまった！/)
  }
  expect(next[1]).toBe(first[1])
 }
 expect(results.down).toEqual([expect.stringContaining('攻撃ダウンを無効化した'),null])
 expect(results.poison).toEqual([expect.stringContaining('耐性で毒を防いだ'),0])
 expect(results.ice).toEqual([expect.stringContaining('凍結を防いだ'),0])
})

test('Wulfia alternates five normal and five wolf turns',async({page})=>{
 await page.evaluate(()=>{S.ch='wulf';S.d=0;start()})
 await page.waitForSelector('.fcard')
 await page.evaluate(()=>{G.floor=10;fight(true)})
 await page.waitForFunction(()=>!!B.hand)
 const result=await page.evaluate(()=>{
  clearInterval(IV)
  const sample=()=>[B.wf,6-B.wc,G.hp]
  const trace=[sample()]
  B.noShuf=1;turnStart();trace.push(sample());B.noShuf=0
  for(let i=0;i<10;i++){turnStart();trace.push(sample())}
  return trace
 })
 const wolf=n=>[1,n,50],human=n=>[0,n,50]
 expect(result).toEqual([human(5),...[5,4,3,2,1].map(human),...[5,4,3,2,1].map(wolf),human(5)])
})

test('Special previews, CT, boss passives and magic wake-up',async({page})=>{
 await page.evaluate(()=>{S.ch='wulf';S.d=0;start()})
 await page.waitForSelector('.fcard')
 await page.evaluate(()=>{G.floor=10;fight(true)})
 await page.waitForFunction(()=>!!B.hand)
 const values=await page.evaluate(()=>{
  clearInterval(IV)
  const golem=B.e.deck.filter(c=>c.bsp).map(c=>[c.hits,c.acc])
  const strikes=B.e.deck.filter(c=>c.id==='a1'||c.id==='d2').map(c=>c.n)
  const defense=Object.keys(CARDS).filter(k=>['def','defup','wall','evade'].includes(CARDS[k].t)).every(id=>mk(id).ct===mk(id+'+3').ct)
  wfSet(1,0)
  const c=mk('sp_u2'),before=effCT(c)
  play(mk('sp_u3'),true)
  const after=effCT(c)
  B.e.bn='堕天使長'
  const random=Math.random
  Math.random=()=>.01 // Below the 2% passive chance.
  play(gcard(1),false)
  const asleep=B.S.p.slp
  B.pB=50
  hit(false,1,false,true)
  const awake=B.S.p.slp
  Math.random=random
  LB.sp={}
  SPOOL.gori.forEach(libSp)
  const w=mk('sp_w1')
  return {golem,strikes,defense,before,after,asleep,awake,preview:LB.sp,level:cdesc(w,w.v).join(' '),damage:[CARDS.a24.v,CARDS.a25.v]}
 })
 expect(values).toMatchObject({defense:true,before:5,after:3,asleep:1,awake:0,preview:{},damage:[25,50]})
 expect(values.strikes).toEqual(['一閃','一閃'])
 expect(values.golem).toHaveLength(3)
 expect(values.golem.every(([hits,chance])=>hits===1&&chance>0&&chance<100)).toBeTruthy()
 expect(values.level).toContain('レベル参照')
})

test('Boss decks and drops follow the actual encounter',async({page})=>{
 await page.evaluate(()=>{S.ch='war';S.d=0;start()})
 await page.waitForSelector('.fcard')
 const result=await page.evaluate(()=>{
  SV.cd=Object.keys(CARDS).filter(id=>!CARDS[id].nr&&!SPC[id]&&!CARDS[id].bsp)
  SV.off=[]
  const bosses=BOSS.map(([name],i)=>{
   G.floor=10*(i+1)
   const e=mkEnemy(true),base=e.deck.filter(c=>!c.bsp&&c.t!=='grv')
   const list=eSt(0,G.floor,0,true,name).cards.map(c=>c.id)
   const valid=Array.from({length:30},()=>enemyDrops(e)).every(drops=>drops.length===3&&new Set(drops).size===3&&drops.every(k=>base.some(c=>c.id===k.split('+')[0]&&c.enh===mk(k).enh)))
   return [base.length,e.deck.length,base.every(c=>list.includes(c.id))&&list.every(id=>base.some(c=>c.id===id)),valid]
  })
  SV.cd=['a2','a1','a4','h1']
  const deck=[{...mk('a2',1.23,1),fm:123},mk('a5'),gcard(1),bspCard(0,1)]
  const drops=enemyDrops({deck})
  G.ch='gori'
  return {bosses,drops,forbidden:enemyDrops({deck:[mk('a4'),mk('h1')]})}
 })
 for(const [n,total,...ok] of result.bosses){expect(n).toBeGreaterThanOrEqual(10);expect(n).toBeLessThanOrEqual(13);expect(total).toBe(n+5);expect(ok).toEqual([true,true])} // v986: 10〜13枚
 expect(result.drops).toEqual(['a2+0+123'])
 expect(result.forbidden).toEqual([])
})

test('Attack down expires before the second forecast, including identical cards',async({page})=>{
 await page.evaluate(()=>{S.ch='war';S.d=0;start()})
 await page.waitForSelector('.fcard')
 await page.evaluate(()=>{G.floor=10;fight(true)})
 await page.waitForFunction(()=>!!B.hand)
 const trace=await page.evaluate(()=>{
  clearInterval(IV)
  const read=()=>{
   bt()
   const cards=document.querySelectorAll('.arena .aecard .card2')
   return Array.from(cards,c=>[!!c.querySelector('.cflg:not(.up)'),c.querySelector('.cnum').textContent.trim()])
  }
  const strike=mk('a2',1,1)
  B.intent=strike
  B.e.nq={...strike}
  play(mk('dn1+3'),true)
  const t=[read()]
  play(mk('d1',1,1),false)
  t.push(read())
  play(mk('h1',1,1),false)
  t.push(read())
  const orig=Math.random
  Math.random=()=>.5
  B.pB=0
  const hp=G.hp
  play(strike,false)
  t.push(read(),hp-G.hp)
  play(B.e.nq,false)
  t.push(hp-G.hp)
  Math.random=orig
  return t
 })
 const reduced=[true,'5'],normal=[false,'10'] // Bosses attack at full power.
 expect(trace).toEqual([[reduced,reduced],[reduced,normal],[normal,normal],[normal,normal],10,20])
})

test('Valkyria Ring only improves player hits and Haste never delays Swift Strike',async({page})=>{
 await page.evaluate(()=>{S.ch='war';S.d=0;start()})
 await page.waitForSelector('.fcard')
 await page.evaluate(()=>{G.floor=10;fight(true)})
 await page.waitForFunction(()=>!!B.hand)
 const result=await page.evaluate(()=>{
  clearInterval(IV)
  G.acc=['valr',null,'tmr',null]
  const foe=mk('a12',1,1),own=mk('a12')
  const accuracy=[mhP(own,0),mhP(foe,0),cnum(own,3).includes('100%'),cnum(foe,3).includes('80%')]
  const ct=[own.ct,foe.ct,mk('a12+3').ct,effCT(own)]
  B.e.hp=B.e.max=1000
  B.eB=B.pB=0
  const hp=G.hp,rand=Math.random,anim=playAnim
  try{
   Math.random=()=>.9
   play(foe,false)
   play(own,true)
   const hits=[hp-G.hp,1000-B.e.hp]
   G.ch='rogue'
   G.acc=['tmr',null,null,null]
   B.hand=['a23'];B.anim=B.lock=0
   playAnim=(c,p,r,done)=>done()
   const swift=effCT(mk('a23'))
   tap(0)
   return {accuracy,ct,hits,swift:[swift,B.pd]}
  }finally{Math.random=rand;playAnim=anim}
 })
 expect(result).toEqual({accuracy:[1,.8,true,true],ct:[3,3,3,2.8],hits:[0,15],swift:[0,0]})
})

test('CT rings share a single slot, including old saves and direct swaps',async({page})=>{
 await page.evaluate(()=>{S.ch='war';S.d=0;start()})
 await page.waitForSelector('.fcard')
 const result=await page.evaluate(()=>{
  SV.slr=1
  const ids=['tmr','asn','fmg','zev','tstop']
  for(const first of ids)for(const second of ids){
   G.acc=[first,null,null,null]
   G.inv=[second]
   if(!accConf(first,second)||accConf(first,'valr')||canWear(second,2)||!canWear(second,0))return [first,second]
   invSwap(0,2)
   if(G.acc[2]||G.inv[0]!==second)return 'invalid swap'
  }
  G.acc=['asn',null,'tmr',null]
  G.inv=['valr','grar']
  restoreRings()
  restoreRings()
  menu()
  return [G.acc,G.inv]
 })
 expect(result).toEqual([['asn',null,null,null],['valr','grar','tmr']])
 for(const size of [{width:390,height:844},{width:844,height:390}]){
  await page.setViewportSize(size)
  await expect(page.locator('[onclick="invSwap(2,2)"]')).toBeDisabled()
  await expect(page.locator('[onclick="invSwap(2,0)"]')).toBeEnabled()
 }
 await page.locator('[onclick="invSwap(2,0)"]').click({timeout:3500})
 expect(await page.evaluate(()=>[G.acc[0],G.inv[2]])).toEqual(['tmr','asn'])
 await page.evaluate(()=>{document.querySelector('#mn')?.remove();equip('fmg',()=>{})})
 await expect(page.locator('[onclick="sw(2)"]')).toBeDisabled()
 await expect(page.locator('[onclick="sw(0)"]')).toBeEnabled()
})

test('Golem specials resolve once on hit and never damage on miss',async({page})=>{
 await page.evaluate(()=>{S.ch='war';S.d=0;start()})
 await page.waitForSelector('.fcard')
 await page.evaluate(()=>{G.floor=10;fight(true)})
 await page.waitForFunction(()=>!!B.hand)
 const result=await page.evaluate(()=>{
  clearInterval(IV)
  const rand=Math.random,original=hit
  let count=0
  hit=(...args)=>{count++;return original(...args)}
  try{
   return B.e.deck.filter(c=>c.bsp).map(c=>{
    const trial=r=>{
     G.hp=100;B.pB=0;count=0;Math.random=()=>r
     play(c,false)
     return [count,100-G.hp]
    }
    return [c.acc,c.hits,CardFX.cues[c.id].length,trial(.2),trial(.9)]
   })
  }finally{Math.random=rand;hit=original}
 })
 expect(result).toEqual([[30,1,1,[1,50],[0,0]],[40,1,1,[1,47],[0,0]],[35,1,1,[1,58],[0,0]]])
})

test('Late boss decks, Shadow Bind cooldown and final boss criticals',async({page})=>{
 await page.evaluate(()=>{S.ch='war';S.d=0;start()})
 await page.waitForSelector('.fcard')
 await page.evaluate(()=>{G.floor=100;fight(true)})
 await page.waitForFunction(()=>!!B.hand)
 const result=await page.evaluate(()=>{
  clearInterval(IV)
  const decks=[60,70,80,90].map(f=>{G.floor=f;return mkEnemy(true)})
  const counts=decks.slice(0,3).map((e,i)=>{
   const [removed,added]=[['a16','a2'],['a5','a1'],['sl1','a1']][i]
   return [removed,added].map(id=>e.deck.filter(c=>c.id===id).length)
  })
  G.floor=100
  const rand=Math.random
  try{
   const shadow=decks[3]
   shadow.deck=shadow.deck.filter(c=>!c.bsp||c.n==='影縫い')
   Math.random=()=>0
   const order=Array.from({length:5},()=>pickI(shadow).n==='影縫い')
   G.acc=[]
   const damage=B.e.deck.filter(c=>c.bsp).map(c=>{
    const roll=r=>{
     Math.random=()=>r
     G.hp=5000;B.pB=0;B.S.p=nS()
     play(c,false)
     return 5000-G.hp
    }
    return [c.n,roll(.06),roll(.5)]
   })
   return {counts,order,damage}
  }finally{Math.random=rand}
 })
 expect(result.counts).toEqual([[2,0],[2,1],[0,0]]) // v986 のボスのデッキ
 expect(result.order).toEqual([true,false,true,false,true])
 expect(result.damage.map(d=>d[0])).toEqual(['大地崩壊','迷宮封鎖','終焉の城塞'])
 for(const [name,crit,normal] of result.damage){
  expect(normal).toBeGreaterThan(0)
  expect(crit).toBe(name==='迷宮封鎖'?normal*2:normal)
 }
})

test('Only sleep, freeze and paralysis prevent dodging on both sides',async({page})=>{
 await page.evaluate(()=>{S.ch='war';S.d=0;start()})
 await page.waitForSelector('.fcard')
 await page.evaluate(()=>{G.floor=10;fight(true)})
 await page.waitForFunction(()=>!!B.hand)
 const result=await page.evaluate(()=>{
  clearInterval(IV)
  const rand=Math.random
  function trial(P,status,source='card'){
   G.ch=source==='rogue'?'rogue':'war'
   G.acc=source==='ring'?['dg5']:[]
   Math.random=()=>source==='ring'?.08:source==='rogue'?.2:source==='base'?.01:.5
   B.S={p:nS(),e:nS()}
   B.dgq=0
   const target=P?B.e:G, key=P?'eB':'pB', state=P?B.S.e:B.S.p
   const hp=target.hp=500
   if(status)state[status]=status==='atkdown'?{n:1,v:1}:1
   if(source==='card'||source==='inv')state.evade={p:100,n:3,inv:source==='inv'}
   B[key]=500
   const card={...mk('a1',1,!P)}
   if(source==='miss')card.acc=10
   const log=play(card,P)
   return [target.hp===hp,B[key]<500,!!state.slp,log.includes('目を覚ました'),log.includes('回避した'),!!B.dgq]
  }
  try{
   const states=['slp','frz','para','poison','atkdown',null]
   return {sets:[...['card','base','rogue','ring'].map(src=>states.map(s=>trial(false,s,src))),states.map(s=>trial(true,s))],
    inv:trial(false,'slp','inv'),miss:trial(false,'slp','miss')}
  }finally{Math.random=rand}
 })
 for(const [i,set] of result.sets.entries()){
  // Low rolls used to force natural and ring dodges also force shield-piercing criticals.
  const blocked=i!==1&&i!==3
  expect(set[0]).toEqual([blocked,blocked,false,true,false,false])
  for(const row of set.slice(1,3))expect(row).toEqual([blocked,blocked,false,false,false,false])
  for(const row of set.slice(3))expect(row).toEqual([true,false,false,false,true,i!==4])
 }
 for(const row of [result.inv,result.miss])expect(row).toEqual([true,false,true,false,false,false])
})

test('Sleep ends by the sixth action for both sides',async({page})=>{
 await page.evaluate(()=>{S.ch='war';S.d=0;start()})
 await page.waitForSelector('.fcard')
 await page.evaluate(()=>{G.floor=10;fight(true)})
 await page.waitForFunction(()=>!!B.hand)
 const result=await page.evaluate(()=>{
  clearInterval(IV)
  B.e.hp=B.e.max=100000
  const random=Math.random
  // Number of failed actions before waking when the 30% roll never succeeds.
  const run=(P,prerolled)=>{
   const me=SS(P),card=mk('d1')
   let failed=0
   while(me.slp&&failed<20){
    if(prerolled)me.slpR=sleepRoll(me)
    if(/は寝ている/.test(act(card,P)))failed++
   }
   return failed
  }
  const doze=P=>{B._ccI={p:{},e:{}};applyControl(SS(P),'sleep',10,'')}
  try{
   Math.random=()=>.99
   const out=[]
   for(const [P,pre] of [[true,false],[false,false],[true,true]]){doze(P);out.push(run(P,pre))}
   // Waking early by damage must not shorten the next sleep.
   doze(true)
   for(let i=0;i<3;i++)act(mk('d1'),true)
   SS(true).slp=0
   doze(true);out.push(run(true,false))
   // The regular 30% roll still works.
   doze(true);Math.random=()=>.2;out.push(run(true,false))
   return out
  }finally{Math.random=random}
 })
 expect(result).toEqual([5,5,5,5,0])
})

test('Constant cooldown cuts stop at 0.3s while chance effects and short cards keep theirs',async({page})=>{
 await page.evaluate(()=>{S.ch='rogue';S.d=0;start()})
 await page.waitForSelector('.fcard')
 await page.evaluate(()=>{G.floor=10;fight(true)})
 await page.waitForFunction(()=>!!B.hand)
 const result=await page.evaluate(()=>{
  clearInterval(IV)
  const random=Math.random
  // Returns the shown CT and the wait actually applied by playing the card.
  const use=(ch,ring,id,roll,mq=0)=>{
   G.ch=ch;G.acc=[ring,null,null,null];G.mp=999
   B.e.hp=B.e.max=1e6;G.hp=maxHP()
   B.anim=B.lock=B.over=B.pd=0;B.mq=mq;B.free=0
   B.hand=[id];B.S.p.slp=B.S.p.para=B.S.p.frz=0
   const shown=effCT(mk(id))
   Math.random=()=>roll
   tap(0)
   return [shown,+B.pd.toFixed(2)]
  }
  try{
   return {
    flame:mk('a11').ct,enemyFlame:mk('a11',1,1).ct,
    combo:use('mage','fmg','a11',.99,1),
    zev:use('war','zev','a11',.01),
    stop:use('war','tstop','a3',.01),
    passive:use('rogue',null,'a10',.01),
    zevMagic:['a11','a4','a5'].map(id=>use('rogue',null,id,.99)),
    swift:use('war','tmr','a23',.99),
    fast:[0,1,2,3,4,5].map(n=>{G.spl={sp_r1:n};return mk('sp_r1').ct}),
    transform:mk('tf0').ct
   }
  }finally{Math.random=random}
 })
 expect(result).toEqual({
  flame:.5,enemyFlame:.5,combo:[.3,.3],zev:[.5,0],stop:[3,0],passive:[.8,0],zevMagic:[[.5,.5],[1.5,1.5],[2,2]],
  swift:[0,0],fast:[.5,.4,.3,.2,.1,0],transform:0
 })
})

test('The multiplier badge matches the real power of prayer cards',async({page})=>{
 await page.evaluate(()=>{S.ch='war';S.d=0;start()})
 await page.waitForSelector('.fcard')
 const result=await page.evaluate(async()=>{
  const badge=c=>{const x=+c.fm||1;return x>=10?x/100:x}
  const power=id=>{const c=mk(id);return [c.v,c.mp,badge(c)]}
  // Cards saved by earlier versions keep the multiplier only in the fourth field.
  const saved=['a3','a5','h1','d1'].map(id=>[power(id+'+1+0+158'),power(id+'+1+158')])
  // A real prayer reward, taken through the same screen as the player uses.
  G.floor=45;G.deck=G.deck.slice(0,10)
  G.ppz=[{t:'c',id:'a3'}];G.pn={t:'p'}
  prayOffer()
  await new Promise(r=>setTimeout(r,300))
  const shown=document.querySelector('#rw .cfm')?.textContent
  const before=mk(RWL.r[0]).v
  take(RWL.r[0],0)
  const got=mk(G.deck.find(k=>k.startsWith('a3+')))
  // When both fields exist, the badge follows the one that sets the power.
  const mixed=mk('a3+0+120+158')
  return {saved,shown,badge:'×'+badge(got),power:got.v,before,expected:Math.round(CARDS.a3.v*badge(got)),scaled:badge(got)>1.2,mixed:[mixed.v,badge(mixed)],fid:mixed.fid}
 })
 for(const [before,after] of result.saved)expect(before).toEqual(after)
 expect(result.scaled).toBe(true)
 expect(result.shown).toBe(result.badge)
 expect(result.power).toBe(result.expected)
 expect(result.before).toBe(result.power)
 expect(result.mixed).toEqual([18,1.2])
 expect(result.fid).toBe('a3+0+120+158')
})

test('Defense up, counter and boss passives follow the v967 rules',async({page})=>{
 await page.evaluate(()=>{S.ch='war';S.d=0;start()})
 await page.waitForSelector('.fcard')
 await page.evaluate(()=>{G.floor=10;fight(true)})
 await page.waitForFunction(()=>!!B.hand)
 const r=await page.evaluate(()=>{
  clearInterval(IV)
  const random=Math.random,out={}
  const badge=id=>{const d=document.createElement('div');d.innerHTML=cardH(mk(id),mk(id).v);return d.querySelector('.cfm')?.textContent||''}
  const boss=f=>{G.floor=f;const e=mkEnemy(true,false);B.e=e;B.eB=0;B.pB=0;B.over=B.anim=B.lock=0;B.S={p:nS(),e:nS()};B._ccI={p:{},e:{}};G.hp=G.bonus=9000;G.hp=maxHP();B.weCT=0;return e}
  try{
   Math.random=()=>.99
   out.defup=['du1','du1+3','du2'].map(id=>[mk(id).v,mk(id).ct]);out.badge=[badge('du1+0+158'),badge('c1+0+0+158')]
   out.hp=[80,90,100].map(f=>bossTotHP(f,0,0))
   const lord=boss(100);out.lordForms=[lord.max];for(const k of [1,2])out.lordForms.push(formHP('迷宮の主')[k])
   // Bosses hit at full power, other enemies at 60%.
   const hitCard={...mk('a2',1,1),v:100};out.power=[aV(hitCard,0)];lord.boss=false;out.power.push(aV(hitCard,0));lord.boss=true
   // The lord gains 20% of what it deals, blocked damage included.
   B.pB=30;act({...hitCard},0);out.lordShield=B.eB
   // Counter: damage is stored and returned on the third player turn.
   const turns=id=>{boss(10);B.e.hp=B.e.max=100000;act(mk(id),1);act({...hitCard},0);const seen=[];for(let i=0;i<3;i++){ctrTurn('p');seen.push(100000-B.e.hp)}return seen}
   out.counter=['c1','c1+1','c1+2','c1+3'].map(turns)
   // The enemy's counter uses the same three-action delay.
   boss(10);B.e.hp=B.e.max=100000;act({...mk('c1',1,1)},0);const dealt=B.e.hp;act(mk('a2'),1);const taken=dealt-B.e.hp,hp=G.hp
   out.enemyCounter=[ctrTurn('e'),ctrTurn('e')].map(String).concat(hp-G.hp);B.pB=0;ctrTurn('e');out.enemyCounter.push(hp-G.hp===taken&&taken>0)
   // Thunder beast: 5% for an instant next action, but never for a gravity cast.
   boss(70);B.intent=mk('a2',1,1);const wait=enemyWait();Math.random=()=>.04;const fast=enemyWait();B.intent=gcard(1);const cast=enemyWait()
   out.thunder=[wait>0,fast,cast>0]
   // Ice queen freezes at 5%, the fallen angel keeps 2%.
   const status=f=>{boss(f);Math.random=()=>.03;return enemyImpact({},B.S.p)!==''};out.status=[status(60),status(80)]
   return out
  }finally{Math.random=random}
 })
 expect(r.defup).toEqual([[9,5],[16,5],[18,8]])
 expect(r.badge).toEqual(['×1.58',''])
 expect(r.hp).toEqual([6000,8000,17999])
 expect(r.lordForms).toEqual([3000,5000,9999])
 expect(r.power).toEqual([100,60])
 expect(r.lordShield).toBe(20)
 expect(r.counter).toEqual([[0,0,100],[0,0,130],[0,0,150],[0,0,200]])
 expect(r.enemyCounter).toEqual(['','',0,true])
 expect(r.thunder).toEqual([true,0,true])
 expect(r.status).toEqual([true,false])
})

test('Graziel starts with 30% of HP as shield and adds a fifth of it to single hits',async({page})=>{
 await page.evaluate(()=>{S.ch='gra';S.d=0;start()})
 await page.waitForSelector('.fcard')
 await page.evaluate(()=>{G.floor=10;G.acc=[null,null,null,null];G.hp=maxHP();fight(true)})
 await page.waitForFunction(()=>!!B.hand)
 const result=await page.evaluate(()=>{
  clearInterval(IV)
  const open=B.pB,plain=(B.pB=0,mod(mk('a2'))),multi=mod(mk('a8'))
  B.pB=100
  return [open===Math.floor(maxHP()*.3),mod(mk('a2'))-plain,mod(mk('a8'))-multi]
 })
 expect(result).toEqual([true,20,0])
})
