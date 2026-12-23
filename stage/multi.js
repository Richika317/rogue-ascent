/* マルチダンジョン（試作の型）。開発モード（?dev=1）のデバッグ画面からだけ開ける。
   ・10階ぜんぶボス。敵はリアルタイムで動き、HPはみんなで共有。全員が戦闘不能になったら負け。
   ・部屋を立てた人（ホスト）の画面が戦闘を進め、ほかの人は押したカードだけを送る。
   ・通信は bus と net だけが知っている。同じブラウザの別タブどうしは BroadcastChannel、
     別の端末どうしは WebRTC で部屋主と直接つなぐ。共有サーバーは、最初に相手を見つける住所の交換だけに使う。
   ・数字の調整は BAL だけを触る。セーブ・記録・報酬には何も書かない。 */
(()=>{
if(!window.MF_DEV)return
const BAL={
 max:4,            // 部屋の人数
 bossCT:2,         // 敵のCTの倍率（いつもの2倍遅い）
 bossHP:n=>n,      // 敵のHPの倍率（n＝人数）
 bossATK:1,        // 敵の威力の倍率
 lv:f=>1+Math.round(f*.4),   // その階のプレイヤーのレベル（最大HP・MPに使う）
 pow:f=>1+f*.02,   // その階のプレイヤーのカードの威力の倍率
 mpBack:.08,       // カードを使うたびに戻るMP（最大MPの割合）
 ctl:4,            // 氷・麻痺・睡眠の秒数
 poison:12,        // 毒の秒数（3秒ごと）
 revive:.5,        // 次の階に進んだとき、戦闘不能の人が戻るHP
 heal:.3,          // 次の階に進んだとき、生きている人が回復するHP
 lost:12000        // これだけ連絡がなければ接続切れ
}
const FL=[10,20,30,40,50,60,70,80,90,100]
const BG=['golem','orc','boss_dragon','boss_skel2','boss_dk2','boss_ice2','boss_thunder2','boss_fallen2','boss_shadow2','boss_lord2']
const eh=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const rnd=n=>Math.floor(Math.random()*n),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),pickR=L=>L[rnd(L.length)]
const uid=()=>Math.random().toString(36).slice(2,9)
const shufA=L=>{L=[...L];for(let i=L.length-1;i>0;i--){const j=rnd(i+1);[L[i],L[j]]=[L[j],L[i]]}return L}
const se=k=>{try{SE[k]&&SE[k]()}catch(e){}}
const fc=(ch,low)=>`images/chars/${low&&CH[ch].fch||CH[ch].fc}.png`
const SX={war:46,gard:30,wulf:50,priest:50,val:49,far:50}   // キャラ選択の背景つきの絵（sel_*.jpg）で人物が枠の真ん中に来る横位置

/* ---- 通信 ---- */
const bus={ch:null,open(f){this.close();this.ch=new BroadcastChannel('mf-multi-1');this.ch.onmessage=e=>f(e.data)},send(m){try{this.ch&&this.ch.postMessage(m)}catch(e){}net.send(m)},close(){try{this.ch&&this.ch.close()}catch(e){}this.ch=null}}
/* 別の端末どうし。部屋主が空き枠ごとに招待（offer）を置き、入る人が返事（answer）を置く。つながったあとはサーバーを使わない。
   置き場所は replays/mlt_<番号>_h（招待）と replays/mlt_<番号>_<枠>（返事）。名前と接続の住所だけで、数分で無効になる。 */
const net={gen:0,db:null,sl:[],g:null,st:'',nonce:'',last:'',lastT:0,busy:0,pollT:0,
 ok(){return !!(window.RTCPeerConnection&&window.MF_EXT&&typeof extDb=='function'&&(!navigator.webdriver||window.__mltNet))},
 doc(k){this.db=this.db||extDb(window.MF_EXT);return this.db.doc('replays/mlt_'+k)},
 async get(k){const r=await this.doc(k).get(),v=r&&(typeof r.data=='function'?r.data():r);return v&&typeof v=='object'?v:null},
 pc(){return new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]})},
 gather(pc){return new Promise(r=>{const f=()=>{clearTimeout(t);r(pc.localDescription.sdp)},t=setTimeout(f,3000);if(pc.iceGatheringState=='complete')return f();pc.addEventListener('icegatheringstatechange',()=>pc.iceGatheringState=='complete'&&f())})},
 wire(dc,x){dc.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}if(!m||typeof m!='object')return;if(x){if(!S||m.code!==S.code)return;if(!x.id){if(m.k!='join'||typeof m.id!='string'||S.ps.some(p=>p.id==m.id&&!p.off))return;x.id=m.id}m.id=x.id}onMsg(m)}},
 /* 部屋主 */
 async slot(i,gen){const pc=this.pc(),x={i,pc,dc:pc.createDataChannel('m'),n:uid(),sdp:'',at:0,id:'',up:false};this.sl[i]=x;this.wire(x.dc,x);x.dc.onopen=()=>{x.up=true};x.dc.onclose=()=>{if(this.gen==gen&&this.sl[i]==x)this.redo(i,gen)}
  await pc.setLocalDescription(await pc.createOffer());x.sdp=await this.gather(pc)},
 redo(i,gen){try{this.sl[i].pc.close()}catch(e){}this.slot(i,gen).catch(()=>{})},
 async host(){this.stop();if(!this.ok()){this.st='この環境では、同じブラウザの中だけでつながります';return}const gen=this.gen;this.st='別の端末から入れるように準備しています…';this.nonce=uid();this.last='';draw()
  try{await Promise.all(Array.from({length:BAL.max-1},(_,i)=>this.slot(i,gen)));if(gen!=this.gen)return;await this.put(true)}catch(e){if(gen==this.gen){this.st='別の端末用の準備に失敗しました（通信を確かめてください）';draw()}}},
 async put(chk){const c=S.code,o=this.sl.filter(x=>x&&x.sdp&&!x.at&&!x.up).map(x=>({i:x.i,n:x.n,s:x.sdp})),d={t:Date.now(),r:this.nonce,open:S.phase=='lobby'&&S.ps.length<BAL.max?1:0,o:S.phase=='lobby'?o:[]};this.last=this.key();this.lastT=Date.now();await this.doc(c+'_h').set(d)
  if(chk){const gen=this.gen;let ok=0;for(let k=0;k<4&&!ok;k++){const r=await this.get(c+'_h').catch(()=>null);if(gen!=this.gen)return;ok=r&&r.r==this.nonce;if(!ok)await new Promise(r=>setTimeout(r,1500))}this.st=ok?'別のスマホやPCからも、この部屋番号で入れます':'別の端末用の準備に失敗しました（通信を確かめてください）';draw()}},
 key(){return JSON.stringify([S.phase=='lobby',S.ps.length<BAL.max,this.sl.map(x=>x&&x.sdp&&!x.at&&!x.up?x.n:0)])},
 async tick(){if(!host||!S||!this.ok()||!this.last||this.busy)return;const gen=this.gen,now=Date.now();
  this.sl.forEach((x,i)=>{if(x&&x.at&&!x.up&&now-x.at>20000)this.redo(i,gen)})
  if(now-this.pollT<2000)return;this.pollT=now;this.busy=1
  try{if(this.key()!=this.last||S.phase=='lobby'&&now-this.lastT>60000)await this.put()
   if(S&&S.phase=='lobby'&&S.ps.length<BAL.max)await Promise.all(this.sl.map(async x=>{if(!x||!x.sdp||x.at||x.up)return;const a=await this.get(S.code+'_'+x.i).catch(()=>null);if(gen!=this.gen||!a||a.n!=x.n||typeof a.s!='string'||x.at)return;x.at=Date.now();await x.pc.setRemoteDescription({type:'answer',sdp:a.s}).catch(()=>{x.at=1})}))}catch(e){}finally{if(gen==this.gen)this.busy=0}},
 /* 入る人 */
 async join(code){this.stop();if(!this.ok())return false;const gen=this.gen,say=t=>{const o=document.getElementById('mltJ');if(o)o.textContent=t}
  for(let k=0;k<3;k++){const h=await this.get(code+'_h');if(gen!=this.gen)return true;if(!h||Date.now()-h.t>300000)return false;if(!h.open){top('部屋がいっぱいか、もう冒険が始まっています');return true}
   if(!h.o||!h.o.length){await new Promise(r=>setTimeout(r,3000));if(gen!=this.gen)return true;continue}
   const o=pickR(h.o),pc=this.pc(),g=this.g={pc,dc:null};let up;const won=new Promise(r=>up=r);say('部屋主とつないでいます…')
   pc.ondatachannel=e=>{g.dc=e.channel;this.wire(g.dc,null);const f=()=>{up(true);lastS=Date.now();this.send(joinM())};if(g.dc.readyState=='open')f();else g.dc.onopen=f;g.dc.onclose=()=>{if(gen==this.gen&&this.g==g&&S)top('部屋との接続が切れました')}}
   await pc.setRemoteDescription({type:'offer',sdp:o.s});await pc.setLocalDescription(await pc.createAnswer());const sdp=await this.gather(pc);if(gen!=this.gen)return true
   await this.doc(code+'_'+o.i).set({t:Date.now(),n:o.n,s:sdp})
   if(await Promise.race([won,new Promise(r=>setTimeout(()=>r(false),22000))]))return true
   if(gen!=this.gen)return true;this.g=null;pc.close();say('もう一度つないでいます…')}
  top('つながりませんでした。Wi-Fiやモバイル回線を替えて試してください');return true},
 send(m){const j=JSON.stringify(m),L=host?this.sl.filter(x=>x&&x.up&&x.id&&(!m.to||m.to==x.id)).map(x=>x.dc):this.g?[this.g.dc]:[];for(const d of L)try{if(d&&d.readyState=='open'&&d.bufferedAmount<262144)d.send(j)}catch(e){}},
 stop(){this.gen++;this.busy=0;const L=[...this.sl,this.g].filter(Boolean);this.sl=[];this.g=null;this.st='';setTimeout(()=>L.forEach(x=>{try{x.pc.close()}catch(e){}}),400)}}
