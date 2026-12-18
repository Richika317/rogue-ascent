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

test('Final form victory is required for personal history and public rankings', async({page})=>{
 const r=await page.evaluate(()=>{
  SV.share=false;SV.hist=[];SV.stat={}
  S.ch='war';S.d=8;start()
  const maze=G.d;G.floor=100;fight(true);clearInterval(IV)
  const e=B.e
  const arrival=mkHistObj(true,1).win
  recHist(1)
  const premature=SV.hist.length
  e.fi=e.forms.length-1;e.hp=0
  win()
  const winRow=SV.hist[0]
  const row={ch:'war',f:100,win:1,chp:20,t:1000000}
  const bad=[{win:'0'},{win:'false'},{f:99},{kn:'迷宮の主'},{kc:'攻撃'},{chp:0},{finalCleared:false}]
  const invalid=bad.map(q=>onlRow({...row,...q},0,{}).includes('CLEAR'))
  const numeric=onlRow({...row,win:'1'},0,{}).includes('CLEAR')
  const t=ST()
  return {maze,arrival,premature,result:[winRow.win,winRow.f,winRow.finalCleared],invalid,numeric,count:[t.cr.war,t.cw.war]}
 })
 expect(r).toEqual({maze:0,arrival:0,premature:0,result:[1,100,true],invalid:Array(7).fill(false),numeric:true,count:[1,1]})
})
test('Losing on floor 100 records 99. Replays, tests and autoplay cannot post',async({page})=>{
 const x=await page.evaluate(()=>{
  SV.share=true;SV.name='Tester';SV.hist=[];SV.stat={}
  const sent=[];onPost=r=>sent.push(r.win)
  S.ch='war';start();G.floor=100;G.hp=0;G.kill={e:'迷宮の主',c:'ワールドエンド'}
  for(const tag of ['sim','auto','dbgs']){G[tag]=1;recHist(0);delete G[tag]}
  window.RPV=true;recHist(0);window.RPV=false
  AI.on=1;recHist(0);AI.on=0
  const before=SV.hist.length
  recHist(0);recHist(0)
  const row=SV.hist[0]
  return {before,sent,after:SV.hist.length,win:row.win,f:row.f,attempt:ST().cr.war}
 })
 expect(x).toEqual({before:0,sent:[0],after:1,win:0,f:99,attempt:1})
})
test('Contradictory old wins are repaired once, keeping favorites and older totals',async({page})=>{
 const r=await page.evaluate(()=>{
  SV.hist=[{ch:'war',win:1,f:100,chp:0,fav:1,kn:'迷宮の主'},{ch:'war',f:100,chp:1,win:1}]
  SV.saved=[{ch:'war',f:15,win:'0'}]
  SV.stat={crI:1,cr:{war:125},cw:{war:60},cf:{war:9100}}
  repairRunHistory();repairRunHistory()
  return [SV.hist.map(x=>[x.win,x.f,x.fav||0]),SV.saved[0].win,ST().cr.war,ST().cw.war,ST().cf.war]
 })
 expect(r).toEqual([[[0,99,1],[1,100,0]],0,125,59,9099])
})
test('Poison breaks the borrowed form before resurrection. A normal slime still takes lethal poison',async({page})=>{
 await page.evaluate(()=>{SV.ch=Object.keys(CH);S.ch='slime';start()})
 await page.waitForSelector('.fcard')
 const r=await page.evaluate(()=>{
  G.floor=21;G.loc=LOCS[0];G.spe='tf0';G.spl={tf0:0};G.acc=['soul',null,null,null];fight(0,0);clearInterval(IV)
  const deck=[...G.deck],results=[]
  for(const status of ['normal','para','slp']){
   tfStart(0);G.hp=1;G.mp=0;B.S.p=nS();B.S.p.poison=1000
   if(status!=='normal')B.S.p[status]=2
   act(mk('d1'),1)
   results.push([!!G.tf,G.hp===maxHP(),G.mp===maxMP(),B.tfLock,G.acc[0],G.deck.join()==deck.join()])
   B.tfLock=0
  }
  G.hp=1;B.S.p=nS();B.S.p.poison=3;poisonTick(true)
  return [results,G.hp]
 })
 expect(r).toEqual([Array(3).fill([false,true,true,3,'soul',true]),0])
})
test('All status necklaces halve the actual clamped chance including vulnerabilities',async({page})=>{
 const errors=await page.evaluate(()=>{
  S.ch='war';start();G.floor=80;fight(true);clearInterval(IV)
  const old=Math.random,errors=[]
  try{
   for(const ch of Object.keys(CH))for(const [key,,t]of RSL)for(const p of [2,25,60,100]){
    G.ch=ch;G.acc=[];const card={t,p,nb:p===2}
    const raw=shownChance(card,false)
    for(const id of Object.keys(ACC).filter(k=>k.startsWith('nr_'))){
     G.acc=[null,id]
     const expected=id.slice(3).includes(key)?raw/2:raw
     const shown=shownChance(card,false)
     Math.random=()=>expected/100
     if(shown!==expected||stRoll(card,0))errors.push({id,ch,t,p,shown,expected})
     if(expected>0){Math.random=()=>(expected-.01)/100;if(!stRoll(card,0))errors.push({id,ch,t,p})}
    }
   }
  }finally{Math.random=old}
  return errors.slice(0,4)
 })
 expect(errors).toEqual([])
})

