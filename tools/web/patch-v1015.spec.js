import {test,expect} from '@playwright/test'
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