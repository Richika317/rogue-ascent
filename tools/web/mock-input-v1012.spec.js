import {test,expect} from '@playwright/test'
const root='http://127.0.0.1:8077/'
test.beforeEach(async({page})=>{
 await page.route('**/*',r=>r.request().url().startsWith(root)?r.continue():r.abort())
 await page.addInitScript(()=>localStorage.setItem('mf-dev:hyakusou',JSON.stringify({name:'MockTest',share:false,tutDone:1})))
 await page.goto(root+'?lite&nointro&dev=1')
 await page.waitForSelector('.ttl .tlogo');await page.waitForSelector('#boot',{state:'hidden'})
 await page.evaluate(()=>{dbg('sm');dsmSet('ch',0,'noct')})
})
test('legacy zero auto, finite bounded integers, explicit zero MP',async({page})=>{
 const d=await page.evaluate(()=>{SV.dbgsm={ch:'noct',hp:0,mp:0,lv:2.9,deck:{a7:{n:1.5,e:4.8},bogus:{n:500}},spl:7};let c=dsmCfg();const old={hp:c.hp,mp:c.mp,lv:c.lv,count:c.deck.a7.n,enh:c.deck.a7.e,spl:c.spl,bogus:'bogus'in c.deck};dsmSet('hp',0,-20);dsmSet('mp',0,-5);dsmDk('a7','n',999);dsmSet('lv',0,900);c=dsmCfg();const clamped={hp:c.hp,mp:c.mp,lv:c.lv,count:c.deck.a7.n};dsmSet('hp',0,'Infinity');dsmSet('mp',0,'');c=dsmCfg();return {old,clamped,auto:{hp:c.hp,mp:c.mp}}})
 console.log('MOCK_INPUT '+JSON.stringify(d))
 expect(d.old).toEqual({hp:null,mp:null,lv:2,count:1,enh:3,spl:5,bogus:false})
 expect(d.clamped).toEqual({hp:1,mp:0,lv:200,count:20})
 expect(d.auto).toEqual({hp:null,mp:null})
})
for(const view of [{width:1280,height:720},{width:390,height:844}]){
 test('input and custom battle '+view.width,async({page},info)=>{
  await page.setViewportSize(view);let errors=[];page.on('pageerror',e=>errors.push(e.message))
  const hp=page.locator('input[onchange*="dsmSet(\'hp\'"]'),mp=page.locator('input[onchange*="dsmSet(\'mp\'"]')
  await hp.fill('-31');await hp.press('Tab');await expect(hp).toHaveValue('1')
  await mp.fill('0');await mp.press('Tab');await expect(mp).toHaveValue('0')
  const d=await page.evaluate(()=>{dsmSet('lv',0,1);dsmClr();dsmDk('a7','n',1.5);dsmDk('a7','e',2.7);const c=dsmCfg();return {hp:c.hp,mp:c.mp,n:c.deck.a7.n,e:c.deck.a7.e}})
  expect(d).toEqual({hp:1,mp:0,n:1,e:2})
  await page.screenshot({path:info.outputPath('inputs.png')})
  await page.evaluate(()=>dsmFight(1));await page.waitForFunction(()=>!!G&&!!B&&B.e&&G.dbgs===1&&mode==='boss')
  const result=await page.evaluate(()=>({hp:G.hp,maxHP:maxHP(),mp:G.mp,maxMP:maxMP(),deck:G.deck.slice(),bar:gg('mp',G.mp,maxMP()),floor:G.floor}))
  console.log('MOCK_BATTLE '+JSON.stringify({...result,bar:undefined}))
  expect(result.hp).toBe(1);expect(result.maxHP).toBe(1);expect(result.mp).toBe(0);expect(result.maxMP).toBe(0);expect(result.deck).toEqual(['a7+2']);expect(result.bar).not.toMatch(/NaN|Infinity/);expect(errors).toEqual([])
  await page.screenshot({path:info.outputPath('battle.png')})
 })
}
test('zero deck and invalid boss rejected; HP accessory modifier honors custom maximum',async({page})=>{
 const d=await page.evaluate(()=>{dsmClr();dsmFight(1);const empty=DBG.msg;dsmDk('a7','n',1);dsmFight(0);const invalid=DBG.msg;const c=dsmCfg();c.acc[ACC.bsk.k==='r'?0:1]='bsk';dsmSet('hp',0,99);dsmSet('mp',0,50);dsmFight(1);return {empty,invalid,hp:maxHP(),mp:maxMP()}})
 expect(d.empty).toContain('0枚');expect(d.invalid).toContain('無効');expect(d.hp).toBe(99);expect(d.mp).toBe(50)
})
