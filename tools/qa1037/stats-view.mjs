// プレイ記録の検査：ボス戦・ショップの回数が数えられるか、列がそろうか。server.py を先に動かす
import {createRequire} from 'module'
const {chromium}=createRequire(import.meta.url)(process.env.PW||'/opt/npm-tools/node_modules/playwright/index.js')
const b=await chromium.launch({args:['--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1']})
for(const [w,h] of [[1571,836],[667,375],[375,667],[720,1280]]){
 const c=await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block',locale:'ja'}),p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message))
 await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort())
 await p.goto('http://127.0.0.1:8078/index.html?lite&nointro');await p.waitForTimeout(2000)
 const r=await p.evaluate(async()=>{document.querySelectorAll('#nmd').forEach(x=>x.remove());const t=ST(),bn=Object.keys(BHP);t.md=34200;t.pt=48259;t.best=2882;bn.forEach((n,i)=>t.bk[n]=[21,15,11,9,6,5,5,3,2,2][i]);t.fc={b:24,s:57,c:215,'x:海':224};t.btm={x:{s:4000,r:5700,c:570},m:{s:650,r:858,c:26}};bn.forEach(n=>t.btm[n]={s:216,r:342,c:9});Object.keys(CH).forEach((k,i)=>{t.ch[k]=i+1;t.cht[k]=i*900+60})
  S.ch='war';start();G.floor=10;const z=[];for(const k of ['b','s']){G.lock=0;G.opts=[{k,loc:G.loc,pre:{}}];const f0=t.fc[k];try{choose(0)}catch(e){z.push(e.message)}z.push(k+':'+f0+'→'+t.fc[k]);await new Promise(r=>setTimeout(r,900));z.push('その後'+t.fc[k])}
  G=null;t.fc.b=24;statView();return z}).catch(e=>e.message)
 await p.waitForTimeout(900);await p.evaluate(()=>document.querySelectorAll('#nmd').forEach(x=>x.remove()));console.log(w,h,JSON.stringify(r),await p.evaluate(()=>{const P=[...document.querySelectorAll('#stv .stvGrid>.panel')].map(e=>e.getBoundingClientRect()).map(r=>[Math.round(r.left),Math.round(r.top)]);const wr=[...document.querySelectorAll('#stv .stvRow>span')].filter(e=>e.getClientRects().length>1||e.scrollWidth>e.parentElement.clientWidth).length;const B=[...document.querySelectorAll('#stv .stvRow')].find(e=>e.textContent.includes('ボス戦'));return JSON.stringify([P,'折返し',wr,B&&B.textContent])}))
 await p.screenshot({path:`/tmp/mf-qa/st-${w}.png`});await c.close()}
await b.close()
