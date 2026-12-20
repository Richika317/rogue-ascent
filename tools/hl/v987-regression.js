const assert=require('node:assert/strict'),path=require('node:path');
const {boot}=require('./run');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const cases=[];
async function check(name,fn){try{const detail=await fn();cases.push({name,ok:true,detail})}catch(e){cases.push({name,ok:false,detail:String(e.stack||e)})}}
async function start(storage){const env=boot(path.join(__dirname,'../../index.html'),{norp:true,storage});for(let i=0;i<300;i++){if(env.run("[...document.querySelectorAll('button')].some(x=>x.textContent.includes('冒険に出る'))"))return env;await sleep(20)}throw Error('title timeout')}
(async()=>{
 let env=await start(),run=env.run;
 await check('v987 and 12 characters',()=>{assert.equal(run('GVER'),'v987');assert.equal(run('Object.keys(CH).length'),12)});
 await check('trial requires clear and preserves existing run',()=>{
  const r=run(`SV.clr=0;SV.hist=[];SV.trial={c:[]};window.__locked=!trOpen();SV.clr=1;SV.hist=[{t:123,ch:'war',win:1,f:100,finalCleared:true,chp:1,lv:20,hp:150,deck:CH.war.deck.slice(),acc:[null,null,null,null]}];window.__before=[trOpen(),trWins().length,trUnl(0),trUnl(1)];localStorage.setItem('hyakusou_run','{"test":"keep"}');G={sim:1,trial:1};SIM={i:'0',n:1,tr:0};simEnd(1);clearTimeout(CLD.t);({locked:window.__locked,before:window.__before,next:trUnl(1),saved:JSON.parse(localStorage.getItem('hyakusou')).trial.c[0],pending:!!trPending(),keep:localStorage.getItem('hyakusou_run')==='{"test":"keep"}'})`);
  assert.equal(r.locked,true);assert.deepEqual(Array.from(r.before),[true,1,true,false]);assert.equal(r.next,true);assert.equal(r.saved,1);assert.equal(r.pending,true);assert.equal(r.keep,true);return r;
 });
 await check('trial cloud stale response preserves retry marker (no real network)',async()=>{
  run(`window.TUT=null;CLD.ask=0;SV.name='ISOLATED_TEST';ON.uid='LOCAL_ONLY';ON.suid='LOCAL_ONLY';ON.canW=true;window.__cloudWrites=[];window.__cloudDoc=null;onInit=async()=>({doc:p=>({set:async data=>{window.__cloudWrites.push(p)},get:async()=>({exists:!!window.__cloudDoc,data:()=>window.__cloudDoc})})});`);
  await run('cloudPush()');clearTimeout(0);const r=run(`clearTimeout(CLD.t);({writes:window.__cloudWrites.length,pending:!!trPending(),dirty:cldDirty()})`);assert.equal(r.writes,1);assert.equal(r.pending,true);assert.equal(r.dirty,true);return r;
 });
 const storage=Object.fromEntries(env.W.localStorage._m);env.dispose();env=await start(storage);run=env.run;
 await check('retry after restart, confirmed remote clear',async()=>{
  run(`window.TUT=null;G=null;CLD.ask=0;ON.uid='LOCAL_ONLY';ON.suid='LOCAL_ONLY';ON.canW=true;window.__cloudDoc=null;onInit=async()=>({doc:p=>({set:async data=>{window.__cloudDoc=data},get:async()=>({exists:!!window.__cloudDoc,data:()=>window.__cloudDoc})})});`);
  assert.ok(run('!!trPending()'));await run('cloudPush()');const r=run(`clearTimeout(CLD.t);({pending:!!trPending(),clear:JSON.parse(JSON.parse(window.__cloudDoc.j).data.hyakusou).trial.c[0],keep:JSON.parse(window.__cloudDoc.j).data.hyakusou_run==='{"test":"keep"}'})`);assert.equal(r.pending,false);assert.equal(r.clear,1);assert.equal(r.keep,true);return r;
 });
 await check('ordinary simulation is not cloud-saved',async()=>{run('G={sim:1};window.__cloudDoc=null');await run('cloudPush()');assert.equal(run('window.__cloudDoc'),null);run('G=null')});
 await check('newer remote save prompts once; choosing local actually syncs',async()=>{
  run(`G=null;CLD.ask=0;window.TUT=null;SV.trial.c[1]=1;SV.name='ISOLATED_TEST';trPendingSet();save();clearTimeout(CLD.t);localStorage.setItem('hy_ct','100');localStorage.removeItem('hy_rl');const remote=JSON.parse(sioBuild());const rs=JSON.parse(remote.data.hyakusou);rs.trial.c=[1];remote.data.hyakusou=JSON.stringify(rs);window.__cloudDoc={t:200,j:JSON.stringify(remote)};window.__writes=0;onInit=async()=>({doc:p=>({set:async data=>{window.__writes++;window.__cloudDoc=data},get:async()=>({exists:true,data:()=>window.__cloudDoc})})});`);
  await run('cloudPush()');assert.equal(run('CLD.ask'),1);assert.equal(run('window.__writes'),0);run(`document.getElementById('cldL').onclick()`);for(let i=0;i<50&&run('!!trPending()');i++)await sleep(10);const r=run(`({pending:!!trPending(),ask:CLD.ask,writes:window.__writes,clear:JSON.parse(JSON.parse(window.__cloudDoc.j).data.hyakusou).trial.c[1]})`);assert.equal(r.pending,false);assert.equal(r.ask,0);assert.equal(r.writes,1);assert.equal(r.clear,1);return r;
 });
 await check('last cleared build survives history cap; archived selection uses original deck',()=>{
  const r=run(`G=null;SV.clr=1;SV.hist=[{t:123,ch:'war',win:1,f:100,finalCleared:true,chp:1,lv:20,hp:150,deck:CH.war.deck.slice(),acc:[null,null,null,null]}];trRemember();SV.hist=Array.from({length:100},(_,i)=>({win:0,f:50,ch:'war',lv:10,t:i+200}));window.__wins=trWins();window.__idx=window.__wins[0][1];window.__original=window.__wins[0][0].deck.join(',');window.__oldFade=fadeTo;fadeTo=()=>{};trialGo(0,window.__idx);fadeTo=window.__oldFade;({open:trOpen(),eligible:window.__wins.length,index:window.__idx,archive:trRow(window.__idx).ch,deck:window.__original===G.deck.join(','),trial:G.trial})`);assert.equal(r.open,true);assert.equal(r.eligible,1);assert.ok(r.index<0);assert.equal(r.archive,'war');assert.equal(r.deck,true);assert.equal(r.trial,1);return r;
 });
 await check('trial archive is one latest build per character and does not duplicate history',()=>{
  const r=run(`SV.hist=[{t:999,ch:'war',win:1,f:100,chp:1,lv:25,hp:200,deck:CH.war.deck.slice(),acc:[null,null,null,null]},{t:777,ch:'mage',win:1,f:100,chp:1,lv:20,hp:100,deck:CH.mage.deck.slice(),acc:[null,null,null,null]}];window.__wins=trWins();({n:window.__wins.length,arch:Object.keys(trSV().builds).length,latest:trSV().builds.war.t})`);assert.equal(r.n,2);assert.equal(r.arch,2);assert.equal(r.latest,999);return r;
 });
 const queue=(data='newdata',retry=0)=>run(`SV.hist=[];SV.name='ISOLATED_TEST';SV.share=true;G=null;B=null;window.TUT=null;navigator.webdriver=false;ON.canW=true;ON.suid='LOCAL_ONLY';localStorage.removeItem('hs_rpdn');localStorage.setItem('hs_rpq',JSON.stringify([{key:'test_0',tag:'test',k:0,len:2,sz:${data.length},kz:'j',ch:'war',f:10,pi:0,up:0,tr:${retry}}]));localStorage.setItem('hs_rpqd_test_0',${JSON.stringify(data)});`);
 const state=()=>run(`({queue:rpQ().length,retry:rpQ()[0]?.tr,confirmed:rpDn().includes('test_0')})`);
 await check('stale replay record is not accepted even after 5 retries (mock)',async()=>{
  queue('newdata',5);run(`window.__db={'replays/test_LOCAL_ONLY_0':{j:'olddata',ch:'war',f:10}};onInit=async()=>({doc:p=>({set:async data=>{},get:async()=>({exists:!!window.__db[p],data:()=>window.__db[p]})})})`);await run('rpFlushQ()');const r=state();assert.equal(r.queue,1);assert.equal(r.confirmed,false);assert.equal(r.retry,6);return r;
 });
 await check('correct inline replay is marked complete',async()=>{
  run(`onInit=async()=>({doc:p=>({set:async data=>{window.__db[p]=data},get:async()=>({exists:!!window.__db[p],data:()=>window.__db[p]})})})`);await run('rpFlushQ()');const r=state();assert.equal(r.queue,0);assert.equal(r.confirmed,true);return r;
 });
 await check('split replay: stale part is rejected, corrected part accepted',async()=>{
  queue('x'.repeat(40005));run(`window.__db={};onInit=async()=>({doc:p=>({set:async data=>{window.__db[p]=p.endsWith('_1')?{s:'WRONG'}:data},get:async()=>({exists:!!window.__db[p],data:()=>window.__db[p]})})})`);await run('rpFlushQ()');const stale=state();assert.equal(stale.queue,1);assert.equal(stale.confirmed,false);run(`onInit=async()=>({doc:p=>({set:async data=>{window.__db[p]=data},get:async()=>({exists:!!window.__db[p],data:()=>window.__db[p]})})})`);await run('rpFlushQ()');const fixed=state();assert.equal(fixed.queue,0);assert.equal(fixed.confirmed,true);return {stale,fixed};
 });
 await check('newer replay queued while old one is sending is not erased',async()=>{
  queue();run(`window.__db={};onInit=async()=>({doc:p=>({set:async data=>{window.__db[p]=data;const q=rpQ();q[0].len=3;localStorage.setItem('hs_rpq',JSON.stringify(q));localStorage.setItem('hs_rpqd_test_0','newer')},get:async()=>({exists:!!window.__db[p],data:()=>window.__db[p]})})})`);await run('rpFlushQ()');const r=run(`({queue:rpQ().length,len:rpQ()[0]?.len,payload:localStorage.getItem('hs_rpqd_test_0'),confirmed:rpDn().includes('test_0')})`);assert.equal(r.queue,1);assert.equal(r.len,3);assert.equal(r.payload,'newer');assert.equal(r.confirmed,false);return r;
 });
 const errors=env.errs;env.dispose();console.log(JSON.stringify({cases,errors},null,2));process.exit(cases.some(x=>!x.ok)||errors.length?1:0);
})().catch(e=>{console.error(e);process.exit(1)});

