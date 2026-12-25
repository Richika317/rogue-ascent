// マルチの敵のカードの引き方を、本編の敵（enemyDraw）と同じボス・同じデッキで比べる。バフの回数・カウンター・手札減少の数字も確かめる
const pw=await import(process.env.PW||'playwright').then(m=>m.default||m),N=+process.env.N||40000;
const b=await pw.chromium.launch({args:['--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1']});const c=await b.newContext({serviceWorkers:'block',locale:'ja'});await c.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort());const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://127.0.0.1:8078/?lite&nointro&dev=1');await p.waitForTimeout(2500);
console.log(await p.evaluate(N=>{const T=MULTI._t,out=[],mk1=f=>{const s=T.newRoom();for(let i=0;i<2;i++)s.ps.push(T.mkP({id:'p'+i,n:'p'+i,ch:'war'},!i));T.floorS(s,f);s.e.w=0;s.ps.forEach(q=>{q.hp=q.mx=1e7});return s};
 for(let f=0;f<10;f++){const s=mk1(f),e=s.e;
  // 本編の抽選に、同じデッキ・同じ名前・同じ形態を渡す
  const F=(BF[e.n]||[]).length>1?BF[e.n]:null,E={deck:e.deck.map(c=>({...c})),boss:1,n:e.n,bn:e.n,forms:F,fi:0,mp:1e9,hp:1,max:1,spn:0},M={},A={};B=null;for(let i=0;i<N;i++){const q=enemyDraw(E);M[q.id]=(M[q.id]||0)+1}
  e.mp=1e9;let pv={},rep=0,run=0;for(let i=0;i<N;i++){const q=T.pickE(s);A[q.id]=(A[q.id]||0)+1;const k={wall:'defup'}[q.t]||q.t;if(['atkup','mgup','defup','ctr'].includes(k)){if(pv[k]!=null&&i-pv[k]<=4)rep++;pv[k]=i}}
  let mx=0;for(const k of new Set([...Object.keys(M),...Object.keys(A)]))mx=Math.max(mx,Math.abs((M[k]||0)-(A[k]||0))/N);out.push(`${e.n} ${e.deck.length}枚 本編との出方の差 最大${(mx*100).toFixed(2)}% 4回以内に同じバフ${rep}`)}
 // 実際の戦闘の流れ：バフが効いているあいだに同じバフを使った回数、続けて使った回数
 let uses=0,adj=0,dup=0;for(let f=0;f<10;f++){const s=mk1(f);let last='';for(let i=0;i<4000;i++){const e=s.e,q=e.q[0].c;e.hp=e.mx=1e7;if(['atkup','mgup'].includes(q.t)){uses++;if(last==q.t)adj++;if(e.st[q.t=='atkup'?'up':'mg'])dup++}last=q.t;e.et=e.ed;e.st.frz=e.st.par=e.st.slp=null;e.bt=0;T.step(s,.01);s.ps.forEach(p=>{p.hp=1e7;p.dead=false})}}out.push(`戦闘の流れ 攻撃バフ${uses}回 続けて使った${adj} 効いているのに使った${dup}`);
 // バフの中身
 {const s=mk1(1),e=s.e,q=s.ps[0],A=(c)=>({id:'a10',n:'x',t:'atk',v:100,ct:1,mp:0,hits:1,...c}),act=c=>{e.q[0]={k:1,c,all:1};e.et=e.ed;T.step(s,.001)},dmg=c=>{let d=0;q.hp=1e7;q.st.def=q.st.def||null;act(c);d=1e7-q.hp;return Math.round(d/100*10)/10};
  act({id:'ap1',n:'u',t:'atkup',v:0,ct:1,mp:0,m:1.5});out.push('物理アップ：攻撃3回 '+[0,1,2].map(()=>dmg(A())).join(' ')+'（約1.5 1.5 1.0）');
  e.st.dn={n:2,m:.5};act(A({t:'def'}));const x=[dmg(A()),dmg(A())];out.push('攻撃ダウン（盾→攻撃→攻撃） '+x+'（約0.5 1.0）');e.b=0;
  q.st.def={n:3,v:50};out.push('防御アップ50：4回 '+[0,1,2,3].map(()=>dmg(A())).join(' ')+'（約0.5 0.5 0.5 1.0）');
  e.st={};act({id:'c1',n:'c',t:'ctr',v:0,ct:1,mp:0,m:1});e.st.ctr.by={p0:300,p1:40};s.ps.forEach(p=>p.hp=1e7);const h=()=>s.ps.map(p=>1e7-p.hp).join('/'),L=[];for(let i=0;i<3;i++){act({id:'d1',n:'d',t:'def',v:1,ct:1,mp:0});L.push(h())}out.push('敵のカウンター（300と40を受けた） '+L.join(' → ')+'（3回目に300/40）');
  act(A({loss:1,bsp:true,id:'bsp0'}));q.cd=.001;T.step(s,.01);out.push('手札−1：手札'+q.hand.length+'枚');q.hand=[];q.cd=.001;T.step(s,.01);out.push('その次：手札'+q.hand.length+'枚');
  q.st.par={t:4};let z=0;for(let i=0;i<200&&!q.st.frz;i++)act({id:'fz1',n:'f',t:'freeze',v:0,ct:1,mp:0,p:100});out.push('麻痺中に氷結 → '+Object.keys(q.st).filter(k=>q.st[k]&&['par','frz','slp'].includes(k)))}
 return out.join('\n')},N));await b.close()
