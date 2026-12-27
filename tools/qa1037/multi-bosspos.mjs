// ボスの絵の位置と大きさが本編とマルチで同じか（10体、形態変化後も、画面比ごと）。数字は画面に対する％（左・上・幅・高さ）
const pw=await import(process.env.PW||'playwright').then(m=>m.default||m);let bad=0,max=0;
const b=await pw.chromium.launch({args:['--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1']}),c=await b.newContext({viewport:{width:1280,height:720},serviceWorkers:'block',locale:'ja'});await c.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort());
const SZ=(process.env.SZ?process.env.SZ.split(','):['1280x720','667x375','1680x720','1024x768','375x667','360x800','768x1024']).map(s=>s.split('x').map(Number));
const open=async()=>{const p=await c.newPage();p.on('pageerror',e=>{bad++;console.log('エラー',e.message)});await p.goto('http://127.0.0.1:8078/?lite&nointro&dev=1');await p.waitForTimeout(2300);await p.evaluate(()=>document.getElementById('nmd')?.remove());return p};
/* 息をする動きを止めて、絵の中身（余白を除いた object-fit の内側）で測る */
const rect=(p,q)=>p.evaluate(q=>{/* 顔を隠さないためのずれは画面の並びで変わるので、外して比べる */const g=document.querySelector(q);if(!g)return null;const sh=[g.style.getPropertyValue('--fx')||g.parentElement.style.getPropertyValue('--fx')||'0',g.style.getPropertyValue('--fy')||g.parentElement.style.getPropertyValue('--fy')||'0'].map(parseFloat);const i=document.querySelector(q);if(!i||!i.naturalWidth)return null;for(let e=i,k=0;e&&k<3;e=e.parentElement,k++)e.style.setProperty('animation','none','important');const r=i.getBoundingClientRect(),W=innerWidth,H=innerHeight,s=getComputedStyle(i),k=s.objectFit=='contain'?Math.min(r.width/i.naturalWidth,r.height/i.naturalHeight):0,w=k?i.naturalWidth*k:r.width,h=k?i.naturalHeight*k:r.height,op=s.objectPosition.split(' ').map(x=>parseFloat(x)/100),x=r.left+(r.width-w)*op[0],y=r.top+(r.height-h)*op[1];return[(x-sh[0])/W,(y-sh[1])/H,w/W,h/H].map(v=>Math.round(v*1000)/10).concat(i.src.split('/').pop(),sh.join(','))},q);
const A=await open(),M=await open();
await A.evaluate(()=>{SV.tutDone=1;S.ch='war';start()});await A.waitForTimeout(1200);
await M.evaluate(()=>{MULTI.BAL.pre=0;MULTI.BAL.intro=0;MULTI.BAL.lost=1e9;MULTI.open();MULTI.make();for(let i=0;i<3;i++)MULTI.bot();MULTI.go()});await M.waitForTimeout(700);
for(const i of (process.env.F?process.env.F.split(',').map(Number):[0,1,2,3,4,5,6,7,8,9])){
 await A.evaluate(i=>{G.floor=(i+1)*10;G.hp=999;fight(1);clearInterval(IV)},i);await A.waitForTimeout(700);
 const n=await A.evaluate(i=>(BF[BOSS[i][0]]||[0]).length,i);
 for(let f=0;f<n;f++){
  await A.evaluate(([i,f])=>{const F=BF[BOSS[i][0]],E=B.e;if(F){E.fi=f;E.e='img:'+F[f][0];E.sc=F[f][1]}B.over=0;B.lock=1;clearInterval(IV);window.__bt=window.__bt||bt;window.__bt()},[i,f]);
  await M.evaluate(([i,f])=>{const T=MULTI._t,s=T.S;if(s.floor!=i){MULTI.back();MULTI.from(i);MULTI.go()}const e=T.S.e;e.fi=f;e.et=-1e9;T.S.ps.forEach(p=>{p.cd=1e9;p.hand=[]})},[i,f]);
  for(const[w,h]of SZ){for(const p of[A,M])await p.setViewportSize({width:w,height:h});await A.evaluate(()=>{clearInterval(IV);window.__bt()});await A.waitForTimeout(420);
   const a=await rect(A,'.arena .aenemy img'),m=await rect(M,'#mlt .mboss>img');if(!a||!m){bad++;console.log('NG 測れない',i,f,w+'x'+h,a,m);continue}
   const d=Math.max(...a.slice(0,4).map((v,k)=>Math.abs(v-m[k])));max=Math.max(max,d);if(d>1.5||a[4].split('?')[0]!=m[4].split('?')[0]){bad++;console.log('NG',await A.evaluate(i=>BOSS[i][0],i),f,w+'x'+h,'本編',a.join(' '),'マルチ',m.join(' '))}
   /* 顔の真ん中が画面の中にあり、カード・立ち絵の枠・仲間の枠に隠れていないか */
   const fc=await M.evaluate(()=>{const I=document.querySelector('#mlt .mboss>img'),f=FACE[I.src.split('/').pop().replace(/\.\w+$/,'')];if(!f)return'顔の位置なし';const r=I.getBoundingClientRect(),k=Math.min(r.width/I.naturalWidth,r.height/I.naturalHeight),x=r.left+(r.width-I.naturalWidth*k)/2+f[0]*I.naturalWidth*k,y=r.top+(r.height-I.naturalHeight*k)/2+f[1]*I.naturalHeight*k;const hit=['.mqc','.mpl','.atg','.mcards','.mbig','.mshw'].find(q=>[...document.querySelectorAll('#mlt '+q)].some(e=>{const b=e.getBoundingClientRect();return x>b.left&&x<b.right&&y>b.top&&y<b.bottom}));return x<0||y<0||x>innerWidth||y>innerHeight?'画面の外 '+Math.round(x)+','+Math.round(y):hit||''});if(fc){bad++;console.log('NG 顔が隠れる',i,f,w+'x'+h,fc)}
   if(process.env.SHOT&&(w==1280||w==375)&&f==n-1){await A.screenshot({path:`/tmp/bp-a-${i}-${w}.png`});await M.screenshot({path:`/tmp/bp-m-${i}-${w}.png`})}}}}
await b.close();console.log(bad?'NG '+bad:'全部ok','一番大きい差',max.toFixed(1)+'%');process.exit(bad?1:0)
