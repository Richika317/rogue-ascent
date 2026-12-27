// マルチの数字：敵の攻撃が全員に当たるか・CTの倍率・自動の仲間だけで戦った勝ち抜き（N回ずつ。ATK=0.7 で敵の威力を仮に変える）
const pw=await import(process.env.PW||'playwright').then(m=>m.default||m);const {chromium}=pw,N=+process.env.N||20,U=process.env.URL_||'http://127.0.0.1:8078/';
const b=await chromium.launch({args:['--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1']}),c=await b.newContext({viewport:{width:1280,height:720},serviceWorkers:'block',locale:'ja'});await c.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort());
const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(U+'?lite&nointro&dev=1');await p.waitForTimeout(2500);
if(process.env.SET)await p.evaluate(t=>{(0,eval)(t)},process.env.SET);
console.log(await p.evaluate(([N,A])=>{if(A)MULTI.BAL.bossATK=A;const T=MULTI._t,K=Object.keys(CH).filter(k=>CH[k].fc),out=[];let act=0,bad=0,ct=0,cn=0,selfN=0;
 for(const n of [1,2,3,4]){let win=0,sum=0;const end={};for(let g=0;g<N;g++){const s=T.newRoom();for(let i=0;i<n;i++){const q=T.mkP({id:"b"+i,n:"b"+i,ch:K[(g*n+i*5)%K.length],bot:1,al:T.myAcc("gra")},i==0);q.bot=true;s.ps.push(q)}T.preS(s,0);s.ps.forEach(q=>q.hp=q.mx);let ms=0;
   while(1){const a=s.e.q[0],qn=a.k,v=s.evn;T.step(s,.05);ms+=.05;if(s.e.q[0]&&s.e.q[0].k!=qn&&s.phase=='battle'){const F=s.ev.find(x=>x.i>v&&x.fx&&x.by=='e');if(F){act++;const x=s.e.q[0];ct+=s.e.ed/Math.max(.01,x.c.ct||1.5);cn++;if(a.self){selfN++;if(F.to[0]!='e')bad++}else{const lv=s.ps.filter(q=>!q.dead).length;if(F.to.length<lv)bad++}}}
    if(s.phase=='clear'){s.ps.forEach(q=>T.botRw(s,q));T.floorS(s,s.floor+(s.pre?0:1));continue}if(s.phase=='win'){win++;sum+=10;break}if(s.phase=='over'||ms>9000){sum+=s.floor;end[s.floor+1]=(end[s.floor+1]||0)+1;break}}}
  out.push(`${n}人 踏破${win}/${N} 平均${(sum/N).toFixed(1)}階クリア 負けた階${JSON.stringify(end)}`)}
 return out.join('\n')+`\n敵の行動${act}（自分に使う${selfN}）全員に届かない${bad} CT倍率の平均${(ct/cn).toFixed(2)}`},[N,+process.env.ATK||0]));await b.close()
