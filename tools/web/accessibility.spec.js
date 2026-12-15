import {test,expect} from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
for (const [width,height] of [[390,844],[844,390]]) {
  test('title '+width, async ({page},info)=>{
    test.setTimeout(180000)
    await page.addInitScript(()=>localStorage.setItem('mf-locale','ja'))
    await page.setViewportSize({width,height})
    await page.route('**/*',r=>new URL(r.request().url()).origin==='http://127.0.0.1:8077'?r.continue():r.abort())
    await page.goto('http://127.0.0.1:8077/?nointro',{waitUntil:'domcontentloaded'})
    await expect(page.getByRole('button',{name:'冒険に出る'})).toBeVisible({timeout:150000})
    const {violations}=await new AxeBuilder({page}).analyze()
    await info.attach('axe',{body:JSON.stringify(violations),contentType:'application/json'})
    expect(violations.filter(v=>v.impact==='critical').map(v=>v.id)).toEqual([])
  })
}
