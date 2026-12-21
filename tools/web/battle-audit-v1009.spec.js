import {test,expect} from '@playwright/test'
test.use({viewport:{width:1280,height:720},locale:'ja-JP'})
test.beforeEach(async({page},info)=>{
 test.setTimeout(120000)
 await page.route('https://**',r=>r.abort())
 await page.addInitScript(()=>{for(const k of ['hyakusou','mf-dev:hyakusou'])if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify({name:'Audit',share:false,tutDone:1}))})
 await page.goto('http://127.0.0.1:8077/?lite&nointro'+(/debug/i.test(info.title)?'&dev=1':''),{waitUntil:'domcontentloaded'})
 await page.waitForSelector('.ttl')
 if(await page.locator('#nmi').count()){await page.fill('#nmi','Audit');await page.press('#nmi','Enter')}
 await page.waitForTimeout(750)
})
async function battle(page,ch='noct'){
 await page.evaluate(k=>{S.ch=k;S.d=0;start();G.lock=0;const i=G.opts.findIndex(x=>x.k=='x');choose(i)},ch)
 await page.waitForFunction(()=>typeof B!=='undefined'&&B&&B.e&&B.hand&&B.hand.length,{timeout:30000})
 await page.waitForTimeout(1000)
 await page.evaluate(()=>{clearInterval(IV);B.anim=0;B.lock=0;G.mp=maxMP()})
}
test('Audit battle: shield drain, physical counter, lethal counter result',async({page},info)=>{
 await battle(page)
 const a=await page.evaluate(()=>{G.hp=maxHP();G.mp=0;const c=mk('a7');const r=absorbFx(true,c,0,2,10);return {t:c.t,ct:c.ct,eff:effCT(c),log:r,hp:G.hp,mp:G.mp,hpText:hpT()}})
 console.log('AUDIT_DRAIN '+JSON.stringify(a))
 expect(a.hp).toBe(60);expect(a.mp).toBe(5);expect(a.hpText).toContain('40/40')
 const spiral=await page.evaluate(()=>{G.hp=60;B.e.hp=B.e.max=10000;B.eB=0;const c=mk('sp_y2');const r=play(c,true);return {log:r,hp:G.hp,ct:c.ct,enemy:B.e.hp}})
 console.log('AUDIT_SPIRAL '+JSON.stringify(spiral));expect(spiral.hp).toBe(30);expect(spiral.ct).toBe(3)
 const k=await page.evaluate(()=>{B.S.p.rv={n:1,d:20,m:1};B.e.hp=B.e.max=1000;B.eB=0;const r=ctrTurn('p');return {log:r,enemy:B.e.hp,rv:B.S.p.rv,player:G.hp}})
 console.log('AUDIT_COUNTER '+JSON.stringify(k));expect(k.log).toContain('カウンター');expect(k.enemy).toBeLessThan(1000)
 const v=await page.evaluate(()=>{B.e.hp=1;B.eB=0;B.hand=null;B.anim=0;B.free=0;B.noShuf=0;B.pt=0;B.pd=0;B.S.p.frz=0;B.S.p.rv={n:1,d:100,m:1};B.over=0;B.lock=0;tick();return {log:B.log,hp:B.e.hp,over:B.over,mode}})
 console.log('AUDIT_COUNTER_LETHAL '+JSON.stringify(v));await page.waitForTimeout(9000)
 const end=await page.evaluate(()=>({mode,over:B.over,log:B.log,body:document.body.innerText.slice(0,500)}))
 console.log('AUDIT_COUNTER_RESULT '+JSON.stringify(end));await page.screenshot({path:info.outputPath('counter.png')});expect(v.hp).toBeLessThanOrEqual(0);expect(end.mode).not.toBe('battle')
})
test('Audit battle: actual Noctilia drain CT matches preview, barrier three actions',async({page},info)=>{
 await battle(page)
 const d=await page.evaluate(()=>{B.e.hp=B.e.max=10000;B.eB=10000;B.hand=['a7'];G.hp=maxHP();G.mp=maxMP();const c=mk('a7'),eff=effCT(c);tap(0);return{base:c.ct,preview:eff,actual:B.pd}})
 await page.waitForTimeout(2000)
 const st=await page.evaluate(()=>({hp:G.hp,shield:B.eB,log:B.log}))
 console.log('AUDIT_DRAIN_CT '+JSON.stringify({d,st}))
 expect(d.actual).toBeCloseTo(d.preview,2);expect(st.hp).toBeGreaterThan(40)
 const barrier=await page.evaluate(()=>{G.mp=1000;B.anim=0;B.lock=0;B.hand=['mb1'];tap(0);return mk('mb1').mp})
 await page.waitForTimeout(2000)
 const arr=[await page.evaluate(()=>B.mbar)]
 for(let i=0;i<3;i++){await page.evaluate(()=>{B.anim=0;B.lock=0;B.hand=['a4'];tap(0)});await page.waitForTimeout(1400);arr.push(await page.evaluate(()=>B.mbar))}
 console.log('AUDIT_BARRIER '+JSON.stringify({barrier,arr}));await page.screenshot({path:info.outputPath('barrier.png')});expect(arr).toEqual([3,2,1,0])
})
test('Audit battle: debug invalid MP enters battle and save untouched',async({page},info)=>{
 const before=await page.evaluate(()=>{S.ch='war';S.d=0;start();persist();const run=localStorage.getItem('hyakusou_run');dbg('sm');dsmSet('ch',0,'noct');dsmSet('hp',0,-20);dsmSet('mp',0,-5);dsmDk('a7','n',1.5);dsmFight(1);return run})
 await page.waitForTimeout(4500)
 const r=await page.evaluate(run=>({hp:G.hp,mp:G.mp,maxHP:maxHP(),maxMP:maxMP(),cards:G.deck.filter(x=>x==='a7').length,mode,sim:G.sim,unchanged:run===localStorage.getItem('hyakusou_run')}),before)
 console.log('AUDIT_DEBUG_BATTLE '+JSON.stringify(r));await page.screenshot({path:info.outputPath('bad-debug-mp.png')});expect(r.unchanged).toBe(true);expect(r.mp).toBeGreaterThanOrEqual(0)
})
