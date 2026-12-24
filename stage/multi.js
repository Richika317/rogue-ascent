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
 bossCT:1.5,       // 敵のCTの倍率（いつもの1.5倍遅い）
 bossHP:n=>n,      // 敵のHPの倍率（n＝人数）
 bossATK:1,        // 敵の威力の倍率
 enrAt:120,        // この秒数たたかうと激昂（本編は60秒）
 enrUp:500,        // 激昂してからの秒数÷これ だけ攻撃力が上がる（本編と同じ、10秒で2%）
 lv:f=>1+Math.round(f*.4),   // その階のプレイヤーのレベル（最大HP・MPに使う）
 pow:f=>1+f*.02,   // その階のプレイヤーのカードの威力の倍率
 mpBack:.08,       // カードを使うたびに戻るMP（最大MPの割合）
 ctl:4,            // 氷・麻痺・睡眠の秒数
 poison:12,        // 毒の秒数（3秒ごと）
 revive:.5,        // 次の階に進んだとき、戦闘不能の人が戻るHP
 heal:.3,          // 次の階に進んだとき、生きている人が回復するHP
 intro:4.1,        // ボスの登場の演出の秒数（この間は誰も動けない）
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
 async slot(i,gen){const pc=this.pc(),x={i,pc,dc:pc.createDataChannel('m'),n:uid(),sdp:'',at:0,id:'',u:'',up:false};this.sl[i]=x;this.wire(x.dc,x);x.dc.onopen=()=>{x.up=true};x.dc.onclose=()=>{if(this.gen==gen&&this.sl[i]==x)this.redo(i,gen)}
  await pc.setLocalDescription(await pc.createOffer());x.sdp=await this.gather(pc)},
 redo(i,gen){try{this.sl[i].pc.close()}catch(e){}this.slot(i,gen).catch(()=>{})},
 async host(){this.stop();if(!this.ok()){this.st='この環境では、同じブラウザの中だけでつながります';return}const gen=this.gen;this.st='別の端末から入れるように準備しています…';this.nonce=uid();this.last='';draw()
  try{await Promise.all(Array.from({length:BAL.max-1},(_,i)=>this.slot(i,gen)));if(gen!=this.gen)return;await this.put(true)}catch(e){if(gen==this.gen){this.st='別の端末用の準備に失敗しました（通信を確かめてください）';draw()}}},
 async put(chk){const c=S.code,o=this.sl.filter(x=>x&&x.sdp&&!x.at&&!x.up).map(x=>({i:x.i,n:x.n,s:x.sdp})),d={t:Date.now(),r:this.nonce,open:S.phase=='lobby'&&S.ps.length<BAL.max?1:0,o:S.phase=='lobby'?o:[],k:this.sl.filter(x=>x&&x.u).map(x=>({n:x.n,u:x.u}))};this.last=this.key();this.lastT=Date.now();await this.doc(c+'_h').set(d)
  if(chk){const gen=this.gen;let ok=0;for(let k=0;k<4&&!ok;k++){const r=await this.get(c+'_h').catch(()=>null);if(gen!=this.gen)return;ok=r&&r.r==this.nonce;if(!ok)await new Promise(r=>setTimeout(r,1500))}this.st=ok?'別のスマホやPCからも、この部屋番号で入れます':'別の端末用の準備に失敗しました（通信を確かめてください）';draw()}},
 key(){return JSON.stringify([S.phase=='lobby',S.ps.length<BAL.max,this.sl.map(x=>x&&x.sdp&&!x.at&&!x.up?x.n:0)])},
 async tick(){if(!host||!S||!this.ok()||!this.last||this.busy)return;const gen=this.gen,now=Date.now();
  this.sl.forEach((x,i)=>{if(x&&x.at&&!x.up&&now-x.at>20000)this.redo(i,gen)})
  if(now-this.pollT<2000)return;this.pollT=now;this.busy=1
  try{if(this.key()!=this.last||S.phase=='lobby'&&now-this.lastT>60000)await this.put()
   if(S&&S.phase=='lobby'&&S.ps.length<BAL.max)await Promise.all(this.sl.map(async x=>{if(!x||!x.sdp||x.at||x.up)return;const a=await this.get(S.code+'_'+x.i).catch(()=>null);if(gen!=this.gen||!a||a.n!=x.n||typeof a.s!='string'||x.at)return;x.at=Date.now();x.u=String(a.u||'').slice(0,40);await x.pc.setRemoteDescription({type:'answer',sdp:a.s}).catch(()=>{x.at=1})}))
   /* どの枠に誰が入ったかをすぐ知らせる（同じ枠を選んだもう1人が待たずにやり直せる） */
   if(gen==this.gen&&S&&S.phase=='lobby'&&this.key()!=this.last)await this.put()}catch(e){}finally{if(gen==this.gen)this.busy=0}},
 /* 入る人 */
 async join(code){this.stop();if(!this.ok())return false;const gen=this.gen,say=t=>{const o=document.getElementById('mltJ');if(o)o.textContent=t}
  for(let k=0;k<5;k++){const h=await this.get(code+'_h');if(gen!=this.gen)return true;if(!h||Date.now()-h.t>300000)return false;if(!h.open){top('部屋がいっぱいか、もう冒険が始まっています');return true}
   if(!h.o||!h.o.length){await new Promise(r=>setTimeout(r,3000));if(gen!=this.gen)return true;continue}
   const o=pickR(h.o),pc=this.pc(),g=this.g={pc,dc:null};let up;const won=new Promise(r=>up=r);say('部屋主とつないでいます…')
   pc.ondatachannel=e=>{g.dc=e.channel;this.wire(g.dc,null);const f=()=>{up(true);lastS=Date.now();this.send(joinM())};if(g.dc.readyState=='open')f();else g.dc.onopen=f;g.dc.onclose=()=>{if(gen==this.gen&&this.g==g&&S)top('部屋との接続が切れました')}}
   /* 部屋主の住所は、部屋主が「この枠はあなた」と決めてから使う。先に使うと、同じ枠を選んだ2人の通信がぶつかって両方つながらない */
   const isC=l=>/^a=(candidate|end-of-candidates)/.test(l),ls=String(o.s).split(/\r?\n/),cand=ls.filter(l=>/^a=candidate/.test(l));
   await pc.setRemoteDescription({type:'offer',sdp:ls.filter(l=>!isC(l)).join('\r\n')});await pc.setLocalDescription(await pc.createAnswer());const sdp=await this.gather(pc);if(gen!=this.gen)return true
   await this.doc(code+'_'+o.i).set({t:Date.now(),n:o.n,s:sdp,u:ME.id})
   let end=0,mine1=0;const lost=(async()=>{while(!end){await new Promise(r=>setTimeout(r,1500));if(end||gen!=this.gen)break;const q=await this.get(code+'_h').catch(()=>null);const w=q&&q.k&&q.k.find(x=>x.n==o.n&&x.u);if(!w)continue;if(w.u!=ME.id)return false;if(!mine1){mine1=1;for(const c of cand)pc.addIceCandidate({candidate:c.slice(2),sdpMLineIndex:0}).catch(()=>{})}}return new Promise(()=>{})})()
   const ok=await Promise.race([won,lost,new Promise(r=>setTimeout(()=>r(false),22000))]);end=1;if(ok)return true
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
const ev=(s,o)=>{o.i=++s.evn;if(s.fxd)o.w=s.fxd;s.ev.push(o);if(s.ev.length>48)s.ev.shift()}
const mkP=(m,h)=>({id:m.id,n:String(m.n||'プレイヤー').slice(0,12),ch:CH[m.ch]?m.ch:'war',ready:!!h,host:!!h,bot:!!m.bot,off:false,on:Date.now(),hp:0,mx:1,mp:0,mm:0,b:0,dead:false,cd:0,cdm:1,hs:0,hand:[],st:{},dmg:0})
const newRoom=()=>({code:String(1000+rnd(9000)),phase:'lobby',floor:0,ps:[],e:null,log:[],ev:[],evn:0,t:0})
function deal(p){p.hand=shufA(CH[p.ch].deck).slice(0,5);p.hs++}
function statP(p,f){const lv=BAL.lv(f);p.lv=lv;p.mx=Math.max(1,Math.round(CH[p.ch].hp+(lv-1)*(HPM[p.ch]||8/3)));p.mm=Math.round((MPB[p.ch]||20)+(lv-1)*(MPG[p.ch]||3))}
/* 敵の行動は、自分に使うカード（盾・回復など）のほかは全部、全員が相手。
   3つ先まで決めておく：e.q＝[今, 次, 次の次]。画面に出すのは本編と同じ「今・次」の2枚だけ。MPは先の分まで引いて、出せるカードだけを選ぶ */
const SELF=['def','wall','heal','atkup','mgup','defup','mbar','ctr']
function draw1(s){const e=s.e,mp=e.mp-e.q.reduce((a,x)=>a+(x.c.mp||0),0),ok=c=>(c.mp||0)<=mp,sp=e.deck.filter(c=>c.bsp&&ok(c)),nm=e.deck.filter(c=>!c.bsp&&ok(c));let c=sp.length&&!e.q.some(x=>x.c.bsp)&&Math.random()<.18?pickR(sp):nm.length?pickR(nm):null
 if(!c){const v=Math.max(1,Math.round(5*BAL.pow(FL[s.floor]))),r={...mk('a10',1,1),v};c={id:'a10',n:r.n,t:'atk',v,ct:1,mp:0,hits:1,r}}
 const self=SELF.includes(c.t);e.q.push({k:++e.qn,c,all:!self,self})}
/* 激昂の倍率。上がるのは本編と同じく攻撃のカードの威力だけ */
const enr=e=>e.enr?1+Math.max(0,e.bt-BAL.enrAt)/BAL.enrUp:1,isAtk=c=>!SELF.includes(c.t)&&!CCK[c.t]&&c.t!='poison'&&c.t!='atkdown'
const next=s=>{const e=s.e;e.q.shift();while(e.q.length<3)draw1(s);e.et=0;e.ed=Math.max(1,(e.q[0].c.ct||1.5)*BAL.bossCT)}
function floorS(s,i){s.floor=i;s.phase='battle';const F=FL[i],b=BOSS[i],n=s.ps.filter(p=>!p.off).length,x=eSt(0,F,0,true,b[0])
 const k=x.cards.find(c=>c.fm>0)?.fm||1,deck=[...x.cards,bspCard(i,k)].map(c=>({id:c.id,n:c.n,t:c.t,v:Math.round((c.v||0)*BAL.bossATK),ct:c.ct,mp:c.mp||0,mg:!!c.mg,p:c.p||0,pw:c.pw||0,st:c.st||'',hits:c.hits||(c.t=='multi'?3:1),pierce:!!c.pierce||c.t=='pierce',drain:!!c.drain||c.t=='drain',acc:c.acc||0,bsp:!!c.bsp,r:c}))
 const hp=Math.max(1,Math.round(x.hp*BAL.bossHP(n)));s.e={i,n:b[0],hp,mx:hp,mp:x.mp,mm:x.mp,b:0,st:{},deck,q:[],qn:0,et:0,ed:1,bt:0,enr:0}
 s.ps.forEach(p=>{const r=p.mx>1&&i?p.hp/p.mx:1,was=p.dead;statP(p,F);p.hp=i==0||r==null?p.mx:was?Math.max(1,Math.round(p.mx*BAL.revive)):Math.min(p.mx,Math.round(p.mx*(r+BAL.heal)));p.mp=p.mm;p.b=0;p.st={};p.dead=false;p.cd=1;p.cdm=1;p.hand=[]})
 next(s);s.e.ed+=1.5;s.e.w=BAL.intro;logS(s,`${i+1}階　${b[0]}が現れた！`)}
/* o＝受ける側、by＝攻撃した側。盾→HPの順に減らす */
function dmgTo(s,o,by,v,c,isE){v=Math.max(1,Math.round(v));if(o.st.def)v=Math.max(1,v-o.st.def.v);if(o.st.ctr){const r=v;o.st.ctr=null;v=0;logS(s,`${isE?s.e.n:o.n}のカウンター！`);ev(s,{to:isE?'e':o.id,t:'カウンター'});dmgRaw(s,by,r,!isE,isE?'':o.id);if(!isE)o.dmg+=r;return 0}
 if(!c.pierce&&o.b>0){const u=Math.min(o.b,v);o.b-=u;v-=u;if(!v)ev(s,{to:isE?'e':o.id,t:'盾で防いだ',c:'b',by:by.id||''})}
 if(v>0){dmgRaw(s,o,v,isE,by.id||'');if(o.st.slp)o.st.slp=null}return v}
function dmgRaw(s,o,v,isE,by,tx){if(o.hp<=0)return;o.hp=Math.max(0,o.hp-v);ev(s,{to:isE?'e':o.id,t:(tx||'')+v,c:tx?'p':'d',by:by||''});if(!isE&&o.hp<=0&&!o.dead){o.dead=true;o.hand=[];o.b=0;o.st={};o.cd=0;logS(s,`💀 ${o.n}は戦闘不能になった`);}}
const CCN={frz:'氷結',par:'麻痺',slp:'睡眠'},CCK={freeze:'frz',para:'par',sleep:'slp'}
const held=o=>o.st.frz?'frz':o.st.par?'par':o.st.slp?'slp':''
function status(s,o,k,c,isE,pw,a){const nm=isE?s.e.n:o.n,by=isE?a.id:'',to=isE?'e':o.id,say=(t,ok)=>{ev(s,{to,t,c:ok?(ok==1?'s':'s a-'+ok):'n',by});if(isE&&a.use)a.use.r.push(t)},miss=()=>{logS(s,`${nm}には効かなかった`);say('効かない')}
 if(CCK[k]){const q=(c.p||30)*(isE?.7:1),x=CCK[k];if(held(o)||Math.random()*100>=q)return miss();o.st[x]={t:BAL.ctl};logS(s,`${nm}は${CCN[x]}状態になった`);say({frz:'❄ ',par:'⚡ ',slp:'💤 '}[x]+CCN[x]+'！',x)}
 else if(k=='poison'){if(Math.random()*100>=(c.p||60))return miss();o.st.psn={t:BAL.poison,n:3,v:Math.max(1,Math.round((c.pw||2)*pw)),by};logS(s,`${nm}は毒を受けた`);say('☠ 毒！','psn')}
 else if(k=='atkdown'){o.st.dn={n:2};logS(s,`${nm}の攻撃力が下がった`);say('攻撃ダウン！',1)}}
/* a＝使う側、T＝相手の一覧。pw＝威力の倍率 */
function useCard(s,a,T,c,pw,isE){const nm=isE?s.e.n:a.n,t=c.t;logS(s,`${nm}の${c.n}！`);ev(s,{fx:c.id,by:isE?'e':a.id,to:SELF.includes(t)?[isE?'e':a.id]:isE?T.map(o=>o.id):['e'],all:isE&&c.bsp?1:0});s.fxd=c.bsp?560:SELF.includes(t)?0:330;const tgE=!isE,R=t=>{if(!isE)a.use.r.push(t)};if(!isE)a.use={k:(a.use?a.use.k:0)+1,id:c.fid,v:c.v?Math.round(c.v*pw):0,r:[]}
 if(t=='def'||t=='wall'){a.b+=Math.round(c.v*pw);ev(s,{to:isE?'e':a.id,t:'盾 +'+Math.round(c.v*pw),c:'b'});R('盾 +'+Math.round(c.v*pw))}
 else if(t=='heal'){const v=Math.min(a.mx-a.hp,Math.round(c.v*pw));a.hp+=v;if(v)ev(s,{to:isE?'e':a.id,t:'+'+v,c:'h'});R('回復 +'+v)}
 else if(t=='atkup'||t=='mgup'){a.st[t=='atkup'?'up':'mg']={n:3};ev(s,{to:isE?'e':a.id,t:t=='atkup'?'物理アップ':'魔力アップ',c:'b'});R('3回')}
 else if(t=='defup'){a.st.def={t:15,v:Math.max(1,Math.round((c.v||5)*pw*.5))};ev(s,{to:isE?'e':a.id,t:'防御アップ',c:'b'});R('15秒')}
 else if(t=='ctr'){a.st.ctr={t:15};ev(s,{to:isE?'e':a.id,t:'カウンター待機',c:'b'});R('待機')}
 else if(CCK[t]||t=='poison'||t=='atkdown')T.forEach(o=>status(s,o,t,c,tgE,pw,a))
 else{let v=(t=='sbk'?a.b*.5/pw:c.id=='a17'?15:c.v||5)*pw;if(t=='sbk')a.b=0;if(a.st[c.mg?'mg':'up'])v*=1.5;if(a.st.dn)v*=.7;if(isE)v*=enr(a)
  T.forEach(o=>{let sum=0;for(let i=0;i<(c.hits||1);i++){if(!isE&&o.hp<=0||isE&&o.dead)break;if(c.acc&&Math.random()*100>=c.acc){ev(s,{to:isE?o.id:'e',t:'MISS',by:isE?'':a.id});continue}sum+=dmgTo(s,o,a,v*(.9+Math.random()*.2),c,tgE)}
   if(!isE){a.dmg+=sum;R(sum?sum+'ダメージ':'0')}if(c.drain&&sum&&!a.dead)a.hp=Math.min(a.mx,a.hp+Math.round(sum/2));if(c.st&&sum&&!(isE&&o.dead))status(s,o,c.st,c,tgE,pw,a)})
  const k=c.mg?'mg':'up';if(a.st[k]&&--a.st[k].n<=0)a.st[k]=null;if(a.st.dn&&--a.st.dn.n<=0)a.st.dn=null}s.fxd=0}
const cardP=(id)=>{const c=mk(id,1);return{id:c.id,fid:id,n:c.n,t:c.t,v:c.v||0,ct:c.ct||1.5,mp:c.mp||0,mg:!!c.mg,p:c.p||0,pw:c.pw||0,hits:c.t=='multi'?mhN(c):1,pierce:c.t=='pierce',drain:c.t=='drain',acc:0,st:''}}
function act(s,p,i,hs){if(s.phase!='battle'||p.dead||p.cd>0||hs!==p.hs||held(p))return;const id=p.hand[i];if(!id)return;const c=cardP(id);if(c.mp>p.mp)return;p.mp-=c.mp;useCard(s,p,[s.e],c,BAL.pow(FL[s.floor]),false);after(p,c.ct)}
function after(p,ct){p.mp=Math.min(p.mm,p.mp+Math.max(1,Math.round(p.mm*BAL.mpBack)));p.hand=[];p.cd=p.cdm=Math.max(.3,ct)}
function shuffle(s,p,hs){if(s.phase!='battle'||p.dead||p.cd>0||hs!==p.hs||held(p))return;after(p,1)}
function bot(s,p,dt){if(p.cd>0||p.dead||!p.hand.length||held(p))return;p.th=(p.th==null?.5+Math.random():p.th)-dt;if(p.th>0)return;p.th=null;const L=p.hand.map((id,i)=>[cardP(id),i]).filter(([c])=>c.mp<=p.mp);if(!L.length)return shuffle(s,p,p.hs)
 const sc=c=>c.t=='heal'?(p.hp<p.mx*.5?99:-1):c.t=='def'||c.t=='wall'?(s.e.q[0].all&&p.b<10?50:1):CCK[c.t]?(held(s.e)?0:8):c.v*c.hits/c.ct;L.sort((a,b)=>sc(b[0])-sc(a[0]));act(s,p,L[0][1],p.hs)}
function decay(s,o,dt,isE){for(const k in o.st){const x=o.st[k];if(!x)continue;if(k=='psn'){x.n-=dt;if(x.n<=0){x.n+=3;const w=isE&&s.ps.find(p=>p.id==x.by);if(w)w.dmg+=Math.min(o.hp,x.v);dmgRaw(s,o,x.v,isE,x.by,'毒 ');if(!o.st.psn)continue}}if(x.t!=null&&(x.t-=dt)<=0)o.st[k]=null}}
function step(s,dt){if(s.phase!='battle')return;const e=s.e;if(e.w>0){e.w=Math.max(0,e.w-dt);return}s.t+=dt
 for(const p of s.ps){if(p.dead||p.off)continue;decay(s,p,dt,false);if(p.dead)continue;if(!held(p)&&p.cd>0){p.cd=Math.max(0,p.cd-dt);if(!p.cd)deal(p)}if(p.bot)bot(s,p,dt)}
 e.bt+=dt;if(!e.enr&&e.hp>0&&e.bt>=BAL.enrAt){e.enr=1;logS(s,`${e.n}は激昂した！`);ev(s,{to:'e',t:'激昂！ 攻撃が増していく',c:'en'})}
 decay(s,e,dt,true)
 if(e.hp>0&&!held(e)){
  e.et+=dt;if(e.et>=e.ed){const a=e.q[0],c=a.c;e.mp=Math.min(e.mm,e.mp-(c.mp||0)+Math.ceil(e.mm*.02));useCard(s,e,live(s),c,1,true);if(e.hp>0)next(s)}}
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
  if(now-sent>=120||ph!=S.phase)push();else upd()}
 else{if(now-sent>2000){sent=now;tell({k:'ping'})}if(now-lastS>BAL.lost)return top('部屋との接続が切れました');upd()}}

/* ---- 画面 ---- */
const root=()=>{let o=document.getElementById('mlt');if(!o){o=document.createElement('div');o.id='mlt';o.setAttribute('translate','no');o.className='mfx';document.body.appendChild(o)}return o}
let sig=''
const MK={'close()':'✕','leave()':'↩','leave0()':'↩','make()':'⚑','code()':'➤','ready()':'✔','go()':'⚔','nextF()':'➤','back()':'↩','bot()':'＋'}
const B1=(t,f,c)=>`<button type=button class="sbtn ${c||''}" data-sb="${c=='go'?'go':'back'}" style="--sb-mark:'${MK[f]||'◆'}'" onclick="MULTI.${f}"><span class=sb-icon></span><span class=sb-label>${t}</span></button>`
const WAIT='<p class=mwait>全員の準備を待っています<i></i><i></i><i></i></p>'
const gg=(k,c)=>`<div class="gg gg-${k} w ${c||''}"><div class=ggb><div class=ggt></div><div class=ggf></div><div class=ggg></div>${k=='hp'?'<i class="shtop msb" hidden></i>':''}</div><div class=ggr></div><div class=ggl></div></div>`
const setG=(b,v,m,t,sh)=>{if(!b)return;const q=b.querySelector('.msb');if(q){q.hidden=!(sh>0);q.style.width=cl(sh/m*100,3,100)+"%"}const p=cl(m?v/m*100:0,0,100)+'%';b.style.setProperty('--p',p);const l=b.lastElementChild;if(l.textContent!==t)l.textContent=t}
const pips=(n,cur)=>`<div class=mpips>${FL.map((_,i)=>`<i class="${i<cur?'ok':i==cur?'now':''}"></i>`).join('')}</div>`
function top(t){const L=S&&!host?0:1;if(host&&S&&L)bus.send({k:'end',code:S.code});net.stop();V='top';S=null;host=false;sig='';rooms={};msg=t||'';sent=0
 root().innerHTML=`<div class="mw mtop"><img class=mbgi id=mltB src="images/bg/sel_${ME.ch}.jpg" alt=""><header><div class=mttl><small>協力ダンジョン　試作</small><h2>マルチダンジョン</h2><p>10階すべてがボス。仲間とHPを削りきれ。</p></div>${B1('閉じる','close()')}</header>${msg?`<p class=merr>${eh(msg)}</p>`:''}
 <div class=mcolr><section class=mp><h3>名前</h3><input id=mltN maxlength=12 value="${eh(ME.n)}" placeholder=プレイヤー oninput="MULTI.name(this.value)"></section>
 <section class=mp><h3>部屋を立てる</h3>${B1('部屋を立てる','make()','go')}</section>
 <section class=mp><h3>部屋に入る</h3><div class=mcode><input id=mltC inputmode=numeric maxlength=4 placeholder=部屋番号>${B1('入る','code()')}</div><div id=mltR></div></section></div>
 <div class=mchs>${chs()}</div></div>`;drawRooms()}
const chs=()=>Object.keys(CH).filter(k=>CH[k].fc).map(k=>`<button type=button class="mch${ME.ch==k?' on':''}" onclick="MULTI.ch('${k}')" aria-label="${CH[k].n}"><img src="${fc(k)}" alt=""><small>${CH[k].n}</small></button>`).join('')
function drawRooms(){const o=document.getElementById('mltR');if(!o)return;const L=Object.values(rooms),h=L.length?L.map(r=>`<button type=button class="mroom" onclick="MULTI.join('${eh(r.code)}')"><b>${eh(r.n)}の部屋</b><span>${eh(r.code)}</span><em>${+r.c}/${BAL.max}人</em></button>`).join(''):'<p class=mdim>部屋主に部屋番号を聞いて入れてください</p>';if(o.__h!==h)o.innerHTML=o.__h=h}
const mine=()=>S.ps.find(p=>p.id==ME.id)
function lobbyH(){const me=mine()||{},n=S.ps.length
 return `<div class="mw mlob"><img class=mbgi src="images/bg/${BG[S.from||0]}.jpg" alt=""><header><div class=mroomno><small>部屋番号</small><b>${eh(S.code)}</b></div><p class=mnote>${host?net.st||'':'部屋主が出発するのを待っています'}</p>${B1('部屋を出る','leave()')}</header><div class=mslots>${Array.from({length:BAL.max},(_,i)=>{const p=S.ps[i];return p?`<div class="mslot${p.ready||p.host?' rd':''}${p.id==ME.id?' me':''}"><img src="images/bg/sel_${p.ch}.jpg" style="object-position:${SX[p.ch]||50}% 50%" alt=""><span class=mnum>${i+1}</span><div class=mcap><small>${CH[p.ch].n}</small><b>${eh(p.n)}</b><em>${p.host?'👑 部屋主':p.ready?'✔ 準備完了':'準備中…'}</em></div>${host&&p.bot?`<button type=button class=mx aria-label=外す onclick="MULTI.kick('${p.id}')">✕</button>`:''}</div>`:`<div class="mslot no"><i class=mgem></i><span>空き</span>${host?B1('練習用の仲間','bot()'):''}</div>`}).join('')}</div>
 <div class=mchs>${chs()}</div><footer>${host?`<label class=mfrom><span>始める階</span><select onchange="MULTI.from(this.value)">${FL.map((f,i)=>`<option value=${i} ${i==(S.from||0)?'selected':''}>${i+1}階　${BOSS[i][0]}</option>`).join('')}</select></label>${allReady(S)?B1('出発する','go()','go'):WAIT}`:B1(me.ready?'準備をやめる':'準備完了','ready()',me.ready?'':'go')}</footer></div>`}
const pan=p=>`<div class=mrow><div class="mpl${p.id==ME.id?' me':''}" data-p="${p.id}"><img class=mpb src="images/bg/sel_${p.ch}.jpg" style="object-position:${SX[p.ch]||50}% 25%" alt=""><div class=mf><img src="${fc(p.ch)}" alt=""><div class=mfs></div></div><div class=mi><b>${eh(p.n)}</b>${gg('hp')}${gg('mp')}<div class=mst><div class=msl></div><span class=mdg></span></div></div><strong class=mko>戦闘不能</strong></div><div class=muse></div></div>`
function battleH(){const b=BOSS[S.floor]
 return `<div class="mbt${S.ps.length>3?' m4':''}"><img class=mbgi src="images/bg/${BG[S.floor]}.jpg" alt=""><div class=mhead><div class=mbn><span>${S.floor+1}<small>階</small></span><b>${b[0]}</b>${pips(10,S.floor)}</div>${gg('hp','mbig')}<div class=mact><span class=menr hidden><img src="images/icons/enrage.png" alt=""><b>激昂</b><i></i></span><span class=mnx></span></div></div>
 <div class=mboss data-p=e>${em(b[1])}<div class=mst></div></div><div class=mright><div class=mq></div><div class=atg><div class=tgl></div><span class=tgt>▲ 先に動く</span><div class="tm mtp"><span><img class=tmf alt=""></span><small></small></div><div class="tm mtg" hidden><span><img class=tmf alt=""></span><small></small></div><div class="tm e mte"><span>${emF(b[1])}</span><small></small></div><div class=mtd><b></b></div></div></div><div class=mleft><div class=mlog></div><div class=mteam>${S.ps.map(pan).join('')}</div></div>
 <div class=mhand><div class=mcd><span></span></div><div class=mcards></div></div><div class=mend></div></div>`}
function endH(){const me=mine()||{},p=S.phase,L=[...S.ps].sort((a,b)=>b.dmg-a.dmg),t={clear:`${S.floor+1}階 クリア！`,win:'全10階 踏破！',over:'全滅……'}[p]
 return `<div class="mres r-${p}"><small class=mrk>${p=='over'?`${S.floor+1}階　${BOSS[S.floor][0]}に敗れた`:`${BOSS[S.floor][0]}を倒した`}</small><h2>${t}</h2>${pips(10,p=='over'?S.floor:S.floor+1)}<table>${L.map((x,i)=>`<tr class="${x.dead?'ko':''}"><td><img src="${fc(x.ch,x.dead)}" alt=""></td><td>${eh(x.n)}${i==0&&x.dmg?'<i class=mvp>MVP</i>':''}</td><td>${x.dead?'<b class=kot>戦闘不能</b>':'生存'}</td><td>与ダメージ <b>${x.dmg}</b></td></tr>`).join('')}</table>${p=='clear'?`<p>戦闘不能の人は、次の階でHP半分で復活します</p>${host?allReady(S)?B1('次の階へ','nextF()','go'):WAIT:B1(me.ready?'準備をやめる':'準備完了','ready()',me.ready?'':'go')}`:host?B1('部屋に戻る','back()','go'):'<p>部屋主が部屋に戻るのを待っています</p>'}${B1('部屋を出る','leave()')}</div>`}
function draw(){if(!S||V!='room')return;const o=root(),lob=S.phase=='lobby'
 const s=lob?'L'+JSON.stringify([S.code,ME.ch,S.from,host,host&&net.st,S.ps.map(p=>[p.id,p.n,p.ch,p.ready])]):'B'+JSON.stringify([S.code,S.floor,S.ps.map(p=>p.id)])
 if(s!=sig){const y=o.firstElementChild?.scrollTop||0,ob=sig[0];sig=s;o.innerHTML=lob?lobbyH():battleH();if(ob==s[0])o.firstElementChild.scrollTop=y;if(!lob){seen=S.evn;if(S.phase=='battle'&&S.e.w>BAL.intro-1.5)intro()}}
 if(!lob){const e=o.querySelector('.mend'),q=S.phase=='battle'?'':S.phase+JSON.stringify(S.ps.map(p=>[p.ready,p.off]));if(e.__q!==q){if(!e.__q&&q)se(S.phase=='over'?'lose':'win');e.__q=q;e.innerHTML=q?endH():''}upd();pops()}}
const setB=(b,v,m,t)=>{if(!b)return;b.firstElementChild.style.width=cl(m?v/m*100:0,0,100)+'%';if(t!=null&&b.lastElementChild.textContent!==t)b.lastElementChild.textContent=t}
/* 状態のアイコンと文字は本編と同じもの */
const IC={frz:'freeze',par:'paralysis',slp:'sleep',psn:'poison',up:'atkup',mg:'mgup',def:'defup',dn:'atkdown'},icon=k=>`<img src="images/icons/${IC[k]}.png" alt="">`,
 sec=x=>x.t>0?Math.ceil(x.t)+'s':x.n>0?x.n:'',ccTx=o=>{const k=held(o),n=k&&Math.ceil(o.st[k].t);return k?`<b class="cc a-${k}">${{frz:'❄ 凍っている…',par:'⚡ 痺れている…',slp:'💤 眠っている…'}[k]}（あと${n}秒）</b>`:''},
shT=o=>o.b>0?`<span class=msh>🛡 ${o.b}</span>`:'',tags=o=>Object.keys(IC).filter(k=>o.st[k]).map(k=>`<span class="mic a-${k}">${icon(k)}${sec(o.st[k])}</span>`).join('')+(o.st.ctr?'<span>🔁'+sec(o.st.ctr)+'</span>':'')
const put=(o,h)=>{if(o&&o.__h!==h)o.innerHTML=o.__h=h}
/* 状態異常と盾はダメージの左に並べる。ダメージは右端から動かさない。入らないときはすき間を詰め、それでも入らなければ左の一覧だけを縮める */
const fitS=(o,h)=>{const w=o.parentElement.clientWidth;if(o.__h===h&&o.__w===w)return;put(o,h);o.__w=w;o.style.fontSize='';o.classList.remove('sm');const no=()=>o.scrollWidth>o.clientWidth+1;if(!no())return;o.classList.add('sm');for(let k=.95;k>.4&&no();k-=.05)o.style.fontSize=k+'em'}
/* ATB（行動順）：本編と同じ杖。左が自分、右がボス。上にいるほうが先に動く。カードに乗せる・長押しで「使用後」の位置も出す */
let gh=null;const ATM=8,frzT=o=>['frz','par','slp'].reduce((a,k)=>Math.max(a,o.st[k]?o.st[k].t||0:0),0)
function atb(o,g){const a=o.querySelector('.atg');if(!a)return;const e=S.e,me=mine(),pos=t=>`calc(28px + (100% - 84px - var(--df))*${Math.min(t,ATM)/ATM})`,re=Math.max(0,e.ed-e.et-(held(e)?0:g)),p=a.querySelector('.mtp'),q=a.querySelector('.mte'),G0=a.querySelector('.mtg'),d=a.querySelector('.mtd'),tx=(n,t)=>{if(n.textContent!==t)n.textContent=t}
 q.style.top=pos(re);tx(q.lastElementChild,re.toFixed(1)+'s');const off=!me||me.dead||S.phase!='battle';p.hidden=d.hidden=off;if(off){G0.hidden=true;return}
 const rd=!me.cd&&!!me.hand.length,rp=rd?0:Math.max(0,me.cd-(held(me)?0:g)),src=fc(me.ch,me.hp<=me.mx*.25);for(const n of [p,G0]){const i=n.querySelector('img');if(i.getAttribute('src')!==src)i.setAttribute('src',src)}
 p.style.top=pos(rp);p.classList.toggle('rdy',rd&&!held(me));tx(p.lastElementChild,rd?'READY':rp.toFixed(1)+'s')
 const c=gh&&rd&&gh.hs==me.hs&&me.hand[gh.i]?Math.max(.3,cardP(me.hand[gh.i]).ct):null;G0.hidden=c==null;if(c!=null){G0.style.top=pos(c);tx(G0.lastElementChild,'使用後 '+c.toFixed(1)+'s')}
 const x=Math.round((re+frzT(e)-((c!=null?c:rp)+frzT(me)))*10)/10;d.className='mtd '+(x>0?'fast':x<0?'slow':'same');tx(d.firstElementChild,x?Math.abs(x).toFixed(1)+(x>0?'秒 早い':'秒 遅い'):'同時')}
{let lt=0;const at=t=>{const c=t&&t.closest&&t.closest('#mlt .mcards .mc'),me=S&&V=='room'&&mine();return c&&me?{i:[...c.parentElement.querySelectorAll('.mc')].indexOf(c),hs:me.hs}:null}
 document.addEventListener('pointerover',e=>{if(e.pointerType=='mouse')gh=at(e.target)});document.addEventListener('pointerout',e=>{if(e.pointerType=='mouse'&&!at(e.relatedTarget))gh=null})
 document.addEventListener('pointerdown',e=>{if(e.pointerType=='mouse')return;clearTimeout(lt);const x=at(e.target);if(x)lt=setTimeout(()=>{gh=x},400)});for(const t of ['pointerup','pointercancel'])document.addEventListener(t,e=>{if(e.pointerType!='mouse'){clearTimeout(lt);gh=null}})}
/* 状態異常の色：本編と同じ。動けない状態を毒より優先。手札と敵のカードは、本編と同じく氷結・麻痺・睡眠のときだけ色を付ける */
const AIL=['frz','par','slp','psn'],ail=(d,k)=>{if(!d)return;for(const x of AIL)d.classList.toggle('a-'+x,x==k);d.classList.toggle('ail',!!k)},ailOf=o=>held(o)||(o.st.psn?'psn':'')
/* 治ったとき：本編と同じ大きい文字。自分は手札、敵は敵、仲間はその人の枠の上 */
const FREE={frz:['❄ 氷が解除された！','#8fe6ff'],par:['⚡ 麻痺が解除された！','#ffe14a'],slp:['💤 睡眠が解除された！','#d6a8ff']},was={};let wasF=''
function freed(id,k){const f=S.code+S.floor;if(f!=wasF){wasF=f;for(const x in was)delete was[x]}const w=was[id];was[id]=k;if(!w||k||S.phase!='battle'||id!='e'&&S.ps.find(p=>p.id==id)?.dead)return
 const o=root(),d=o.querySelector(id=='e'?'.mboss':id==ME.id?'.mcards':`.mpl[data-p="${id}"]`);if(!d)return;const R=d.getBoundingClientRect(),n=document.createElement('div');n.className='ccbig'+(id!='e'&&id!=ME.id?' mate':'');n.textContent=FREE[w][0];n.style.cssText=`left:${R.left+R.width/2}px;top:${R.top+R.height/2}px;color:${FREE[w][1]}`;o.querySelector('.mbt').appendChild(n);setTimeout(()=>n.remove(),1600)}
function upd(){if(!S||V!='room'||S.phase=='lobby')return;const o=root(),e=S.e,g=host||S.phase!='battle'||S.e.w>0?0:Math.min(1,(Date.now()-lastS)/1000);if(!o.querySelector('.mbt'))return
 setG(o.querySelector('.mbig'),e.hp,e.mx,`${e.hp} / ${e.mx}`,e.b);atb(o,g)
 const n0=e.q[0],wh=x=>x.all?'<em>全員</em>':'<u>敵自身</u>'
 put(o.querySelector('.mnx'),S.phase!='battle'?'':held(e)?ccTx(e):`<small>敵の行動</small><b>${eh(n0.c.n)}</b><i>▶</i>${wh(n0)}`)
 const mq=o.querySelector('.mq'),eV=c=>isAtk(c)&&e.enr?Math.round(c.v*enr(e)):c.v,kq=S.phase=='battle'?e.q.slice(0,2).map(x=>x.k+':'+eV(x.c)).join():'';if(mq.__k!==kq){mq.__k=kq;mq.innerHTML=kq?e.q.slice(0,2).map((x,i)=>`<div class="mqc q${i}"><small>${['今','次'][i]}</small>${cardH(x.c.r,eV(x.c),'')}<span>${wh(x)}</span></div>`).join(''):''}
 put(o.querySelector('.mboss .mst'),shT(e)+tags(e));{const b=o.querySelector('.mboss'),up=S.phase=='battle'&&e.hp>0;b.classList.toggle('dead',e.hp<=0);ail(b,up?ailOf(e):'');freed('e',up?held(e):'');{const n=o.querySelector('.menr'),x=up&&e.enr;if(n.hidden==!!x){n.hidden=!x;if(x&&e.bt<BAL.enrAt+3)try{seRoar()}catch(_){}}if(x)put(n.lastElementChild,'×'+enr(e).toFixed(2))}ail(mq,up?held(e):'')}
 for(const p of S.ps){const d=o.querySelector(`.mpl[data-p="${p.id}"]`);if(!d)continue;d.classList.toggle('ko',p.dead);ail(d,p.dead?'':ailOf(p));{const k=p.dead?'':ailOf(p);put(d.querySelector('.mfs'),k?icon(k)+`<b>${sec(p.st[k])}</b>`:'')}freed(p.id,p.dead?'':held(p));d.classList.toggle('tg',S.phase=='battle'&&!p.dead&&n0.all);setG(d.querySelector('.gg-hp'),p.hp,p.mx,`${p.hp}/${p.mx}`,p.b);setG(d.querySelector('.gg-mp'),p.mp,p.mm,`${p.mp}/${p.mm}`);put(d.querySelector('.mdg'),`⚔ ${p.dmg}`);fitS(d.querySelector('.msl'),tags(p)+shT(p));{const u=p.use,m=d.nextElementSibling,k=u&&!p.dead?u.k+u.r.join():'';if(m.__k!==k){m.__k=k;const c=k&&mk(u.id,1);m.innerHTML=k?`<div class=muc>${cardH(c,u.v||c.v,'')}</div><p><b>${eh(c.n)}</b><span>${u.r.map(eh).join('　')}</span></p>`:''}}put(d.querySelector('.mko'),p.off?'退出':'戦闘不能');const im=d.querySelector('.mf img'),u=fc(p.ch,p.hp<=p.mx*.25);if(im.getAttribute('src')!==u)im.setAttribute('src',u)}
 const lg=o.querySelector('.mlog'),k=S.log.length+S.log[S.log.length-1];if(lg.__k!==k){lg.__k=k;lg.innerHTML=S.log.slice(-6).map(x=>`<div>${eh(x)}</div>`).join('');lg.scrollTop=1e5}
 const me=mine();if(!me)return;ail(o.querySelector('.mhand'),me.dead?'':held(me));const hd=o.querySelector('.mcards'),h=me.dead?'K':me.hand.length?'H'+me.hs+':'+me.mp+held(me):'W'
 if(hd.__k!==h){hd.__k=h;const m=BAL.pow(FL[S.floor]);hd.innerHTML=me.dead?`<div class=mdown><b>戦闘不能</b><span>${S.phase=='battle'?'仲間の戦いを見守ろう':''}</span></div>`:me.hand.length?me.hand.map((id,i)=>{const c=mk(id,1),no=c.mp>me.mp||held(me);return`<div class="mc${no?' off':''}">${cardH(c,c.v?Math.round(c.v*m):c.v,no?'':`MULTI.play(${i},${me.hs})`)}</div>`}).join('')+`<button type=button class="mshuf" onclick="MULTI.shuf(${me.hs})"><span>🔀</span><small>シャッフル</small></button>`:'<i class="mc wait"></i>'.repeat(5)}
 const w=o.querySelector('.mcd');o.querySelector('.mhand').classList.toggle('rdy',!me.dead&&!me.cd&&!held(me)&&S.phase=='battle');w.classList.toggle('hide',me.dead);const cd=Math.max(0,me.cd-(held(me)?0:g));const tx=S.e.w>0?'まもなく戦闘開始':held(me)?ccTx(me):me.cd>0?`あと ${cd.toFixed(1)}秒`:'カードを選べる';put(w.lastElementChild,tx)}
/* ---- 演出（本体の CardFX をそのまま使う。全員の画面で同じものが出る） ---- */
const fxL=()=>{const o=root();let l=o.querySelector('.mfxl');if(!l){l=document.createElement('div');l.className='mfxl';o.querySelector('.mbt').appendChild(l)}return l}
const rectOf=id=>{const o=root(),d=id=='e'?o.querySelector('.mboss>img')||o.querySelector('.mboss'):o.querySelector(`.mpl[data-p="${id}"]`);return d&&d.getBoundingClientRect()}
function fxPlay(x){const C=window.CardFX,id=String(x.fx).split('+')[0],E=x.by=='e',l=fxL(),mv=root().querySelector('.mboss>img'),W=innerWidth,H=innerHeight
 if(E&&mv&&!x.to.includes('e'))mv.animate([{translate:'0 0',scale:1},{translate:'0 -3%',scale:1.03,offset:.3},{translate:'0 7%',scale:x.all?1.2:1.12,offset:.5},{translate:'0 0',scale:1}],{duration:x.all?900:560,easing:'ease-in-out'})
 const a=E?null:root().querySelector(`.mpl[data-p="${x.by}"]`);if(a)a.animate([{boxShadow:'0 0 0 2px #ffe2a5,0 0 22px #ffc65a',filter:'brightness(1.5)'},{boxShadow:'0 0 0 0 #0000',filter:'none'}],{duration:600})
 if(!C||!C.profiles[id]||document.hidden||window.Stage&&!Stage.enabled())return
 const own=E||x.by==ME.id,go=(T,w)=>{const n=l.childElementCount;if(!C.show(id,T,own,l,E))return;const cv=[...l.children].slice(n).find(c=>c.tagName=='CANVAS');if(cv&&w){cv.style.width=w+'px';cv.style.height=w*.625+'px'}}
 try{if(x.all)return go({left:0,top:0,width:W,height:H})
  x.to.forEach(t=>{const R=rectOf(t);if(!R)return
   if(t=='e'){const k=E?-1:S.ps.findIndex(p=>p.id==x.by),h=Math.min(R.height,H*.55),dx=k<0?0:(k-(S.ps.length-1)/2)*R.width*.16;go({left:R.left+R.width*.15+dx,top:R.top+(R.height-h)/2,width:R.width*.7,height:h},Math.min(W*1.1,R.height*1.35))}
   else{const w=Math.max(R.width*1.15,150),h=Math.max(R.height,86);go({left:R.left+R.width/2-w/2,top:R.top+R.height/2-h/2,width:w,height:h},w)}})}catch(e){}}
/* ボスの登場：階とボス名 → カットイン → 戦闘開始 */
let inT=[];function intro(){inT.forEach(clearTimeout);const o=root(),l=document.createElement('div'),b=BOSS[S.floor],f=S.floor,ok=()=>l.isConnected&&S&&S.floor==f&&S.phase=='battle';l.className='mint';o.querySelector('.mbt').appendChild(l);se('appear')
 l.innerHTML=`<div class=mi1><span>${f+1}階</span><i class=mgem></i><b>${b[0]}</b></div>`
 inT=[setTimeout(()=>{if(!ok())return l.remove();se('cutin');l.innerHTML=`<div class=mi2><div class=mib></div><div class=mie>${em(b[1])}</div><p><small>BOSS</small><b>${b[0]}</b></p></div>`},1250),
  setTimeout(()=>{if(!ok())return l.remove();l.classList.add('go');l.innerHTML='<div id=fbn><b>ー 戦闘開始 ー</b></div>'},2600),setTimeout(()=>l.remove(),4150)]}
function pops(){for(const x of S.ev){if(x.i<=seen)continue;seen=x.i;if(x.fx){fxPlay(x);continue}if(x.w&&!document.hidden){const c=S.code+S.floor;setTimeout(()=>{if(S&&V=='room'&&S.phase!='lobby'&&c==S.code+S.floor)pop1([x])},x.w)}else pop1([x])}}
function pop1(L){const o=root();let hit=0,hurt=0;for(const x of L){const d=o.querySelector(`[data-p="${x.to}"]`);if(!d)continue;const s=document.createElement('span');s.className='mpop '+(x.c||'');const w=x.by&&x.to=='e'?S.ps.findIndex(p=>p.id==x.by):-1;s.innerHTML=(w>=0?`<img src="${fc(S.ps[w].ch)}" alt="">`:'')+eh(x.t);if(x.by==ME.id)s.classList.add('mine');s.style.left=w>=0?22+w*56/Math.max(1,S.ps.length-1)+rnd(8)-4+'%':35+rnd(30)+'%';if(w>=0)s.style.top=22+rnd(22)+'%';d.appendChild(s);setTimeout(()=>s.remove(),1400);if(x.c=='d'){if(x.to=='e')hit=1;else if(x.to==ME.id)hurt=1;d.classList.remove('shk');void d.offsetWidth;d.classList.add('shk')}}
 if(hurt)se('hurt');else if(hit)se('atk')}

const CN='linear-gradient(135deg,#fff1bc 0 2px,transparent 2px) left top/11px 11px no-repeat,linear-gradient(225deg,#fff1bc 0 2px,transparent 2px) right top/11px 11px no-repeat,linear-gradient(45deg,#b98749 0 2px,transparent 2px) left bottom/11px 11px no-repeat,linear-gradient(315deg,#b98749 0 2px,transparent 2px) right bottom/11px 11px no-repeat'
const PN0=`border:1px solid #caa367;border-radius:10px;background:${CN},linear-gradient(160deg,rgba(16,27,42,.88),rgba(8,12,22,.9));box-shadow:0 5px 14px #000a,inset 0 0 0 2px #10121cc9,inset 0 0 0 3px #cba66b44,inset 0 1px 3px #fff2c844`
const CSS=`#mlt{position:fixed;inset:0;z-index:60;container-type:size;background:#070b16;color:#f3e9cf;font-size:clamp(12px,1.95cqmin,18px);overflow:hidden}
#mlt *{box-sizing:border-box}#mlt :is(h2,h3,p){margin:0}#mlt i{font-style:normal}
#mlt .mbgi{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2;pointer-events:none}
#mlt button.sbtn{margin:0;width:auto;min-height:2.9em;font-size:1em}#mlt button.sbtn.go{font-size:1.15em;animation:mltg 2.4s ease-in-out infinite}@keyframes mltg{50%{filter:brightness(1.16)}}
#mlt .mw{position:relative;isolation:isolate;height:100%;overflow:auto;padding:max(12px,env(safe-area-inset-top)) max(16px,2cqw) max(14px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:.9em}
#mlt header{display:flex;justify-content:space-between;align-items:center;gap:1em;flex:none}#mlt h2{color:#ffe7b0;font-size:2.3em;letter-spacing:.08em;line-height:1.15;text-shadow:0 2px 4px #000,0 0 16px #e9bf7566}#mlt h3{display:flex;align-items:center;gap:.6em;color:#ffe2a5;font-size:1.05em;letter-spacing:.08em}#mlt h3::before,#mlt .mgem{content:"";flex:none;width:.6em;height:.6em;transform:rotate(45deg);border:1px solid #f6d79d;background:linear-gradient(135deg,#fdf4ce,#df7f55 53%,#533a29)}#mlt h3::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,#caa367,transparent)}
#mlt .mp{${PN0};padding:1em 1.1em;display:flex;flex-direction:column;gap:.7em;min-width:0}
#mlt .merr{align-self:flex-start;color:#ffd0c6;background:#5a1420d9;border:1px solid #d9705f;border-radius:7px;padding:.4em 1em}#mlt .mdim{opacity:.75;font-size:.88em}
#mlt :is(input,select){background:#060a14d9;color:#fff0cb;border:1px solid #9c7c4e;border-radius:6px;padding:.5em .7em;font-size:max(16px,1em);min-width:0;max-width:100%;width:100%;box-shadow:inset 0 2px 5px #000a}#mlt select{width:auto}#mlt .mcode{display:grid;grid-template-columns:1fr auto;gap:.6em}
#mlt .mtop::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,#060913d9,transparent 38%,transparent 55%,#060913d9),linear-gradient(transparent 55%,#060913f2)}#mlt .mttl small{color:#e9c98d;letter-spacing:.2em}#mlt .mttl p{margin-top:.45em;opacity:.9;text-shadow:0 1px 3px #000}#mlt .mtop header{align-items:flex-start}#mlt .mcolr{margin:auto 0 auto auto;width:min(36cqw,24em);display:flex;flex-direction:column;gap:.8em;flex:none}
#mlt .mchs{display:grid;grid-template-columns:repeat(13,1fr);gap:.4em;flex:none}#mlt .mch{position:relative;padding:3px;border:1px solid #6f5a3a;background:#0b1222e0;border-radius:8px;color:#e9ddc0;min-width:0;min-height:0;margin:0;width:auto;display:flex;flex-direction:column;align-items:center;gap:.15em;box-shadow:none;transition:transform .15s}#mlt .mch img{width:100%;max-width:6em;aspect-ratio:1;object-fit:cover;border-radius:5px}#mlt .mch small{font-size:clamp(9px,.66em,13px);white-space:nowrap}#mlt .mch.on{border-color:#ffe2a5;background:linear-gradient(#813b36,#391c26);box-shadow:0 0 12px #e9bf7599,inset 0 0 0 1px #ffe9b9;transform:translateY(-3px)}
#mlt .mroom{display:grid;grid-template-columns:1fr auto auto;gap:1em;align-items:center;width:100%;min-height:2.8em;margin:0 0 .4em;padding:.4em .9em;text-align:left;border:1px solid #9c7c4e;border-radius:7px;background:linear-gradient(100deg,#101b2a,#1b344c 50%,#101b2a);color:#fff0cb;font-size:1em}#mlt .mroom em{font-style:normal;color:#8ff0ab}
#mlt .mlob::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(#060913c9,#06091399 40%,#060913eb);backdrop-filter:blur(3px)}#mlt .mroomno{${PN0};padding:.3em 1.2em;display:flex;align-items:baseline;gap:.8em}#mlt .mroomno small{color:#e9c98d}#mlt .mroomno b{font-size:1.9em;color:#ffe7b0;letter-spacing:.14em;text-shadow:0 0 10px #e9bf7588}#mlt .mnote{flex:1;opacity:.9;text-shadow:0 1px 3px #000}
#mlt .mslots{display:grid;grid-template-columns:repeat(4,1fr);gap:.9em;flex:1 0 auto}#mlt .mslot{position:relative;isolation:isolate;overflow:hidden;min-height:34cqh;min-width:0;border:2px solid #9c7c4e;border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;box-shadow:0 6px 16px #000b;transition:border-color .3s,box-shadow .3s}#mlt .mslot>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2;filter:brightness(.62) saturate(.8);transition:filter .4s}#mlt .mslot::after{content:"";position:absolute;inset:5px;border:1px solid #f3d08e66;border-radius:7px;background:${CN};pointer-events:none}
#mlt .mslot.rd{border-color:#ffe0a0;box-shadow:0 6px 16px #000b,0 0 16px #e9bf7588}#mlt .mslot.rd>img{filter:none}#mlt .mcap{width:100%;padding:2.6em .6em .9em;text-align:center;display:flex;flex-direction:column;gap:.1em;background:linear-gradient(transparent,#050914eb 55%);text-shadow:0 1px 3px #000}#mlt .mcap b{font-size:1.3em;color:#fff4d6;letter-spacing:.05em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#mlt .mcap small{color:#e9c98d}#mlt .mcap em{align-self:center;margin-top:.25em;font-style:normal;font-size:.9em;padding:.15em 1.1em;border:1px solid #7c8499;border-radius:99px;background:#141b2be0;color:#c6cede}#mlt .rd .mcap em{border-color:#ffe2a5;background:linear-gradient(100deg,#1d4a38,#2f7a55,#1d4a38);color:#eafff0}
#mlt .mnum{position:absolute;top:.7em;left:.7em;width:2em;height:2em;display:grid;place-items:center;border:1px solid #e7c992;border-radius:50%;background:linear-gradient(160deg,#122137,#090f1b);color:#ffe2a5;z-index:1}#mlt .mslot.me .mnum{background:linear-gradient(160deg,#a04a3f,#45161f)}
#mlt .mslot.no{justify-content:center;gap:.9em;border:1px solid #6f5a3a;background:linear-gradient(160deg,#101b2ab8,#080c16cc);color:#cdbf9c;padding:.6em}#mlt .mslot.no .mgem{width:1.3em;height:1.3em;opacity:.7}#mlt .mslot.no .sbtn{z-index:1;font-size:.9em;max-width:100%}#mlt .mx{position:absolute;top:.6em;right:.6em;z-index:1;width:2.3em;height:2.3em;min-width:0;min-height:0;padding:0;border-radius:50%;background:linear-gradient(#6a2430,#2c0d14);color:#ffe9c9;border:1px solid #e0a070;margin:0}
#mlt footer{display:flex;justify-content:center;align-items:center;gap:1.2em;flex-wrap:wrap;flex:none}#mlt footer .sbtn{min-width:15em}#mlt .mfrom{display:flex;align-items:center;gap:.7em;color:#ffe2a5;white-space:nowrap}#mlt .mwait{color:#e9dcc0;padding:.8em 0}#mlt .mwait i{display:inline-block;width:.35em;height:.35em;margin-left:.35em;border-radius:50%;background:#ffd98a;animation:mltw 1.2s infinite}#mlt .mwait i:nth-child(2){animation-delay:.2s}#mlt .mwait i:nth-child(3){animation-delay:.4s}@keyframes mltw{50%{opacity:.15}}#mlt .mjoin{align-items:center;justify-content:center;text-align:center;background:url(images/bg/guild2.jpg) center/cover;box-shadow:inset 0 0 0 100cqmax #060913c0}
#mlt .mpips{display:flex;gap:.55em;align-items:center}#mlt .mpips i{width:.55em;height:.55em;transform:rotate(45deg);border:1px solid #9c7c4e;background:#0009}#mlt .mpips .ok{background:linear-gradient(135deg,#fff1bc,#c98a2f);border-color:#ffe9b9}#mlt .mpips .now{width:.8em;height:.8em;background:linear-gradient(135deg,#ffb59a,#b3202c);border-color:#ffd9c0;box-shadow:0 0 8px #ff6a4d}
#mlt .mbt{position:relative;isolation:isolate;height:100%;display:grid;gap:.5em .8em;padding:max(8px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));grid-template:auto minmax(0,1fr) auto/minmax(0,26cqw) minmax(0,1fr) minmax(0,20.5cqw);grid-template-areas:"h h h" "t b l" "c c l"}#mlt .mbt::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(#060913b0,transparent 26%,transparent 55%,#060913e0),radial-gradient(circle at 50% 45%,transparent 45%,#060913a6)}
#mlt .mhead{grid-area:h;justify-self:center;width:min(100%,66em);display:flex;flex-direction:column;gap:.1em}#mlt .mbn{display:flex;gap:.8em;align-items:center;justify-content:center;text-shadow:0 2px 4px #000}#mlt .mbn span{color:#e9c98d;font-size:1.1em}#mlt .mbn b{font-size:1.6em;color:#ffe7b0;letter-spacing:.1em}#mlt .mbig{--h:15px;margin:0!important}#mlt .mbig .ggl{font-size:12px}
#mlt .mact{display:flex;justify-content:center;padding:0 1.6em}#mlt :is(.matb,.mcdb){position:relative;display:block;height:.7em;border:1px solid #caa367;border-radius:99px;background:#04060cd9;box-shadow:0 1px 4px #000a,inset 0 1px 3px #000;overflow:hidden}#mlt :is(.matb,.mcdb) u{position:absolute;inset:0 auto 0 0;background:linear-gradient(#fff0a8,#f0a72c 55%,#a85a12);box-shadow:0 0 8px #ffc34d}#mlt .mcdb u{background:linear-gradient(#d6ffe4,#53c987 55%,#1c7a4b);box-shadow:0 0 8px #6fe0a0}
#mlt .mnx{display:flex;align-items:center;gap:.6em;white-space:nowrap;padding:.25em 1em;border:1px solid #caa367;border-radius:99px;background:linear-gradient(100deg,#391c26e6,#6d2f30e6 50%,#391c26e6);color:#fff0cb;min-height:2em}#mlt .mnx:empty{visibility:hidden}#mlt .mnx small{color:#e9c98d}#mlt .mnx u{text-decoration:none;color:#c9d6ee}#mlt .mnx em{font-style:normal;color:#ffc2b0}#mlt .mnx i{font-size:.7em;opacity:.8}
#mlt .mboss{grid-area:b;position:relative;min-height:0;min-width:0;display:flex;justify-content:center;align-items:flex-end}#mlt .mboss .eimg{position:static;width:100%;height:100%;object-fit:contain;object-position:50% 100%;filter:drop-shadow(0 10px 16px #000c);animation:mltb 4.5s ease-in-out infinite;transform-origin:50% 100%}@keyframes mltb{50%{scale:1.012 1.02}}#mlt .mboss.dead .eimg{opacity:0;filter:brightness(3);transition:opacity .9s,filter .4s}#mlt .mboss .mst{position:absolute;top:.2em;justify-content:center;font-size:.95em}
#mlt .mleft{grid-area:t;display:flex;flex-direction:column;gap:.5em;min-height:0}#mlt .mright{grid-area:l;display:flex;flex-direction:column;gap:.6em;min-height:0}#mlt .mteam{display:flex;flex-direction:column;gap:.5em;flex:none;margin-top:auto}#mlt .mpl{position:relative;isolation:isolate;display:flex;align-items:center;gap:.6em;border:1px solid #9c7c4e;border-radius:10px;padding:.4em .5em;min-height:0;box-shadow:0 3px 9px #000a,inset 0 0 0 2px #10121cc9;overflow:hidden}#mlt .mpl .mpb{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2}#mlt .mpl::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(90deg,#0a1220f2 30%,#0a1220c4)}#mlt .mpl.me{border-color:#ffe2a5;box-shadow:0 3px 9px #000a,inset 0 0 0 1px #ffe2a5aa}
#mlt .mpl.tg{border-color:#ff6a55;box-shadow:0 0 14px #ff3b2ecc,inset 0 0 0 1px #ff8a70;animation:mltt .9s ease-in-out infinite}@keyframes mltt{50%{box-shadow:0 0 5px #ff3b2e88,inset 0 0 0 1px #ff8a7066}}
#mlt .mf{flex:none;width:4em;height:4em;border-radius:50%;overflow:hidden;border:2px solid #e7c992;box-shadow:0 1px 5px #000,inset 0 0 0 2px #0008;background:#0b1222}#mlt .mf img{width:100%;height:100%;object-fit:cover}#mlt .mi{flex:1;min-width:0;display:flex;flex-direction:column}#mlt .mi b{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#fff4d6;text-shadow:0 1px 2px #000}#mlt .mi .gg{--h:9px;margin:-2px 0 0!important}#mlt .mi .gg-mp{--h:8px;margin-top:-4px!important}#mlt .mi .ggl{font-size:10px;padding-top:.22em}
#mlt .mst{display:flex;flex-wrap:wrap;gap:.25em;min-height:1.3em;font-size:.75em}#mlt .mst span{background:#0a1220e0;border:1px solid #caa36788;border-radius:99px;padding:0 .6em;white-space:nowrap}
#mlt .mi>.mst{flex-wrap:nowrap;align-items:center}#mlt .msl{flex:1 1 0;min-width:0;display:flex;gap:.25em;overflow:hidden}#mlt .msl>:first-child{margin-left:auto}#mlt .msl span,#mlt .mst .mdg{flex:none}#mlt .msl.sm{gap:.12em}#mlt .msl.sm span{padding:0 .25em 0 .05em;letter-spacing:-.03em;gap:0}#mlt .mko{display:none}#mlt .mpop[class*=a-]{color:rgb(var(--al))}#mlt .mpop.en{color:#ff6a5a;font-size:2.4em!important}#mlt .cc{color:rgb(var(--al));font-weight:700;font-size:1.15em;text-shadow:0 0 4px #000,0 1px 3px #000}#mlt .cc.a-slp{color:#d6a8ff}#mlt .mst .mic{display:inline-flex;align-items:center;gap:.15em;padding:0 .5em 0 .15em;font-weight:700;color:#fff}#mlt .mic img{width:1.55em;height:1.55em;margin:-.1em 0;object-fit:contain}#mlt .mf{position:relative}#mlt .mfs:not(:empty){position:absolute;inset:0;display:grid;place-items:center;border-radius:50%;background:#04081480}#mlt .mf .mfs img{grid-area:1/1;object-fit:contain}#mlt .mfs b{grid-area:1/1;align-self:end;font-size:1.25em;line-height:1.05;color:#fff;-webkit-text-stroke:.24em #000;paint-order:stroke fill}#mlt .ccbig{z-index:940;max-width:none;white-space:nowrap}#mlt .ccbig.mate{font-size:1.25em}#mlt .menr{display:flex;align-items:center;gap:.3em;color:#fff;font-weight:700;text-shadow:0 0 4px #000,0 0 8px #a00,0 2px 3px #000;margin-right:.6em;animation:mlte .8s ease-in-out infinite alternate}#mlt .menr[hidden]{display:none}#mlt .menr img{height:2.4em;margin:-.3em -.2em -.3em 0}#mlt .menr b{font-size:1.15em;color:#ff8a78}@keyframes mlte{to{filter:brightness(1.35) drop-shadow(0 0 6px #ff3b2e)}}#mlt .a-frz{--al:143,224,255}#mlt .a-par{--al:255,208,0}#mlt .a-slp{--al:154,125,255}#mlt .a-psn{--al:190,80,245}#mlt .mpl.ail{border-color:rgb(var(--al));box-shadow:0 0 12px rgba(var(--al),.85)}#mlt .mpl.ail:not(.shk){animation:none}#mlt .mpl.ail::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:rgba(var(--al),.13);box-shadow:inset 0 0 0 2px rgb(var(--al)),inset 0 0 18px rgba(var(--al),.9);animation:mlta 1.1s ease-in-out infinite}@keyframes mlta{50%{opacity:.45}}#mlt :is(.mhand,.mq).ail .card2::after{content:"";position:absolute;inset:0;border-radius:6%;pointer-events:none;z-index:5;mix-blend-mode:screen;background:rgba(var(--al),.26);box-shadow:inset 0 0 0 2px rgba(var(--al),.7)}#mlt .mhand.ail .mc.off{filter:brightness(.72)}#mlt .mhand.ail .mc.wait{border-color:rgba(var(--al),.8);box-shadow:inset 0 0 14px rgba(var(--al),.45)}#mlt .mboss.ail .eimg{filter:drop-shadow(0 0 2px rgb(var(--al))) drop-shadow(0 0 9px rgb(var(--al)))}#mlt .mpl.ko{border-color:#7a2424;animation:none;box-shadow:none}#mlt .mpl.ko :is(.mf,.mi,.mpb){filter:grayscale(1) brightness(.4)}#mlt .mpl.ko .mko{display:grid;place-items:center;position:absolute;inset:0;color:#ffb3a5;font-size:1.5em;letter-spacing:.2em;text-shadow:0 0 6px #000,0 2px 3px #000;background:linear-gradient(90deg,transparent,#7a0f1ad9 25%,#7a0f1ad9 75%,transparent) center/100% 1.8em no-repeat}
#mlt .mq{flex:none;display:flex;align-items:flex-end;justify-content:flex-end;gap:.5em;width:100%;margin-top:.2em}#mlt .mqc{flex:0 1 auto;min-width:0;display:flex;flex-direction:column;align-items:center;gap:.15em}#mlt .mqc>span{text-shadow:0 1px 3px #000}#mlt .mqc .card2{width:100%;margin:0;cursor:help}#mlt .mqc small{padding:0 .8em;border:1px solid #9c7c4e;border-radius:99px;background:#0a1220e0;color:#e9dcc0;font-size:.75em;white-space:nowrap}#mlt .mqc span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.8em}#mlt .mqc :is(em,u){font-style:normal;text-decoration:none;color:#ffc2b0}#mlt .mqc u{color:#c9d6ee}
#mlt .mqc.q0{width:min(9cqw,20cqh);animation:mltd .22s}#mlt .mqc.q0 small{border-color:#ffe2a5;background:linear-gradient(100deg,#813b36,#5a2028);color:#fff4d6}#mlt .mqc.q0 .card2{border-radius:8px;box-shadow:0 0 14px #ff6a4dbb}#mlt .mqc.q1{width:min(6.2cqw,13.5cqh)}
#mlt .atg{--df:clamp(22px,5.4cqh,38px);position:relative;right:auto;bottom:auto;top:auto;left:auto;width:100%!important;height:auto!important;flex:1 1 0;min-height:0;z-index:2}#mlt .atg .tgl{bottom:calc(30px + var(--df))!important}#mlt .atg::before,#mlt .atg::after{bottom:calc(34px + var(--df))!important}#mlt .atg .tm{--ih:clamp(20px,5.8cqh,38px);transition:top .1s linear}#mlt .atg .tm[hidden],#mlt .mtd[hidden]{display:none}#mlt .atg .tm small{top:calc(100% + 1px);font-size:clamp(10px,2.3cqh,13px);color:#fff;text-shadow:0 1px 3px #000}#mlt .atg .mtg{opacity:.9;z-index:4!important}#mlt .atg .mtg>span:first-child{outline:2px dashed #ffe08a}#mlt .atg .mtg small{color:#ffe08a;background:#080c13cc;padding:1px 3px;border-radius:4px}
#mlt .mtd{position:absolute;left:4px;right:4px;bottom:4px;height:var(--df);display:flex;align-items:center;justify-content:center;container-type:inline-size;border-radius:7px;background:#070b14d9;border:1px solid currentColor;z-index:4;pointer-events:none;color:#dfe6f2}#mlt .mtd b{font-size:min(calc(var(--df)*.66),17cqw);line-height:1;white-space:nowrap;text-shadow:0 0 6px #000,0 1px 2px #000}#mlt .mtd.fast{color:#6db9ff}#mlt .mtd.slow{color:#ff6262}
#mlt .mlog{flex:0 1 auto;min-height:0;border-left:2px solid #caa367;background:linear-gradient(90deg,#060913cc,#06091355);padding:.5em .8em;font-size:.85em;line-height:1.5;max-height:100%;overflow:hidden;text-shadow:0 1px 2px #000}#mlt .mlog div:not(:last-child){opacity:.72}
#mlt .mhand{grid-area:c;display:flex;flex-direction:column;gap:.4em}#mlt .mcd{align-self:center}#mlt .mcd span{min-width:8.5em;text-align:center;color:#d5dced;text-shadow:0 1px 3px #000}#mlt .rdy .mcd span{color:#b9ffd0}#mlt .mcd.hide{visibility:hidden}
#mlt .mcards{height:min(33cqh,22.4cqw);display:flex;justify-content:center;align-items:stretch;gap:.7em}#mlt .mc{height:100%;aspect-ratio:256/458;flex:0 1 auto;min-width:0;transition:transform .15s;animation:mltd .22s backwards}#mlt .mc:nth-child(2){animation-delay:.03s}#mlt .mc:nth-child(3){animation-delay:.06s}#mlt .mc:nth-child(4){animation-delay:.09s}#mlt .mc:nth-child(5){animation-delay:.12s}@keyframes mltd{0%{opacity:0;translate:0 1em}}#mlt .mc .card2{width:100%;margin:0}#mlt .mc.off{filter:brightness(.4)}@media(hover:hover){#mlt .mc:not(.off,.wait):hover{transform:translateY(-4px)}}
#mlt .mc.wait{animation:none;border:1px solid #9c7c4e88;border-radius:8px;background:${CN},repeating-linear-gradient(45deg,#ffffff08 0 6px,transparent 6px 12px),linear-gradient(160deg,#14213599,#080c1699)}
#mlt .mshuf{align-self:center;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.1em;width:5.6em;height:5.6em;min-width:0;min-height:0;margin:0;padding:0;border-radius:50%;border:2px solid #e7c992;background:radial-gradient(ellipse at 43% 24%,#ffffff21,transparent 55%),linear-gradient(160deg,#1b344c,#090f1b);color:#ffe2a5;box-shadow:0 3px 8px #000b,inset 0 0 0 3px #0006,inset 0 0 10px #77afd4}#mlt .mshuf span{font-size:1.5em}#mlt .mshuf small{font-size:.68em;white-space:nowrap}
#mlt .mdown{align-self:center;text-align:center;display:flex;flex-direction:column;gap:.4em;padding:.8em 5em;background:linear-gradient(90deg,transparent,#5a0c16d9 25%,#5a0c16d9 75%,transparent)}#mlt .mdown b{font-size:3em;color:#ffb3a5;letter-spacing:.25em;text-shadow:0 0 14px #ff3b2e,0 2px 6px #000}
#mlt .mend:not(:empty){position:absolute;inset:0;z-index:5;background:radial-gradient(circle,#04070f99,#04070fe6);display:flex;align-items:center;justify-content:center;padding:1em}#mlt .mres{${PN0};border-width:2px;padding:1.5em 2.4em;display:flex;flex-direction:column;gap:.8em;align-items:center;max-width:100%;max-height:100%;overflow:auto;text-align:center;animation:mltr .35s backwards}@keyframes mltr{0%{opacity:0;scale:.94}}#mlt .mres h2{font-size:2.6em}#mlt .mres.r-over h2{color:#ffb3a5;text-shadow:0 0 14px #ff3b2e99,0 2px 4px #000}#mlt .mrk{color:#e9c98d;letter-spacing:.1em}
#mlt .mres table{border-collapse:collapse}#mlt .mres td{padding:.4em .8em;white-space:nowrap;text-align:left;border-top:1px solid #caa36744}#mlt .mres tr:last-child td{border-bottom:1px solid #caa36744}#mlt .mres td b{color:#ffe2a5;font-size:1.1em}#mlt .mres td img{width:2.8em;height:2.8em;object-fit:cover;border-radius:50%;border:1px solid #e7c992;display:block}#mlt .mres tr.ko{color:#b9a7a0}#mlt .mres .kot{color:#ff8a78!important;font-size:1em!important}#mlt .mvp{margin-left:.6em;padding:0 .5em;border:1px solid #ffe2a5;border-radius:4px;background:linear-gradient(100deg,#813b36,#b9673f);color:#fff4d6;font-size:.75em}#mlt .mres .sbtn{min-width:15em}
#mlt .mpop{position:absolute;top:30%;transform:translate(-50%,0);font-size:1.7em;font-weight:700;pointer-events:none;color:#fff;text-shadow:0 0 4px #000,0 2px 3px #000;animation:mltp 1.4s forwards;white-space:nowrap;z-index:3}#mlt .mpop img{width:1.25em;height:1.25em;margin-right:.2em;border-radius:50%;border:1px solid #e7c992;vertical-align:-.25em;object-fit:cover;background:#0b1222}#mlt .mpop.p{color:#d39bff}#mlt .mpop.s{color:#ffb3f0}#mlt .mpop.n{color:#cdd3e0;font-size:1.2em}#mlt .mboss .mpop.n{font-size:1.6em}#mlt .mboss .mpop.s{font-size:2.2em}#mlt .mboss .mpop.mine{font-size:3.2em}
#mlt .mrow{position:relative;min-width:0}#mlt .muse{position:absolute;left:calc(100% + .4em);top:50%;transform:translateY(-50%);z-index:3;display:flex;align-items:center;gap:.45em;pointer-events:none;white-space:nowrap}#mlt .muse:empty{display:none}#mlt .muc{flex:none;width:2.5em;animation:mltu .3s}#mlt .muc .card2{width:100%;margin:0}@keyframes mltu{0%{opacity:0;translate:-1em 0;filter:brightness(2.4)}}#mlt .muse p{display:flex;flex-direction:column;padding:.2em .6em;border-left:2px solid #caa367;border-radius:3px;background:linear-gradient(90deg,#060913d9,#06091399);font-size:.82em;line-height:1.3;text-shadow:0 1px 2px #000;animation:mltd .3s}#mlt .muse b{color:#fff4d6;font-weight:400}#mlt .muse p span{color:#ffd24d}#mlt .mst .mdg{border-color:#e9bf75;color:#ffe2a5}
#mlt .mpop.d{color:#ffd24d}#mlt .mpl .mpop.d{color:#ff7a6d}#mlt .mpop.h{color:#8ff0ab}#mlt .mpop.b{color:#8fc8ff}#mlt .mboss .mpop{font-size:2.8em}@keyframes mltp{0%{opacity:0;translate:0 .6em}15%{opacity:1}100%{opacity:0;translate:0 -1.4em}}/* .mfxl に z-index を付けない（光の合成が背景まで届かず、黒い四角になる） */#mlt .mfxl{position:absolute;inset:0;pointer-events:none}#mlt .mend:not(:empty){z-index:940!important}#mlt .mfxl>canvas{max-width:none}#mlt .supportFx.catastrophe{mix-blend-mode:screen}#mlt .mpop{z-index:930}#mlt .mint{position:absolute;inset:0;z-index:950;overflow:hidden;background:#04060de6;transition:background .3s}#mlt .mint.go{background:none;pointer-events:none}
#mlt .mi1{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.7em;animation:mli1 1.25s both}#mlt .mi1 span{color:#e9c98d;font-size:3em;letter-spacing:.2em}#mlt .mi1 b{color:#ffe7b0;font-size:min(5em,13cqw);letter-spacing:.12em;white-space:nowrap;text-shadow:0 3px 6px #000,0 0 26px #ff8a30}@keyframes mli1{0%{opacity:0;transform:scale(1.25)}22%{opacity:1;transform:none}82%{opacity:1}100%{opacity:0}}
#mlt .mi2{position:absolute;inset:0;animation:mli2 1.4s both}@keyframes mli2{0%,86%{opacity:1}100%{opacity:0}}#mlt .mib{position:absolute;left:-10%;right:-10%;top:10%;height:80%;transform:skewY(-6deg);background:linear-gradient(100deg,#10041a,#5a0a3a 55%,#c0302a);box-shadow:0 0 40px #000;animation:mlib .25s ease-out both}@keyframes mlib{from{transform:skewY(-6deg) translateX(-100%)}}
#mlt .mie{position:absolute;inset:0;display:grid;place-items:center;animation:mlie 1.4s cubic-bezier(.1,.8,.3,1) both}#mlt .mie img{width:100cqw;height:104cqh;object-fit:contain;filter:drop-shadow(0 0 22px #000)}@keyframes mlie{from{transform:translateX(26%) scale(1.5);opacity:0}25%{opacity:1}to{transform:scale(1.12)}}
#mlt .mi2::after{content:'';position:absolute;inset:55% 0 0;background:linear-gradient(transparent,#0a0212d9 60%)}#mlt .mi2 p{z-index:1;position:absolute;left:4%;right:4%;bottom:12%;text-align:center;transform:skewX(-8deg);animation:mlip .45s .15s both}@keyframes mlip{from{opacity:0;translate:12% 0}}#mlt .mi2 small{display:block;color:#ff9a8a;letter-spacing:.4em;font-size:1.6em}#mlt .mi2 b{color:#fff;font-size:min(8em,14cqw);line-height:1.1;white-space:nowrap;-webkit-text-stroke:7px #3a0a0a;paint-order:stroke fill;text-shadow:0 0 14px #ff8a30}
#mlt .shk{animation:mlts .25s}@keyframes mlts{25%{translate:-5px 0}75%{translate:5px 0}}
#mlt :is(.mqc,.muc) .cat{display:none!important}#mlt .mlog div:nth-last-child(n+4){display:none}
@container (min-aspect-ratio:1/1){#mlt .m4 .mlog{position:absolute;left:max(10px,env(safe-area-inset-left));bottom:calc(max(8px,env(safe-area-inset-bottom)) + min(33cqh,22.4cqw) + .45em);width:26cqw;padding:.1em .8em;white-space:nowrap}#mlt .m4 .mlog div:not(:last-child){display:none}#mlt .mi{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:.5em}#mlt .mi>b{grid-area:1/1}#mlt .mi>.mst{grid-area:1/2;flex-wrap:nowrap;justify-content:flex-end;overflow:hidden;align-self:center}#mlt .mi>.gg{grid-column:1/-1}}
@container (min-aspect-ratio:1/1) and (max-aspect-ratio:3/2){#mlt .mi{display:flex}#mlt .mi>.mst{align-self:stretch}#mlt .m4 .mteam{gap:.3em}#mlt .m4 .mpl{padding:.2em .5em}}
@container (min-aspect-ratio:2/1){#mlt .m4 .mlog{display:none}#mlt .m4 .mpl{padding:.15em .5em}#mlt .m4 .mpl .mf{width:2.7em;height:2.7em}#mlt .m4 .mteam{gap:.2em!important}#mlt .mhead{width:44cqw}#mlt .mcards{height:min(29cqh,22.4cqw)}#mlt .mlog div:nth-last-child(n+3){display:none}#mlt .mqc.q0{width:15cqh}#mlt .mqc.q1{width:11.5cqh}#mlt .mf{width:3.4em;height:3.4em}#mlt .mteam{gap:.3em}#mlt .mlog{font-size:.78em}}
@container (max-aspect-ratio:1/1){#mlt .mbgi{object-position:50% 50%}#mlt .mtop::before{background:linear-gradient(#060913c0,transparent 22%,transparent 36%,#060913eb 62%)}#mlt .mcolr{width:100%;margin:auto 0 0}#mlt .mtop .mchs{order:0}#mlt h2{font-size:2em}#mlt .mchs{grid-template-columns:repeat(7,1fr)}#mlt .mlob header{flex-wrap:wrap}#mlt .mlob .mnote{order:3;flex:1 0 100%}#mlt .mslots{grid-template-columns:1fr 1fr}#mlt .mslot{min-height:25cqh}
#mlt .mbt{grid-template:auto minmax(0,1fr) auto auto auto/minmax(0,1fr);grid-template-areas:"h" "b" "l" "t" "c"}#mlt :is(.mleft,.mright){display:contents}#mlt .atg{grid-area:b;justify-self:end;align-self:end;width:27cqw!important;height:calc(100% - min(37cqw,24cqh))!important;--df:clamp(20px,3.6cqh,34px)}#mlt .atg .tm{--ih:4.9cqw;left:auto!important;right:calc(50% + var(--ih)*.4 + 2.6cqw)!important}#mlt .atg .tm.e{left:calc(50% + var(--ih)*.4 + 2.6cqw)!important;right:auto!important}#mlt .mlog{grid-area:l}#mlt .mteam{grid-area:t;margin:0}#mlt .mq{grid-area:b;align-self:start;z-index:2;pointer-events:none;justify-content:space-between;align-items:flex-start;gap:0}#mlt .mqc{pointer-events:auto}#mlt .mq{display:grid;grid-template-columns:auto 1fr auto;column-gap:1.5cqw}#mlt .mqc.q0{grid-column:1;width:min(19cqw,12.5cqh)}#mlt .mqc.q1{grid-column:3;width:min(14cqw,9cqh)}#mlt .mbn b{font-size:1.4em}#mlt .mteam{display:grid;grid-template-columns:1fr 1fr}#mlt .muse{left:auto;right:.5em;top:.25em;transform:none;gap:.3em}#mlt .muc{display:none}#mlt .muse p{flex-direction:row;gap:.5em;padding:.05em .5em;font-size:.75em;border-left-width:1px}#mlt .muse b{max-width:6em;overflow:hidden;text-overflow:ellipsis}#mlt .mlog{align-self:auto;font-size:.8em}#mlt .mf{width:3.3em;height:3.3em}#mlt .mcards{height:auto;min-height:min(29.6cqw,20cqh);gap:1.2cqw}#mlt .mc{height:auto;width:min(16.5cqw,11.1cqh);flex:none}#mlt .mshuf{width:9.5cqw;height:9.5cqw}#mlt .mshuf span{font-size:1.2em}#mlt .mshuf small{font-size:8px}#mlt .mres{padding:1.2em 1em}#mlt .mres td{padding:.35em .4em}#mlt .mdown{padding:.8em 3em}}
@container (max-aspect-ratio:1/1) and (min-aspect-ratio:2/3){#mlt .mqc.q0{width:9.5cqh}#mlt .mqc.q1{width:6.6cqh}#mlt .atg{height:calc(100% - 16cqh)!important}#mlt .mc{width:9.2cqh}#mlt .mcards{min-height:16.5cqh}#mlt .mlog div:not(:last-child){display:none}}`
const BN=['ミント','ソラ','ハル','リン','コト']
window.MULTI={BAL,_t:{act,step,floorS,newRoom,mkP,allReady,get S(){return S},FL},
 menu:()=>`<h3 class=k style="margin:4px 0">マルチダンジョン（試作）</h3><p>10階すべてボスの協力ダンジョンです。まだ遊ぶ人には出ません。部屋を立てた人が部屋番号を教えると、別のスマホやPCから入れます。</p><div class=dbgb><button onclick="MULTI.open()">⚔ マルチダンジョンを開く</button></div>`,
 open(){if(!document.getElementById('mltS')){const s=document.createElement('style');s.id='mltS';s.textContent=CSS;document.head.appendChild(s)}if(!('BroadcastChannel'in window))return toast('このブラウザでは使えません');bus.open(onMsg);clearInterval(IVL);lastTick=Date.now();IVL=setInterval(loop,50);top()},
 close(){top();clearInterval(IVL);bus.close();V='';document.getElementById('mlt')?.remove()},
 name(v){ME.n=v.slice(0,12);try{localStorage.setItem('mf-multi-name',ME.n)}catch(e){}},
 ch(k){ME.ch=k;se('click');if(V=='room'&&S){if(host){mine().ch=k;push()}else tell({k:'ch',ch:k});draw()}else{document.querySelectorAll('#mlt .mch').forEach((b,i)=>b.classList.toggle('on',Object.keys(CH).filter(x=>CH[x].fc)[i]==k));const o=document.getElementById('mltB');if(o)o.src=`images/bg/sel_${k}.jpg`}},
 make(){S=newRoom();S.ps=[mkP({...ME},true)];host=true;V='room';sig='';push();net.host()},
 code(){const c=(document.getElementById('mltC').value||'').trim();if(!/^\d{4}$/.test(c))return;this.join(c)},
 join(c){want=c;V='join';S=null;host=false;joining=0;lastS=Date.now();sig='';net.stop();root().innerHTML=`<div class="mw mjoin"><h2>部屋 ${eh(c)}</h2><p id=mltJ>部屋をさがしています…</p>${B1('やめる','leave0()')}</div>`;bus.send(joinM())},
 leave0(){top()},
 leave(){if(host)return top();tell({k:'leave'});S=null;top()},
 ready(){tell({k:'ready',v:!mine().ready})},
 bot(){if(!host||S.ps.length>=BAL.max)return;const used=S.ps.map(p=>p.ch),L=Object.keys(CH).filter(k=>CH[k].fc&&!used.includes(k)),p=mkP({id:uid(),bot:1,n:BN.find(n=>!S.ps.some(q=>q.n==n)),ch:pickR(L)});p.ready=true;S.ps.push(p);push()},
 kick(id){S.ps=S.ps.filter(p=>p.id!=id);push()},from(v){S.from=+v;push()},
 go(){if(!host||!allReady(S))return;S.log=[];S.ps.forEach(p=>{p.dmg=0;p.use=null;p.dead=false;p.mx=1});floorS(S,S.from||0);S.ps.forEach(p=>p.hp=p.mx);se('appear');push()},
 nextF(){if(!host||S.phase!='clear'||!allReady(S))return;floorS(S,S.floor+1);se('appear');push()},
 back(){if(!host)return;S.phase='lobby';S.ps=S.ps.filter(p=>!p.off);S.ps.forEach(p=>{p.ready=!!p.bot;p.dead=false});push()},
 play(i,hs){se('pick');tell({k:'play',i,hs})},shuf(hs){se('shuf');tell({k:'shuf',hs})}}
/* カードの説明は、マウスを自分で動かして乗せたときだけ開く。押したら閉じる。
   still＝押した場所か、止まっているマウスの下に新しいカードが出た場所。ここから6pxより動くまで開かない（指で押したあとは、本物のマウスが動くまで） */
let still=null,last=[-1,-1];const inM=e=>e.target.closest&&e.target.closest('#mlt'),far=e=>!still||!still[2]&&Math.hypot(e.clientX-still[0],e.clientY-still[1])>6
addEventListener('pointerdown',e=>{still=[e.clientX,e.clientY,e.pointerType!='mouse'];if(!still[2]&&inM(e)&&e.target.closest('.mcards'))hideCP()},true)
addEventListener('pointermove',e=>{if(e.pointerType!='mouse')return;last=[e.clientX,e.clientY];if(!still||!still[2]&&!far(e))return;still=null
 if(inM(e)&&!window.CPSRC)e.target.dispatchEvent(new PointerEvent('pointerover',{bubbles:true,pointerType:'mouse',clientX:e.clientX,clientY:e.clientY,detail:1}))},true)
addEventListener('pointerover',e=>{if(e.pointerType!='mouse'||!e.isTrusted||!inM(e))return;if(!still&&e.clientX==last[0]&&e.clientY==last[1])still=[...last,false];if(!far(e))e.stopPropagation()},true)
addEventListener('pagehide',()=>{if(!S)return;if(host)bus.send({k:'end',code:S.code});else bus.send({k:'leave',id:ME.id,code:S.code})})
})()
