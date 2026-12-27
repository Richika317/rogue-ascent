/* マルチの戦闘が本編と同じ計算かを調べる。全キャラ×全カードで、①威力・CT・MP・確率・毒の強さ ②実際に何百回も撃って、ダメージ・盾・回復・MPの平均、状態異常の割合
   ③ボス10体の全カードを受けたときの平均 を比べる。わざと変えてある所（敵のCT1.5倍、氷5秒、麻痺2枚、睡眠、攻撃ダウン1枚、仲間の回復）は比べない */
const pw=(await import(process.env.PW||'playwright')).default,N=+process.env.N||400
const b=await pw.chromium.launch({args:['--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1']}),x=await b.newContext({serviceWorkers:'block',locale:'ja'})
await x.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort())
const p=await x.newPage(),er=[];p.on('pageerror',e=>er.push(e.message));await p.goto('http://127.0.0.1:8078/?lite&nointro&dev=1');await p.waitForTimeout(2500)
let ng=0;const chs=await p.evaluate(()=>Object.keys(CH).filter(k=>CH[k].fc))
for(const ch of process.env.CHS?process.env.CHS.split(','):chs){const r=await p.evaluate(([ch,N,KS])=>{const T=MULTI._t,out=[],near=(a,b,sd,min)=>Math.abs(a-b)<=Math.max(min,4.5*sd)
 const st0=window.setTimeout;window.setTimeout=()=>0;const oPop=popN;popN=()=>{};const oT=toast;toast=()=>{}
 try{
 SV.tutDone=1;G=null;S.ch=ch;start();G.lv=20;G.acc=[];G.floor=40;fight(1);clearInterval(IV)
 const s=T.newRoom();s.ps.push(T.mkP({id:'x',n:'x',ch},true));T.floorS(s,3);const q=s.ps[0];q.lv=20;q.ac=[null,null,null,null];q.sp='';const F=T.pwr(3),sc=Math.round(F*100)
 const K=Object.keys(CARDS).filter(k=>['atk','pierce','drain','multi','def','wall','heal','poison','para','freeze','sleep','sbk'].includes(CARDS[k].t)&&!CARDS[k].sp&&!CARDS[k].bsp&&!EXCL.has(k)&&!NOENH.has(k)&&!/^(bt|lm|bi|sp|tf)/.test(k)&&k!='a17'&&(!KS||KS.includes(k)))
 const stat=L=>{const m=L.reduce((a,x)=>a+x,0)/L.length;return[m,Math.sqrt(L.reduce((a,x)=>a+(x-m)**2,0)/L.length/L.length)]}
 const cmp=(nm,A,B2)=>{for(const key in A){const[a,sa]=stat(A[key]),[c,sb]=stat(B2[key]);if(!near(a,c,Math.hypot(sa,sb),Math.max(.6,Math.abs(a)*.012)))out.push(`${nm} ${key} 本編${a.toFixed(2)} マルチ${c.toFixed(2)}`)}}
 let n=0;const CP=id=>{const g=G,b=B;G=null;B=null;try{return T.cardP(id,q)}finally{G=g;B=b}}   // マルチの画面では G も B もない
 for(const hpq of [1,.4])for(const k of K)for(const e of ['', '+2']){n++;const id=k+e,key=k+'+'+(e.slice(1)||0)+'+'+sc
  const mx=q.mx,HP0=Math.round(maxHP()*hpq)
  const reset=()=>{B.over=0;B.enr=0;B.S={p:nS(),e:nS()};B._ccI={p:{},e:{}};B._cc=null;B.pB=40;B.eB=30;B.e.hp=B.e.max=1e7;G.hp=HP0;G.mp=maxMP();B.wf=0;B.dgq=0;B.mq=0;B.gtn=0;B.ova=0;B.ovq=0;B.tea=null;B.dop=null;B.fen=0;B.vsv=0;B.nopop=0;B.dfm=null}
  const mreset=()=>{s.phase='battle';s.e.hp=s.e.mx=1e7;s.e.b=30;s.e.st={};s.e.gr={};s.e.enr=0;s.e.w=0;s.ev=[];q.hp=Math.round(HP0);q.mx=maxHP();q.mm=maxMP();q.mp=q.mm;q.b=40;q.st={};q.gr={};q.dead=false;Object.assign(q,{mq:0,dgq:0,gtn:0,ova:0,ovq:0,wf:0,fen:0,tf:0,vsv:0,grg:0,tea:0,dop:0})}
  reset();mreset();const c1=mk(key),c2=CP(id),ct1=effCT(c1);if(!e||1){if(Math.abs(ct1-c2.ct)>.06)out.push(id+` CT ${ct1}/${c2.ct}`);if((c1.mp||0)!=c2.mp)out.push(id+` MP ${c1.mp}/${c2.mp}`);const a=aV(c1,1),v=T.acV(q,c2,F);if(['def','wall','heal'].includes(c1.t)?0:c1.v&&Math.abs(a-v)>1)out.push(id+` 威力 ${a}/${v}`)}
  const A={敵ダメージ:[],盾:[],HP:[],MP:[],毒:[],異常:[],敵の盾:[]},M={敵ダメージ:[],盾:[],HP:[],MP:[],毒:[],異常:[],敵の盾:[]}
  for(let i=0;i<N;i++){reset();play(mk(key),1);const Z=B.S.e;A.敵ダメージ.push(1e7-B.e.hp);A.盾.push(B.pB);A.HP.push(G.hp);A.MP.push(G.mp);A.毒.push(Z.poison);A.異常.push(Z.frz>0||Z.para>0||Z.slp?100:0);A.敵の盾.push(B.eB)
   mreset();T.useCard(s,q,[s.e],{...c2},F,false);const E=s.e;M.敵ダメージ.push(1e7-E.hp);M.盾.push(q.b);M.HP.push(q.hp);M.MP.push(q.mp);M.毒.push(E.st.psn?E.st.psn.v:0);M.異常.push(E.st.frz||E.st.par||E.st.slp?100:0);M.敵の盾.push(E.b)}
  cmp(id+(hpq<1?'(HP4割)':''),A,M)}
 /* ボスのカードを受ける */
 for(let f=0;f<10&&!KS;f++){G.floor=(f+1)*10;fight(1);clearInterval(IV);T.floorS(s,f);const D=B.e.deck,seen=new Set();for(const c of D){const key=c.fid+c.v;if(seen.has(key)||c.t=='grv'||['atkup','mgup','defup','ctr'].includes(c.t))continue;seen.add(key);n++
   const m={id:c.id,n:c.n,t:c.t,v:c.v||0,ct:c.ct,mp:0,mg:!!c.mg,p:c.p||0,pw:c.pw||0,st:c.st||'',hits:c.hits||(c.t=='multi'?mhN(c):1),pierce:!!c.pierce||c.t=='pierce',drain:!!c.drain||c.t=='drain',acc:c.acc||0,bsp:!!c.bsp,m:c.m||0,loss:c.handLoss||0,blk:c.blk||0,r:c}
   const HP=100000,A={HP:[],盾:[],敵の盾:[],毒:[],異常:[],敵HP:[]},M={HP:[],盾:[],敵の盾:[],毒:[],異常:[],敵HP:[]},h0=maxHP,oh=G.hp
   for(let i=0;i<N;i++){B.over=0;B.enr=0;B.S={p:nS(),e:nS()};B._ccI={p:{},e:{}};B._cc=null;B.pB=60;B.eB=20;B.e.max=1e7;B.e.hp=5e6;G.hp=HP;G.mp=ch=='ast'?1e6:0;B.vsv=0;B.wf=0;B.nopop=0;B.dfm=null;B.dgq=0;B.pt=0;B.ass=null
    play({...c},0);const Z=B.S.p;A.HP.push(HP-G.hp);A.盾.push(B.pB);A.敵の盾.push(B.eB);A.毒.push(Z.poison);A.異常.push(Z.frz>0||Z.para>0||Z.slp?100:0);A.敵HP.push(B.e.hp-5e6)
    s.phase='battle';const E=s.e;E.mx=1e7;E.hp=5e6;E.b=20;E.st={};E.enr=0;E.dl=0;E.w=0;E.rec=1;s.ev=[];q.mx=maxHP();q.hp=HP;q.mm=2e6;q.mp=ch=='ast'?1e6:0;q.b=60;q.st={};q.gr={};q.dead=false;q.vsv=0;q.tf=0;q.wf=0
    T.useCard(s,E,[q],m,1,true);M.HP.push(HP-q.hp);M.盾.push(q.b);M.敵の盾.push(E.b);M.毒.push(q.st.psn?q.st.psn.v:0);M.異常.push(q.st.frz||q.st.par||q.st.slp?100:0);M.敵HP.push(E.hp-5e6)}
   cmp(B.e.n+'の'+c.n,A,M)}}
 return{n,out}}finally{window.setTimeout=st0;popN=oPop;toast=oT}},[ch,N,process.env.KS?process.env.KS.split(','):0]).catch(e=>({n:0,out:['エラー '+e.message.slice(0,300)]}))
 ng+=r.out.length;console.log(ch,r.n+'枚',r.out.length?'\n  '+r.out.slice(0,+process.env.SHOW||12).join('\n  '):'差なし')}
console.log('差',ng,'エラー',er.slice(0,3));await b.close()
