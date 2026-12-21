import {test,expect} from '@playwright/test'
const url='http://127.0.0.1:8077/'
test.use({viewport:{width:1280,height:720},locale:'ja-JP'})
test.beforeEach(async({page},info)=>{
 test.setTimeout(90000)
 await page.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort())
 await page.addInitScript(()=>{for(const k of ['hyakusou','mf-dev:hyakusou'])if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify({name:'Audit',share:false,tutDone:1}))})
 await page.goto(url+'?lite&nointro'+(/debug/i.test(info.title)?'&dev=1':''))
 await page.waitForSelector('.ttl')
 if(await page.locator('#nmi').count()){await page.fill('#nmi','Audit');await page.press('#nmi','Enter')}
 await page.waitForTimeout(500)
})
async function screen(page,label){const t=await page.locator('body').innerText();expect(t).not.toMatch(/NaN|undefined/);console.log('AUDIT_SCREEN '+label+' '+t.slice(0,90).replace(/\n/g,' '))}
test('Audit: title navigation, every library and debug section in both orientations',async({page},info)=>{
 let errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.evaluate(()=>{SV.ch=Object.keys(CH); SV.cd=Object.keys(CARDS);SV.ac=Object.keys(ACC)})
 for(const view of [{width:1280,height:720},{width:390,height:844}]){
  await page.setViewportSize(view)
  for(const code of ["settings()","simScr()","lib('ch')","lib('card')","lib('acc')","lib('en')","aiSel()","stoneShop()","dbg('ov')","dbg('fx')","dbg('cd')","dbg('ac')","dbg('ch')","dbg('en')","dbg('sm')","dbg('sv')"]){
   try{await page.evaluate(code);await page.waitForTimeout(100);await screen(page,code)}catch(e){errors.push(code+': '+e.message.slice(0,200))}
  }
  await page.evaluate(()=>showTitle())
  await page.screenshot({path:info.outputPath('title-'+view.width+'.png')})
 }
 console.log('AUDIT_MENU_ERRORS '+JSON.stringify(errors));expect(errors).toEqual([])
})
test('Audit: library all character profiles and special cards',async({page})=>{
 const chars=await page.evaluate(()=>{SV.ch=Object.keys(CH);return Object.keys(CH)})
 const errors=[]
 for(const ch of chars){try{await page.evaluate(k=>{LB.ch=k;lib('ch')},ch);await page.waitForTimeout(120);await screen(page,ch)}catch(e){errors.push(ch+':'+e.message.slice(0,200))}}
 console.log('AUDIT_PROFILES '+JSON.stringify({chars,errors}));expect(errors).toEqual([])
})
test('Audit: Noctilia overheal is not carried outside an active battle',async({page},info)=>{
 const before=await page.evaluate(()=>{S.ch='noct';S.d=0;start();G.hp=maxHP()+20;persist();return {hp:G.hp,max:maxHP(),saved:JSON.parse(localStorage.getItem('hyakusou_run')).hp}})
 await page.reload();await page.waitForSelector('.ttl');await page.evaluate(()=>resume())
 const after=await page.evaluate(()=>({hp:G.hp,max:maxHP(),floor:G.floor}))
 console.log('AUDIT_OVERHEAL '+JSON.stringify({before,after}));await page.screenshot({path:info.outputPath('overheal-resume.png')});expect(after.hp).toBe(before.max)
})
test('Audit: magic barrier costs all upgrade levels and Noctilia base stats',async({page})=>{
 const data=await page.evaluate(()=>{S.ch='noct';S.d=0;start();return {hp:maxHP(),mp:maxMP(),costs:[0,1,2,3].map(i=>{const c=mk('mb1'+(i?'+'+i:''));return {mp:c.mp,v:c.v,ct:c.ct}}),spiral:mk('sp_y2').ct}})
 console.log('AUDIT_STATS '+JSON.stringify(data));expect(data.hp).toBe(40);expect(data.costs.map(x=>x.mp)).toEqual([80,65,50,35]);expect(data.spiral).toBe(3)
})
test('Audit: custom debug invalid HP/MP, fractional deck sizes and save isolation',async({page},info)=>{
 const d=await page.evaluate(()=>{S.ch='war';S.d=0;start();persist();const before=localStorage.getItem('hyakusou_run');dbg('sm');dsmSet('ch',0,'noct');dsmSet('hp',0,-20);dsmSet('mp',0,-5);dsmDk('a7','n',1.5);const c=dsmCfg();return {before:before===localStorage.getItem('hyakusou_run'),hp:c.hp,mp:c.mp,count:c.deck.a7.n,lv:c.lv}})
 console.log('AUDIT_DEBUG_INPUT '+JSON.stringify(d));await page.screenshot({path:info.outputPath('debug-custom.png')});expect(d.before).toBe(true);expect(d.hp).toBeGreaterThanOrEqual(0);expect(d.mp).toBeGreaterThanOrEqual(0);expect(Number.isInteger(d.count)).toBe(true)
})
test('Audit: debug grant/reset control isolation',async({page},info)=>{
 const d=await page.evaluate(()=>{const s=SV.stones;dbgDo('st');const a=SV.stones;dbgDo('all');return {delta:a-s,chars:SV.ch.length,required:Object.keys(CH).length,accessories:SV.ac.length,cards:SV.cd.length}})
 console.log('AUDIT_DEBUG_GRANT '+JSON.stringify(d));expect(d.delta).toBe(1000);expect(d.chars).toBe(d.required);await page.screenshot({path:info.outputPath('debug-grant.png')})
})
