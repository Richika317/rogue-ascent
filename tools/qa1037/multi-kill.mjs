// 全滅の画面：一人ずつ、何で倒れたか（攻撃・グラビティ・毒・カウンター・クリティカル）が右に出るか、はみ出さないか（8画面比）
const pw=await import(process.env.PW||'playwright').then(m=>m.default||m);let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'ok':'NG',n,v?'':JSON.stringify(x))};
const b=await pw.chromium.launch({args:['--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1']}),c=await b.newContext({viewport:{width:1280,height:720},serviceWorkers:'block',locale:'ja'});await c.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort());
const p=await c.newPage();p.on('pageerror',e=>ok('エラー '+e.message,0));await p.goto('http://127.0.0.1:8078/?lite&nointro&dev=1');await p.waitForTimeout(2500);
const start=()=>p.evaluate(()=>{document.getElementById('nmd')?.remove();const B=MULTI.BAL;B.pre=0;B.intro=0;MULTI.open();MULTI.ch('war');MULTI.name('ながいなまえのプレイヤー');MULTI.make();for(let i=0;i<3;i++)MULTI.bot();const s=MULTI._t.S;['mage','ast','gard'].forEach((k,i)=>s.ps[i+1].ch=k);s.from=9;MULTI.go()});await start();
const r=await p.evaluate(()=>{const s=MULTI._t.S,T=MULTI._t,R=Math.random,out=[];s.ps.forEach(q=>{q.ac=[null,null,null,null];q.b=0;q.hand=[]});const e=s.e;e.w=0;
 const at=(o,c,rnd)=>{o.hp=5;o.mp=0;Math.random=rnd||(()=>.6);T.useCard(s,e,[o],c,1,true);Math.random=R;out.push([o.dead,o.kl])};
 const g=e.deck.find(x=>x.t=='grv')||T.pickE(s),n=e.deck.find(x=>x.t=='atk'&&x.v)||e.deck.find(x=>x.v&&!x.bsp);
 at(s.ps[0],n);at(s.ps[1],n,()=>.06);
 const v=s.ps[2];v.hp=3;v.mp=0;v.st.psn={n:.01,v:9,by:''};e.et=-99;e.ed=999;T.step(s,.05);out.push([v.dead,v.kl]);
 const k=s.ps[3];k.hp=4;k.b=0;e.st.ctr={n:1,m:1,by:{[k.id]:50}};e.q[0].c={...n,n:'盾',t:'def',v:1};e.et=999;e.ed=1;T.step(s,.05);out.push([k.dead,k.kl]);T.step(s,.05);return{out,ph:s.phase}});
ok('4人とも理由が残る',r.out.every(x=>x[0]&&x[1]),r);ok('クリティカル',r.out[1][1]?.cr===1,r.out[1]);ok('毒',r.out[2][1]?.c=='毒',r.out[2]);ok('カウンター',r.out[3][1]?.c=='カウンター',r.out[3]);ok('全滅',r.ph=='over',r.ph);
/* いちばん長い技の名前でも入るか */
await p.evaluate(()=>{const s=MULTI._t.S;s.ps[0].kl={e:'迷宮の主',c:'ワールドエンド',v:12345,cr:1};s.ps.forEach(q=>q.dmg=54321);document.querySelector('#mlt .mend').__q='x'});await p.waitForTimeout(700);
for(const [w,h] of [[1280,720],[667,375],[1680,720],[1024,768],[375,667],[360,800],[768,1024],[600,800]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(350);const q=await p.evaluate(()=>{const m=document.querySelector('#mlt .mres'),R=m.getBoundingClientRect(),B=[...m.querySelectorAll('td,td span')].filter(e=>{const r=e.getBoundingClientRect();return r.right>R.right+1||r.left<R.left-1}).length;const ks=[...m.querySelectorAll('tr')].map(t=>t.querySelector('.mkl').getBoundingClientRect().left>=t.children[1].getBoundingClientRect().right-2);return{B,sw:m.scrollWidth-m.clientWidth,sh:m.scrollHeight-m.clientHeight,n:m.querySelectorAll('.mkl span').length,right:ks.every(Boolean)}});ok(w+'x'+h,!q.B&&q.sw<=1&&q.n==14&&q.right,q);if(w==1280||w==375||w==667)await p.screenshot({path:`/tmp/kill-${w}.png`})}
await b.close();console.log(bad?'NG '+bad:'全部ok');process.exit(bad?1:0)
