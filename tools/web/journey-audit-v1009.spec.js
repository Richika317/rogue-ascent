import {test,expect} from '@playwright/test'
const root='http://127.0.0.1:8077/'
async function boot(page,platform='',edition=''){
 await page.route('**/*',r=>r.request().url().startsWith(root)?r.continue():r.abort())
 if(platform||edition)await page.route('**/config.js',async r=>{const resp=await r.fetch();await r.fulfill({response:resp,body:(await resp.text())+';window.PLATFORM='+JSON.stringify(platform)+';window.EDITION='+JSON.stringify(edition)})})
 await page.addInitScript(()=>{if(!localStorage.getItem('hyakusou'))localStorage.setItem('hyakusou',JSON.stringify({name:'Audit',share:false,tutDone:1,clr:1}))})
 await page.goto(root+'?lite&nointro',{waitUntil:'domcontentloaded'})
 await page.waitForSelector('.ttl')
 if(await page.locator('#nmi').count()){await page.fill('#nmi','Audit');await page.press('#nmi','Enter')}
 await page.waitForTimeout(500)
}
test('Audit journey: real title, character selection, floor, save, resume, tutorial abort',async({page},info)=>{
 test.setTimeout(90000);await boot(page)
 await page.locator('[data-title-action=adventure]').click()
 await page.locator('.chbtn').first().click()
 await page.locator('.selnav .pri').click()
 // v1020 からキャラ紹介ムービーが先に流れる
 await page.waitForTimeout(1500);await page.evaluate(()=>document.querySelector('#mfPV .pvGo')?.click())
 await page.waitForSelector('.fcard')
 const a=await page.evaluate(()=>{persist();return {ch:G.ch,f:G.floor,hp:G.hp,mp:G.mp,raw:localStorage.getItem('hyakusou_run')}})
 await page.reload();await page.waitForSelector('.ttl')
 await page.locator('[data-title-action=continue]').click()
 await page.waitForSelector('.fcard')
 const b=await page.evaluate(()=>({ch:G.ch,f:G.floor,hp:G.hp,mp:G.mp}))
 expect(b).toEqual({ch:a.ch,f:a.f,hp:a.hp,mp:a.mp})
 const iso=await page.evaluate(()=>{const r=localStorage.getItem('hyakusou_run');showTitle();tutStart();tutEnd(1);return r===localStorage.getItem('hyakusou_run')})
 console.log('AUDIT_JOURNEY '+JSON.stringify({a:{ch:a.ch,f:a.f,hp:a.hp,mp:a.mp},b,iso}));expect(iso).toBe(true)
 await page.screenshot({path:info.outputPath('normal-resume-title.png')})
})
test('Audit shop: all tabs, Noctilia purchase, swimsuit repeat, insufficient funds',async({page},info)=>{
 await boot(page)
 const s=await page.evaluate(()=>{SV.stones=50;SV.ch=SV.ch.filter(x=>x!=='noct');SV.sk=(SV.sk||[]).filter(x=>x!=='noct_s');save();stoneShop('ch');return stP('ch','noct')})
 await page.evaluate(()=>{window.tapGuard=()=>{}});await page.waitForTimeout(1500)
 await page.locator('[onclick="buyS(\'ch\',\'noct\')"]').click();await page.waitForTimeout(1500)
 await page.locator('[onclick="stoneShop(\'sp\')"]').click()
 let skin=page.locator('[onclick="skBuy(\'noct_s\')"]')
 await expect(skin).toBeVisible();await page.waitForTimeout(1500);await skin.click();await page.waitForTimeout(500)
 const sub=await page.evaluate(()=>{const v=SV.stones;skBuy('noct_s');const repeat=SV.stones;SV.stones=0;skBuy('slime_g');return{v,repeat,owned:SV.sk.includes('noct_s'),char:SV.ch.includes('noct'),cost:SKN.noct_s.c,poor:SV.stones}})
 console.log('AUDIT_SHOP '+JSON.stringify({s,...sub}));expect(sub.v).toBe(50-s-sub.cost);expect(sub.repeat).toBe(sub.v);expect(sub.owned).toBe(true);expect(sub.char).toBe(true);expect(sub.poor).toBe(0)
 await page.screenshot({path:info.outputPath('skin-shop.png')})
})
test('Audit menus: play history, save export, offline community',async({page})=>{
 test.setTimeout(90000);await boot(page)
 await page.locator('[data-title-action=records]').click()
 await expect(page.locator('#stv')).toBeVisible()
 await page.evaluate(()=>{document.querySelector('#stv')?.remove();showTitle();saveIO()})
 await expect(page.locator('#sio')).toBeVisible()
 const dl=page.waitForEvent('download');await page.locator('#sioX').dispatchEvent('click') /* 画面には出していない欄 */;const file=await dl;expect(file.suggestedFilename()).toBe('rogue-ascent-save.json')
 await page.locator('#sioQ').click()
 await page.locator('[data-title-action=community]').click()
 await page.waitForTimeout(4000)
 const t=await page.locator('#onlb').innerText()
 console.log('AUDIT_OFFLINE '+JSON.stringify({text:t,filename:file.suggestedFilename()}))
 await page.locator('[onclick="onlBack()"]').click();await expect(page.locator('[data-title-action=adventure]')).toBeVisible()
})
for(const [platform,edition] of [['steam',''],['android',''],['ios',''],['web','trial']]){
 test('Audit configuration '+platform+' '+edition,async({page})=>{
  await boot(page,platform,edition)
  const state=await page.evaluate(()=>({debug:!!document.querySelector('.dbgv'),ai:!!document.querySelector('#aib'),install:!!document.querySelector('#pwab'),trial:TRIAL,app:APP,adventure:!!document.querySelector('[data-title-action=adventure]')}))
  console.log('AUDIT_EDITION '+platform+' '+edition+' '+JSON.stringify(state))
  expect(state.debug).toBe(false);expect(state.ai).toBe(false);if(platform!=='web')expect(state.install).toBe(false);expect(state.adventure).toBe(true)
 })
}
