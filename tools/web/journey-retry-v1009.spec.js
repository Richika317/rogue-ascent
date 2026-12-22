import {test,expect} from '@playwright/test'
const root='http://127.0.0.1:8077/'
async function boot(page,platform='',edition=''){
 await page.route('**/*',r=>(r.request().url().startsWith(root)||r.request().url().startsWith('blob:')||r.request().url().startsWith('data:'))?r.continue():r.abort())
 if(platform||edition)await page.route('**/config.js',async r=>{const resp=await r.fetch();await r.fulfill({response:resp,body:(await resp.text())+';window.PLATFORM='+JSON.stringify(platform)+';window.EDITION='+JSON.stringify(edition)})})
 await page.addInitScript(()=>{if(!localStorage.getItem('hyakusou'))localStorage.setItem('hyakusou',JSON.stringify({name:'Audit',share:false,tutDone:1,clr:1}))})
 await page.goto(root+'?lite&nointro',{waitUntil:'domcontentloaded'})
 await page.waitForSelector('.ttl')
 if(await page.locator('#nmi').count()){await page.fill('#nmi','Audit');await page.press('#nmi','Enter')}
 await page.waitForTimeout(500)
}

test('shop delayed genuine clicks',async({page},info)=>{
 await boot(page);await page.evaluate(()=>{SV.stones=50;SV.ch=SV.ch.filter(x=>x!=='noct');SV.sk=(SV.sk||[]).filter(x=>x!=='noct_s');save();stoneShop('ch')})
 await page.waitForTimeout(1500)
 await page.locator('[onclick="buyS(\'ch\',\'noct\')"]').click()
 await page.waitForTimeout(1500)
 expect(await page.evaluate(()=>SV.stones)).toBe(35)
 await page.locator('[onclick="stoneShop(\'sp\')"]').click()
 await page.waitForTimeout(1500)
 await page.locator('[onclick="skBuy(\'noct_s\')"]').click()
 await page.waitForTimeout(1500)
 const s=await page.evaluate(()=>{const before=SV.stones,owned=skOwn('noct_s');skBuy('noct_s');const after=SV.stones;SV.stones=0;skBuy('slime_g');return{before,after,owned,poor:SV.stones}})
 console.log('RETRY_SHOP '+JSON.stringify(s));await page.screenshot({path:info.outputPath('shop.png')});expect(s).toEqual({before:25,after:25,owned:true,poor:0})
})
test('backup genuine click and invalid input',async({page},info)=>{
 await boot(page);await page.evaluate(()=>saveIO());await page.waitForTimeout(1500)
 const p=page.waitForEvent('download',{timeout:8000}).catch(()=>null);await page.locator('#sioX').dispatchEvent('click');const d=await p;
 const msg=await page.locator('#sioM').innerText();console.log('RETRY_BACKUP '+JSON.stringify({msg,name:d?.suggestedFilename(),build:await page.evaluate(()=>{try{return Object.keys(JSON.parse(sioBuild()).data)}catch(e){return String(e)}})}))
 await page.screenshot({path:info.outputPath('backup.png')})
 expect(d?.suggestedFilename()).toBe('rogue-ascent-save.json')
 const fs=await import('node:fs/promises');const obj=JSON.parse(await fs.readFile(await d.path(),'utf8'));expect(obj.app).toBe('rogue-ascent');expect(typeof obj.data.hyakusou).toBe('string')
 await page.evaluate(()=>{sioT.value='not-json'});await page.waitForTimeout(1500);await page.locator('#sioI').dispatchEvent('click');expect(await page.locator('#sioM').textContent()).toMatch(/形式|Different types/)
})
test('offline community returns to title',async({page},info)=>{
 await boot(page);await page.waitForTimeout(1500);await page.locator('[data-title-action=community]').click();await page.waitForTimeout(6000)
 const txt=await page.locator('#onlb').innerText();console.log('RETRY_OFFLINE '+JSON.stringify(txt));await page.screenshot({path:info.outputPath('community.png')});expect(txt).not.toContain('読み込み中')
 await page.locator('[onclick="onlBack()"]').click();await expect(page.locator('[data-title-action=adventure]')).toBeVisible()
})