const joinM=()=>({k:'join',code:want,id:ME.id,n:ME.n,ch:ME.ch})

const ME={id:uid(),n:'',ch:'war',ready:false}
try{ME.n=localStorage.getItem('mf-multi-name')||''}catch(e){}
let V='',S=null,host=false,IVL=0,rooms={},seq=0,lastS=0,seen=0,msg='',lastTick=0,sent=0

/* ---- ホスト：部屋と戦闘を進める ---- */
const live=s=>s.ps.filter(p=>!p.dead&&!p.off)
const logS=(s,t)=>{s.log.push(t);if(s.log.length>30)s.log.shift()}
const ev=(s,o)=>{o.i=++s.evn;s.ev.push(o);if(s.ev.length>24)s.ev.shift()}
const mkP=(m,h)=>({id:m.id,n:String(m.n||'プレイヤー').slice(0,12),ch:CH[m.ch]?m.ch:'war',ready:!!h,host:!!h,bot:!!m.bot,off:false,on:Date.now(),hp:0,mx:1,mp:0,mm:0,b:0,dead:false,cd:0,cdm:1,hs:0,hand:[],st:{},dmg:0})
const newRoom=()=>({code:String(1000+rnd(9000)),phase:'lobby',floor:0,ps:[],e:null,log:[],ev:[],evn:0,t:0})
function deal(p){p.hand=shufA(CH[p.ch].deck).slice(0,5);p.hs++}
function statP(p,f){const lv=BAL.lv(f);p.lv=lv;p.mx=Math.max(1,Math.round(CH[p.ch].hp+(lv-1)*(HPM[p.ch]||8/3)));p.mm=Math.round((MPB[p.ch]||20)+(lv-1)*(MPG[p.ch]||3))}
const next=s=>{const e=s.e,sp=e.deck.filter(c=>c.bsp),nm=e.deck.filter(c=>!c.bsp),ok=c=>(c.mp||0)<=e.mp;let c=sp.length&&Math.random()<.18?pickR(sp):pickR(nm);if(!ok(c))c=pickR(nm.filter(ok).length?nm.filter(ok):[{id:'a10',n:'ラッシュ',t:'atk',v:Math.max(1,Math.round(5*BAL.pow(FL[s.floor]))),ct:1}])
 const L=live(s),all=!!c.bsp,self=['def','wall','heal','atkup','mgup','defup','mbar','ctr'].includes(c.t);e.next=c;e.all=all;e.tg=self||all||!L.length?null:pickR(L).id;e.self=self;e.et=0;e.ed=Math.max(1,(c.ct||1.5)*BAL.bossCT)}
function floorS(s,i){s.floor=i;s.phase='battle';const F=FL[i],b=BOSS[i],n=s.ps.filter(p=>!p.off).length,x=eSt(0,F,0,true,b[0])
 const k=x.cards.find(c=>c.fm>0)?.fm||1,deck=[...x.cards,bspCard(i,k)].map(c=>({id:c.id,n:c.n,t:c.t,v:Math.round((c.v||0)*BAL.bossATK),ct:c.ct,mp:c.mp||0,mg:!!c.mg,p:c.p||0,pw:c.pw||0,st:c.st||'',hits:c.hits||(c.t=='multi'?3:1),pierce:!!c.pierce||c.t=='pierce',drain:!!c.drain||c.t=='drain',acc:c.acc||0,bsp:!!c.bsp}))
 const hp=Math.max(1,Math.round(x.hp*BAL.bossHP(n)));s.e={i,n:b[0],hp,mx:hp,mp:x.mp,mm:x.mp,b:0,st:{},deck,et:0,ed:1}
 s.ps.forEach(p=>{const r=p.mx>1&&i?p.hp/p.mx:1,was=p.dead;statP(p,F);p.hp=i==0||r==null?p.mx:was?Math.max(1,Math.round(p.mx*BAL.revive)):Math.min(p.mx,Math.round(p.mx*(r+BAL.heal)));p.mp=p.mm;p.b=0;p.st={};p.dead=false;p.cd=1;p.cdm=1;p.hand=[]})
 next(s);s.e.ed+=1.5;logS(s,`${i+1}階　${b[0]}が現れた！`)}
