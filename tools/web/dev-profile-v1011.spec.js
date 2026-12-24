import {test,expect} from '@playwright/test'
const root='http://127.0.0.1:8077/'
async function prep(page){
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',r=>r.request().url().startsWith(root)?r.continue():r.abort())
 await page.addInitScript(()=>{window.rawStorage=window.localStorage;for(const p of ['','mf-dev:']){const k=p+'hyakusou';if(!rawStorage.getItem(k))rawStorage.setItem(k,JSON.stringify({name:'Test',stones:17,share:false,tutDone:1}));rawStorage.setItem(p+'mf-locale','ja')}})
 return errors
}
async function boot(page,dev=false){
 await page.goto(root+'?lite&nointro'+(dev?'&dev=1':''),{waitUntil:'domcontentloaded'})
 await page.waitForSelector('.ttl .tlogo');await page.waitForSelector('#boot',{state:'hidden'});await page.waitForTimeout(500)
}
test('normal Web only links to the developer profile and allows no debug mutation',async({page})=>{
 const e=await prep(page);await boot(page)
 await expect(page.locator('.dbgv')).toBeVisible();expect(await page.locator('.dbgX').count()).toBe(0)
 const r=await page.evaluate(()=>{const s=SV.stones,c=SV.ch.length;dbgDo('st');dbgDo('all');dbg('sm');dsmSet('hp',0,-1);simSetup();return {dev:!!MF_DEV,unchanged:SV.stones===s&&SV.ch.length===c,modal:!!document.querySelector('#simset'),title:!!document.querySelector('.ttl')}})
 console.log('NORMAL '+JSON.stringify(r));expect(r).toEqual({dev:false,unchanged:true,modal:false,title:true});expect(e).toEqual([])
})
test('developer grants and adventure are isolated, persisted, and offline',async({page})=>{
 test.setTimeout(90000);const e=await prep(page);await boot(page)
 await page.evaluate(()=>{S.ch='war';S.d=0;start();persist();showTitle()})
 const normal=await page.evaluate(()=>({sv:rawStorage.getItem('hyakusou'),run:rawStorage.getItem('hyakusou_run'),stones:SV.stones}))
 await boot(page,true);await expect(page.locator('.dbgv')).toBeVisible()
 const d=await page.evaluate(async()=>{const before=SV.stones;dbgDo('st');dbgDo('all');const count=SV.ch.length;S.ch='noct';S.d=0;start();persist();const raw=rawStorage.getItem('mf-dev:hyakusou_run');return{dev:MF_DEV,stones:SV.stones,before,count,chars:Object.keys(CH).length,ext:window.EXT_URL,gcid:window.GCID,db:await onInit(),normalSV:rawStorage.getItem('hyakusou'),normalRun:rawStorage.getItem('hyakusou_run'),raw:!!raw}})
 expect(d.dev).toBe(true);expect(d.stones-d.before).toBe(1000);expect(d.count).toBe(d.chars);expect(d.normalSV).toBe(normal.sv);expect(d.normalRun).toBe(normal.run);expect(d.raw).toBe(true);expect(d.ext).toBe('');expect(d.gcid).toBe('');expect(d.db).toBe(null)
 console.log('DEVELOPER '+JSON.stringify({stones:d.stones,count:d.count,isolated:true,offline:true}))
 await boot(page,true);expect(await page.evaluate(()=>SV.stones)).toBe(d.stones)
 await boot(page);expect(await page.evaluate(()=>SV.stones)).toBe(normal.stones);await page.waitForTimeout(600);await page.click('.dbgv');await page.waitForURL(/dev=1/);await expect(page.locator('.dbgX')).toBeVisible();expect(e).toEqual([])
})
for(const [platform,edition] of [['steam',''],['android',''],['ios',''],['web','trial']]){
 test('developer mode unavailable on '+platform+' '+edition,async({page})=>{
  await prep(page);await page.route('**/config.js',async r=>{const resp=await r.fetch();await r.fulfill({response:resp,body:(await resp.text())+';window.PLATFORM='+JSON.stringify(platform)+';window.EDITION='+JSON.stringify(edition)})});await boot(page,true)
  expect(await page.evaluate(()=>!!MF_DEV)).toBe(false);expect(await page.locator('.dbgv').count()).toBe(0)
 })
}
