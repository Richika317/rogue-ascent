// ボス戦リプレイ：本当に戦う→送信待ち→（まねた）サーバーへ送る→みんなの履歴から開いて最後まで再生→戻る。最後の場面が戦いの終わりと同じか、エラーが出ないか（縦横、10階と形態変化のある40階、勝ちと負け）
const {chromium}=await import(process.env.PW||'playwright').then(m=>m.default||m);const base=process.env.BASE||'http://127.0.0.1:8078/',OUT=process.env.OUT||'/tmp/mf-qa/';let ng=0;
const b=await chromium.launch({args:['--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1','--mute-audio']});
for(const [w,h,fl,ch,win] of [[1280,720,10,'war',1],[375,667,40,'slime',1],[1280,720,100,'gra',1],[375,667,30,'noct',0],[667,375,70,'far',0]]){
 const er=[],c=await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block',locale:'ja-JP'});await c.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort());await c.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
 const p=await c.newPage();p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{if(m.type()=='error'&&!/ERR_|Failed to load|net::/.test(m.text()))er.push(m.text().slice(0,200))});
 await p.goto(base+'?lite&nointro');await p.waitForFunction(()=>typeof showTitle=='function'&&document.querySelector('.ttl'),null,{timeout:60000});await p.waitForTimeout(900);
 const a=await p.evaluate(async([fl,ch,win])=>{document.querySelectorAll('#nmd').forEach(x=>x.remove());const W=ms=>new Promise(r=>setTimeout(r,ms));
  window.DBM={};onInit=async()=>{ON.canW=true;ON.uid=ON.suid='LOCAL_ONLY';return{doc:q=>({set:async d=>{DBM[q]=JSON.parse(JSON.stringify(d))},get:async()=>({exists:!!DBM[q],data:()=>DBM[q]})})}};
  SV.name='A';SV.tutDone=1;SV.share=true;SV.ch=Object.keys(CH);SV.spd=8;save();G=null;S.ch=ch;start();G.floor=fl;G.lv=35;if(ch=='slime')G.spe='tf2';G.hp=maxHP();G.mp=maxMP();fight(1);
  const t0=Date.now();while(Date.now()-t0<150000){await W(60);if(!B)break;if(B.over&&(B.dead==2||document.getElementById('dfo')||mode=='victory'))break;if(B.over)continue;if(win){G.hp=Math.max(G.hp,maxHP()*.6|0);if(B.n>18*(1+(B.e.fi||0)))B.e.hp=Math.min(B.e.hp,3)}else if(B.n>16)G.hp=1;
   if(B.hand&&!B.anim&&!B.lock){let i=[...B.hand.keys()].filter(i=>{const q=mk(B.hand[i]);return q.mp<=G.mp&&!fLock(q)});if(i.length&&Math.random()<.9)tap(i[Math.random()*i.length|0]);else doShuf()}}
  const n=B.n,en=B.e.n,hp=G.hp,eh=B.e.hp;await W(2500);if(!win){document.getElementById('dfb')?.click();await W(800);if(mode!='result')lose()}else{G.hp=0;lose()}await W(500);const r=SV.hist[0];
  for(let i=0;i<60&&!r.rpst;i++){await onPost(r,1);await rpFlushQ();await W(300)}
  return{n,en,hp,eh,rp:r.rp,rpst:r.rpst,q:rpQ().length,keys:Object.keys(DBM).length,id:r.t.toString(36)+'_LOCAL_ONLY'}},[fl,ch,win]);
 if(!a.rpst){ng++;console.log('NG 送れない',JSON.stringify(a),er.slice(0,2));await c.close();continue}
 const z=await p.evaluate(async([id])=>{const W=ms=>new Promise(r=>setTimeout(r,ms));showTitle();await W(500);ON.runs=[{...DBM['runs/'+id],id}];ON.players=ON.players||{};onlOpen(id);await W(600);const o={};o.btn=!!document.querySelector('button[onclick^="rpPick"]');document.querySelector('button[onclick^="rpPick"]')?.click();await W(200);document.querySelector('button[onclick^="rpOpen"]')?.click();
  for(let i=0;i<200&&!(RP.on&&RP.play&&!RP.wait);i++)await W(200);o.open=!!RP.on;o.frames=RP.o?.ss.length;o.dur=RP.dur;o.ms=[];document.getElementById('rpSp').click();document.getElementById('rpSp').click();const t0=Date.now();let bad=0,seen=0,last=-1;while(RP.on&&RP.t<RP.dur&&Date.now()-t0<60000){await W(100);if(RP.last!=last){last=RP.last;seen++}const T=document.querySelector('#app').innerText;if(/undefined|NaN/.test(T))bad++}
  /* 残りは飛ばして最後の場面へ */const s=document.getElementById('rpSl');s.value=s.max;s.oninput();await W(400);o.seen=seen;o.bad=bad;o.end=[B.e.n,G.hp,B.e.hp,B.over];return o},[a.id]);
 await p.screenshot({path:`${OUT}rp_${w}_${fl}.jpg`,type:'jpeg',quality:60});
 const y=await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));document.getElementById('rpX').click();await W(500);return{rpv:window.RPV,on:RP.on,G:!!G,left:document.querySelectorAll('#rpb,#rpc,#rpld').length,back:document.querySelector('#app').innerText.includes('投稿者')}});
 const ok=z.btn&&z.open&&!z.bad&&z.end[3]&&z.end[0]==a.en&&(a.eh<=0?z.end[2]<=0:1)&&(win||z.end[1]<=0)&&!y.rpv&&!y.on&&!y.G&&!y.left&&y.back&&!er.length;if(!ok)ng++;
 console.log(ok?'ok':'NG',`${w}x${h} ${fl}階 ${ch} ${win?'勝ち':'負け'}`,JSON.stringify(a),JSON.stringify(z),JSON.stringify(y),er.slice(0,3).join(' | '));await c.close()}
console.log(ng?'NG '+ng:'all ok');await b.close();