/* o＝受ける側、by＝攻撃した側。盾→HPの順に減らす */
function dmgTo(s,o,by,v,c,isE){v=Math.max(1,Math.round(v));if(o.st.def)v=Math.max(1,v-o.st.def.v);if(o.st.ctr){const r=v;o.st.ctr=null;v=0;logS(s,`${isE?s.e.n:o.n}のカウンター！`);ev(s,{to:isE?'e':o.id,t:'カウンター'});dmgRaw(s,by,r,!isE);return 0}
 if(!c.pierce&&o.b>0){const u=Math.min(o.b,v);o.b-=u;v-=u;if(!v)ev(s,{to:isE?'e':o.id,t:'盾',c:'b'})}
 if(v>0){dmgRaw(s,o,v,isE);if(o.st.slp)o.st.slp=null}return v}
function dmgRaw(s,o,v,isE){if(o.hp<=0)return;o.hp=Math.max(0,o.hp-v);ev(s,{to:isE?'e':o.id,t:String(v),c:'d'});if(!isE&&o.hp<=0&&!o.dead){o.dead=true;o.hand=[];o.b=0;o.st={};o.cd=0;logS(s,`💀 ${o.n}は戦闘不能になった`);}}
const CCN={frz:'氷結',par:'麻痺',slp:'睡眠'},CCK={freeze:'frz',para:'par',sleep:'slp'}
const held=o=>o.st.frz?'frz':o.st.par?'par':o.st.slp?'slp':''
function status(s,o,k,c,isE,pw){const nm=isE?s.e.n:o.n;if(CCK[k]){if(held(o))return;const q=(c.p||30)*(isE?.7:1);if(Math.random()*100>=q){logS(s,`${nm}には効かなかった`);return}o.st[CCK[k]]={t:BAL.ctl};logS(s,`${nm}は${CCN[CCK[k]]}状態になった`)}
 else if(k=='poison'){if(Math.random()*100>=(c.p||60)){logS(s,`${nm}には効かなかった`);return}o.st.psn={t:BAL.poison,n:3,v:Math.max(1,Math.round((c.pw||2)*pw))};logS(s,`${nm}は毒を受けた`)}
 else if(k=='atkdown'){o.st.dn={n:2};logS(s,`${nm}の攻撃力が下がった`)}}
/* a＝使う側、T＝相手の一覧。pw＝威力の倍率 */
function useCard(s,a,T,c,pw,isE){const nm=isE?s.e.n:a.n,t=c.t;logS(s,`${nm}の${c.n}！`);const tgE=!isE
 if(t=='def'||t=='wall'){a.b+=Math.round(c.v*pw);ev(s,{to:isE?'e':a.id,t:'盾 +'+Math.round(c.v*pw),c:'b'})}
 else if(t=='heal'){const v=Math.min(a.mx-a.hp,Math.round(c.v*pw));a.hp+=v;ev(s,{to:isE?'e':a.id,t:'+'+v,c:'h'})}
 else if(t=='atkup'||t=='mgup'){a.st[t=='atkup'?'up':'mg']={n:3};ev(s,{to:isE?'e':a.id,t:'攻撃アップ',c:'b'})}
 else if(t=='defup'){a.st.def={t:15,v:Math.max(1,Math.round((c.v||5)*pw*.5))};ev(s,{to:isE?'e':a.id,t:'防御アップ',c:'b'})}
 else if(t=='ctr'){a.st.ctr={t:15};ev(s,{to:isE?'e':a.id,t:'構えた',c:'b'})}
 else if(CCK[t]||t=='poison'||t=='atkdown')T.forEach(o=>status(s,o,t,c,tgE,pw))
 else{let v=(t=='sbk'?a.b*.5/pw:c.id=='a17'?15:c.v||5)*pw;if(t=='sbk')a.b=0;if(a.st[c.mg?'mg':'up'])v*=1.5;if(a.st.dn)v*=.7
  T.forEach(o=>{let sum=0;for(let i=0;i<(c.hits||1);i++){if(!isE&&o.hp<=0||isE&&o.dead)break;if(c.acc&&Math.random()*100>=c.acc){ev(s,{to:isE?o.id:'e',t:'MISS'});continue}sum+=dmgTo(s,o,a,v*(.9+Math.random()*.2),c,tgE)}
   if(!isE)a.dmg+=sum;if(c.drain&&sum&&!a.dead)a.hp=Math.min(a.mx,a.hp+Math.round(sum/2));if(c.st&&sum&&!(isE&&o.dead))status(s,o,c.st,c,tgE,pw)})
  const k=c.mg?'mg':'up';if(a.st[k]&&--a.st[k].n<=0)a.st[k]=null;if(a.st.dn&&--a.st.dn.n<=0)a.st.dn=null}}
const cardP=(id)=>{const c=mk(id,1);return{id:c.id,n:c.n,t:c.t,v:c.v||0,ct:c.ct||1.5,mp:c.mp||0,mg:!!c.mg,p:c.p||0,pw:c.pw||0,hits:c.t=='multi'?mhN(c):1,pierce:c.t=='pierce',drain:c.t=='drain',acc:0,st:''}}
function act(s,p,i,hs){if(s.phase!='battle'||p.dead||p.cd>0||hs!==p.hs||held(p))return;const id=p.hand[i];if(!id)return;const c=cardP(id);if(c.mp>p.mp)return;p.mp-=c.mp;useCard(s,p,[s.e],c,BAL.pow(FL[s.floor]),false);after(p,c.ct)}
function after(p,ct){p.mp=Math.min(p.mm,p.mp+Math.max(1,Math.round(p.mm*BAL.mpBack)));p.hand=[];p.cd=p.cdm=Math.max(.3,ct)}
function shuffle(s,p,hs){if(s.phase!='battle'||p.dead||p.cd>0||hs!==p.hs||held(p))return;after(p,1)}
function bot(s,p,dt){if(p.cd>0||p.dead||!p.hand.length||held(p))return;p.th=(p.th==null?.5+Math.random():p.th)-dt;if(p.th>0)return;p.th=null;const L=p.hand.map((id,i)=>[cardP(id),i]).filter(([c])=>c.mp<=p.mp);if(!L.length)return shuffle(s,p,p.hs)
 const sc=c=>c.t=='heal'?(p.hp<p.mx*.5?99:-1):c.t=='def'||c.t=='wall'?((s.e.tg==p.id||s.e.all)&&p.b<10?50:1):CCK[c.t]?(held(s.e)?0:8):c.v*c.hits/c.ct;L.sort((a,b)=>sc(b[0])-sc(a[0]));act(s,p,L[0][1],p.hs)}
