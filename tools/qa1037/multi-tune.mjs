// マルチ：階ごとの勝率と、勝つまでの時間。自動の仲間の組をM個作り、各階で1回ずつ戦わせて、勝った組だけを増やして次の階へ進める（どの階も同じ回数で測れる）
// 引数＝人数、M=組の数、TUNE=回数 で目標（TW 勝率・TT 秒）に合う HP と威力の倍率を階ごとに探す。DAMP=0.4 で1回に直す幅を小さく（1人のように行き過ぎて振れるとき）
const pw=await import(process.env.PW).then(m=>m.default||m);const n=+process.argv[2],M=+process.env.M||100;const b=await pw.chromium.launch({args:['--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1']}),c=await b.newContext({serviceWorkers:'block'});await c.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort());
const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://127.0.0.1:8078/?lite&nointro&dev=1');await p.waitForTimeout(2500);
if(process.env.AI0)await p.evaluate(()=>{MULTI.BAL.ai=0});if(process.env.SET)await p.evaluate(x=>eval(x),process.env.SET);
await p.evaluate(([n,M])=>{const T=MULTI._t,B=MULTI.BAL,K=Object.keys(CH).filter(k=>CH[k].fc);window.P=[];const N1=n-1;
 for(let g=0;g<M;g++){const s=T.newRoom();for(let i=0;i<n;i++){const L=K.filter(k=>!s.ps.some(q=>q.ch==k)),q=T.mkP({id:'b'+i,n:'b'+i,ch:L[Math.floor(Math.random()*L.length)],bot:1,al:T.myAcc('gra')},i==0);q.bot=true;s.ps.push(q)}T.preS(s,0);s.ps.forEach(q=>q.hp=q.mx);s.ps.forEach(q=>T.botRw(s,q));P.push(JSON.stringify(s))}
 window.fight=(i,h,a,from,to,keep)=>{if(h)B.hpk[i][N1]=h;if(a)B.atk[i][N1]=a;const o=[];for(let g=from;g<to;g++){const s=JSON.parse(P[g%P.length]);T.floorS(s,i);let m=0;while(m<2400&&s.phase=='battle'){T.step(s,.05);m+=.05}const w=s.phase=='clear'||s.phase=='win';o.push([w?1:0,s.e.bt]);if(w&&keep){if(s.phase=='clear')s.ps.forEach(q=>T.botRw(s,q));keep.push(JSON.stringify(s))}}return o};
 window.W=[];window.nextP=()=>{const L=W;W=[];if(!L.length)return 0;P=Array.from({length:M},(_,k)=>L[k%L.length]);return L.length}},[n,M]);
const run=async(i,h,a,N,keep)=>{const o=[];for(let g=0;g<N;g+=10)o.push(...await p.evaluate(([i,h,a,f,t,k])=>fight(i,h,a,f,t,k?W:null),[i,h,a,g,Math.min(N,g+10),keep]));const w=o.filter(x=>x[0]);return{w:w.length/o.length,t:w.length?w.reduce((x,y)=>x+y[1],0)/w.length:0,l:o.length>w.length?o.filter(x=>!x[0]).reduce((x,y)=>x+y[1],0)/(o.length-w.length):0}};
const t0=Date.now(),TW=[80,74,69,63,58,52,47,41,36,30],TT=[60,73,87,100,113,127,140,153,167,180];
for(let i=0;i<10;i++){let h=0,a=0;if(process.env.TUNE){[h,a]=await p.evaluate(([i,n])=>[MULTI.BAL.hpk[i][n-1],MULTI.BAL.atk[i][n-1]],[i,n]);const lg=x=>Math.log(x/(1-x));
  const H=[],A=[];for(let k=0;k<+process.env.TUNE;k++){const r=await run(i,h,a,M),g=(+process.env.DAMP||1)/(1+Math.max(0,k-3)*.3),w=Math.min(.97,Math.max(.03,r.w));if(process.env.V)console.log('  ',i+1,h.toFixed(2),a.toFixed(2),Math.round(r.w*100)+'%',Math.round(r.t));
   if(r.t)h*=Math.min(2,Math.max(.4,(TT[i]/r.t)**g));else h*=.5;a*=Math.exp(Math.min(.6,Math.max(-.6,(lg(w)-lg(TW[i]/100))*.25*g)));a=Math.max(.05,a);H.push(Math.log(h));A.push(Math.log(a))}
  const av=L=>Math.exp(L.slice(-5).reduce((x,y)=>x+y,0)/Math.min(5,L.length));h=av(H);a=av(A)}
 const r=await run(i,h,a,M,true),left=await p.evaluate(()=>nextP());console.log(`${n}人 ${i+1}階 勝率${Math.round(r.w*100)}% 勝つまで${Math.round(r.t)}秒 負けるまで${Math.round(r.l)}秒${h?` HP×${h.toFixed(3)} 威力×${a.toFixed(3)}`:''} [${Math.round((Date.now()-t0)/1000)}s]`);if(!left){console.log('全滅');break}}
await b.close();
