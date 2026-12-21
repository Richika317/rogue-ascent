import {test,expect} from '@playwright/test'
const root='http://127.0.0.1:8077/',ids=['sp_y1','sp_y2','sp_y3','bt1','bt2','lm1','lm2','bi1','bi2']
for(const lang of ['ja','en','zh','ko']){
 test('all card FX registered and new details in '+lang,async({page},info)=>{
  await page.route('**/*',r=>r.request().url().startsWith(root)?r.continue():r.abort())
  await page.addInitScript(l=>{localStorage.setItem('hyakusou',JSON.stringify({name:'CardTest',share:false,tutDone:1}));localStorage.setItem('mf-locale',l)},lang)
  await page.goto(root+'?lite&nointro');await page.waitForSelector('.ttl .tlogo');await page.waitForSelector('#boot',{state:'hidden'})
  const errors=[];page.on('pageerror',e=>errors.push(e.stack||e.message))
  const r=await page.evaluate(ids=>{
   const all=[...Object.keys(CARDS),...BSPC.map((_,i)=>'bsp'+i),'grv'],missing=all.filter(id=>!CardFX.profiles[id]);
   const cv=document.createElement('canvas');cv.width=cv.height=360;const c=cv.getContext('2d');c.translate(180,180)
   const painted=ids.map(id=>{c.clearRect(-180,-180,360,360);for(const t of [.15,.43,.72])CardFX.frame(c,id,t,true);return c.getImageData(0,0,360,360).data.some(x=>x!==0)})
   S.ch='noct';S.d=0;start();G.spl={sp_y1:5,sp_y2:4,sp_y3:3};
   const lines=Object.fromEntries(ids.map(id=>[id,MFDetails.card(mk(id))]));const names=ids.map(id=>Stage.t(CARDS[id].n));return {count:all.length,missing,painted,lines,names,lang:document.documentElement.lang}
  },ids)
  console.log('CARDS '+lang+' '+JSON.stringify(r));expect(r.missing).toEqual([]);expect(r.painted.every(Boolean)).toBe(true);expect(r.lang).toBe(lang)
  for(const id of ids){expect(r.lines[id]?.length).toBeGreaterThan(1);expect(r.lines[id].join(' ')).not.toMatch(/undefined|NaN/)}
  expect(r.lines.sp_y1.join(' ')).toContain('100%');expect(r.lines.sp_y2.join(' ')).toContain('2.8');expect(r.lines.sp_y3.join(' ')).toMatch(/CT 7/)
  if(lang!=='ja')expect(r.names[0]).not.toBe('ノクト・ドレイン')
  await page.evaluate(()=>CardFX.gallery());for(const id of ids){await page.locator('.gallery select').selectOption(id);await expect(page.locator('.gallery canvas')).toBeVisible();await page.waitForTimeout(120)}
  await page.waitForTimeout(550);await page.screenshot({path:info.outputPath('card-gallery.png')});console.log('CARD_ERRORS '+JSON.stringify(errors))
  expect(errors).toEqual([])
 })
}