function decay(s,o,dt,isE){for(const k in o.st){const x=o.st[k];if(!x)continue;if(k=='psn'){x.n-=dt;if(x.n<=0){x.n+=3;dmgRaw(s,o,x.v,isE);if(!o.st.psn)continue}}if(x.t!=null&&(x.t-=dt)<=0)o.st[k]=null}}
function step(s,dt){if(s.phase!='battle')return;s.t+=dt;const e=s.e
 for(const p of s.ps){if(p.dead||p.off)continue;decay(s,p,dt,false);if(p.dead)continue;if(!held(p)&&p.cd>0){p.cd=Math.max(0,p.cd-dt);if(!p.cd)deal(p)}if(p.bot)bot(s,p,dt)}
 decay(s,e,dt,true)
 if(e.hp>0&&!held(e)){if(!e.self&&!e.all&&!live(s).some(p=>p.id==e.tg)){const L=live(s);e.tg=L.length?pickR(L).id:null}
  e.et+=dt;if(e.et>=e.ed){const c=e.next;e.mp=Math.min(e.mm,e.mp-(c.mp||0)+Math.ceil(e.mm*.02));useCard(s,e,e.all?live(s):s.ps.filter(p=>p.id==e.tg&&!p.dead),c,1,true);if(e.hp>0)next(s)}}
 if(e.hp<=0){s.phase=s.floor>=FL.length-1?'win':'clear';s.ps.forEach(p=>{p.hand=[];p.ready=!!p.bot});logS(s,`${e.n}を倒した！`)}
 else if(!live(s).length){s.phase='over';s.ps.forEach(p=>{p.ready=!!p.bot});logS(s,'全滅した……')}}
const allReady=s=>s.ps.filter(p=>!p.off).every(p=>p.ready||p.host)
function hostMsg(m){const s=S,p=s.ps.find(x=>x.id==m.id);if(p)p.on=Date.now()
 if(m.k=='join'){if(p){p.off=false;return push()}if(s.phase!='lobby')return bus.send({k:'no',to:m.id,code:s.code,t:'もう冒険が始まっています'});if(s.ps.length>=BAL.max)return bus.send({k:'no',to:m.id,code:s.code,t:'部屋がいっぱいです'});s.ps.push(mkP(m));se('doorbell');return push()}
 if(!p)return
 if(m.k=='ready'){if(s.phase=='lobby'||s.phase=='clear')p.ready=!!m.v}
 else if(m.k=='ch'){if(s.phase=='lobby'&&CH[m.ch]){p.ch=m.ch;p.ready=false}}
 else if(m.k=='play')act(s,p,m.i,m.hs)
 else if(m.k=='shuf')shuffle(s,p,m.hs)
 else if(m.k=='leave'){if(s.phase=='lobby')s.ps=s.ps.filter(x=>x!==p);else{p.off=true;p.dead=true;p.hand=[];logS(s,`${p.n}が抜けた`)}}
 else return
 push()}
const pub=()=>{const o={...S};if(o.e){o.e={...o.e,deck:0}}return o}
function push(){sent=Date.now();bus.send({k:'s',code:S.code,s:pub()});draw()}

/* ---- 受け取り ---- */
function onMsg(m){if(!m||!m.k)return
 if(m.k=='find'){if(host&&S&&S.phase=='lobby')bus.send({k:'room',code:S.code,n:S.ps[0].n,c:S.ps.length})}
 else if(m.k=='room'){if(V=='top'){rooms[m.code]={...m,t:Date.now()};drawRooms()}}
 else if(host){if(S&&m.code==S.code)hostMsg(m)}
 else if(m.code&&S&&m.code==S.code||V=='join'&&m.code==want){
  if(m.k=='s'){if(V=='join'&&!m.s.ps.some(p=>p.id==ME.id))return;V='room';S=m.s;lastS=Date.now();draw()}
  else if(m.k=='no'&&m.to==ME.id){top(m.t)}
  else if(m.k=='end')top('部屋が閉じられました')}}
let want='',joining=0
const tell=o=>{o.id=ME.id;o.code=S?S.code:want;if(host)hostMsg(o);else bus.send(o)}
function loop(){const now=Date.now(),dt=Math.min(5,(now-lastTick)/1000);lastTick=now
 if(V=='top'){if(now-sent>1000){sent=now;bus.send({k:'find'});for(const k in rooms)if(now-rooms[k].t>4000)delete rooms[k];drawRooms()}return}
 if(V=='join'){if(now-lastS>1200&&!joining){joining=1;const c=want;net.join(c).then(ok=>{if(!ok&&V=='join'&&want==c)top('部屋が見つかりませんでした')}).catch(()=>{if(V=='join'&&want==c)top('通信できませんでした')})}return}
 if(!S)return
 if(host){net.tick();const ph=S.phase;for(let r=dt;r>0;r-=.05)step(S,Math.min(.05,r))
  for(const p of S.ps)if(!p.host&&!p.bot&&!p.off&&now-p.on>BAL.lost){if(S.phase=='lobby')S.ps=S.ps.filter(x=>x!==p);else{p.off=true;p.dead=true;p.hand=[];logS(S,`${p.n}の接続が切れた`)}}
  if(now-sent>=180||ph!=S.phase)push();else upd()}
 else{if(now-sent>2000){sent=now;tell({k:'ping'})}if(now-lastS>BAL.lost)return top('部屋との接続が切れました');upd()}}

/* ---- 画面 ---- */
const root=()=>{let o=document.getElementById('mlt');if(!o){o=document.createElement('div');o.id='mlt';o.setAttribute('translate','no');document.body.appendChild(o)}return o}
let sig=''
const B1=(t,f,c)=>`<button type=button class="mb ${c||''}" onclick="MULTI.${f}">${t}</button>`
function top(t){const L=S&&!host?0:1;if(host&&S&&L)bus.send({k:'end',code:S.code});net.stop();V='top';S=null;host=false;sig='';rooms={};msg=t||'';sent=0
 root().innerHTML=`<div class="mw mtop"><header><h2>マルチダンジョン <small>試作</small></h2>${B1('閉じる','close()')}</header>
 <p class=mnote>10階すべてボスの協力ダンジョン</p>${msg?`<p class=merr>${eh(msg)}</p>`:''}
 <section class=mp><h3>自分</h3><label>名前 <input id=mltN maxlength=12 value="${eh(ME.n)}" placeholder=プレイヤー oninput="MULTI.name(this.value)"></label><div class=mchs>${chs()}</div></section>
 <div class=mtwo><section class=mp><h3>部屋を立てる</h3><p>立てた人の部屋に、ほかの人が入ります</p>${B1('部屋を立てる','make()','go')}</section>
 <section class=mp><h3>部屋に入る</h3><div id=mltR></div><div class=mcode><input id=mltC inputmode=numeric maxlength=4 placeholder=部屋番号>${B1('入る','code()')}</div></section></div></div>`;drawRooms()}
