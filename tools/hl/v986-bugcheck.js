const assert = require('node:assert/strict');
const path = require('node:path');
const {boot} = require('./run');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const cases=[];
async function check(name, fn){
  try { const detail=await fn(); cases.push({name,status:'PASS',detail}); }
  catch(e){cases.push({name,status:'FAIL',detail:String(e.stack||e)});}
}
(async()=>{
 const env=boot(path.join(__dirname,'../../index.html'),{norp:true});
 const {run,W}=env;
 for(let i=0;i<300&&!run("[...document.querySelectorAll('button')].some(x=>x.textContent.includes('冒険に出る'))");i++)await sleep(20);
 await check('version and characters',()=>{const actual=run('({version:GVER,chars:Object.keys(CH)})');assert.equal(actual.version,'v986');assert.equal(actual.chars.length,12);return actual;});
 await check('trial locked and valid clear unlocks',()=>{
  const actual=run(`SV.clr=0;SV.hist=[];SV.trial={c:[]};const locked=!trOpen();SV.hist=[{win:1,f:100,finalCleared:true,ch:'war',lv:20,chp:1,deck:CH.war.deck.slice(),acc:[null,null,null,null]}];({locked,open:trOpen(),eligible:trWins().length,first:trUnl(0),second:trUnl(1)})`);assert.equal(actual.locked,true);assert.equal(actual.open,true);assert.equal(actual.eligible,1);assert.equal(actual.first,true);assert.equal(actual.second,false);return actual;
 });
 await check('trial victory persists locally and unlocks next',()=>{
  const actual=run(`localStorage.setItem('hyakusou_run','{"test":"keep"}');G={sim:1,trial:1};SIM={i:'0',n:1,tr:0};simEnd(1);({next:trUnl(1),saved:JSON.parse(localStorage.getItem('hyakusou')).trial.c[0],runPreserved:localStorage.getItem('hyakusou_run')==='{"test":"keep"}',view:document.body.textContent.includes('試練　突破')})`);
  assert.equal(actual.next,true);assert.equal(actual.saved,1);assert.equal(actual.runPreserved,true);return actual;
 });
 await check('trial victory sync while result remains open (mocked cloud)',async()=>{
  run(`window.TUT=null;CLD.ask=0;SV.name='ISOLATED_TEST';ON.uid='LOCAL_ONLY';ON.suid='LOCAL_ONLY';ON.canW=true;window.__cloudWrites=[];onInit=async()=>({doc:p=>({set:async data=>{window.__cloudWrites.push(p)},get:async()=>({exists:false})})});CLD.p=Promise.resolve();`);
  await run('cloudPush()');const writes=run('window.__cloudWrites.slice()');run('G=null');await run('cloudPush()');const control=run('window.__cloudWrites.slice()');assert.ok(control.length>0,'mock control did not write');assert.ok(writes.length>0,'trial clear is locally saved but cloudPush writes 0 records with G.sim=1; control writes '+control.length+' record(s) after G=null');return writes;
 });
 await check('trial eligibility after old clear exits 100-row history',()=>{
  const actual=run(`G=null;SV.clr=1;SV.hist=Array.from({length:100},(_,i)=>({win:0,f:50,ch:'war',lv:10,t:i}));({open:trOpen(),eligible:trWins().length})`);
  assert.ok(!actual.open||actual.eligible>0,'trial remains unlocked but cannot select any character after last clear ages out');return actual;
 });
 await check('replay verifies content, not merely existence (mock stale record)',async()=>{
  run(`SV.hist=[];SV.name='ISOLATED_TEST';SV.share=true;G=null;B=null;window.TUT=null;navigator.webdriver=false;ON.canW=true;ON.suid='LOCAL_ONLY';localStorage.removeItem('hs_rpdn');localStorage.setItem('hs_rpq',JSON.stringify([{key:'test_0',tag:'test',k:0,len:2,sz:7,kz:'j',ch:'war',f:10,pi:0,up:0,tr:0}]));localStorage.setItem('hs_rpqd_test_0','newdata');window.__mockOld={j:'olddata'};onInit=async()=>({doc:p=>({set:async data=>{},get:async()=>({exists:true,data:()=>window.__mockOld})})});`);
  await run('rpFlushQ()');const actual=run(`({queue:rpQ().length,confirmed:rpDn().includes('test_0'),remote:window.__mockOld.j})`);assert.ok(actual.queue===1&&!actual.confirmed,JSON.stringify(actual));return actual;
 });
 await check('replay missing record stays queued for retry',async()=>{
  run(`localStorage.removeItem('hs_rpdn');localStorage.setItem('hs_rpq',JSON.stringify([{key:'test_0',tag:'test',k:0,len:2,sz:7,kz:'j',ch:'war',f:10,pi:0,up:0,tr:0}]));localStorage.setItem('hs_rpqd_test_0','newdata');onInit=async()=>({doc:p=>({set:async data=>{},get:async()=>({exists:false})})});`);
  await run('rpFlushQ()');const actual=run('({queue:rpQ().length,retry:rpQ()[0]?.tr,confirmed:rpDn().includes("test_0")})');assert.equal(actual.queue,1);assert.equal(actual.retry,1);assert.equal(actual.confirmed,false);return actual;
 });
 console.log(JSON.stringify({cases,headlessErrors:env.errs},null,2));env.dispose();process.exit(cases.some(x=>x.status==='FAIL')?1:0);
})().catch(e=>{console.error(e);process.exit(1)});

