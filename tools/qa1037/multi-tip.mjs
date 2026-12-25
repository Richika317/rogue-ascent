// マルチ（PC）：カードを押したあと、説明が残らない・勝手に開かないか。乗せる・動かすと開くか
const pw=await import(process.env.PW||'playwright').then(m=>m.default||m);const {chromium}=pw;
const b=await chromium.launch({args:['--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1']});let ng=0;
for(const [w,h] of [[1280,720],[720,1280]]){const c=await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block',locale:'ja'});await c.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort());
const p=await c.newPage();p.on('pageerror',e=>{ng++;console.log('ERR',e.message)});await p.goto('http://127.0.0.1:8078/?lite&nointro&dev=1');await p.waitForTimeout(2500);await p.evaluate(()=>{document.getElementById('nmd')?.remove();MULTI.BAL.pre=0;MULTI.open()});
await p.click('.mcolr .go');await p.click('button:has-text("出発する")');await p.waitForSelector('.mc .card2',{timeout:20000});await p.waitForTimeout(4500);await p.evaluate(()=>{const S=MULTI._t.S;S.e.deck.forEach(c=>c.loss=0);S.e.q.forEach(x=>x.c.loss=0);S.ps.forEach(p=>p.loss=0)});
const full=()=>p.evaluate(()=>{const S=MULTI._t.S;S.ps.forEach(p=>{p.hp=p.mx;p.mp=p.mm;p.loss=0;for(const k of ['frz','par','slp'])delete p.st[k]});S.e.hp=S.e.mx});
const ready=async()=>{await full();await p.waitForSelector('.mhand.rdy .mc:not(.off) .card2',{timeout:20000});await p.waitForTimeout(500)};
const at=async i=>{const r=await p.locator('.mc .card2').nth(i).boundingBox();return[r.x+r.width/2,r.y+r.height/2]};const cp=()=>p.locator('#cp').count();
const T={'押してそのまま':0,'押して15pxずれる':0,'使えないときに押す':0,'乗せると開く':0,'新しい手札の上で動かすと開く':0},N=5;
for(let i=0;i<N;i++){
 for(const [k,d] of [['押してそのまま',0],['押して15pxずれる',15]]){await p.mouse.move(5,5);await ready();const [x,y]=await at(i);await p.mouse.click(x,y);if(d){await p.waitForSelector('.mc.wait');await p.mouse.move(x+d,y,{steps:3})}
  let bad=0;await p.waitForTimeout(250);for(let n=0;n<40;n++){await full();if(await cp())bad=1;if(n>4&&await p.locator('.mc .card2').count())break;await p.waitForTimeout(100)}await p.waitForTimeout(400);if(bad||await cp())T[k]++;
  if(d&&await p.locator('.mc .card2').count()){await p.mouse.move(x+d+12,y,{steps:4});await p.waitForTimeout(100);if(await cp())T['新しい手札の上で動かすと開く']++}}
 await p.mouse.move(5,5);await ready();await p.evaluate(()=>{MULTI._t.S.ps[0].cd=1.2});{const [x,y]=await at(i);await p.mouse.click(x,y);await p.waitForTimeout(300);if(await cp())T['使えないときに押す']++}
 await p.mouse.move(5,5);await ready();{const [x,y]=await at(i);await p.mouse.move(x,y,{steps:3});await p.waitForTimeout(100);if(await cp())T['乗せると開く']++}}
const ok=!T['押してそのまま']&&!T['押して15pxずれる']&&!T['使えないときに押す']&&T['乗せると開く']==N&&T['新しい手札の上で動かすと開く']==N;if(!ok)ng++;
console.log(w+'x'+h,ok?'ok':'NG',JSON.stringify(T))}
await b.close();process.exit(ng?1:0)