const chs=()=>Object.keys(CH).filter(k=>CH[k].fc).map(k=>`<button type=button class="mch${ME.ch==k?' on':''}" onclick="MULTI.ch('${k}')" aria-label="${CH[k].n}"><img src="${fc(k)}" alt=""><small>${CH[k].n}</small></button>`).join('')
function drawRooms(){const o=document.getElementById('mltR');if(!o)return;const L=Object.values(rooms),h=L.length?L.map(r=>`<button type=button class="mb mroom" onclick="MULTI.join('${eh(r.code)}')"><b>${eh(r.n)}の部屋</b><span>${eh(r.code)}</span><span>${+r.c}/${BAL.max}人</span></button>`).join(''):'<p class=mdim>部屋主に部屋番号を聞いて入れてください</p>';if(o.__h!==h)o.innerHTML=o.__h=h}
const mine=()=>S.ps.find(p=>p.id==ME.id)
function lobbyH(){const me=mine()||{},n=S.ps.length
 return `<div class="mw mlob"><header><h2>部屋 ${eh(S.code)}</h2>${B1('部屋を出る','leave()')}</header>${host&&net.st?`<p class=mnote>${net.st}</p>`:''}<div class=mslots>${Array.from({length:BAL.max},(_,i)=>{const p=S.ps[i];return p?`<div class="mslot${p.ready||p.host?' rd':''}${p.id==ME.id?' me':''}"><img src="images/bg/sel_${p.ch}.jpg" style="object-position:${SX[p.ch]||50}% 50%" alt=""><b>${eh(p.n)}</b><small>${CH[p.ch].n}</small><em>${p.host?'👑 部屋主':p.ready?'✔ 準備完了':'準備中…'}</em>${host&&p.bot?`<button type=button class=mx aria-label=外す onclick="MULTI.kick('${p.id}')">✕</button>`:''}</div>`:`<div class="mslot no"><span>空き</span>${host?B1('練習用の仲間','bot()'):''}</div>`}).join('')}</div>
 <div class=mchs>${chs()}</div><footer>${host?`<label class=mdbg>始める階 <select onchange="MULTI.from(this.value)">${FL.map((f,i)=>`<option value=${i} ${i==(S.from||0)?'selected':''}>${i+1}階　${BOSS[i][0]}</option>`).join('')}</select></label>${allReady(S)?B1('出発する','go()','go'):`<button type=button class=mb disabled>全員の準備を待っています</button>`}`:B1(me.ready?'準備をやめる':'準備完了','ready()',me.ready?'':'go')}</footer></div>`}
const pan=p=>`<div class="mpl${p.id==ME.id?' me':''}" data-p="${p.id}"><div class=mf><img src="${fc(p.ch)}" alt=""></div><div class=mi><b>${eh(p.n)}</b><i class="mbar hp"><u></u><s></s></i><i class="mbar mpb"><u></u><s></s></i><div class=mst></div></div><strong class=mko>戦闘不能</strong></div>`
function battleH(){const b=BOSS[S.floor]
 return `<div class="mbt" style="background-image:url(images/bg/${BG[S.floor]}.jpg)"><div class=mhead><div class=mbn><span>${S.floor+1}階</span><b>${b[0]}</b></div><i class="mbar big"><u></u><s></s></i><div class=mact><i class="mbar atb"><u></u></i><span class=mnx></span></div></div>
 <div class=mboss data-p=e>${em(b[1])}<div class=mst></div></div><div class=mteam>${S.ps.map(pan).join('')}</div><div class=mlog></div>
 <div class=mhand><div class=mcd><i class="mbar cdb"><u></u></i><span></span></div><div class=mcards></div></div><div class=mend></div></div>`}
function endH(){const me=mine()||{},p=S.phase,L=[...S.ps].sort((a,b)=>b.dmg-a.dmg),t={clear:`${S.floor+1}階 クリア！`,win:'全10階 踏破！',over:'全滅……'}[p]
 return `<div class="mres ${p}"><h2>${t}</h2><table>${L.map(x=>`<tr class="${x.dead?'ko':''}"><td><img src="${fc(x.ch,x.dead)}" alt=""></td><td>${eh(x.n)}</td><td>${x.dead?'<b class=kot>戦闘不能</b>':'生存'}</td><td>与ダメージ <b>${x.dmg}</b></td></tr>`).join('')}</table>${p=='clear'?`<p>戦闘不能の人は、次の階でHP半分で復活します</p>${host?allReady(S)?B1('次の階へ','nextF()','go'):'<button type=button class=mb disabled>全員の準備を待っています</button>':B1(me.ready?'準備をやめる':'準備完了','ready()',me.ready?'':'go')}`:host?B1('部屋に戻る','back()','go'):'<p>部屋主が部屋に戻るのを待っています</p>'}${B1('部屋を出る','leave()')}</div>`}
function draw(){if(!S||V!='room')return;const o=root(),lob=S.phase=='lobby'
 const s=lob?'L'+JSON.stringify([S.code,ME.ch,S.from,host,host&&net.st,S.ps.map(p=>[p.id,p.n,p.ch,p.ready])]):'B'+JSON.stringify([S.code,S.floor,S.ps.map(p=>p.id)])
 if(s!=sig){const y=o.firstElementChild?.scrollTop||0,ob=sig[0];sig=s;o.innerHTML=lob?lobbyH():battleH();if(ob==s[0])o.firstElementChild.scrollTop=y;if(!lob)seen=S.evn}
 if(!lob){const e=o.querySelector('.mend'),q=S.phase=='battle'?'':S.phase+JSON.stringify(S.ps.map(p=>[p.ready,p.off]));if(e.__q!==q){if(!e.__q&&q)se(S.phase=='over'?'lose':'win');e.__q=q;e.innerHTML=q?endH():''}upd();pops()}}
