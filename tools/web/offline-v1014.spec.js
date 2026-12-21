import {test,expect} from '@playwright/test'
test.setTimeout(60000)
const root='http://127.0.0.1:8077/'
test.beforeEach(async({page})=>{
 await page.route('**/*',r=>r.request().url().startsWith(root)?r.continue():r.abort())
 await page.addInitScript(()=>{localStorage.setItem('hyakusou',JSON.stringify({name:'OfflineAudit',share:false,tutDone:1}));localStorage.setItem('mf-locale','ja')})
 await page.goto(root+'?lite&nointro');await page.waitForSelector('.ttl .tlogo');await page.waitForSelector('#boot',{state:'hidden'})
})
test('blocked external history shows a retry instead of loading forever',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.evaluate(()=>onlScr())
 await expect(page.locator('#onlb')).toContainText('履歴を取得できません',{timeout:20000})
 await expect(page.locator('#onlb')).not.toContainText('読み込み中')
 await page.getByRole('button',{name:'再試行',exact:true}).click()
 await expect(page.locator('#onlb')).toContainText('履歴を取得できません',{timeout:20000})
 // Allow the title double-tap guard to expire after retry.
 await page.waitForTimeout(800)
 await page.getByRole('button',{name:'戻る',exact:true}).click()
 await expect(page.locator('.ttl .tlogo')).toBeVisible()
 expect(errors).toEqual([])
})
test('successful retry and partial failures do not show false loading; late callbacks ignored',async({page})=>{
 await page.evaluate(()=>{window.onCallbacks={};ON.db={collection:key=>{const col={orderBy:()=>col,limit:()=>col,onSnapshot:(ok,err)=>{onCallbacks[key]={ok,err};return()=>{}}};return col}};ON.init=Promise.resolve(ON.db);return onlScr()})
 await page.evaluate(()=>onCallbacks.runs.err({code:'blocked'}))
 await expect(page.locator('#onlb')).not.toContainText('読み込み中')
 await page.evaluate(()=>{window.oldRuns=onCallbacks.runs;return onlScr()})
 await page.evaluate(()=>{onCallbacks.runs.ok({docs:[]});onCallbacks.likes.err({code:'blocked'});oldRuns.err({code:'stale'})})
 await expect(page.locator('#onlb')).toContainText('一部の情報を取得できません。')
 await expect(page.locator('#onlb')).not.toContainText('履歴を取得できません。')
 await expect(page.locator('#onlb')).not.toContainText('読み込み中')
 await page.evaluate(()=>onCallbacks.likes.ok({docs:[]}))
 await expect(page.locator('#onlb')).not.toContainText('一部の情報を取得できません。')
 await expect(page.locator('#onlb')).toContainText('まだ記録がありません')
})

for(const lang of ['en','zh','ko']) test('archived patch summaries '+lang,async({page})=>{
 const root='http://127.0.0.1:8077/'
 await page.route('**/*',r=>r.request().url().startsWith(root)?r.continue():r.abort())
 await page.addInitScript(l=>localStorage.setItem('mf-locale',l),lang)
 await page.goto(root+'?lite&nointro')
 await page.waitForSelector('.ttl .tlogo')
 const result=await page.evaluate(()=>({lang:document.documentElement.lang,count:PN.length,missing:PN.filter(x=>!window.MFPatch(x)?.every(t=>t?.trim())).map(x=>x[0])}))
 expect(result.lang).toBe(lang)
 expect(result.count).toBeGreaterThanOrEqual(150)
 expect(result.missing).toEqual([])
})