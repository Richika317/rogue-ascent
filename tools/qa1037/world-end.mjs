// ワールドエンドの演出（v1046）：PW=<playwright> node tools/qa1037/world-end.mjs （server.py を先に動かす）
import {createRequire} from 'module'
const {chromium}=createRequire(import.meta.url)(process.env.PW||'playwright')
const OUT=process.env.OUT||'/tmp/mf-qa/';(await import('fs')).mkdirSync(OUT,{recursive:true})
const b=await chromium.launch({args:['--no-proxy-server','--autoplay-policy=no-user-gesture-required','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1']})
let bad=0;const ok=(n,g,w)=>{const o=g===w;if(!o)bad++;console.log(o?'ok':'NG',n,g,'/',w)}
const SH=(process.env.SHOT||'900,1700,2400,2900,3400,3800,4200,4700').split(',').map(Number)
const open=async(w,h,l,q='')=>{const c=await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block'}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>/worldend/.test(m.text())&&errs.push(m.text()))
 await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort());await p.addInitScript(l=>{try{localStorage.setItem('hy_name','T');localStorage.setItem('mf-locale',l)}catch{}},l)
 await p.goto('http://127.0.0.1:8078/index.html?lite&nointro'+q);await p.waitForTimeout(2500);await p.mouse.click(3,3);return{c,p,errs}}
if(!process.env.ONLY||process.env.ONLY=='1')for(const [w,h,l] of [[1280,720,'ja'],[375,667,'ja'],[1024,768,'en'],[844,390,'zh'],[768,1024,'ko']]){
 const {c,p,errs}=await open(w,h,l),N=l+w+' '
 await p.evaluate(()=>{document.querySelectorAll('#nmd').forEach(x=>x.remove());try{if(innerWidth>900)Stage.lite=false}catch(e){}SV.ch=Object.keys(CH);S.ch='war';start()});await p.waitForTimeout(700)
 await p.evaluate(()=>{G.floor=100;G.lv=40;G.hp=maxHP();fight(1)});await p.waitForFunction(()=>FK=='boss10'&&FS,null,{timeout:15000});await p.waitForTimeout(2500)
 const go=hp=>p.evaluate(hp=>new Promise(r=>{clearInterval(IV);G.hp=hp||maxHP();B.anim=0;B.intent=WEND();bt();clearInterval(IV);const h0=G.hp,mx=maxHP(),g0=FGN.gain.value,s0=FS,t=performance.now(),o={g0:+g0.toFixed(3),low:9,h0,mx};enemyAct()
  const k=setInterval(()=>{const n=performance.now()-t;if(document.querySelector('.catastrophe canvas'))o.film=true;if(document.querySelector('.wendfx')&&!o.start)o.start=Math.round(n);if(FS===s0)o.low=Math.min(o.low,FGN.gain.value);if(G.hp<h0&&!o.hit){o.hit=Math.round(n);o.dmg=h0-G.hp;o.lowAtHit=+FGN.gain.value.toFixed(4);o.over=!!B.over}
   if(o.hit&&n>o.hit+4200){clearInterval(k);clearInterval(IV);o.low=+o.low.toFixed(4);o.end=+FGN.gain.value.toFixed(3);o.rate=+FS?.playbackRate.value.toFixed(2);o.same=FS===s0;o.left=document.querySelectorAll('.wendfx,.catastrophe').length;o.fk=FK;o.next=B.intent.id;r(o)}if(n>20000){clearInterval(k);r(o)}},20)}),hp)
 const o=await go();console.log(JSON.stringify(o))
 ok(N+'BGMが止まる',o.low<.004&&o.lowAtHit<.004,true);ok(N+'BGMが元の音量・速さで戻る',o.same&&Math.abs(o.end-o.g0)<.01&&o.rate===1,true);ok(N+'ダメージは99%のまま',o.dmg,Math.floor(o.mx*.99));ok(N+'ダメージの時刻',o.hit-o.start>=3300&&o.hit-o.start<4600,true);ok(N+'生きている・次の行動へ',!o.over&&o.next!='wend',true);ok(N+'残り',o.left,0)
 // 流れを実時間で撮る
 await p.evaluate(()=>{clearInterval(IV);G.hp=maxHP();B.anim=0;B.intent=WEND();bt();clearInterval(IV);enemyAct()});const t0=Date.now();for(const t of SH){await p.waitForTimeout(Math.max(0,t-(Date.now()-t0)));await p.screenshot({path:`${OUT}we-${w}-${t}.jpg`,type:'jpeg',quality:80})}
 await p.waitForTimeout(3500);await p.evaluate(()=>clearInterval(IV));ok(N+'前の映像',o.film,true)
 // 倒れるとき・途中でやめたとき
 if(w==1280||w==375){const d=await go(5);ok(N+'HPが足りないと倒れる',d.over,true);ok(N+'エラー',errs.join('|'),'')
  await p.evaluate(()=>{document.getElementById('dfo')?.remove();clearInterval(IV);G.hp=maxHP();fight(1)});await p.waitForTimeout(3500);await p.evaluate(()=>{clearInterval(IV);B.intent=WEND();bt();enemyAct()});await p.waitForTimeout(2500);await p.evaluate(()=>showTitle());await p.waitForTimeout(1500);ok(N+'途中でタイトルへ',await p.evaluate(()=>document.querySelectorAll('.wendfx,.catastrophe').length+':'+mode),'0:title')}
 ok(N+'エラー',errs.join('|'),'');await c.close()}
