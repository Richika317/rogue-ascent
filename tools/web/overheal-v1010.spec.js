import {test,expect} from '@playwright/test'
import fs from 'node:fs/promises'
import path from 'node:path'
const root='http://127.0.0.1:8077/'
const legacy=process.env.OVERHEAL_BASELINE?await fs.readFile(process.env.OVERHEAL_BASELINE,'utf8'):null
const out=process.env.OVERHEAL_SCREENSHOTS
const desktop={width:1280,height:720},portrait={width:390,height:844}
async function open(browser,viewport,raw,old=false){
 const context=await browser.newContext({viewport,locale:'ja-JP',serviceWorkers:'block'})
 const page=await context.newPage()
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',r=>{const u=new URL(r.request().url());if(!r.request().url().startsWith(root))return r.abort();if(old&&(u.pathname==='/'||u.pathname==='/index.html'))return r.fulfill({contentType:'text/html; charset=utf-8',body:legacy});return r.continue()})
 await page.addInitScript(raw=>{if(!localStorage.getItem('hyakusou'))localStorage.setItem('hyakusou',JSON.stringify({name:'検証用',share:false,tutDone:1}));localStorage.setItem('mf-locale','ja');if(raw&&!localStorage.getItem('hyakusou_run'))localStorage.setItem('hyakusou_run',raw)},raw)
 await page.goto(root+'?lite&nointro',{waitUntil:'domcontentloaded'})
 await page.waitForSelector('.ttl .tlogo',{timeout:45000});await page.waitForSelector('#boot',{state:'hidden',timeout:45000});await page.waitForTimeout(900)
 return {context,page,errors}
}
async function snapshot(browser,ch,battle,amount=20){
 const {context,page}=await open(browser,desktop,null)
 try{
  await page.evaluate(k=>{S.ch=k;S.d=0;start()},ch)
  if(battle){
   await page.evaluate(()=>{G.lock=0;choose(G.opts.findIndex(x=>x.k==='x'))})
   await page.waitForFunction(()=>B&&B.e&&B.hand&&B.hand.length,{},{timeout:30000})
   await page.waitForTimeout(900)
  }
  return await page.evaluate(({ch,battle,amount})=>{
   if(battle){clearInterval(IV);B.anim=0;B.lock=0}
   G.hp=maxHP();G.mp=maxMP();
   // Real heal/absorption handlers for legal extra HP, forced values only for cap tests.
   if(battle&&ch==='noct'&&amount===20)absGive(amount);
   else if(battle&&ch==='priest'&&amount===20)hl(true,40);
   else G.hp=maxHP()+amount;
   if(battle){bt();if(amount!==20||ch==='war')G.hp=maxHP()+amount}persist();
   const raw=localStorage.getItem('hyakusou_run')
   return {raw,hp:G.hp,max:maxHP(),cap:capHP(),floor:G.floor,active:!!JSON.parse(raw).bt}
  },{ch,battle,amount})
 }finally{await context.close()}
}
async function resume(browser,viewport,raw,old=false,active=true){
 const run=await open(browser,viewport,raw,old);const {page}=run
 await page.waitForSelector('[data-title-action=continue]:visible')
 // The game virtualizes bounding rectangles; use real viewport coordinates.
 const p=await page.evaluate(()=>{const r=document.querySelector('[data-title-action=continue]').getBoundingClientRect();return {x:(r.left+r.width/2)*STG.sx+STG.ox,y:(r.top+r.height/2)*STG.sy+STG.oy}})
 await page.mouse.click(p.x,p.y)
 if(active){
  await page.waitForFunction(()=>mode==='battle'||mode==='boss')
  await page.waitForSelector('.apanel')
  await page.waitForTimeout(850)
  await page.evaluate(()=>{clearInterval(IV);B.lock=1;bt()})
 }else await page.waitForSelector('.fcard')
 await page.evaluate(()=>document.fonts.ready)
 await page.waitForTimeout(350)
 const data=await page.evaluate(()=>({version:GVER,ch:G.ch,hp:G.hp,max:maxHP(),cap:capHP(),hpText:hpT(),floor:G.floor,mode,shown:document.querySelector('.apanel,.hud')?.innerText||''}))
 return {...run,data}
}
async function shot(page,name){
 if(!out)return null
 await fs.mkdir(out,{recursive:true})
 const file=path.join(out,name+'.png');await page.screenshot({path:file,animations:'disabled'});return file
}
async function compare(browser,viewport,name,items){
 if(!out||items.some(i=>!i.file))return
 const panels=await Promise.all(items.map(async i=>'<section><header><strong>'+i.title+'</strong><b>'+i.hp+'</b></header><img src="data:image/png;base64,'+(await fs.readFile(i.file)).toString('base64')+'"></section>'))
 const w=viewport.width, page=await browser.newPage({viewport:{width:w*items.length+32+(items.length-1)*12,height:viewport.height+104}})
 await page.setContent('<style>*{box-sizing:border-box}body{margin:0;padding:16px;background:#0d1725;color:#f6eed9;font:18px "Noto Sans CJK JP",sans-serif}main{display:flex;gap:12px}section{width:'+w+'px}header{background:#182a3a;border:1px solid #ab9465;padding:10px 14px;display:flex;align-items:center;justify-content:space-between;gap:10px;height:64px}b{color:#f6d369;font-size:20px}img{width:100%;display:block}</style><main>'+panels.join('')+'</main>')
 await page.evaluate(()=>document.fonts.ready);await page.locator('img').last().waitFor();await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
 await shot(page,name);await page.close()
}
for(const [label,viewport] of [['desktop',desktop],['portrait',portrait]]){
 test('Noctilia active battle: same save before/after '+label,async({browser})=>{
  test.setTimeout(120000)
  const saved=await snapshot(browser,'noct',true)
  expect(saved.active).toBe(true);expect(saved.hp).toBe(60);expect(saved.max).toBe(40)
  let beforeFile=null
  if(legacy){
   const before=await resume(browser,viewport,saved.raw,true)
   expect(before.data.version).toBe('v1009');expect(before.data.hp).toBe(40);expect(before.data.shown).toContain('HP 40/40');expect(before.errors).toEqual([])
   beforeFile=await shot(before.page,label+'-before');await before.context.close()
   console.log('OLD '+label+' '+JSON.stringify(before.data))
  }
  const after=await resume(browser,viewport,saved.raw)
  expect(Number(after.data.version.slice(1))).toBeGreaterThanOrEqual(1010);expect(after.data.hp).toBe(60);expect(after.data.max).toBe(40);expect(after.data.shown).toContain('(+20)');expect(after.data.floor).toBe(saved.floor);expect(after.errors).toEqual([])
  console.log('FIXED '+label+' '+JSON.stringify(after.data))
  const afterFile=await shot(after.page,label+'-after')
  // Finish the resumed battle using a normal attack and the real victory/reward path.
  await after.page.evaluate(()=>{B.lock=0;B.anim=0;B.e.hp=1;B.eB=0;B.hand=['a7'];G.mp=maxMP();tap(0)})
  await after.page.waitForSelector('#rw:visible',{timeout:20000})
  const victory=await after.page.evaluate(()=>({hp:G.hp,max:maxHP(),text:hpT(),mode}))
  expect(victory.hp).toBe(victory.max);expect(victory.text).not.toContain('(+')
  console.log('VICTORY '+label+' '+JSON.stringify(victory))
  await after.page.waitForTimeout(1200)
  await after.page.locator('#rw .rwno').click()
  await after.page.waitForSelector('.fcard:visible',{timeout:15000})
  const end=await after.page.evaluate(()=>({hp:G.hp,max:maxHP(),text:hpT(),floor:G.floor,saved:JSON.parse(localStorage.getItem('hyakusou_run')).hp}))
  expect(end.hp).toBe(end.max);expect(end.saved).toBe(end.max);expect(end.floor).toBe(saved.floor+1)
  console.log('NEXT_FLOOR '+label+' '+JSON.stringify(end))
  const endFile=await shot(after.page,label+'-victory')
  expect(after.errors).toEqual([]);await after.context.close()
  if(beforeFile)await compare(browser,viewport,label+'-comparison',[{title:'修正前：戦闘再開',hp:'HP 40/40',file:beforeFile},{title:'修正後：戦闘再開',hp:'HP 40/40 (+20)',file:afterFile}])
  await compare(browser,viewport,label+'-battle-end',[{title:'修正後：戦闘再開',hp:'HP 40/40 (+20)',file:afterFile},{title:'戦闘終了・次の階',hp:'HP '+end.hp+'/'+end.max,file:endFile}])
 })
}
test('Iya active battle keeps legal overheal, non-overheal heroes remain capped',async({browser})=>{
 test.setTimeout(100000)
 for(const [ch,amount] of [['priest',20],['war',20],['noct',100]]){
  const saved=await snapshot(browser,ch,true,amount)
  const r=await resume(browser,desktop,saved.raw)
  expect(r.data.hp).toBe(Math.min(saved.hp,saved.cap));expect(r.errors).toEqual([])
  console.log('CAP '+ch+' '+JSON.stringify({saved:saved.hp,resumed:r.data.hp,max:r.data.max,cap:r.data.cap}))
  await r.context.close()
 }
})
test('field save never carries battle-only overheal',async({browser})=>{
 test.setTimeout(100000)
 for(const ch of ['noct','priest','war']){
  const saved=await snapshot(browser,ch,false,20)
  expect(saved.active).toBe(false)
  const r=await resume(browser,desktop,saved.raw,false,false)
  expect(r.data.hp).toBe(saved.max);expect(r.errors).toEqual([])
  console.log('FIELD '+ch+' '+JSON.stringify(r.data));await r.context.close()
 }
})