const setB=(b,v,m,t)=>{if(!b)return;b.firstElementChild.style.width=cl(m?v/m*100:0,0,100)+'%';if(t!=null&&b.lastElementChild.textContent!==t)b.lastElementChild.textContent=t}
const tags=o=>[o.b>0&&`🛡${o.b}`,o.st.frz&&'❄氷結',o.st.par&&'⚡麻痺',o.st.slp&&'💤睡眠',o.st.psn&&'☠毒',o.st.up&&'物理↑',o.st.mg&&'魔法↑',o.st.def&&'防御↑',o.st.dn&&'攻撃↓',o.st.ctr&&'🔁構え'].filter(Boolean).map(x=>`<span>${x}</span>`).join('')
const put=(o,h)=>{if(o&&o.__h!==h)o.innerHTML=o.__h=h}
function upd(){if(!S||V!='room'||S.phase=='lobby')return;const o=root(),e=S.e,g=host||S.phase!='battle'?0:Math.min(1,(Date.now()-lastS)/1000);if(!o.querySelector('.mbt'))return
 setB(o.querySelector('.mbar.big'),e.hp,e.mx,`HP ${e.hp} / ${e.mx}`);setB(o.querySelector('.atb'),e.et+(held(e)?0:g),e.ed)
 const tg=S.ps.find(p=>p.id==e.tg);put(o.querySelector('.mnx'),S.phase!='battle'?'':held(e)?`${CCN[held(e)]}で動けない`:`<b>${eh(e.next.n)}</b> → ${e.all?'<em>全員</em>':e.self?'自分':`<em>${eh(tg?tg.n:'')}</em>`}`)
 put(o.querySelector('.mboss .mst'),tags(e));o.querySelector('.mboss').classList.toggle('dead',e.hp<=0)
 for(const p of S.ps){const d=o.querySelector(`.mpl[data-p="${p.id}"]`);if(!d)continue;d.classList.toggle('ko',p.dead);d.classList.toggle('tg',S.phase=='battle'&&!p.dead&&(e.all||e.tg==p.id));setB(d.querySelector('.hp'),p.hp,p.mx,`${p.hp}/${p.mx}`);setB(d.querySelector('.mpb'),p.mp,p.mm,`${p.mp}/${p.mm}`);put(d.querySelector('.mst'),tags(p));put(d.querySelector('.mko'),p.off?'退出':'戦闘不能');const im=d.querySelector('img'),u=fc(p.ch,p.hp<=p.mx*.25);if(im.getAttribute('src')!==u)im.setAttribute('src',u)}
 const lg=o.querySelector('.mlog'),k=S.log.length+S.log[S.log.length-1];if(lg.__k!==k){lg.__k=k;lg.innerHTML=S.log.slice(-6).map(x=>`<div>${eh(x)}</div>`).join('');lg.scrollTop=1e5}
 const me=mine();if(!me)return;const hd=o.querySelector('.mcards'),h=me.dead?'K':me.hand.length?'H'+me.hs+':'+me.mp+held(me):'W'
 if(hd.__k!==h){hd.__k=h;const m=BAL.pow(FL[S.floor]);hd.innerHTML=me.dead?`<div class=mdown><b>戦闘不能</b><span>${S.phase=='battle'?'仲間の戦いを見守ろう':''}</span></div>`:me.hand.length?me.hand.map((id,i)=>{const c=mk(id,1),no=c.mp>me.mp||held(me);return`<div class="mc${no?' off':''}">${cardH(c,c.v?Math.round(c.v*m):c.v,no?'':`MULTI.play(${i},${me.hs})`)}</div>`}).join('')+`<button type=button class="mb mshuf" onclick="MULTI.shuf(${me.hs})">🔀<small>シャッフル</small></button>`:''}
 const w=o.querySelector('.mcd');w.classList.toggle('hide',me.dead);const cd=Math.max(0,me.cd-(held(me)?0:g));setB(w.firstElementChild,me.cd>0?me.cdm-cd:1,me.cd>0?me.cdm:1);const tx=held(me)?`${CCN[held(me)]}で動けない`:me.cd>0?`あと ${cd.toFixed(1)}秒`:'カードを選べる';if(w.lastElementChild.textContent!==tx)w.lastElementChild.textContent=tx}
function pops(){const o=root();let hit=0,hurt=0;for(const x of S.ev){if(x.i<=seen)continue;seen=x.i;const d=o.querySelector(`[data-p="${x.to}"]`);if(!d)continue;const s=document.createElement('span');s.className='mpop '+(x.c||'');s.textContent=x.t;s.style.left=30+rnd(40)+'%';d.appendChild(s);setTimeout(()=>s.remove(),1100);if(x.c=='d'){if(x.to=='e')hit=1;else if(x.to==ME.id)hurt=1;d.classList.remove('shk');void d.offsetWidth;d.classList.add('shk')}}
 if(hurt)se('hurt');else if(hit)se('atk')}