// 戦闘スピード（ONLY=3）：速くするほど短くなる。ダメージと戻る音は同じ
if(!process.env.ONLY||process.env.ONLY=='3'){let was=1e9;for(const v of [1,2,4,8]){
 const {c,p,errs}=await open(v%4?1280:375,v%4?720:667,'ja'),N='×'+v+' '
 await p.evaluate(v=>{document.querySelectorAll('#nmd').forEach(x=>x.remove());SV.ch=Object.keys(CH);SV.spd=v;S.ch='war';start()},v);await p.waitForTimeout(700)
 await p.evaluate(()=>{G.floor=100;G.lv=40;G.hp=maxHP();fight(1)});await p.waitForFunction(()=>FK=='boss10'&&FS,null,{timeout:15000});await p.waitForTimeout(2500)
 const o=await p.evaluate(()=>new Promise(r=>{clearInterval(IV);G.hp=maxHP();B.anim=0;B.intent=WEND();bt();clearInterval(IV);const h0=G.hp,g0=FGN.gain.value,t=performance.now(),o={low:9};enemyAct()
  const k=setInterval(()=>{const n=performance.now()-t,on=document.querySelector('.wendfx,.catastrophe');if(on)o.start??=n;o.low=Math.min(o.low,FGN.gain.value);if(G.hp<h0&&!o.hit){o.hit=n-o.start;o.ok=h0-G.hp===Math.floor(maxHP()*.99)}if(o.hit&&!on&&!o.end)o.end=n-o.start;if(o.end&&n>o.end+4500||n>20000){clearInterval(k);clearInterval(IV);o.back=Math.abs(FGN.gain.value-g0)<.01;r(o)}},20)}))
 console.log(N,'ダメージまで',Math.round(o.hit),'終わりまで',Math.round(o.end));ok(N+'前の速さより長くない',o.end<was+150,true);was=o.end;ok(N+'99%・BGMが止まって戻る',o.ok&&o.back&&o.low<.03,true);ok(N+'エラー',errs.join('|'),'');await c.close()}}
if(!process.env.ONLY||process.env.ONLY=='2')for(const [w,h] of [[1280,720],[375,667]]){
 const {c,p,errs}=await open(w,h,'ja','&dev=1'),N='マルチ'+w+' '
 await p.evaluate(()=>{MULTI.BAL.pre=0;MULTI.open();MULTI.make();MULTI.bot();MULTI.from(9);MULTI.go()});await p.waitForFunction(()=>FK=='boss10'&&FS,null,{timeout:15000});await p.waitForTimeout(5500)
 const o=await p.evaluate(()=>new Promise(r=>{const s=MULTI._t.S,e=s.e;s.ps.forEach(q=>{q.hp=q.mx;q.b=0;q.cd=50;q.st={}});e.q[0]={...e.q[0],c:{id:'wend',fid:'wend',n:'ワールドエンド',t:'grv',v:99,ct:15,mp:0,mg:false,hits:1,m:0,p:0,pct:8,we:1,r:WEND()}};e.st={};e.et=0;e.ed=.1;const g0=FGN.gain.value,t=performance.now(),o={low:9,n:0};let was=0
  const k=setInterval(()=>{const n=performance.now()-t,S=MULTI._t.S,q=document.querySelector('.wendfx');if(q&&!was)o.n++;was=!!q;if(q&&!o.start)o.start=n;o.low=Math.min(o.low,FGN.gain.value);if(S.ps[0].hp<S.ps[0].mx&&!o.hit){o.hit=Math.round(n-o.start);o.dmg=S.ps.map(p=>p.ch=='ast'?0:(p.ch=='gori'?5:0)+p.mx-p.hp-Math.floor(p.mx*.99)).join();o.ch=S.ps.map(p=>p.ch+p.hp+'/'+p.mx).join();S.e.ed=1e9}if(o.hit&&n-o.start>o.hit+4200){clearInterval(k);o.low=+o.low.toFixed(4);o.back=Math.abs(FGN.gain.value-g0)<.01;o.intro=document.querySelectorAll('.mint').length;o.left=document.querySelectorAll('.wendfx,.catastrophe').length;r(o)}if(n>20000){clearInterval(k);r(o)}},20)}))
 console.log(JSON.stringify(o));ok(N+'1回だけ・3.6秒後に全員へ99%',o.n==1&&o.hit>3300&&o.hit<4700&&/^0(,0)*$/.test(o.dmg),true);ok(N+'BGMが止まって戻る',o.low<.004&&o.back,true);ok(N+'残り',o.left,0);ok(N+'エラー',errs.join('|'),'');await c.close()}
await b.close();console.log(bad?'NG '+bad:'all ok');process.exit(bad?1:0)
