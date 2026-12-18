import {test,expect} from '@playwright/test'

test.use({viewport:{width:375,height:667},hasTouch:true,isMobile:true,locale:'ja-JP'})
test.beforeEach(async({page})=>{
 test.setTimeout(100000)
 await page.route('https://**',r=>r.abort())
 await page.goto('http://127.0.0.1:8077/?nointro',{waitUntil:'domcontentloaded'})
 await page.waitForSelector('.ttl')
 await page.waitForTimeout(750)
 if(await page.locator('#nmi').count()){
  await page.fill('#nmi','Test')
  await page.press('#nmi','Enter')
 }
 await page.waitForTimeout(500)
})
const begin=(page,key)=>page.evaluate(k=>{
 S.ch='war';S.d=0;start();G.floor=19;G.hp=20
 G.opts=[{k,loc:LOCS[0]}];G.opts.forEach(preRoll);choose(0)
},key)

test('Hammering to skip the inn does not press the button that appears',async({page})=>{
 await begin(page,'i')
 await page.waitForSelector('.innFilm')
 // Find where the button will be, then hammer exactly there.
 const at=await page.evaluate(()=>{const o=document.querySelector('#app').getBoundingClientRect();return{x:o.width/2,y:o.height/2}})
 await page.touchscreen.tap(at.x,at.y)
 const next=page.locator('[data-inn] button').first()
 await expect(next).toBeVisible()
 const b=await next.boundingBox()
 for(let i=0;i<6;i++){await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);await page.waitForTimeout(110)}
 expect(await page.evaluate(()=>mode)).toBe('inn')
 await expect(next).toBeVisible()
 // After a short pause the button works normally.
 await page.waitForTimeout(700)
 await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2)
 await expect.poll(()=>page.evaluate(()=>!document.querySelector('[data-inn]'))).toBe(true)
})
test('A scene that changes during a burst of taps pauses input, a single tap does not',async({page})=>{
 await page.evaluate(()=>{
  const o=document.createElement('div');o.id='probe';o.textContent='x'
  o.style.cssText='position:fixed;left:0;top:0;width:100px;height:100px;z-index:2147483647'
  window.hits=0;o.addEventListener('pointerdown',()=>{window.hits++});document.body.append(o)
 })
 const tap=()=>page.touchscreen.tap(50,50)
 await tap();await page.evaluate(()=>setMode('none'));await tap()
 expect(await page.evaluate(()=>hits)).toBe(2)
 await page.waitForTimeout(1300)
 await tap();await tap();await tap()
 await page.evaluate(()=>setMode('field'))
 const before=await page.evaluate(()=>hits)
 await tap();await tap()
 expect(await page.evaluate(()=>hits)).toBe(before)
 await page.waitForTimeout(700);await tap()
 expect(await page.evaluate(()=>hits)).toBe(before+1)
})
test('Sound is rebuilt on the first tap after the OS interrupted it',async({page})=>{
 await page.touchscreen.tap(5,5)
 await expect.poll(()=>page.evaluate(()=>!!(AC&&AC.state==='running'&&FS)),{timeout:20000}).toBe(true)
 // A normal, healthy return keeps the same context and music.
 const kept=await page.evaluate(()=>{const c=AC,s=FS;SoundReturn.leave();SoundReturn.back();SoundReturn.revive();return c===AC&&s===FS})
 expect(kept).toBe(true)
 await page.evaluate(()=>{
  window.oldAC=AC;window.oldFS=FS;SoundReturn.leave()
  Object.defineProperty(AC,'state',{get:()=>'interrupted'});SoundReturn.back()
 })
 expect(await page.evaluate(()=>SoundReturn.state().broken)).toBe(true)
 await page.touchscreen.tap(5,5)
 await expect.poll(()=>page.evaluate(()=>AC!==oldAC&&AC.state==='running'&&!!FS&&FS!==oldFS&&FS.context===AC)).toBe(true)
})
test('ac resumes an interrupted context',async({page})=>{
 const n=await page.evaluate(()=>{
  ac();let n=0;Object.defineProperty(AC,'state',{get:()=>'interrupted'});AC.resume=()=>{n++;return Promise.resolve()}
  ac();return n
 })
 expect(n).toBe(1)
})
for(const size of [{width:375,height:667},{width:844,height:390}])test('Shop portraits stay centred in '+size.width,async({page})=>{
 await page.setViewportSize(size)
 await begin(page,'s')
 await page.waitForSelector('.shopown .sown')
 await page.waitForTimeout(900)
 const r=await page.evaluate(()=>[...document.querySelectorAll('.shopown .sown')].map(i=>{
  const a=i.getBoundingClientRect(),b=i.closest('.shopown').getBoundingClientRect()
  return {shift:Math.abs(a.x+a.width/2-b.x-b.width/2),t:getComputedStyle(i).transform}
 }))
 expect(r.length).toBe(2)
 for(const x of r){expect(x.shift).toBeLessThan(2);expect(x.t).toBe('none')}
})
