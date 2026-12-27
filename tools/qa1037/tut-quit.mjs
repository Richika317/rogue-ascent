// チュートリアルの「やめる」が、カードやボタンに重ならないか。server.py を先に動かす。画面ごとに重なりを出す
import {createRequire} from 'module'
const {chromium}=createRequire(import.meta.url)(process.env.PW||'/opt/npm-tools/node_modules/playwright/index.js')
const OUT=process.env.OUT||'/tmp/mf-qa/',b=await chromium.launch({args:['--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1']});let bad=0
const SZ=process.env.SZ?process.env.SZ.split(',').map(x=>x.split('x').map(Number)):[[375,667],[390,844],[360,800],[720,1280],[768,1024],[1280,720],[667,375],[1024,768]]
for(const [w,h] of SZ){const c=await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block',locale:process.env.L||'ja',hasTouch:w<h}),p=await c.newPage();p.on('pageerror',e=>{bad++;console.log('ERR',e.message)})
 await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort());await p.goto('http://127.0.0.1:8078/index.html?lite&nointro');await p.waitForTimeout(1800)
 await p.evaluate(()=>{document.querySelectorAll('#nmd').forEach(x=>x.remove());tutStart()});await p.waitForTimeout(1500)
 const seen={}
 for(let i=0;i<(+process.env.N||90);i++){
  const r=await p.evaluate(()=>{const V=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>4&&r.height>4&&s.visibility!='hidden'&&s.display!='none'&&+s.opacity>.1?r:null}
   const q=[...document.querySelectorAll('#tutx,#tutt .tutq')].filter(V)[0];const T=[...document.querySelectorAll('.opts .fcard,.hand .card2,#rw button,#rw .card2,#sw button,#sw .card2,.shopwrap button,.fbar button,.arena button')].filter(e=>V(e)&&!e.closest('#tutt,#tutx'))
   const hit=[];if(q&&!document.getElementById('tutm')){const a=q.getBoundingClientRect();for(const e of T){const r=V(e),x=Math.min(a.right,r.right)-Math.max(a.left,r.left),y=Math.min(a.bottom,r.bottom)-Math.max(a.top,r.top);if(x>2&&y>2)hit.push((e.className||e.id||e.tagName)+':'+(e.textContent||'').trim().slice(0,10)+' '+Math.round(x)+'x'+Math.round(y))}}
   const out=q&&(q.getBoundingClientRect().right>innerWidth+1||q.getBoundingClientRect().bottom>innerHeight+1)
   return{m:mode+(document.getElementById('rw')?'+rw':'')+(document.getElementById('sw')?'+sw':'')+(typeof B!='undefined'&&B&&B.hand?'+hand':''),f:G&&G.floor,q:q&&(q.id||'tip'),hit,out,end:!window.TUT}})
  if(process.env.V)console.log(i,r.m,r.f,r.q)
  if(r.end)break
  const k=[r.m,r.q].join('|');if(r.q&&(!seen[k]||(r.hit.length&&!seen[k+'!']))){seen[k]=1;if(r.hit.length||r.out){seen[k+'!']=1;bad++}console.log(w+'x'+h,r.f+'階',k,r.hit.length?'重なり '+r.hit.join(' / '):r.out?'画面外':'ok');await p.screenshot({path:OUT+`tut-${w}x${h}-${k.replace(/\W/g,'_')}.png`})}
  await p.evaluate(()=>{const n=document.getElementById('tutn');if(n)return n.click();if(typeof B!='undefined'&&B&&B.e&&!B.over&&B.hand){B.e.hp=Math.min(B.e.hp,1)}
   const go=s=>{const e=[...document.querySelectorAll(s)].find(e=>e.getBoundingClientRect().width>4&&!e.disabled);if(e){e.click();return 1}}
   go('#sw [onclick^="spPick"]')||go('#sw [onclick^="spEq"]')||go('#sw [onclick^="spDone"]')||go('#rw [onclick^="adTake"]')||go('#rw [onclick^="chTake"]')||go('#rw [onclick^="take("]')||go('[onclick^="rwNo"]')||go('[onclick^="rwFin"]')||go('#rw .pri')||go('[onclick^="dlgNext"]')||(B&&B.hand?(()=>{const e=[...document.querySelectorAll('.hand [onclick^="tap("]')];if(e.length){e[Math.floor(Math.random()*e.length)].click();return 1}})():0)||go('.shopwrap [onclick^="leaveShop"]')||go('#pryb,#innb')||go('.opts [onclick^="choose("]')})
  await p.waitForTimeout(700)}
 await c.close()}
await b.close();console.log(bad?'NG '+bad:'全部合格')
