// マルチのスペシャル36枚と変身：効果を1つずつ確かめる。ついでに MP の減り方（本編と同じ）・詠唱・強化の段階も
const pw=await import(process.env.PW||'playwright').then(m=>m.default||m);const b=await pw.chromium.launch({args:['--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1']}),c=await b.newContext({serviceWorkers:'block',locale:'ja'});await c.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1')?r.continue():r.abort());
const p=await c.newPage();p.on('pageerror',e=>console.log('NG ERR',e.message));await p.goto('http://127.0.0.1:8078/?lite&nointro&dev=1');await p.waitForTimeout(2500);
const out=await p.evaluate(()=>{const T=MULTI._t,o=[],ok=(n,v,x)=>o.push((v?'ok ':'NG ')+n+(v?'':'　'+JSON.stringify(x))),R=Math.random;
 const mk1=(ch,sp,fl=3)=>{const s=T.newRoom();for(const [i,k] of [ch,'war'].entries()){const q=T.mkP({id:'b'+i,n:'b'+i,ch:k},i==0);q.deck=[...CH[k].deck];q.sp=i?null:sp;s.ps.push(q)}T.floorS(s,fl);s.e.w=0;s.e.hp=s.e.mx=1e6;s.e.b=0;s.e.ed=1e9;const a=s.ps[0];a.mx=1000;a.hp=1000;a.mm=a.mp=500;a.cd=0;a.b=0;return[s,a]};
 const use=(s,a,id)=>{a.hand=[id];a.cd=0;a.hs++;T.act(s,a,0,a.hs)},run=(s,t)=>{for(let i=0;i<t*20;i++)T.step(s,.05)},avg=(n,f)=>{let x=0;for(let i=0;i<n;i++)x+=f();return x/n};
 const hitE=(s,a,v,mg)=>{s.ps[1].dead=true;s.e.q[0]={k:1,all:true,self:false,c:{id:'a1',n:'x',t:'atk',v,ct:1,mg:!!mg,hits:1,acc:0,r:mk('a1',1)}};s.e.et=0;s.e.ed=.01;T.step(s,.05)};
 Math.random=()=>.5;
 // 攻撃：表示の数字どおりに当たるか
 for(const [ch,L] of Object.entries(SPOOL)){if(ch=='slime')continue;for(const id of L){let [s,a]=mk1(ch,id);a.wf=ch=='wulf'?1:0;a.wc=1;a.fen=ch=='far'?1:0;const m=T.mkS(id,a);ok(id+' 強化+3',m.enh==(ch=='gori'?0:3),m.enh);const c=T.cardP(id,a);const mp=a.mp;use(s,a,id);ok(id+' '+m.n+' 使える',a.use&&a.use.id==id,a.use);ok(id+' MP '+c.mp,mp-a.mp==c.mp-(c.mp?ch=='mage'||ch=='priest'?(c.chg?0:Math.min(c.mp,mp-a.mp<c.mp?c.mp-(mp-a.mp):0)):0:0)||a.mp==a.mm,[mp,a.mp,c.mp]);
  if(c.chg){ok(id+' 詠唱中',!!a.cast&&s.e.hp==1e6,a.cast);run(s,c.chg[0]+.1);ok(id+' 詠唱のあと出る',!a.cast&&(c.t=='spice'?!!s.e.st.frz:s.e.hp<1e6),[s.e.hp,s.e.st])}
  else if(c.v&&!/^(spah|spph|spgr|spas|spmnt|spdop|spgmb|spvrs|spvsh|spvhl|spos|spsis|sptea|spwmo|spwdp|spbg)$/.test(c.t))ok(id+' ダメージ',1e6-s.e.hp>0,s.e.hp)}}
 {let[s,a]=mk1('war','sp_w1');const v=T.cardP('sp_w1',a).v;a.hp=200;ok('アストインパクト HP25%以下で2倍',T.cardP('sp_w1',a).v==v*2)}
 {let[s,a]=mk1('gra','sp_x2');a.b=100;ok('グラジエルバッシュ 盾×2×1.6',T.cardP('sp_x2',a).v==320,T.cardP('sp_x2',a).v);use(s,a,'sp_x2');ok('盾は減らない',a.b>=100,a.b)}
 {let[s,a]=mk1('gra','sp_x1');use(s,a,'sp_x1');ok('パラディンラッシュ 盾が増える',a.b==T.mkS('sp_x1',a).blk,a.b)}
 {let[s,a]=mk1('priest','sp_p1');a.hp=100;use(s,a,'sp_p1');s.ps[1].dead=true;run(s,5.05);const w=Math.round(1000*T.mkS('sp_p1',a).v/100);ok('オートヒール 毎秒',a.hp>=100+w*4&&a.hp<=100+w*7,[a.hp,w])}
 {let[s,a]=mk1('priest','sp_p2');use(s,a,'sp_p2');a.hp=5;hitE(s,a,99999);ok('オートフェニックス 復活',!a.dead&&a.hp==750,[a.hp,a.dead]);a.hp=5;hitE(s,a,99999);ok('2回目は倒れる',a.dead,a.hp)}
 {let[s,a]=mk1('priest','sp_p3');a.hp=100;use(s,a,'sp_p3');ok('神の加護 45%×1.6',a.hp==100+720,a.hp)}
 {let[s,a]=mk1('rogue','sp_r3');use(s,a,'sp_r3');const h=s.e.hp;Math.random=()=>.99;hitE(s,a,100);const hurt=1000-a.hp,back=h-s.e.hp;ok('暗殺 当たっても返す（×1.6×2）',hurt>0&&Math.abs(back-100*1.6*2)<3,[hurt,back]);Math.random=()=>.1;s.e.st={};const h2=s.e.hp,p2=a.hp;hitE(s,a,100);ok('暗殺 回避は2倍',a.hp==p2&&Math.abs(h2-s.e.hp-100*2*1.6*2)<3,[a.hp-p2,h2-s.e.hp]);Math.random=()=>.5;run(s,5);ok('5秒で終わる',!a.ass)}
 {let[s,a]=mk1('gori','sp_g1');use(s,a,'sp_g1');a.hp=400;const h=s.e.hp;hitE(s,a,100);ok('マウント 反撃5倍・HP回復',h-s.e.hp>400&&a.hp>400,[h-s.e.hp,a.hp])}
 {let[s,a]=mk1('gori','sp_g2');const c=T.cardP('a1',a),v=T.acV(a,c,1);use(s,a,'sp_g2');const n=a.dop.n;ok('ドーパミン ×5',T.acV(a,c,1)>v*4,[v,T.acV(a,c,1)]);for(let i=0;i<5;i++){ok('残り'+i,!!a.dop);use(s,a,'a1')}ok('5回で終わる',!a.dop,a.dop)}
 {Math.random=R;let[s,a]=mk1('gori','sp_g3');let er=0,big=0;for(let i=0;i<400;i++){a.st={};a.hp=500;const h=s.e.hp=1e6;use(s,a,'sp_g3');if(1e6-s.e.hp>400)big++;if(!a.use)er++}ok('大博打 400回',!er&&big>5,[er,big]);Math.random=()=>.5}
 {Math.random=R;let[s,a]=mk1('val','sp_v1'),n=0;for(let i=0;i<60;i++){a.vrs=0;a.sp='sp_v1';use(s,a,'sp_v1');use(s,a,'a1');if(a.use.r.some(x=>/^追撃/.test(x)))n++}ok('ヴァルキリーローズ 追撃',n>30,n);Math.random=()=>.5}
 {let[s,a]=mk1('val','sp_v2');use(s,a,'sp_v2');ok('ヴァルキュリアシールド',a.b==240,a.b)}
 {let[s,a]=mk1('val','sp_v3');use(s,a,'sp_v3');a.hp=100;use(s,a,'a1');ok('エクストラヒーリング',a.hp>100,a.hp)}
 {let[s,a]=mk1('ast','sp_a2');use(s,a,'sp_a2');ok('オンステージ MP0',T.cardP('a4',a).mp==0);a.mp=100;use(s,a,'a4');ok('魔法でもMPが戻る',a.mp>100,a.mp)}
 {let[s,a]=mk1('ast','sp_a3');const v=T.acV(a,T.cardP('a1',a),1);use(s,a,'sp_a3');const q=T.cardP('a1',a);ok('一族の妹 ×32・CT1',T.acV(a,q,1)>=v*30&&q.ct==1,[v,T.acV(a,q,1),q.ct]);use(s,a,'a1');ok('1回で終わる',!a.sis)}
 {let[s,a]=mk1('gard','sp_d3');const v=T.acV(a,T.cardP('a1',a),1);use(s,a,'sp_d3');ok('ティータイム ×2',Math.abs(T.acV(a,T.cardP('a1',a),1)/v-2)<.2)}
 {let[s,a]=mk1('gard','sp_d2');s.e.b=100;ok('グラジレイピア 盾×2.6',T.cardP('sp_d2',a).v==260,T.cardP('sp_d2',a).v)}
 {let[s,a]=mk1('wulf','sp_u1');a.hp=100;use(s,a,'sp_u1');ok('月狂覚醒',a.wf==1&&a.hp==400,[a.wf,a.hp]);Math.random=()=>.3;a.wf=0;T.deal(a,s);ok('出やすさ40%で手札に',a.hand.includes('sp_u1'),a.hand);Math.random=()=>.5;T.deal(a,s);ok('はずれると来ない',!a.hand.includes('sp_u1'),a.hand)}
 {let[s,a]=mk1('wulf','sp_u2');a.wf=0;a.use=null;use(s,a,'sp_u2');ok('カーネイジ 変身中だけ',!a.use)}
 {let[s,a]=mk1('wulf','sp_u3');a.wf=1;a.hp=100;use(s,a,'sp_u3');const id=Object.keys(CT).find(k=>CARDS[k]&&!SPC[k]&&CT[k]>=6&&['atk','heal'].includes(CARDS[k].t));ok('デス・ペナルティ 回復とCT3',a.hp==260&&(!id||T.cardP(id,a).ct<=3),[a.hp,id,id&&T.cardP(id,a).ct])}
 {let[s,a]=mk1('far','sp_f1');a.fen=0;a.use=null;use(s,a,'sp_f1');ok('ヒャシオ 激昂中だけ',!a.use)}
 {let[s,a]=mk1('noct','sp_y1');a.hp=100;use(s,a,'sp_y1');ok('ノクト・ドレイン 吸収',a.hp>700,a.hp)}
 {let[s,a]=mk1('noct','sp_y2');use(s,a,'sp_y2');ok('スカーレット・スパイラル 半分消費',a.hp==500&&s.e.hp<1e6-1000,[a.hp,s.e.hp])}
 {let[s,a]=mk1('noct','sp_y3');use(s,a,'sp_y3');a.hp=500;const h=s.e.hp;hitE(s,a,100);ok('ブラッド・グレイル 不発・奪う',a.hp>500&&s.e.hp<h&&!a.grail,[a.hp,h-s.e.hp])}
 {let[s,a]=mk1('slime',null,0);a.sf1=0;T.deal(a,s);ok('スライム 1階からゴーレムに変身',a.hand.includes('tf0'),a.hand)}
 {let[s,a]=mk1('mage','sp_m3');use(s,a,'sp_m3');run(s,5.1);const t=s.e.st.frz&&s.e.st.frz.t;ok('フロストバインド 6.5秒',t>6,t);s.e.st={};s.e.gr={frz:1};use(s,a,'sp_m3');run(s,5.1);ok('解けた直後は凍らない',!s.e.st.frz,s.e.st)}
 // MP：回復や魔法の番は戻らない
 for(const [ch,id,q] of [['war','h1',0],['war','a11',0],['war','a1',1],['priest','h1',.5],['mage','a11',.5]]){let[s,a]=mk1(ch,null);a.mp=200;const c=T.cardP(id,a);use(s,a,id);ok(`${ch} ${id} MP ${200-c.mp}＋戻り${Math.round(500*.07*q)}`,a.mp==200-c.mp+Math.round(500*.07*q),[a.mp,c.mp])}
 Math.random=R;return o});
console.log(out.filter(x=>x.startsWith('NG')).join('\n')||'NGなし',out.length+'項目');await b.close();
