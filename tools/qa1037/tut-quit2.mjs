// チュートリアルの2階・ショップ・10階・ボス報酬・必殺技を直接開いて、「やめる」の重なりを見る
import {createRequire} from 'module'
const {chromium}=createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright/index.js')
const b=await chromium.launch({args:['--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1']});let bad=0
for(const [w,h,L] of [[375,667,'ja'],[390,844,'ja'],[720,1280,'ja'],[1280,720,'ja'],[667,375,'ja'],[375,667,'en-US']]){const c=await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block',locale:L}),p=await c.newPage();p.on('pageerror',e=>{bad++;console.log('ERR',e.message)})
 await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort());await p.goto('http://127.0.0.1:8078/index.html?lite&nointro');await p.waitForTimeout(1800)
 await p.evaluate(()=>{document.querySelectorAll('#nmd').forEach(x=>x.remove());tutStart()});await p.waitForTimeout(1200)
 const next=async()=>{for(let i=0;i<12;i++){const a=await p.evaluate(()=>{const n=document.getElementById('tutn');if(n){n.click();return 1}tutTipOff()});await p.waitForTimeout(250);if(!a)break}}
 for(const [k,f] of [['1階の道','0'],['2階の道','G.floor=2;floor()'],['ショップ','{const o=G.opts.findIndex(o=>o.k=="s");choose(o)}'],['10階の道','G.shop=null;G.floor=10;floor()'],['ボス報酬','accDrop("",()=>{})'],['必殺技','document.getElementById("rw")?.remove();spReward("",()=>{})']]){
  await p.evaluate(f).catch(e=>console.log(k,e.message.slice(0,90)));await p.waitForTimeout(1700);await next();await p.waitForTimeout(700)
  const r=await p.evaluate(()=>{const x=document.getElementById('tutx');if(!x)return'なし';const a=x.getBoundingClientRect();if(!a.width)return'非表示';const pop=document.querySelector('#sw')||document.getElementById('rw')||document;return[...pop.querySelectorAll('button,.fcard,.card2,h2')].filter(e=>e!==x&&!e.closest('#tutx')).filter(e=>{const r=e.getBoundingClientRect();return r.width>3&&Math.min(a.right,r.right)-Math.max(a.left,r.left)>1&&Math.min(a.bottom,r.bottom)-Math.max(a.top,r.top)>1}).map(e=>e.className+':'+e.textContent.trim().slice(0,12)).join(' / ')||'ok'})
  if(!/^(ok|非表示)$/.test(r))bad++;console.log(w+'x'+h,L,k,r);await p.screenshot({path:`/tmp/mf-qa/tt-${w}${L}-${k}.png`})}
 await c.close()}
await b.close();console.log(bad?'NG '+bad:'ok')
