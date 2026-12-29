// 迷宮の主の最終形態への変身（v1046）：PW=<playwright> node tools/qa1037/lord-form.mjs （server.py を先に動かす）。時刻を止めて撮り、流れも確かめる
import {createRequire} from 'module'
const {chromium}=createRequire(import.meta.url)(process.env.PW||'playwright')
const OUT=process.env.OUT||'/tmp/mf-qa/';(await import('fs')).mkdirSync(OUT,{recursive:true})
const b=await chromium.launch({args:['--no-proxy-server','--autoplay-policy=no-user-gesture-required','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1']})
let bad=0;const ok=(n,g,w)=>{const o=g===w;if(!o)bad++;console.log(o?'ok':'NG',n,g,'/',w)}
const SH=(process.env.SHOT||'700,1500,2200,2600,2950,3200,3700,4500').split(',').map(Number)
for(const [w,h,l] of [[1280,720,'ja'],[375,667,'ja'],[1024,768,'en'],[844,390,'zh'],[768,1024,'ko']]){
 const c=await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block'}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>/lordform/.test(m.text())&&errs.push(m.text()))
 await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort())
 await p.addInitScript(l=>{try{localStorage.setItem('hy_name','T');localStorage.setItem('mf-locale',l)}catch{}},l)
 await p.goto('http://127.0.0.1:8078/index.html?lite&nointro');await p.waitForTimeout(2500);await p.mouse.click(3,3)
 await p.evaluate(()=>{document.querySelectorAll('#nmd').forEach(x=>x.remove());try{if(innerWidth>900)Stage.lite=false}catch(e){}SV.ch=Object.keys(CH);S.ch='war';start()});await p.waitForTimeout(700)
 await p.evaluate(()=>{G.floor=100;G.lv=40;G.hp=maxHP();fight(1)});await p.waitForTimeout(2500)
 await p.evaluate(()=>{clearInterval(IV);B.e.hp=0;defeatFx()});await p.waitForTimeout(1500);ok(l+w+' 第二形態は今までの演出',await p.evaluate(()=>!!document.querySelector('.formfx')&&!document.querySelector('.lordfx')),true);await p.waitForTimeout(3500)
 const T=await p.evaluate(()=>new Promise(r=>{clearInterval(IV);const t=performance.now(),o={};B.e.hp=0;defeatFx();const k=setInterval(()=>{const n=Math.round(performance.now()-t);if(B.e.fi==2&&!o.swap){o.swap=n;o.hp=B.e.hp==B.e.max}if(!B.over&&!o.end){o.end=n;o.left=document.querySelectorAll('.lordfx').length}if(o.end&&n>o.end+400){clearInterval(k);clearInterval(IV);o.left=document.querySelectorAll('.lordfx').length;r(o)}},20)}))
 ok(l+w+' 替わる時刻',T.swap>=2850&&T.swap<3300,true);ok(l+w+' 終わる時刻',T.end>=5750&&T.end<6400,true);ok(l+w+' HP満タン',T.hp,true);ok(l+w+' 残り',T.left,0);console.log(JSON.stringify(T))
 // 撮影用にもう一度（時刻を止める）
 await p.evaluate(()=>{G.hp=maxHP();fight(1)});await p.waitForTimeout(1500);await p.evaluate(()=>{clearInterval(IV);B.e.fi=1;B.e.e='img:boss_lord2.webp';bt();clearInterval(IV)});await p.waitForTimeout(500)
 await p.evaluate(()=>{window.__lordT=1;LordForm.run(document.querySelector('.aenemy img').getBoundingClientRect(),document.body,60)})
 for(const t of SH){await p.evaluate(t=>{if(t>=2900&&B.e.fi==1){B.e.fi=2;B.e.e='img:boss_lord3.webp';bt()}window.__lordT=t},t);await p.waitForTimeout(t>3550?900:250);await p.screenshot({path:`${OUT}lf-${w}-${t}.jpg`,type:'jpeg',quality:80})}
 ok(l+w+' 名前の文字は出さない',await p.evaluate(()=>document.querySelector('.lordfx').innerText.trim()),'')
 ok(l+w+' エラー',errs.join('|'),'');await c.close()}
await b.close();console.log(bad?'NG '+bad:'all ok');process.exit(bad?1:0)