test('Localized profiles, notes, history, and the single labyrinth work in both orientations',async({page})=>{
 for(const locale of ['en','zh','ko']){
  await page.evaluate(l=>Stage.save('locale',l),locale)
  await page.reload({waitUntil:'domcontentloaded'})
  await page.waitForSelector('.ttl')
  for(const [width,height] of [[390,844],[844,390]]){
   await page.setViewportSize({width,height})
   const output=await page.evaluate(()=>{
    SV.share=false;SV.ch=Object.keys(CH)
    const strings=[]
    function grab(){strings.push(document.getElementById('app').innerText)}
    const missing=Object.keys(CH).filter(k=>!window.MFProfile(k)?.[2])
    const versions=PN.filter(row=>!window.MFPatch(row)?.length).map(row=>row[0])
    LB.ch='val';lib('ch');grab()
    stoneShop('ac');grab()
    EL.t=7;enemyList();grab()
    const selector=!!document.querySelector('#app select[onchange*="EL.d"]')
    SV.hist=[{ch:'war',f:100,t:1000,lv:45,win:1,chp:0,kn:'迷宮の主'},
     {ch:'mage',f:100,t:2000,lv:40,win:1,chp:1}]
    SV.stat={};histScr();grab()
    const wins=document.querySelector('.hstl').innerText.match(/CLEAR/g)?.length
    return {strings:strings.filter(x=>/[ぁ-ゟァ-ヺ]/.test(x)).map(x=>x.match(/.{0,12}[ぁ-ゟァ-ヺ].{0,12}/)?.[0]),missing,versions,selector,wins}
   })
   expect(output).toEqual({strings:[],missing:[],versions:[],selector:false,wins:1})
  }
 }
})

test('Changing speed retimes already visible HP shards, trail and cards before the next paint',async({page})=>{
 await page.evaluate(()=>{S.ch='war';start()})
 await page.waitForSelector('.fcard')
 await page.evaluate(()=>{G.floor=10;fight(true)})
 await page.waitForSelector('.arena')
 const frames=await page.evaluate(()=>{
  clearInterval(IV);B.anim=B.lock=B.wt=0
  SV.spd=1;Stage.syncSpeed();bt()
  B.hand=['a5','a1','a8','d1','d2']
  B.e.hp-=30;bt()
  const read=selectors=>selectors.map(selector=>
   [...document.querySelectorAll(selector)].flatMap(el=>el.getAnimations().filter(a=>!a.animationName)))
  const rates=groups=>[1,4,8,2,1].map(rate=>{
   SV.spd=rate;Stage.syncSpeed()
   return groups.map(group=>[...new Set(group.map(a=>a.playbackRate))])
  })
  const first=rates(read(['.gaugeBreak i','.hpTrail','.portraitBack']))
  HandFX.discard(1)
  return [first,rates(read(['[data-exit]']))]
 })
 expect(frames).toEqual([3,1].map(n=>[1,4,8,2,1].map(rate=>Array(n).fill([rate]))))
})
test('Old labyrinth indices never change enemy decks, HP or rewards',async({page})=>{
 const different=await page.evaluate(()=>{
  S.ch='war';start()
  const library=d=>JSON.stringify([
   ...BOSS.map(([name],i)=>eSt(d,10*(i+1),0,true,name)),
   ...MINI.map(enemy=>eStM(d,25,enemy)),
   ...LOCS.map((loc,i)=>eSt(d,14,i,false,loc.en[0][0]))
  ])
  const current=library(0)
  return [1,2,5].filter(d=>current!==library(d))
 })
 expect(different).toEqual([])
})
