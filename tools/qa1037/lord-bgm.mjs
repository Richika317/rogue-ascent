// 迷宮の主の曲（形態ごと、v1046）の検査：PW=<playwright> node tools/qa1037/lord-bgm.mjs （server.py を先に動かす）
// 第三形態の曲（audio/boss_10z.js）がまだ無いときは、ゴーレムの曲を仮に使って切り替えだけ確かめる
import {createRequire} from 'module'
import {readFileSync,existsSync} from 'fs'
const {chromium}=createRequire(import.meta.url)(process.env.PW||'playwright')
const b=await chromium.launch({args:['--no-proxy-server','--autoplay-policy=no-user-gesture-required','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1']})
const REAL=existsSync('audio/boss_10z.js');let bad=0;const ok=(n,g,w)=>{const o=g===w;if(!o)bad++;console.log(o?'ok':'NG',n,g,'/',w)}
for(const [w,h] of [[1280,720],[375,667]])for(const use of REAL?[1]:[0,1]){
 const c=await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block'}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message))
 await p.route('**/*',r=>{const u=r.request().url();if(!u.startsWith('http://127.0.0.1'))return r.abort();if(!REAL&&u.includes('boss_10z'))return r.fulfill({contentType:'text/javascript',body:readFileSync('audio/boss_01.js','utf8').replace('AUD_boss1','AUD_boss10z')});return r.continue()})
 await p.addInitScript(()=>{try{localStorage.setItem('hy_name','T')}catch{}})
 await p.goto('http://127.0.0.1:8078/index.html?lite&nointro');await p.waitForTimeout(2500);await p.mouse.click(3,3)
 await p.evaluate(u=>{document.querySelectorAll('#nmd').forEach(x=>x.remove());if(u&&!FA.boss10z)FA.boss10z='audio/boss_10z.js';SV.ch=Object.keys(CH);S.ch='war';start()},use);await p.waitForTimeout(700)
 const song=k=>p.waitForFunction(k=>FK===k&&FS,k,{timeout:15000}).catch(()=>{}).then(()=>p.evaluate(()=>FK)),T=`${w} ${use?'曲あり':'曲なし'}`,Z=use?'boss10z':'boss10'
 const next=()=>p.evaluate(()=>{B.e.hp=0;defeatFx()})
 await p.evaluate(()=>{G.floor=100;G.lv=40;G.hp=maxHP();fight(1)});ok(T+' 第一形態',await song('boss10'),'boss10')
 ok(T+' 曲の長さ',await p.evaluate(()=>Math.round(FS.buffer.duration)),182)
 await p.waitForTimeout(3500);await next();await p.waitForTimeout(3200);ok(T+' 第二形態の番号',await p.evaluate(()=>B.e.fi),1);ok(T+' 第二形態',await song('boss10'),'boss10')
 await p.waitForTimeout(3500);ok(T+' 第三の曲を先に読む',await p.evaluate(()=>!!FBS.boss10z),!!use)
 await next();await p.waitForTimeout(3600);ok(T+' 第三形態になった直後',await p.evaluate(()=>FK),Z);await p.waitForTimeout(1500);ok(T+' 第三形態の番号',await p.evaluate(()=>B.e.fi),2)
 await p.evaluate(()=>{clearInterval(IV);setMode('field');for(const k in FBS)delete FBS[k];G.hp=maxHP();resumeFight()});ok(T+' 続きから（第三形態）',await song(Z),Z)
 await p.waitForTimeout(3000);await p.evaluate(()=>{clearInterval(IV);B.over=1;B.e.hp=0;win()});ok(T+' 勝ったあと',await song('victory'),'victory')
 await p.evaluate(()=>{G.floor=90;G.hp=maxHP();fight(1);B.e.fi=1});ok(T+' 90階は変わらない',await song('boss9'),'boss9')
 await p.evaluate(()=>{clearInterval(IV);G.floor=100;G.hp=maxHP();fight(1)});ok(T+' もう一度戦うと第一の曲',await song('boss10'),'boss10')
 ok(T+' エラー',errs.join('|'),'');await c.close()}
for(const [w,h] of [[1280,720],[375,667]]){ // マルチ：仲間つきで10体目から、形態で切り替わるか
 const c=await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block'}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message))
 await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort())
 await p.goto('http://127.0.0.1:8078/index.html?dev=1&lite&nointro');await p.waitForTimeout(2500);await p.mouse.click(3,3)
 const song=k=>p.waitForFunction(k=>FK===k&&FS,k,{timeout:15000}).catch(()=>{}).then(()=>p.evaluate(()=>FK)),T=w+' マルチ'
 await p.evaluate(()=>{MULTI.BAL.pre=0;MULTI.open();MULTI.make();MULTI.bot();MULTI.from(9);MULTI.go()})
 const calm=()=>p.evaluate(()=>{const s=MULTI._t.S;s.e.ed=1e9;s.ps.forEach(q=>{q.bot=false;q.mx=q.hp=1e6})}),fi=()=>p.evaluate(()=>MULTI._t.S.e.fi),next=()=>p.evaluate(()=>{const e=MULTI._t.S.e;e.ed=1e9;e.hp=0})
 ok(T+' 第一形態',await song('boss10'),'boss10');await p.waitForTimeout(5000);await calm();await next();await p.waitForTimeout(3500);await calm()
 ok(T+' 第二形態',await fi()+await p.evaluate(()=>FK),'1boss10');await p.waitForTimeout(3500);ok(T+' 先に読む',await p.evaluate(()=>!!FBS.boss10z),true)
 await next();await p.waitForTimeout(3000);ok(T+' 最終形態',await fi()+await song('boss10z'),'2boss10z');await next();ok(T+' 倒したあと',await song('victory'),'victory')
 ok(T+' エラー',errs.join('|'),'');await c.close()}
await b.close();console.log(bad?'NG '+bad:'all ok');process.exit(bad?1:0)
