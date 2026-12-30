// キャラの固有能力の説明（英中韓）が、訳の表（stage/profile.js）のとおり画面に出るか。13人×能力の窓・石ショップ・資料、縦横
const pw=(await import(process.env.PW||'playwright')).default,b=await pw.chromium.launch({args:['--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1']});let ng=0
for(const [w,h,l] of [[1280,720,'en'],[1280,720,'zh-CN'],[375,667,'zh-CN'],[375,667,'ko']]){const c=await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block',locale:l});await c.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort())
 const p=await c.newPage(),er=[];p.on('pageerror',e=>er.push(e.message));await p.goto('http://127.0.0.1:8078/?lite&nointro&dev=1');await p.waitForTimeout(2500)
 const T=await p.evaluate(()=>{document.querySelectorAll('#nmd').forEach(x=>x.remove());SV.tutDone=1;SV.ch=Object.keys(CH);const d=document.createElement('div');return Object.fromEntries(Object.keys(CH).filter(k=>MFProfile(k)).map(k=>[k,MFProfile(k).map(x=>{d.innerHTML=x;return d.textContent.replace(/\s/g,'')})]))})
 const seen=()=>p.evaluate(()=>document.body.textContent.replace(/[\s\u200b\u2060]/g,''))
 for(const k in T){await p.evaluate(k=>{S.ch=k;sel()},k);await p.waitForTimeout(250);await p.evaluate(()=>document.querySelector('.selpas:last-of-type,.selpas')&&[...document.querySelectorAll('.selpas')].pop().click());await p.waitForTimeout(250)
  const s=await seen();for(const x of T[k].slice(2))if(!s.includes(x)){ng++;console.log('NG',l,w,k,x.slice(0,50))}
  await p.evaluate(()=>document.querySelectorAll('#pasv').forEach(e=>e.remove()))}
 await p.evaluate(()=>{SV.ch=['war'];STAB='ch';stoneShop()});await p.waitForTimeout(700);const s=await seen();for(const k in T)if(!['war','mage'].includes(k)&&!T[k].slice(2).every(x=>s.includes(x))){ng++;console.log('NG 店',l,w,k)}
 if(er.length)ng++;console.log(l,w,Object.keys(T).length+'人','エラー',er.length,er[0]||'');await c.close()}
console.log(ng?'NG '+ng:'全部ok');await b.close()
