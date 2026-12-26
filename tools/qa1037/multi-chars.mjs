// マルチのバランス：キャラごとの強さ。自動の仲間だけで1階から通しで戦わせる。1人なら13人それぞれ N 回、2〜4人は1人目をそのキャラに固定して残りはランダム。
// 使い方：N=40 node multi-chars.mjs 人数   出るもの：踏破、平均クリア階、負けた階、与ダメージの割合（1.00＝人数割り）、倒れた割合（1階ごと）
const pw=await import(process.env.PW||'playwright').then(m=>m.default||m),N=+process.env.N||40,n=+process.argv[2]||1;
const b=await pw.chromium.launch({args:['--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1']}),c=await b.newContext({serviceWorkers:'block',locale:'ja'});await c.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort());
const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://127.0.0.1:8078/?lite&nointro&dev=1');await p.waitForTimeout(2500);
if(process.env.SET)await p.evaluate(t=>{(0,eval)(t)},process.env.SET);
const K=(await p.evaluate(()=>Object.keys(CH).filter(k=>CH[k].fc))).filter(k=>!process.env.ONLY||process.env.ONLY.split(',').includes(k));let W=0,T=0;
for(const ch of K){const R=await p.evaluate(([ch,n,N])=>{const T=MULTI._t,A=Object.keys(CH).filter(k=>CH[k].fc),o={nm:CH[ch].n,win:0,sum:0,end:{},sh:0,shn:0,ko:0};
 for(let g=0;g<N;g++){const s=T.newRoom();for(let i=0;i<n;i++){const k=i?A[Math.floor(Math.random()*A.length)]:ch,q=T.mkP({id:'b'+i,n:'b'+i,ch:k,bot:1,al:T.myAcc(k)},!i);q.bot=true;s.ps.push(q)}T.preS(s,0);s.ps.forEach(q=>q.hp=q.mx);let ms=0,was=s.ps.map(()=>0);
  while(1){T.step(s,.05);ms+=.05;if(s.phase=='battle')continue;const me=s.ps[0];if(!s.pre){const d=s.ps.map((q,i)=>q.dmg-was[i]),t=d.reduce((a,b)=>a+b,0);was=s.ps.map(q=>q.dmg);if(t){o.sh+=d[0]/t*n;o.shn++}if(me.dead)o.ko++}
   if(s.phase=='clear'){s.ps.forEach(q=>T.botRw(s,q));T.floorS(s,s.floor+(s.pre?0:1));continue}if(s.phase=='win'){o.win++;o.sum+=10;break}o.sum+=s.floor;o.end[s.floor+1]=(o.end[s.floor+1]||0)+1;break}}return o},[ch,n,N]);W+=R.win;T+=N;
 console.log(`${n}人 ${R.nm}(${ch}) 踏破${R.win}/${N} 平均${(R.sum/N).toFixed(1)}階 与ダメ${(R.sh/R.shn).toFixed(2)} 倒れた${(R.ko/R.shn*100).toFixed(0)}% 負けた階${JSON.stringify(R.end)}`)}
console.log(`合計 ${W}/${T}`);await b.close();