const CSS=`#mlt{position:fixed;inset:0;z-index:60;container-type:size;background:#070b16;color:#f3e9cf;font-size:clamp(12px,1.9cqmin,18px);overflow:hidden}
#mlt *{box-sizing:border-box}#mlt h2,#mlt h3,#mlt p{margin:0}#mlt button.mb{border:1px solid #c79a4b;background:linear-gradient(#1b2a48,#0d1629);color:#f7e6b5;border-radius:8px;padding:.55em 1.1em;font-size:1em;min-height:2.6em;cursor:pointer;width:auto;margin:0}#mlt button.mb.go{background:linear-gradient(#8d2430,#4a0f18);border-color:#f0c96f;font-size:1.15em}#mlt button.mb:disabled{opacity:.55;cursor:default}
#mlt .mw{height:100%;overflow:auto;padding:max(12px,env(safe-area-inset-top)) max(14px,2cqw) max(14px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:1em;background:linear-gradient(#070b16cc,#070b16ee),url(images/bg/guild2.jpg) center/cover}
#mlt header{display:flex;justify-content:space-between;align-items:center;gap:1em}#mlt h2{color:#ffe3a1;font-size:1.7em}#mlt h2 small{font-size:.5em;opacity:.8}#mlt h3{color:#ffd98a;font-size:1.1em}
#mlt .mp{background:#0d1629e0;border:1px solid #a37c3c;border-radius:12px;padding:1em;display:flex;flex-direction:column;gap:.8em;min-width:0}#mlt .mtwo{display:grid;grid-template-columns:1fr 1fr;gap:1em}#mlt .merr{color:#ff9c8f}#mlt .mdim{opacity:.7}
#mlt input,#mlt select{background:#060a14;color:#fff;border:1px solid #a37c3c;border-radius:6px;padding:.5em;font-size:max(16px,1em);min-width:0;max-width:100%}#mlt .mcode{display:flex;gap:.6em}#mlt .mcode input{flex:1}
#mlt .mchs{display:grid;grid-template-columns:repeat(13,1fr);gap:.4em;flex:none}#mlt .mch{padding:.2em;border:2px solid #4a5570;background:#0b1222;border-radius:8px;color:#e9ddc0;min-width:0;min-height:0;margin:0;width:auto;display:flex;flex-direction:column;align-items:center;gap:.2em}#mlt .mch img{width:100%;max-width:6em;aspect-ratio:1;object-fit:cover;border-radius:6px}#mlt .mch small{font-size:clamp(8px,.62em,12px);white-space:nowrap}#mlt .mch.on{border-color:#ffd66e;box-shadow:0 0 10px #ffc94d99}
#mlt .mroom{display:flex;justify-content:space-between;gap:1em;width:100%!important;margin-bottom:.4em!important}
#mlt .mslots{display:grid;grid-template-columns:repeat(4,1fr);gap:.8em;flex:1 0 auto}#mlt .mslot{position:relative;border:2px solid #4a5570;border-radius:12px;background:#0b1222d9;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:.2em;padding:.6em;min-width:0}#mlt .mslot{min-height:34cqh;overflow:hidden;isolation:isolate}#mlt .mslot img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2}#mlt .mslot:not(.no)::after{content:'';position:absolute;inset:50% 0 0;background:linear-gradient(transparent,#050914e6 75%);z-index:-1}#mlt .mslot b,#mlt .mslot small,#mlt .mslot em{text-shadow:0 1px 3px #000,0 0 5px #000}#mlt .mslot b{font-size:1.2em}#mlt .mslot em{font-style:normal;color:#aeb8cc}#mlt .mslot.rd{border-color:#6fd08a}#mlt .mslot.rd em{color:#8ff0ab}#mlt .mslot.me{background:#1a2748e6}#mlt .mslot.no{justify-content:center;border-style:dashed;gap:.8em;color:#8d97ad}#mlt .mx{position:absolute;top:.4em;right:.4em;width:2.4em;height:2.4em;min-height:0;padding:0;border-radius:50%;background:#3a1218;color:#fff;border:1px solid #c56;margin:0}
#mlt .mjoin{align-items:center;justify-content:center;text-align:center}#mlt .mnote{opacity:.85}#mlt footer{display:flex;justify-content:center;align-items:center;gap:1em;flex-wrap:wrap}
#mlt .mbar{display:block;position:relative;height:1.25em;border-radius:.7em;background:#0008;border:1px solid #c79a4b88;overflow:hidden;font-style:normal}#mlt .mbar u{position:absolute;inset:0 auto 0 0;width:0;background:linear-gradient(#ff6b5e,#a8182a);text-decoration:none}#mlt .mbar s{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-decoration:none;font-size:.85em;color:#fff;text-shadow:0 1px 2px #000,0 0 3px #000}#mlt .mpb u{background:linear-gradient(#63b3ff,#1f4fae)}#mlt .atb u{background:linear-gradient(#ffcf5a,#d9731a)}#mlt .cdb u{background:linear-gradient(#8ff0ab,#2c9a5a)}
#mlt .mbt{position:relative;height:100%;background:center/cover;display:grid;gap:.6em;padding:max(8px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));grid-template:auto minmax(0,1fr) auto/minmax(0,25cqw) minmax(0,1fr) minmax(0,21cqw);grid-template-areas:"h h h" "t b l" "c c c"}
#mlt .mhead{grid-area:h;background:#070b16c9;border:1px solid #a37c3c;border-radius:12px;padding:.5em 1em;display:grid;grid-template-columns:auto 1fr;gap:.35em 1em;align-items:center}#mlt .mbn{display:flex;gap:.7em;align-items:baseline}#mlt .mbn b{font-size:1.25em;color:#ffe3a1}#mlt .mact{grid-column:1/-1;display:grid;grid-template-columns:1fr auto;gap:1em;align-items:center}#mlt .atb{height:.7em}#mlt .mnx{min-width:14em;text-align:right;white-space:nowrap}#mlt .mnx em{font-style:normal;color:#ff9c8f}
#mlt .mboss{grid-area:b;position:relative;min-height:0;min-width:0;display:flex;justify-content:center;align-items:flex-end}#mlt .mboss .eimg{position:static;width:100%;height:100%;object-fit:contain;object-position:50% 100%;filter:drop-shadow(0 6px 14px #000a)}#mlt .mboss.dead .eimg{opacity:.15;transition:opacity .8s}#mlt .mboss .mst{position:absolute;top:.3em;justify-content:center}
#mlt .mteam{grid-area:t;display:flex;flex-direction:column;gap:.5em;min-height:0;justify-content:flex-end}#mlt .mpl{position:relative;display:flex;gap:.6em;background:#070b16d9;border:2px solid #4a5570;border-radius:10px;padding:.4em;min-height:0}#mlt .mpl.me{border-color:#e8c36a}#mlt .mpl.tg{border-color:#ff4b3e;box-shadow:0 0 12px #ff3b2ecc}#mlt .mf{flex:none;width:4.4em;height:4.4em;border-radius:8px;overflow:hidden}#mlt .mf img{width:100%;height:100%;object-fit:cover}#mlt .mi{flex:1;min-width:0;display:flex;flex-direction:column;gap:.2em}#mlt .mi b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:.95em}#mlt .mst{display:flex;flex-wrap:wrap;gap:.25em;min-height:1.1em;font-size:.75em}#mlt .mst span{background:#000a;border-radius:4px;padding:0 .35em;white-space:nowrap}
#mlt .mko{display:none}#mlt .mpl.ko{border-color:#5a1a1a;background:#160808e6}#mlt .mpl.ko .mf,#mlt .mpl.ko .mi{filter:grayscale(1) brightness(.45)}#mlt .mpl.ko .mko{display:flex;position:absolute;inset:0;align-items:center;justify-content:center;color:#ff5a4d;font-size:1.7em;letter-spacing:.12em;text-shadow:0 0 6px #000,0 2px 3px #000}
#mlt .mlog{grid-area:l;align-self:end;background:#070b16b8;border-radius:10px;padding:.5em .7em;font-size:.85em;line-height:1.45;max-height:100%;overflow:auto}
#mlt .mhand{grid-area:c;display:flex;flex-direction:column;gap:.4em;background:#070b16b8;border-radius:12px;padding:.5em}#mlt .mcd{display:grid;grid-template-columns:1fr auto;gap:.8em;align-items:center}#mlt .mcd .mbar{height:.7em}#mlt .mcd span{min-width:8em;text-align:right}#mlt .mcd.hide{visibility:hidden}#mlt .mcards{height:32cqh;display:flex;justify-content:center;align-items:stretch;gap:.6em}#mlt .mc{height:100%;aspect-ratio:256/458;flex:0 1 auto;min-width:0}#mlt .mc .card2{width:100%;margin:0}#mlt .mc.off{filter:brightness(.4)}#mlt .mshuf{align-self:center;display:flex;flex-direction:column;align-items:center}#mlt .mshuf small{font-size:.7em;white-space:nowrap}
#mlt .mdown{align-self:center;text-align:center;display:flex;flex-direction:column;gap:.4em}#mlt .mdown b{font-size:3em;color:#ff5a4d;letter-spacing:.15em;text-shadow:0 2px 6px #000}
#mlt .mend:not(:empty){position:absolute;inset:0;background:#04070fb8;display:flex;align-items:center;justify-content:center;padding:1em}#mlt .mres{background:#0d1629f2;border:2px solid #c79a4b;border-radius:14px;padding:1.4em 2em;display:flex;flex-direction:column;gap:.9em;align-items:center;max-width:100%;max-height:100%;overflow:auto;text-align:center}#mlt .mres.over h2{color:#ff7a6d}#mlt .mres td{padding:.3em .6em;white-space:nowrap;text-align:left}#mlt .mres td img{width:2.6em;height:2.6em;object-fit:cover;border-radius:6px;display:block}#mlt .mres tr.ko{color:#a99}#mlt .kot{color:#ff5a4d}
#mlt .mpop{position:absolute;top:30%;transform:translate(-50%,0);font-size:1.7em;font-weight:700;pointer-events:none;color:#fff;text-shadow:0 0 4px #000,0 2px 3px #000;animation:mltp 1.1s forwards;white-space:nowrap;z-index:3}#mlt .mpop.d{color:#ffd24d}#mlt .mpl .mpop.d{color:#ff7a6d}#mlt .mpop.h{color:#8ff0ab}#mlt .mpop.b{color:#8fc8ff}#mlt .mboss .mpop{font-size:2.6em}@keyframes mltp{0%{opacity:0;translate:0 .6em}15%{opacity:1}100%{opacity:0;translate:0 -1.4em}}#mlt .shk{animation:mlts .25s}@keyframes mlts{25%{translate:-5px 0}75%{translate:5px 0}}
@container (max-aspect-ratio:1/1){#mlt .mchs{grid-template-columns:repeat(5,1fr)}#mlt .mtwo{grid-template-columns:1fr}#mlt .mslots{grid-template-columns:1fr 1fr}#mlt .mslot{min-height:26cqh}#mlt .mch small{font-size:clamp(9px,.72em,13px)}#mlt .mch{flex-direction:row}#mlt .mch img{width:38%}#mlt .mlob .mch small{overflow:hidden;text-overflow:ellipsis}
#mlt .mbt{grid-template:auto minmax(0,1fr) auto auto auto/minmax(0,1fr);grid-template-areas:"h" "b" "l" "t" "c"}#mlt .mteam{display:grid;grid-template-columns:1fr 1fr}#mlt .mlog{align-self:auto;height:5.4em}#mlt .mf{width:3.4em;height:3.4em}#mlt .mcards{height:auto;min-height:33cqw;gap:1.2cqw}#mlt .mc{height:auto;width:16.5cqw;flex:none}#mlt .mshuf{padding:.4em!important;width:10cqw!important}#mlt .mshuf small{font-size:8px}#mlt .mres{padding:1em}#mlt .mres td{padding:.25em .35em}#mlt .mnx{min-width:0}#mlt .mact{grid-template-columns:1fr}#mlt .mnx{text-align:center}}`
const BN=['ミント','ソラ','ハル','リン','コト']
window.MULTI={BAL,_t:{step,floorS,newRoom,mkP,allReady,get S(){return S},FL},
 menu:()=>`<h3 class=k style="margin:4px 0">マルチダンジョン（試作）</h3><p>10階すべてボスの協力ダンジョンです。まだ遊ぶ人には出ません。部屋を立てた人が部屋番号を教えると、別のスマホやPCから入れます。</p><div class=dbgb><button onclick="MULTI.open()">⚔ マルチダンジョンを開く</button></div>`,
 open(){if(!document.getElementById('mltS')){const s=document.createElement('style');s.id='mltS';s.textContent=CSS;document.head.appendChild(s)}if(!('BroadcastChannel'in window))return toast('このブラウザでは使えません');bus.open(onMsg);clearInterval(IVL);lastTick=Date.now();IVL=setInterval(loop,50);top()},
 close(){top();clearInterval(IVL);bus.close();V='';document.getElementById('mlt')?.remove()},
 name(v){ME.n=v.slice(0,12);try{localStorage.setItem('mf-multi-name',ME.n)}catch(e){}},
 ch(k){ME.ch=k;se('click');if(V=='room'&&S){if(host){mine().ch=k;push()}else tell({k:'ch',ch:k});draw()}else{document.querySelectorAll('#mlt .mch').forEach((b,i)=>b.classList.toggle('on',Object.keys(CH).filter(x=>CH[x].fc)[i]==k))}},
 make(){S=newRoom();S.ps=[mkP({...ME},true)];host=true;V='room';sig='';push();net.host()},
 code(){const c=(document.getElementById('mltC').value||'').trim();if(!/^\d{4}$/.test(c))return;this.join(c)},
 join(c){want=c;V='join';S=null;host=false;joining=0;lastS=Date.now();sig='';net.stop();root().innerHTML=`<div class="mw mjoin"><h2>部屋 ${eh(c)}</h2><p id=mltJ>部屋をさがしています…</p>${B1('やめる','leave0()')}</div>`;bus.send(joinM())},
 leave0(){top()},
 leave(){if(host)return top();tell({k:'leave'});S=null;top()},
 ready(){tell({k:'ready',v:!mine().ready})},
 bot(){if(!host||S.ps.length>=BAL.max)return;const used=S.ps.map(p=>p.ch),L=Object.keys(CH).filter(k=>CH[k].fc&&!used.includes(k)),p=mkP({id:uid(),bot:1,n:BN.find(n=>!S.ps.some(q=>q.n==n)),ch:pickR(L)});p.ready=true;S.ps.push(p);push()},
 kick(id){S.ps=S.ps.filter(p=>p.id!=id);push()},from(v){S.from=+v;push()},
 go(){if(!host||!allReady(S))return;S.log=[];S.ps.forEach(p=>{p.dmg=0;p.dead=false;p.mx=1});floorS(S,S.from||0);S.ps.forEach(p=>p.hp=p.mx);se('appear');push()},
 nextF(){if(!host||S.phase!='clear'||!allReady(S))return;floorS(S,S.floor+1);se('appear');push()},
 back(){if(!host)return;S.phase='lobby';S.ps=S.ps.filter(p=>!p.off);S.ps.forEach(p=>{p.ready=!!p.bot;p.dead=false});push()},
 play(i,hs){se('pick');tell({k:'play',i,hs})},shuf(hs){se('shuf');tell({k:'shuf',hs})}}
addEventListener('pagehide',()=>{if(!S)return;if(host)bus.send({k:'end',code:S.code});else bus.send({k:'leave',id:ME.id,code:S.code})})
})()
