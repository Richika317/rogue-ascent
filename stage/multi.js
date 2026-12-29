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
 // 階ごとの敵のHPと攻撃の威力の倍率。1階から順に [1人,2人,3人,4人]。tools/qa1037/multi-tune.mjs で、自動の仲間の勝率98→85%・10階だけ62%（通しで約30%踏破）、勝つまで60→180秒に合わせた
 hpk:[[2.276,2.662,2.726,2.899],[3.885,4.092,4.04,4.142],[2.203,1.964,1.901,1.928],[1.347,1.388,1.487,1.506],[1.125,1.19,1.261,1.306],[0.757,0.928,1.024,1.076],[0.648,0.783,0.89,0.932],[0.47,0.601,0.692,0.739],[0.456,0.567,0.608,0.636],[0.227,0.347,0.368,0.376]],
 atk:[[0.539,1.869,2.229,2.444],[1.55,2,2.19,2.31],[1.569,2.351,2.735,3.012],[3.168,4.168,4.883,5.457],[2.864,4.029,4.73,5.24],[4.715,6.192,7.084,7.849],[4.25,5.085,5.7,6.246],[4.625,5.68,6.289,6.894],[3.852,4.579,5.004,5.513],[7.297,8.275,8.572,9.18]],
 bossHP(n,i){return n*this.hpk[i][cl(n,1,4)-1]},   // 敵のHPの倍率（n＝人数、i＝階の番号）
 bossAT(n,i,c){return this.bossATK*(isAtk(c)?this.atk[i][cl(n,1,4)-1]:1)},   // 敵のカードの威力の倍率（階ごとの倍率は攻撃だけ。盾・回復は bossATK のまま）
 ai:1,             // 自動の仲間の戦い方（1＝本編の自動プレイが学んだもの、0＝前の簡単なもの。比べる検査用）
 bossATK:.5,       // 敵の威力の倍率（攻撃・盾・回復のカードの数字。割合のグラビティは変わらない）
 enrAt:120,        // この秒数たたかうと激昂（本編は60秒）
 share:.2,         // 回復カードを使うと、仲間もそのカードの回復量のこれだけ回復する
 enrUp:500,        // 激昂してからの秒数÷これ だけ攻撃力が上がる（本編と同じ、10秒で2%）
 lvs:[7,12,17,22,26,30,33,36,40,43],lv(f){return this.lvs[Math.round(f/10)-1]},   // 本編で10〜100階のボスに着いたときの平均レベル（tools/hl/bosslv.js で実測。最大HP・MPに使う）
 pow0:1.2,         // 1階のプレイヤーのカードの威力の倍率（2階からは pwr）
 rw:10,            // 倒したあとの報酬の枚数
 acc:5,            // 倒したあとに選べるアクセサリーの数
 enh:10,           // 倒したあとに強化できる回数
 pre:1,            // 出発したら、戦う前に強化から始める（0で、すぐ戦闘）
 mpBack:.07,       // カードを使うたびに戻るMP（最大MPの割合。本編と同じ）
 frz:5,            // 氷結の秒数（ユーザーの指定。本編は10秒）
 par:2,            // 麻痺：この枚数のカードが不発になると解ける（ユーザーの指定。本編も2枚）
 ctl:4,            // 睡眠の秒数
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
 need(){return S.phase=='lobby'?S.ps.length<BAL.max:S.ps.some(p=>!p.host&&!p.bot&&p.off&&!p.gone)},
 wire(dc,x){dc.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch(_){return}if(!m||typeof m!='object')return;if(x){if(!S||m.code!==S.code)return;if(!x.id){if(m.k!='join'||typeof m.id!='string'||S.ps.some(p=>p.id==m.id&&!p.off))return;x.id=m.id}m.id=x.id}onMsg(m)}},
 /* 部屋主 */
 async slot(i,gen){const pc=this.pc(),x={i,pc,dc:pc.createDataChannel('m'),n:uid(),sdp:'',at:0,id:'',u:'',up:false};this.sl[i]=x;this.wire(x.dc,x);x.dc.onopen=()=>{x.up=true};x.dc.onclose=()=>{if(this.gen!=gen||this.sl[i]!=x)return;const p=x.id&&S&&S.phase!='lobby'&&S.ps.find(p=>p.id==x.id);if(p&&!p.off){p.off=true;logS(S,`${p.n}の接続が切れた`);push()}this.redo(i,gen)}
  await pc.setLocalDescription(await pc.createOffer());x.sdp=await this.gather(pc)},
 redo(i,gen){try{this.sl[i].pc.close()}catch(e){}this.slot(i,gen).catch(()=>{})},
 async host(){this.stop();if(!this.ok()){this.st='この環境では、同じブラウザの中だけでつながります';return}const gen=this.gen;this.st='別の端末から入れるように準備しています…';this.nonce=uid();this.last='';draw()
  try{await Promise.all(Array.from({length:BAL.max-1},(_,i)=>this.slot(i,gen)));if(gen!=this.gen)return;await this.put(true)}catch(e){if(gen==this.gen){this.st='別の端末用の準備に失敗しました（通信を確かめてください）';draw()}}},
 async put(chk){const c=S.code,o=this.sl.filter(x=>x&&x.sdp&&!x.at&&!x.up).map(x=>({i:x.i,n:x.n,s:x.sdp})),d={t:Date.now(),r:this.nonce,open:S.phase=='lobby'&&S.ps.length<BAL.max?1:0,re:S.phase=='lobby'?[]:S.ps.filter(p=>!p.host&&!p.bot&&p.off&&!p.gone).map(p=>p.id),o:this.need()?o:[],k:this.sl.filter(x=>x&&x.u).map(x=>({n:x.n,u:x.u}))};this.last=this.key();this.lastT=Date.now();await this.doc(c+'_h').set(d)
  if(chk){const gen=this.gen;let ok=0;for(let k=0;k<4&&!ok;k++){const r=await this.get(c+'_h').catch(()=>null);if(gen!=this.gen)return;ok=r&&r.r==this.nonce;if(!ok)await new Promise(r=>setTimeout(r,1500))}this.st=ok?'別のスマホやPCからも、この部屋番号で入れます':'別の端末用の準備に失敗しました（通信を確かめてください）';draw()}},
 key(){return JSON.stringify([S.phase=='lobby',this.need(),S.ps.filter(p=>p.off).map(p=>p.id),this.sl.map(x=>x&&x.sdp&&!x.at&&!x.up?x.n:0)])},
 async tick(){if(!host||!S||!this.ok()||!this.last||this.busy)return;const gen=this.gen,now=Date.now();
  this.sl.forEach((x,i)=>{if(x&&x.at&&!x.up&&now-x.at>20000)this.redo(i,gen)})
  if(now-this.pollT<2000)return;this.pollT=now;this.busy=1
  try{if(this.key()!=this.last||this.need()&&now-this.lastT>60000)await this.put()
   if(S&&this.need())await Promise.all(this.sl.map(async x=>{if(!x||!x.sdp||x.at||x.up)return;const a=await this.get(S.code+'_'+x.i).catch(()=>null);if(gen!=this.gen||!a||a.n!=x.n||typeof a.s!='string'||x.at)return;x.at=Date.now();x.u=String(a.u||'').slice(0,40);await x.pc.setRemoteDescription({type:'answer',sdp:a.s}).catch(()=>{x.at=1})}))
   /* どの枠に誰が入ったかをすぐ知らせる（同じ枠を選んだもう1人が待たずにやり直せる） */
   if(gen==this.gen&&S&&this.need()&&this.key()!=this.last)await this.put()}catch(e){}finally{if(gen==this.gen)this.busy=0}},
 /* 入る人 */
 async join(code,back){this.stop();if(!this.ok())return false;const gen=this.gen,say=t=>{const o=document.getElementById('mltJ');if(o)o.textContent=t}
  for(let k=0;k<5;k++){const h=await this.get(code+'_h');if(gen!=this.gen)return true;if(!h||Date.now()-h.t>300000)return false;if(!h.open&&!(h.re||[]).includes(ME.id)){if(back){await new Promise(r=>setTimeout(r,2500));if(gen!=this.gen)return true;continue}top('部屋がいっぱいか、もう冒険が始まっています');return true}
   if(!h.o||!h.o.length){await new Promise(r=>setTimeout(r,3000));if(gen!=this.gen)return true;continue}
   const o=pickR(h.o),pc=this.pc(),g=this.g={pc,dc:null};let up;const won=new Promise(r=>up=r);say('部屋主とつないでいます…')
   pc.ondatachannel=e=>{g.dc=e.channel;this.wire(g.dc,null);const f=()=>{up(true);lastS=Date.now();this.send(joinM())};if(g.dc.readyState=='open')f();else g.dc.onopen=f;g.dc.onclose=()=>{if(gen==this.gen&&this.g==g&&S)lostR()}}
   /* 部屋主の住所は、部屋主が「この枠はあなた」と決めてから使う。先に使うと、同じ枠を選んだ2人の通信がぶつかって両方つながらない */
   const isC=l=>/^a=(candidate|end-of-candidates)/.test(l),ls=String(o.s).split(/\r?\n/),cand=ls.filter(l=>/^a=candidate/.test(l));
   await pc.setRemoteDescription({type:'offer',sdp:ls.filter(l=>!isC(l)).join('\r\n')});await pc.setLocalDescription(await pc.createAnswer());const sdp=await this.gather(pc);if(gen!=this.gen)return true
   await this.doc(code+'_'+o.i).set({t:Date.now(),n:o.n,s:sdp,u:ME.id})
   let end=0,mine1=0;const lost=(async()=>{while(!end){await new Promise(r=>setTimeout(r,1500));if(end||gen!=this.gen)break;const q=await this.get(code+'_h').catch(()=>null);if(q&&q.r!=h.r)return false;const w=q&&q.k&&q.k.find(x=>x.n==o.n&&x.u);if(!w)continue;if(w.u!=ME.id)return false;if(!mine1){mine1=1;for(const c of cand)pc.addIceCandidate({candidate:c.slice(2),sdpMLineIndex:0}).catch(()=>{})}}return new Promise(()=>{})})()
   const ok=await Promise.race([won,lost,new Promise(r=>setTimeout(()=>r(false),22000))]);end=1;if(ok)return true
   if(gen!=this.gen)return true;this.g=null;pc.close();say('もう一度つないでいます…')}
  if(back)return false;top('つながりませんでした。Wi-Fiやモバイル回線を替えて試してください');return true},
 send(m){const j=JSON.stringify(m),L=host?this.sl.filter(x=>x&&x.up&&x.id&&(!m.to||m.to==x.id)).map(x=>x.dc):this.g?[this.g.dc]:[];for(const d of L)try{if(d&&d.readyState=='open'&&d.bufferedAmount<262144)d.send(j)}catch(e){}},
 stop(){this.gen++;this.busy=0;const L=[...this.sl,this.g].filter(Boolean);this.sl=[];this.g=null;this.st='';setTimeout(()=>L.forEach(x=>{try{x.pc.close()}catch(e){}}),400)}}
const joinM=()=>({k:'join',code:want,id:ME.id,n:ME.n,ch:ME.ch,pl:myPool(ME.ch),al:myAcc(ME.ch)})

/* ---- 途中で落ちたときの復帰 ---- 部屋主は冒険の中身を、参加者は部屋番号と自分の番号を、この端末に残す。
   同じタブなら sessionStorage、アプリごと落ちたときは localStorage から読む */
const SVK='mf-multi-run',sv={t:0,
 put(force){const now=Date.now();if(!S||V!='room'||S.phase=='lobby'||!force&&now-this.t<2000)return;this.t=now;const j=JSON.stringify({t:now,cl:force===1?1:0,h:host?1:0,id:ME.id,ch:ME.ch,code:S.code,f:S.floor,s:host?S:0});for(const o of [()=>sessionStorage,()=>localStorage])try{o().setItem(SVK,j)}catch(e){}},
 get(){for(const o of [()=>sessionStorage,()=>localStorage])try{const v=JSON.parse(o().getItem(SVK)||'null');if(v&&v.code&&Date.now()-v.t<(v.h?36e5:6e5))return v}catch(e){}return null},
 /* 落ちたときに原因をたどる記録：最後に出した演出と、その時に開いていた演出の絵の数 */
 note(n){try{localStorage.setItem(SVK+'-last',JSON.stringify({t:Date.now(),n,k:window.CardFX&&CardFX.open?CardFX.open():0,f:S.floor+1}))}catch(e){}},
 last(){try{return JSON.parse(localStorage.getItem(SVK+'-last')||'null')}catch(e){return null}},
 del(){for(const o of [()=>sessionStorage,()=>localStorage])try{o().removeItem(SVK)}catch(e){}}}
const ME={id:uid(),n:'',ch:'war',ready:false}
try{ME.n=localStorage.getItem('mf-multi-name')||''}catch(e){}
let lvT=0,stT=0,V='',S=null,host=false,IVL=0,rooms={},seq=0,lastS=0,seen=0,msg='',lastTick=0,sent=0

/* ---- ホスト：部屋と戦闘を進める ---- */
const live=s=>s.ps.filter(p=>!p.dead&&!p.off)
const logS=(s,t)=>{s.log.push(t);if(s.log.length>30)s.log.shift()}
const ev=(s,o)=>{o.i=++s.evn;if(s.fxd)o.w=s.fxd;s.ev.push(o);if(s.ev.length>48)s.ev.shift()}
const okAl=x=>x&&Array.isArray(x.L)?{L:x.L.slice(0,200),r:!!x.r,n:!!x.n}:null
const mkP=(m,h)=>({id:m.id,n:String(m.n||'プレイヤー').slice(0,12),ch:CH[m.ch]?m.ch:'war',ready:!!h,host:!!h,bot:!!m.bot,pl:Array.isArray(m.pl)?m.pl.slice(0,200):null,off:false,on:Date.now(),hp:0,mx:1,mp:0,mm:0,b:0,dead:false,cd:0,cdm:1,hs:0,hand:[],st:{},dmg:0,al:okAl(m.al),ac:[null,null,null,null]})
const newRoom=()=>({code:String(1000+rnd(9000)),phase:'lobby',floor:0,ps:[],e:null,log:[],ev:[],evn:0,t:0})
/* カードの威力の倍率：10階ぶん突破するたび、本編でそのボスが落とすカードと同じ強さになる（10階 1.44、20階 1.65 …） */
const PWR=[],pwr=i=>PWR[i]??=i?eSt(0,FL[i-1],0,true,BOSS[i-1][0]).cards[0].fm:BAL.pow0
const deckOf=p=>p.deck||CH[p.ch].deck
/* 報酬に出るカード：マルチで効果が動くものだけ（キャラ専用・メテオ・マジックバリアは除く） */
const RT=['atk','pierce','drain','multi','def','wall','heal','atkup','mgup','defup','ctr','poison','para','freeze','sleep','atkdown','sbk']
const pool=()=>Object.keys(CARDS).filter(k=>RT.includes(CARDS[k].t)&&!CARDS[k].only&&!CARDS[k].sp&&!CARDS[k].bsp&&!EXCL.has(k)&&!NOENH.has(k)&&k!='a17'&&k!='bt1'&&k!='bi1')
/* 自分が受け取れるカード：いつものセーブの開放状況と「カード・アクセ設定」（全員／そのキャラ）のオン・オフ。本編の PCD と同じ決まり。
   自分の端末で調べて部屋主へ知らせる（部屋主のセーブは関係ない）。開発モードでは、別になっているいつものセーブのほうを読む */
const mySV=()=>{let v=SV;try{const t=window.MFMainSave&&MFMainSave();if(t)v=JSON.parse(t)||SV}catch(e){}return v},myOff=(v,ch)=>(v.offu&&v.offu[ch]&&v.offc&&v.offc[ch])||v.off||[]
function myPool(ch){const v=mySV(),own=[...new Set([...free(CARDS),...(Array.isArray(v.cd)?v.cd:[])])],off=myOff(v,ch),on=own.filter(k=>FREEX.includes(k)||!off.includes('cd:'+k)),P=pool();return(on.length>=3?on:own).filter(k=>P.includes(k)&&gorOk(ch,k))}
const gorOk=(ch,k)=>ch!='gori'||!(MPC[k]>0)&&(ATK.includes(CARDS[k].t)&&!MG.includes(k)||CARDS[k].t=='def')   // ゴライナウォは魔法・MPを使うカード・状態異常などを使わない（本編の okC）
/* ---- アクセサリー ---- 出方は本編と同じ：自分の開放状況とオン・オフ、階ごとの格の上限（accCap）、つけている物より格の低い物はなるべく出ない、つけている物は出ない。
   枠は指輪①・首飾り①・指輪②・首飾り②（②は石で開放した人だけ）。マルチで効果のない物（経験値・お金・ショップ・手札の時間）は出さない */
const NOAC=['book','gold','gor','mirr','tmx']
function myAcc(ch){const v=mySV(),own=[...new Set([...free(ACC),...(Array.isArray(v.ac)?v.ac:[])])].filter(k=>ACC[k]),off=myOff(v,ch),on=own.filter(k=>FREEX.includes(k)||!off.includes('ac:'+k));return{L:(on.length>=3?on:own).filter(k=>!NOAC.includes(k)),r:!!v.slr,n:!!v.sln}}
const has=(p,k)=>!!(p&&p.ac&&p.ac.includes(k)),lvA=(p,h,L)=>{for(let i=L.length;i>=1;i--)if(has(p,h=='hp'&&i==1?'hp':h+i))return L[i-1];return 0}
const slotA=(p,k)=>k=='r'?[0,...(p.al&&p.al.r?[2]:[])]:[1,...(p.al&&p.al.n?[3]:[])]
const canA=(p,id,i)=>slotA(p,ACC[id].k).includes(i)&&!p.ac.some((o,j)=>j!=i&&o&&accConf(id,o))
/* 出発のとき：指輪2つと首飾り2つ。ボスを倒したあと：5種類 */
function giveAc(s,p){const cap=accCap(s.pre?Math.max(1,FL[s.floor]-9):FL[s.floor]),L=(p.al?p.al.L:free(ACC)).filter(k=>ACC[k]&&!NOAC.includes(k)&&!p.ac.includes(k)&&(ACC[k].c||1)<=cap)
 if(s.pre)return['r','n'].flatMap(k=>shufA(L.filter(x=>ACC[x].k==k)).slice(0,2))
 const h=Math.max(1,...p.ac.filter(Boolean).map(k=>ACC[k].c||1)),H=L.filter(k=>(ACC[k].c||1)>=h);return shufA(H.length>=BAL.acc?H:L).slice(0,BAL.acc)}
/* 選んだあとの装備。a＝選んだ番号、at＝付ける枠（出発のときは枠①に決まり） */
function mkAc(s,p,a,at){const O=p.ax||[],A=[...p.ac];if(!Array.isArray(a)||new Set(a).size!=a.length||!a.every(i=>O[i]))return null
 if(s.pre){if(new Set(a.map(i=>ACC[O[i]].k)).size!=a.length)return null;for(const i of a)A[ACC[O[i]].k=='r'?0:1]=O[i];return A}
 if(!a.length)return A;if(a.length>1||!canA(p,O[a[0]],at))return null;A[at]=O[a[0]];return A}
/* 付ける場所：空いている枠、なければ付けられる枠が1つだけのときその枠。決まらなければ -1（自分で選ぶ） */
const autoA=(p,id)=>{const L=[0,1,2,3].filter(i=>canA(p,id,i)),e=L.find(i=>!p.ac[i]);return e!=null?e:L.length==1?L[0]:-1}
/* 装備とキャラの固有能力ぶんのカードの威力（本編の mod・aV と同じ数字）。buff と攻撃ダウンはこのあと atkV */
/* 倍率をかけた元の数字（本編の mk と同じく、強化と倍率をまとめてかけてから四捨五入する） */
const bv=(c,pw)=>c.vf&&Math.abs(c.vf[0]-pw)<1e-9?c.vf[1]:(c.v||0)*pw
const single=c=>c.t!='multi'&&c.t!='sptrip'&&!(c.hits>1)
function acV(p,c,pw){const s=S0,e=s&&s.e,ch=p.ch,at=isAtk(c),ph=at&&!c.mg;let v=c.t=='sbk'?c.sh??p.b:c.id=='a17'?c.v:c.pv??(c.v?bv(c,pw):(at?5:0)*pw);if(!p.ac)return v
 const go=x=>ch!='gori'?x:!(p.gtn>0)?Math.round(x*2):p.gtn%5==0?Math.round(x*2)*5:at?Math.max(1,Math.round(Math.round(x*2)*.5)):Math.round(x*2)
 if(c.t=='def'||c.t=='wall'){v=go(Math.round(v)+(has(p,'ring2')?3:0));return ch=='val'?v*3:ch=='far'?Math.max(1,Math.round(v*.8)):v}
 if(c.t=='heal'){if(ch=='ast')return 1;v=Math.round(v)+(has(p,'heal')?5:0);if(ch=='priest')v+=Math.round(v*.2);return Math.round(v*(lvA(p,'hr',[1.2,1.4,1.6])||1)*(has(p,'iya')?2:1)*(p.tea?p.tea.m:1))}
 if(!at)return v
 const m=x=>{v=Math.round(v*x)};v=Math.round(v)+(has(p,'ring1')?3:0);if(e&&ph&&ch=='gard'&&has(p,'ign'))v+=Math.floor(e.b*.2)
 if(ch=='gra'&&ph&&!c.bsp&&single(c)&&p.b>=GRA_EDGE)v+=Math.floor(p.b/GRA_EDGE);if(ch=='ast'&&ph)v=Math.max(1,Math.round(v/2));v=go(v)
 if(e&&e.enr&&has(p,'fari'))m(1.5);if(ch=='war'&&has(p,'ast')&&p.hp<=p.mx*.5)m(1.2)
 if(ch=='far'&&ph){m(2);if(p.fen)m(1.5);if(e&&e.st.slp)m(1.5)}if(ch=='wulf')v=Math.max(1,Math.round(v*(p.wf?2:.8)));if(ch=='gard'&&ph&&e&&(e.b>0||e.st.def))m(1.7)
 if(ph&&has(p,'bsk'))m(1.5);if(ph&&single(c)&&has(p,'oni'))m(2);if(c.mg&&has(p,'arc'))m(1.3);if(ph&&has(p,'grar'))v+=Math.floor(p.b*.1);if(ph&&c.t=='multi'&&c.id!='a8')v=Math.max(1,Math.round(v*.6))
 if(p.tea)m(p.tea.m);if(p.dop&&ph)m(5);if(p.sis&&ph)m(p.sis);if(p.ons&&c.id=='a17')m(.5)
 if(c.mg){if(ch=='mage')m(1.6);if(ch=='priest'||ch=='noct')m(1.2);if(ch=='priest'&&p.ova)m(2)}else{if(ch=='priest')m(.8);if(ch=='war'){if(single(c))m(1.2);if(p.hp<=p.mx*.25)m(2);else if(p.hp<=p.mx*.5)m(1.5)}}
 return v}
/* ---- スペシャル ---- 出発のときに1枚選び、階を進むごとに+1（最大+5）。ゴライナウォは本編と同じく強化なし、スライムは進むほど強いボスに変身する。
   数字は本編の SPX から読む（レベル・強化で決まる物）。今のHP・盾・MPで変わる物だけ、ここで計算する */
const SPS=['spah','spph','spgr','spas','spmnt','spdop','spgmb','spvrs','spvsh','spvhl','spos','spsis','sptea','spwmo','spwdp','spbg','spice'],SPSELF=SPS.filter(t=>!['spbg','spice'].includes(t))
const spL=(s,p)=>p.ch=='gori'?0:cl(s?spF(s):0,0,5),spU=(p,l)=>1+.2*l
const spF=s=>s.floor+(s.phase=='clear'&&!s.pre?1:0),spOf=(s,p)=>p.ch=='slime'?'tf'+cl(spF(s)-1,0,TFH.length-1):p.sp
const spM0=new Map()
function mkS(id,p,l){const s=S0||S;l??=spL(s,p);const f=s?FL[Math.min(spF(s),9)]:10,lv=s&&s.phase=='clear'||!p.lv?BAL.lv(f):p.lv,k=[id,p.ch,l,lv,f].join();let m=spM0.get(k);if(!m){const g=G,b=B;try{B=null;G={ch:p.ch,lv,floor:f,hp:1,mp:1,gold:0,deck:[],acc:[],spl:{[id]:l},spe:id};m=mk(id,1)}finally{G=g;B=b}m.sp=1;m.enh=l;spM0.set(k,m)}
 const c={...m},e=spU(p,l),lo=p.hp<=p.mx/2;
 if(c.t=='sppd')c.v=Math.max(1,Math.round(p.hp*e));if(c.t=='spgb')c.v=Math.max(1,Math.round(p.b*2*e));if(c.t=='spgrp'&&s&&s.e)c.v=Math.round(s.e.b*c.x)||Math.max(1,lv);if(c.t=='spms')c.v=Math.max(1,Math.round((p.mp||0)*Math.pow(1.1,l)));if(c.t=='spgr')c.v=Math.max(1,Math.round(p.mx*.45*e))
 if(c.t=='spimp'&&p.hp<=p.mx*.25)c.v*=2;if(c.t=='sptrip'&&lo)c.v=Math.round(c.v*1.5);if(c.t=='spsb'&&lo)c.blk=Math.round(c.blk*1.5)
 if(c.t=='spnd'){c.v=Math.round(p.mx*[50,60,70,80,90,100][l]/100);c.blk=0}if(c.t=='spss'){c.x=[2,2.2,2.4,2.6,2.8,3][l];c.v=Math.max(1,Math.round(Math.floor(p.hp/2)*c.x));c.blk=0}if(c.t=='spbg'){c.v=0;c.blk=0;c.ct=10-l}
 if(c.t=='spbolt'){c.st='para';c.p=25}if(c.t=='spvn'){c.st='poison';c.p=100}if(c.t=='spice')c.fz=c.fz/2
 return c}
const mkM=(id,p)=>p&&SPC[id]&&!/^tf/.test(id)?mkS(id,p):mk(id,1)
/* 今は使えないスペシャル：ウルフィアは変身中だけ、ファリシオは激昂中だけ */
const lockS=(p,c)=>/^sp_u[23]$/.test(c.id)&&!p.wf||/^sp_f/.test(c.id)&&!p.fen
/* 装備ぶんのCT（本編の effCT と同じ） */
const acT=(p,c)=>{let x=c.ct;const ph=!c.mg&&isAtk(c);if(ph&&has(p,'asn'))x*=.8;if(c.mg&&has(p,'fmg'))x*=.7;if(c.mg&&p.ch=='mage'&&p.mq)x*=.7;x=Math.max(Math.min(.3,c.ct),x);if(ph&&has(p,'tmr')&&x>.3)x=Math.max(.3,x-.2);if(p.ch=='noct'&&c.drain)x=Math.max(Math.min(.3,c.ct),x-.8);if(p.sis&&ph)x=1;if(p.wdp&&p.wf&&c.t!='spwdp'&&!c.chg&&c.ct>=5)x=Math.min(3,x);return+x.toFixed(2)}
/* 消費MP（本編の mk と同じ順）：グラジエル×1.2、ヴァルキュリアの魔法×0.8、ゼヴのヒールは0 */
const mpP=(p,x,c,fm)=>{let m=MPC[x.id]||0;if(!m||x.id=='a17')return c.mp||0;if(p.ch=='rogue'&&x.t=='heal')return 0;const k=p.ch=='gra'?1.2:p.ch=='val'?.8:1;if(x.id=='w1')return Math.ceil(50*k);if(p.ch=='gra')m=Math.ceil(m*1.2);else if(p.ch=='val'&&MG.includes(x.id))m=Math.max(1,Math.floor(m*.8));if(x.t=='heal'&&has(p,'iya'))m=Math.ceil(m*1.2);if(c.mg)m=Math.ceil(m*1.5);{const f=c.fm?c.fm/(c.fm>=10?100:1):fm||1;if(c.mg&&f!=1)m=Math.ceil(m*(1+(f-1)/2))}return m}
const mpX=p=>p.ch=='mage'&&has(p,'elf')?1.5:1
/* 自分の番のはじめ：自動回復・自動魔力回復・ファリシオリング */
function turnP(s,p){const ch=p.ch;if(ch=='val'&&p.b>0){p.b=0;ev(s,{to:p.id,t:'🛡 守り消失',c:'b'})}p.ova=p.ovq?1:0;p.ovq=0;p.mnt=0;if(p.phx&&--p.phx.n<=0)p.phx=0
 if(ch=='gori'&&++p.gtn%5==0)healP(s,p,Math.min(Math.max(1,Math.round(p.mx*.05)),p.mx-p.hp))
 healP(s,p,Math.min(lvA(p,'ar',ARV),p.mx-p.hp));const q=has(p,'mr2')?.1:has(p,'mr1')?.05:0,m=q?Math.min(Math.max(1,Math.round(p.mm*q*mpX(p))),p.mm-p.mp):0;if(m>0){p.mp+=m;ev(s,{to:p.id,t:'MP +'+m,c:'b'})}
 if(p.grg>0){p.grg--;healP(s,p,Math.min(Math.max(1,Math.round(p.mx*.04)),p.mx-p.hp),'リジェネ ')}
 if(ch=='wulf'&&++p.wc>wfN(p))wolf(s,p,!p.wf);if(p.wdp&&p.wf)healP(s,p,Math.min(p.mx-p.hp,Math.max(1,Math.round(p.mx*p.wdp/100))))
 p.fa=Math.random()<(has(p,'fari')?.1:0)+(ch=='far'?.1:0)?.4:0}
/* ウルフィアの変身。全員の画面に出す（wf＝1変身・2解けた） */
function wolf(s,p,on){p.wf=on?1:0;p.wc=1;if(!on)p.wdp=0;ev(s,{to:p.id,t:on?'🌕 変身！':'変身が解けた',c:'s',wf:on?1:2});logS(s,on?`${p.n}は狼に変身した！`:`${p.n}の変身が解けた`);if(on)healP(s,p,Math.min(p.mx-p.hp,Math.max(1,Math.round(p.mx*.3))))}
const wfN=p=>p.wf&&has(p,'wulr')?7:5   // ウルフィアが姿を変えるまでのターン数
/* 回復：グラジエルは半分（自分の固有能力の回復 own は除く）、イーヤは最大HPの2倍まで（超えた分は半分。次の番だけ魔法×2） */
function healP(s,p,n,tx,own){if(!(n>0)||p.dead)return 0;n=Math.round(n);if(p.ch=='gra'&&!own)n=Math.max(1,Math.ceil(n/2));let to;if(p.ch=='priest'){const f=cl(p.mx-p.hp,0,n),o=Math.floor((n-f)/2);if(o>0)p.ovq=1;to=Math.min(Math.max(p.hp,p.mx*2),p.hp+f+o)}else to=Math.min(Math.max(p.hp,p.mx),p.hp+n)
 const g=to-p.hp;if(g>0){p.hp=to;ev(s,{to:p.id,t:(tx||'')+'+'+g,c:'h'})}return g}
/* 与えたダメージの吸収：ノクティリアは吸血のカードが4倍（盾で削った分も）・物理攻撃も1/4を吸収。あふれた分は最大HPの2倍まで残り、1/4はMPになる */
function absP(s,a,c,sum,ab){const nc=a.ch=='noct',ph=nc&&!c.drain&&!c.mg&&isAtk(c),t=sum+(nc&&c.drain?ab:0);if(!c.drain&&!ph||!(t>0)||a.dead)return
 const n=Math.ceil(t/(c.drain&&c.t!='drain'?2:4))*(nc&&!ph?4:1)*(has(a,'nocr')?nc?3:2:1);if(!nc)return void healP(s,a,n,'吸収 ')
 absG(s,a,n)}
function absG(s,a,n){n=Math.round(n);if(!(n>0)||a.dead)return;const g=Math.max(0,Math.min(n,a.mx*2-a.hp)),m=Math.max(0,Math.min(Math.floor(n/4),a.mm-a.mp));a.hp+=g;a.mp+=m;if(g)ev(s,{to:a.id,t:'吸収 +'+g,c:'h'});if(m)ev(s,{to:a.id,t:'MP +'+m,c:'b'})}
/* スライム：ひとつ前の階のボスに変身できる。HP・MPとデッキは本編の tfDeck と同じ作り方（マルチで動かないカードは引き直す） */
const tfI=(s,p)=>p.ch=='slime'&&!p.tf&&!(p.tfl>0)?Math.min(Math.max(0,s.floor-1),TFH.length-1):-1
function tfGo(s,p,i){if(p.tf||!(TFH[i]>0))return;const g=G;let L;try{G={ch:'slime',floor:FL[s.floor],d:0,loc:LOCS[0],deck:[],lv:p.lv,acc:[]};const ok=x=>/^tfb/.test(x)||RT.includes(CARDS[x.split('+')[0]].t);L=tfDeck(i);const O=L.filter(ok);L=L.map(x=>ok(x)?x:pickR(O.slice(1).length?O.slice(1):O))}finally{G=g}
 p.tf={i,d:L.concat(shufA(deckOf(p)).slice(0,10)),mx:p.mx,mm:p.mm};p.hp=p.mx=TFH[i];p.mp=p.mm=TFM[i];logS(s,`${p.n}は${BOSS[i][0]}に変身した！`);ev(s,{to:p.id,t:'変身！',c:'s'})}
const tfOff=p=>{p.mx=p.tf.mx;p.mm=p.tf.mm;p.tf=0}
/* 倒したあと：変身を解く（HP・MPは引き継ぐ）、スライムは最大HPの50%・ゴライナウォは5%回復 */
function winP(s,p){p.cast=0;if(p.tf)tfOff(p);p.wf=0;p.wc=0;p.hp=Math.min(p.hp,p.mx);p.mp=Math.min(p.mp,p.mm);const q=p.ch=='slime'?.5:p.ch=='gori'?.05:0;if(q&&!p.dead&&p.hp>0)healP(s,p,Math.min(p.mx-p.hp,Math.ceil(p.mx*q)))}
const giveRw=s=>{s.nx=1.6;s.ps.forEach(p=>{p.ready=false;p.ax=giveAc(s,p);p.th=2+Math.random()*3;const A=pool(),L=(p.pl||[]).filter(k=>A.includes(k)&&gorOk(p.ch,k)),B=L.length?L:A.filter(k=>FREEX.includes(k)||!CARDS[k].c).filter(k=>gorOk(p.ch,k));p.rw=[]
 while(p.rw.length<BAL.rw)p.rw.push(...B.map(k=>[Math.pow(Math.random(),1/CHW(k,p.ch)),k]).sort((a,b)=>b[0]-a[0]).slice(0,BAL.rw-p.rw.length).map(x=>x[1]))})}
const canE=id=>enhN(id)<ENH_MAX&&!NOENH.has(enhB(id)),up1=id=>{const a=String(id).split('+');a[1]=(+a[1]||0)+1;return a.join('+')}
/* 選んだ結果のデッキ。take＝受け取る報酬の番号、drop＝手放すデッキの番号（同じ枚数）、enh＝強化する番号（入れ替えたあとのデッキ） */
function mkDeck(p,take,drop,enh){const ok=(L,n)=>Array.isArray(L)&&new Set(L).size==L.length&&L.every(i=>Number.isInteger(i)&&i>=0&&i<n),D0=deckOf(p);if(!ok(take,p.rw.length)||!ok(drop,D0.length)||take.length!=drop.length||!Array.isArray(enh)||enh.length>BAL.enh)return null
 const D=D0.filter((_,i)=>!drop.includes(i)).concat(take.map(i=>p.rw[i]));for(const i of enh){if(!D[i]||!canE(D[i]))return null;D[i]=up1(D[i])}return D}
function doneRw(s,p,m){if(s.phase!='clear'||p.ready||!p.rw||m.f!==s.floor)return;const D=mkDeck(p,m.take,m.drop,m.enh),A=mkAc(s,p,m.acc||[],m.at);if(!D||!A)return;if(s.pre&&p.ch!='slime'){if(!SPOOL[p.ch].includes(m.sp))return;p.sp=m.sp}p.deck=D;p.ac=A;p.ax=null;p.rw=null;p.ready=true;logS(s,`${p.n} 準備完了`)}
/* 自動の仲間が選ぶスペシャル（tools/qa1037/multi-spcmp.mjs で比べて決めた） */
const BSP={war:'sp_w2',mage:'sp_m1',priest:'sp_p1',rogue:'sp_r1',gori:'sp_g1',val:'sp_v2',gra:'sp_x2',ast:'sp_a1',gard:'sp_d3',wulf:'sp_u1',noct:'sp_y1',far:'sp_f1'}
/* 自動の仲間：同じ役割のもっと強いカードに替えて、攻撃2・防御1の割合で強化する */
function botRw(s,p){if(BAL.ai&&window.AI&&AI.P)return botRwAI(s,p);const D=deckOf(p),g=id=>{const c=cardP(id);return SELF.includes(c.t)?c.t=='heal'?'h':c.t=='def'||c.t=='wall'?'d':'':CCK[c.t]||['poison','atkdown','sbk'].includes(c.t)?'':'a'},v=id=>{const c=cardP(id);return c.v*c.hits/c.ct},take=[],drop=[],enh=[]
 p.rw.map((id,i)=>[id,i]).filter(x=>g(x[0])).sort((a,b)=>v(b[0])-v(a[0])).forEach(([id,i])=>{const w=D.map((d,k)=>[d,k]).filter(([d,k])=>g(d)==g(id)&&!drop.includes(k)).sort((a,b)=>v(a[0])-v(b[0]))[0];if(w&&v(w[0])<v(id)){take.push(i);drop.push(w[1])}})
 for(let n=0;n<BAL.enh;n++){const N=mkDeck(p,take,drop,enh),pk=t=>N.map((d,k)=>[d,k]).filter(([d])=>canE(d)&&(!t||g(d)==t)).sort((a,b)=>v(b[0])-v(a[0]))[0],w=pk(n%3==2?'d':'a')||pk();if(!w)break;enh.push(w[1])}
 doneRw(s,p,{f:s.floor,sp:BSP[p.ch]||(SPOOL[p.ch]||[])[0],take,drop,enh,...botA(s,p,D.map(g=>cardP(g)))})}
/* 自動の仲間のアクセ：格の高い物。デッキに合わない物（魔法がないのに魔法の指輪など）は後回し */
function botA(s,p,D){const n=f=>D.filter(f).length,w=id=>(ACC[id].c||1)-(/^(arc|mc\d|fmg)$/.test(id)&&n(c=>c.mg&&isAtk(c))<5||/^(oni|bsk|asn|tmr|ch\d|pu\d|grar)$/.test(id)&&n(c=>!c.mg&&isAtk(c))<6||/^(nocr|valr|wulr|fari)$/.test(id)?9:0),L=(p.ax||[]).map((id,i)=>[id,i]).sort((a,b)=>w(b[0])-w(a[0]))
 if(s.pre){const o={};for(const [id,i] of L)o[ACC[id].k]??=i;return{acc:Object.values(o)}}
 for(const [id,i] of L)for(const at of slotA(p,ACC[id].k).sort((a,b)=>(p.ac[a]?w(p.ac[a]):-99)-(p.ac[b]?w(p.ac[b]):-99)))if(canA(p,id,at)&&(!p.ac[at]||w(id)>w(p.ac[at])))return{acc:[i],at};return{acc:[]}}
/* 出発：始める階を用意して、戦う前に全員が最初のデッキを強化する（s.pre＝1、報酬なし）。画面と進み方は階クリアのあとと同じ */
function preS(s,i){floorS(s,i);if(!BAL.pre)return;s.phase='clear';s.pre=1;s.nx=1.6;s.log=[];s.ps.forEach(p=>{p.sp=0;p.rw=[];p.ax=giveAc(s,p);p.ready=false;p.th=2+Math.random()*3})}
const nextF=s=>s.floor+(s.pre?0:1)   // これから戦う階
/* 階クリアのあと（と出発のとき）：全員が準備完了になったら、少し待って次の階へ */
function clr(s,dt){for(const p of s.ps)if(p.bot&&!p.ready&&(p.th-=dt)<=0)botRw(s,p);const L=s.ps.filter(p=>!p.off);if(!L.length||!L.every(p=>p.ready)){s.nx=1.6;return}if((s.nx-=dt)<=0){floorS(s,nextF(s));se('appear')}}
function deal(p,s,re){p.loss=re?p.loss||0:p.ns?Math.max(p.loss||0,p.lnx||0):p.lnx||0;if(!re)p.lnx=0;const i=tfI(s||S0,p),k=i<0?'':'tf'+i;const sp=p.ch!='slime'&&p.sp,wm=sp=='sp_u1';p.hand=shufA([...(p.tf?p.tf.d:deckOf(p)),...(k?[k]:[]),...(sp&&!wm?[sp]:[])]).slice(0,Math.max(1,5-(p.loss||0)));
 /* 月狂覚醒は変身していないときだけ、決まった確率で手札に来る。ゴライナウォは手札に無いとき10%で入る（本編と同じ） */
 if(sp&&!p.hand.includes(sp)&&(wm?!p.wf&&Math.random()*100<mkS(sp,p).wp:p.ch=='gori'&&Math.random()<.1))p.hand[rnd(p.hand.length)]=sp;if(k&&!p.sf1){p.sf1=1;if(!p.hand.includes(k))p.hand[rnd(p.hand.length)]=k}p.hs++}
function statP(p,f){const lv=BAL.lv(f);p.lv=lv;p.mx=Math.max(1,Math.round((CH[p.ch].hp+(lv-1)*(HPM[p.ch]||8/3)+lvA(p,'hp',HPV)+(has(p,'ast')?150:0))*(has(p,'bsk')?.5:1)));p.mm=Math.round((MPB[p.ch]||20)+(lv-1)*(MPG[p.ch]||3)+lvA(p,'mp',MPV)+(has(p,'elf')?100:0)+(p.ch=='mage'?Math.round(f/10-1)*10:0))}   // エルフィンはボスを倒すたび最大MP+10
/* 敵の行動は、自分に使うカード（盾・回復など）のほかは全部、全員が相手。本編と同じく次の1枚まで先に引く：e.q＝[今, 次] */
const SELF=['def','wall','heal','atkup','mgup','defup','mbar','ctr']
const DFN=['def','wall','heal'],lockK=t=>t=='wall'?'defup':t
/* 生きている全員がもうかかっている状態異常は、重ならないので引かない */
const ccDup=(s,c)=>{const k=CCK[c.t],L=live(s);return!!k&&L.length>0&&L.every(p=>p.st[k])}
/* 引き方は本編の pickI00・enemyDraw と同じ：
   必殺は12%（HP半分未満で1.3倍・2割以下で1.5倍、7回出なければ必ず。形態のあるボスは形態ごとの割合）／同じバフ・カウンターは4回引かない・効いているあいだも引かない（ウォールは防御アップと同じ扱い）／
   全員がかかっている状態異常は引かない／グラビティのあと3枚はグラビティなし／盾・回復は2回まで続けて、盾の次に盾は引かない／影縫いは続けて使わない／毒のあいだは4%で回復に替える */
const FR=n=>(BF[n]||[]).length>1?BF[n]:null
const grvE=c=>({id:c.id,n:c.n,t:'grv',v:c.v,ct:c.ct,mp:c.mp||0,mg:false,hits:1,m:0,p:0,pct:c.pct||0,we:c.we?1:0,r:c})
function pickE(s){const e=s.e;if(e.gcd>0)e.gcd--
 /* 迷宮の主：20〜25枚ごとに必ずワールドエンド */
 if(e.n=='迷宮の主'){const N=()=>20+rnd(6);if(!e.weN){e.weC=0;e.weN=N()}if(++e.weC>=e.weN){e.weC=0;e.weN=N();try{window.WorldEnd?.on()&&WorldEnd.pre()}catch(x){}return lockE(e,grvE(WEND()))}}
 const sp=e.deck.filter(c=>c.bsp&&!(e.sl&&c.n=='影縫い')&&c.mp<=e.mp);let c=null
 if(sp.length){const h=e.hp/e.mx,m=h<=.2?1.5:h<.5?1.3:1;if(e.spn>=7||Math.random()<(FR(e.n)?(FR(e.n).length>2?[.08,.12,.18]:[.10,.14])[e.fi]:.12)*m){e.spn=e.ds=e.ld=0;c=pickR(sp)}else e.spn++}
 if(!c){let L=e.deck.filter(c=>!c.bsp&&!e.lock[lockK(c.t)]&&!(c.t=='grv'&&e.gcd>0));const cut=f=>{const a=L.filter(f);if(a.length)L=a}
  cut(c=>!(c.t=='atkup'&&e.st.up||c.t=='mgup'&&e.st.mg||c.t=='defup'&&e.st.def));cut(c=>!ccDup(s,c));if(e.ds>=2)cut(c=>!DFN.includes(c.t));if(e.ld)cut(c=>c.t!='def'&&c.t!='wall')
  c=L.length?pickR(L):e.deck[0];e.ds=DFN.includes(c.t)?e.ds+1:0;e.ld=c.t=='def'||c.t=='wall'?1:0
  if(e.st.psn&&c.t!='heal'&&c.t!='grv'&&Math.random()<.04)c=e.deck.find(x=>x.t=='heal')||c}
 return lockE(e,c)}
function lockE(e,c){e.sl=c.n=='影縫い'?1:0;if(c.t=='grv')e.gcd=4
 for(const k in e.lock)if(--e.lock[k]<=0)delete e.lock[k]
 if(['atkup','defup','mgup','mbar','ctr','wall'].includes(c.t))e.lock[lockK(c.t)]=4
 return c}
const qE=(s,c)=>{const self=SELF.includes(c.t);return{k:++s.e.qn,c,all:!self,self}}
/* 激昂の倍率。上がるのは本編と同じく攻撃のカードの威力だけ */
const enr=e=>e.enr?1+Math.max(0,e.bt-BAL.enrAt)/BAL.enrUp:1,isAtk=c=>c.t!='grv'&&!SELF.includes(c.t)&&!SPS.includes(c.t)&&!CCK[c.t]&&c.t!='poison'&&c.t!='atkdown'
/* カードの威力にバフ・攻撃ダウンを掛ける（本編の aV と同じ順）。later＝1つ先のカード */
const atkV=(o,c,v,later)=>{if(!isAtk(c))return v;const u=o.st[c.mg?'mg':'up'],d=o.st.dn;if(u)v=Math.round(v*u.m);if(o.q&&o.n=='魔王の影'&&c.mg)v=Math.round(v*1.5);if(d&&d.n>(later?1:0))v=d.m?Math.round(v*d.m):Math.max(0,v-d.v);return v}
/* 今のカードは前に引いた「次」。もう重なる状態異常なら引き直す。「次」にカウンターが来たら、そのあと7回は引かない */
const next=s=>{const e=s.e;e.q.shift();let c=e.q[0];if(!c||ccDup(s,c.c))c=qE(s,pickE(s));const n=qE(s,pickE(s));if(n.c.t=='ctr')e.lock.ctr=7;e.q=[c,n];e.et=0;e.ed=((c.c.ct||0)+(e.pct||0))*BAL.bossCT;e.pct=0
 /* 雷獣：5%で次のCTが0（グラビティの詠唱は縮めない） */
 if(e.n=='雷獣'&&e.k&&c.c.t!='grv'&&Math.random()<.05){e.ed=0;ev(s,{to:'e',t:'⚡ CT0',c:'s a-par'})}}
/* 本編のデッキ：同じカードは枚数どおり（firstBossDecks）、必殺は3種類 */
function deckE(i,x){const n=BOSS[i][0],L=firstBossDecks[n].split(' '),U=[...new Set([...L,...(fixedCards[n]?[fixedCards[n]]:[])])];return L.map(id=>{const c=x.cards[U.indexOf(id)],t=+String(id).split('+')[1]||0;return String(id).startsWith('dn1+')?{...c,m:MTB.dn1[t]}:c})}
/* ボスは必ずグラビティを2枚持つ（迷宮の主は1枚がⅤ） */
function grv2(i){const el=[8,25,45,65,85].map((x,k)=>FL[i]>=x?k+1:0).filter(Boolean),L=el.length?el:[1],g=[0,1].map(()=>gcard(Math.random()<.5?L[L.length-1]:pickR(L)));if(i==9)g[0]=gcard(5);return g.map(grvE)}
function floorS(s,i){S0=s;s.floor=i;s.phase='battle';s.pre=0;s.ps.forEach(p=>{p.use=null});const F=FL[i],b=BOSS[i],n=s.ps.filter(p=>!p.off).length,x=eSt(0,F,0,true,b[0])
 const k=x.cards.find(c=>c.fm>0)?.fm||1,deck=[...deckE(i,x),...[i,...(royalIDs[b[0]]||[])].map(q=>bspCard(q,k))].map(c=>({id:c.id,n:c.n,t:c.t,v:Math.round((c.v||0)*BAL.bossAT(n,i,c)),ct:c.ct,mp:c.mp||0,mg:!!c.mg,p:c.p||0,pw:c.pw||0,st:c.st||'',hits:c.hits||(c.t=='multi'?mhN(c):1),pierce:!!c.pierce||c.t=='pierce',drain:!!c.drain||c.t=='drain',acc:c.acc||0,bsp:!!c.bsp,m:c.m||0,loss:c.handLoss||0,blk:c.blk||0,r:c})).concat(grv2(i))
 const hp=Math.max(1,Math.round(x.hp*BAL.bossHP(n,i)));s.e={i,n:b[0],hp,mx:hp,mp:x.mp,mm:x.mp,b:0,st:{},deck,q:[],qn:0,et:0,ed:1,bt:0,enr:0,lock:{},spn:0,ds:0,ld:0,sl:0,gcd:0,pct:0,fi:0,hp0:hp,mp0:x.mp,k:0,dl:0}
 s.ps.forEach(p=>{const r=p.mx>1&&i?p.hp/p.mx:1,was=p.dead;statP(p,F);p.hp=i==0||r==null?p.mx:was?Math.max(1,Math.round(p.mx*BAL.revive)):Math.min(p.mx,Math.round(p.mx*(r+BAL.heal)));p.mp=p.mm;p.b=(has(p,'guard')?8:0)+(p.ch=='gra'?Math.floor(p.hp*GRA_OPEN):0);p.st={};Object.assign(p,{fa:0,ns:0,mq:0,ovq:0,ova:0,dgq:0,gtn:0,vsv:0,grg:0,wf:0,wc:0,fen:0,tf:0,tfl:0,sf1:0,cast:0,ah:0,phx:0,ass:0,mnt:0,dop:0,vrs:0,vhl:0,ons:0,sis:0,tea:0,wdp:0,grail:0,nsh:0,gr:{},lnx:0});p.loss=0;p.dead=!!p.gone;p.cd=1;p.cdm=1;p.hand=[]})
 next(s);s.e.ed+=1.5;s.e.w=BAL.intro;logS(s,`${i+1}階　${b[0]}が現れた！`)}
/* o＝受ける側、by＝攻撃した側。盾→HPの順に減らす */
function dmgTo(s,o,by,v,c,isE,dr,cr){v=Math.max(0,Math.round(cr?v*2:v)-(dr||0));if(!v)return 0;const ch=isE?'':o.ch
 if(ch=='gori')v=Math.max(1,v-5)
 /* 眠っていると2倍。盾：貫通とクリティカルは無視、魔法は半分まで（ヴァルキュリアの魔法は全部防がれる）、闇の騎士の物理は25%が貫通（本編の hit と同じ） */
 if(o.st.slp)v*=2
 /* 受ける側の固有能力 */
 if(ch=='val'&&c.mg)v=Math.round(v*.9);if(ch=='war'&&o.hp<=o.mx*.25)v=Math.round(v*.7);if(ch=='gra'&&c.pierce&&!c.grv)v=Math.round(v*.7)
 if(ch=='far'&&c.mg){const q=Math.random();if(q<.2){ev(s,{to:o.id,t:'魔法無効！',c:'b'});return 0}if(q<.3){v*=2;ev(s,{to:o.id,t:'魔法2倍！',c:'s'})}}
 const M=c.mg&&!(isE&&by.ch=='val'),all=v,u=!(o.b>0)||c.pierce||cr?0:c.hlf2?Math.min(o.b,v-Math.floor(v/2)):c.hlf?c.mg?0:Math.min(Math.floor(o.b/2),v):Math.min(o.b,M?v-Math.floor(v/2):!isE&&s.e.n=='闇の騎士'?v-Math.floor(v/4):v)
 /* カウンター中は、盾で受けた分も相手ごとにためる（魔法は半分） */
 if(o.st.ctr&&!c.grv){const k=isE?by.id:'e',a=o.st.ctr.by;a[k]=(a[k]||0)+all*(c.mg?.5:1)}
 if(u){o.b-=u;v-=u;if(isE)by.ab=(by.ab||0)+u;if(!v)ev(s,{to:isE?'e':o.id,t:'盾で防いだ',c:'b',by:by.id||''})}
 if(!isE)s.e.dl+=all
 if(cr)ev(s,{to:isE?'e':o.id,t:'CRITICAL!',c:'cr',by:by.id||''})
 /* アステラは9割、アステラリングは1割（アステラが付けると全部）をMPで受ける */
 const hv=v;if(ch&&v>0&&!c.grv)v=mpTake(s,o,v)
 if(isE&&c.mg&&by.ch=='mage')by.b+=Math.floor(v/5)
 /* ヴァルキュリア：HPが0になる攻撃を、1戦闘で3回まで耐えてHP50%に */
 if(ch=='val'&&o.vsv<3&&v>0&&o.hp-v<=0){o.vsv++;if(!isE)s.e.dl-=v-Math.max(0,o.hp-1);dmgRaw(s,o,Math.max(0,o.hp-1),false,'');o.hp=Math.max(o.hp,Math.round(o.mx*.5));ev(s,{to:o.id,t:`🛡 耐えた！（残り${3-o.vsv}回）`,c:'h'});logS(s,`${o.n}は耐えた！`)}
 else if(v>0){s.scr=cr?1:0;dmgRaw(s,o,v,isE,by.id||'');s.scr=0;if(isE&&by.vhl&&by.ch=='val')healP(s,by,Math.min(by.mx-by.hp,Math.max(1,Math.round(by.mx*by.vhl.v/100))))}if(o.st.slp)o.st.slp=null;return hv}
function mpTake(s,o,v){const q=o.ch=='ast'?has(o,'aster')?1:.9:has(o,'aster')?.1:0,m=q?Math.min(o.mp,Math.round(v*q)):0;if(m>0){o.mp-=m;ev(s,{to:o.id,t:'MP −'+m,c:'b'})}return v-m}
/* クリティカルの確率（%）。敵10・オークキングは激昂中20・大地崩壊と終焉の城塞は0／味方5・ゼヴ10（回避した次の攻撃は30）・ファリシオ10・アストラルはHP半分以下の物理で20 */
const critP=(s,a,c,isE)=>isE?noEnemyCrit(c)?0:a.enr&&a.n=='オークキング'?20:10:a.ch=='rogue'?a.dgq?30:10:a.ch=='far'?10:a.ch=='war'&&!c.mg&&a.hp<=a.mx*.5?20:5
const crit=(s,a,c,isE)=>Math.random()*100<critP(s,a,c,isE)
const healE=(s,v,t)=>{const e=s.e,n=Math.min(e.mx-e.hp,Math.max(1,Math.round(v)));if(n<=0)return;e.hp+=n;ev(s,{to:'e',t:(t||'')+'+'+n,c:'h'})}
/* 当たったあとのボスの特性：氷の女王5%氷結・雷獣2%麻痺・堕天使長2%睡眠 */
function traitCC(s,o){const x={氷の女王:['frz',5],雷獣:['par',2],堕天使長:['slp',2]}[s.e.n];if(!x||o.dead||o.st[x[0]]||Math.random()*100>=ccQ(o,x[0],x[1]))return;setCC(s,o,x[0],o.n,o.id,'')}
/* 解けた直後は、その側が1回行動するまで同じ状態異常にならない（雷獣戦の麻痺は2回。本編の controlGrace）。睡眠はマルチの決まりのまま */
const graceS=(s,o,k)=>{if(k!='slp')o.gr={...o.gr,[k]:k=='par'&&o!==s.e&&s.e.n=='雷獣'?2:1}},graceT=o=>{for(const k in o.gr||{})if(--o.gr[k]<=0)delete o.gr[k]}
function setCC(s,o,k,nm,to,by,t){if(o.gr&&o.gr[k]&&!o.st[k]){logS(s,`${nm}は${CCN[k]}を防いだ`);ev(s,{to,t:CCN[k]+'を防いだ',c:'n',by});return''}for(const y in CCN)o.st[y]=null;o.st[k]=k=='par'?{n:BAL.par}:{t:t||(k=='frz'?BAL.frz:BAL.ctl)};logS(s,`${nm}は${CCN[k]}状態になった`);const x={frz:'❄ ',par:'⚡ ',slp:'💤 '}[k]+CCN[k]+'！';ev(s,{to,t:x,c:'s a-'+k,by});return x}
/* 麻痺：カードは出せるが不発になる（MPもCTも使う）。決まった枚数で解ける */
function misfire(s,o,c){const e=o===s.e,x=o.st.par;logS(s,`${o.n}は麻痺で動けない！（「${c.n}」は不発）`);ev(s,{to:e?'e':o.id,t:'⚡ 不発',c:'s a-par'});if(!e)o.use={k:(o.use?o.use.k:0)+1,id:c.fid,v:0,r:['麻痺で不発']};if(--x.n<=0){o.st.par=null;graceS(s,o,'par')}}
/* 毒：自分がカードを1枚使うたびに、たまった分のダメージ。時間では消えない（回復カードなどで治る）。ゼヴの毒は、敵が動けないあいだ2倍 */
function poisonT(s,o){const x=o.st.psn;if(!x||o.dead||o.hp<=0)return;let v=x.v;if(o===s.e){v=0;const h=held(o);for(const id in x.by){const w=s.ps.find(p=>p.id==id),d=x.by[id]*(w&&w.ch=='rogue'&&h?2:1);if(w)w.dmg+=Math.min(d,Math.max(0,o.hp-v));v+=d}}else if(o.ch=='ast')v=mpTake(s,o,v);if(v>0)dmgRaw(s,o,v,o===s.e,'','毒 ')}
function addPsn(o,v,by){const x=o.st.psn||{v:0,by:{}};x.v+=v;x.by={...x.by,[by]:(x.by[by]||0)+v};o.st.psn=x}
/* 味方が敵に状態異常をかける確率：エルフィン+5%、ノクティリアの氷結×1.5 */
const chE=(a,k,q)=>cl((q+(a.ch=='mage'?5:0))*(a.ch=='noct'&&k=='frz'?1.5:1),0,100)
/* 迷宮の主：与えたダメージ（盾で受けた分も）の20%を盾にする */
const lordB=s=>{const e=s.e,g=e.n=='迷宮の主'?Math.round(e.dl*.2):0;e.dl=0;if(g>0&&e.hp>0){e.b+=g;ev(s,{to:'e',t:'盾 +'+g,c:'b'})}}
function dmgRaw(s,o,v,isE,by,tx){if(o.hp<=0)return;o.hp=Math.max(0,o.hp-v);ev(s,{to:isE?'e':o.id,t:(tx||'')+v,c:tx?'p':'d',by:by||''});if(isE&&o.n=='骸骨王'&&!o.rec&&o.hp>0&&o.hp*2<o.mx){o.rec=1;logS(s,'骸骨王は力を取り戻した！');healE(s,o.mx/4)}if(!isE&&o.hp<=0&&o.tf){tfOff(o);o.hp=o.mx;o.mp=o.mm;o.tfl=3;if(o.hand.length)deal(o,s,1);logS(s,`${o.n}はスライムに戻った！`);ev(s,{to:o.id,t:'💧 スライムに戻った！',c:'h'});return}if(!isE&&o.hp<=0&&o.phx){const q=o.phx.v;o.phx=0;o.hp=Math.max(1,Math.round(o.mx*q/100));if(!o.hand.length&&!o.cast)o.cd=.05;logS(s,`${o.n}はオートフェニックスで復活した！`);ev(s,{to:o.id,t:'🔥 復活！',c:'h'});return}if(!isE&&o.hp<=0&&has(o,'soul')){o.ac=o.ac.map(k=>k=='soul'?null:k);o.hp=Math.max(1,Math.ceil(o.mx/2));logS(s,`${o.n}は魂の指輪で復活した！`);ev(s,{to:o.id,t:'魂の指輪で復活！',c:'h'});return}if(!isE&&o.hp<=0&&!o.dead){/* 何で倒れたか（全滅の画面に出す） */o.kl={e:s.e.n,c:/^毒/.test(tx||'')?'毒':s.src||'攻撃',v,cr:s.scr?1:0};o.dead=true;o.hand=[];o.cast=0;o.ass=o.mnt=o.ah=0;o.b=0;o.st={};o.cd=0;logS(s,`💀 ${o.n}は戦闘不能になった`);}}
/* 耐性のネックレス：受ける確率が半分 */
const resA=(o,k)=>o.ac&&o.ac.some(x=>x&&x.startsWith('nr_')&&x.slice(3).includes({psn:'p',par:'a',slp:'s',frz:'f'}[k]))?.5:1
const pCC=(c,k,isE)=>(c.p||30)+(c.bsp&&!isE?0:STB[k]||0)   // カードの説明に出る確率（本編の statusChance）
/* 味方が受ける確率：グラジエル+10%・ファリシオの睡眠+30%・ヴァルキュリア−10%、そのあと耐性のネックレス */
const ccQ=(o,k,q)=>cl(q+(o.ch=='gra'?10:o.ch=='val'?-10:o.ch=='far'&&k=='slp'?30:0),0,100)*resA(o,k)
const CCN={frz:'氷結',par:'麻痺',slp:'睡眠'},CCK={freeze:'frz',para:'par',sleep:'slp'}
const held=o=>o.st.frz?'frz':o.st.par?'par':o.st.slp?'slp':'',stop=o=>!!(o.st.frz||o.st.slp)   // stop＝時間が止まる（麻痺は止まらず、カードが不発になる）
function status(s,o,k,c,isE,pw,a){const nm=isE?s.e.n:o.n,by=isE?a.id:'',to=isE?'e':o.id,say=(t,ok)=>{ev(s,{to,t,c:ok?(ok==1?'s':'s a-'+ok):'n',by});if(isE&&a.use)a.use.r.push(t)},miss=()=>{logS(s,`${nm}には効かなかった`);say('効かない')}
 if(CCK[k]){const x=CCK[k],q=isE?chE(a,x,pCC(c,k,1)):ccQ(o,x,pCC(c,k));if(o.st[x]||Math.random()*100>=q)return miss();const t=setCC(s,o,x,nm,to,by);if(isE&&a.use)a.use.r.push(t||'防いだ')}
 else if(k=='poison'){if(Math.random()*100>=(isE?a.ch=='rogue'?100:(c.p||60)+(a.ch=='mage'?5:0):ccQ(o,'psn',c.p||60)))return miss();addPsn(o,Math.max(1,c.pw||1)*(isE&&a.ch=='rogue'&&c.t=='poison'?2:1),by||'e');logS(s,`${nm}は毒を受けた`);say('☠ 毒！','psn')}
 else if(k=='atkdown'){if(has(o,'nd'))return say('無効');/* 味方が敵にかけるときは1回だけ。いま出ている1枚目のカードにかかる */const n=isE?1:2;o.st.dn=c.bsp?{n,m:0,v:Math.max(3,Math.round(c.v*.4))}:{n,m:c.m||.8};logS(s,`${nm}の攻撃力が下がった`);say('攻撃ダウン！',1)}}
/* 防御アップ：3回攻撃を受けるまで。強いほうを残す */
const defUp=(o,v,keep)=>{const d=o.st.def;if(!d||!keep||d.v<=v)o.st.def={n:3,v:Math.max(v,d&&!keep?d.v:0)}}
/* カウンター：3回目の自分の番に、ためたダメージを返す。敵は、受けた相手それぞれにその人の分だけ返す */
function ctrTurn(s,a,isE){const r=a.st.ctr;if(!r||--r.n>0)return;a.st.ctr=null;const g=o=>Math.round((r.by[isE?o.id:'e']||0)*r.m),T=(isE?live(s):[s.e]).filter(o=>g(o)>0);if(!T.length){logS(s,`${isE?s.e.n:a.n}のカウンターは終わった（受けたダメージなし）`);return}
 for(const o of T)ev(s,{to:isE?o.id:'e',t:'⚔ 反撃',c:'s',by:isE?'':a.id});useCard(s,a,T,{id:'a1',fid:'a1',n:'カウンター',t:'atk',v:0,mg:false,hits:1,nd:1,cn:o=>g(o)*(isE?1:a.ch=='gra'?1.5:a.ch=='priest'?1.3:1)},1,isE)}
/* アストラル：物理攻撃を当てると、攻撃力の40%の盾 */
const warB=(s,a,c,v,sum)=>{if(a.ch!='war'||c.mg||c.t=='sbk'||!(sum>0))return;const g=Math.max(1,Math.round(v*.4));a.b+=g;ev(s,{to:a.id,t:'盾 +'+g,c:'b'})}
/* 追撃の指輪（当たった数だけ、防御無視）と、連撃・連続魔法の指輪（当たるたびに抽選、続く限り。魔法はMP半分。スペシャルには付かない） */
function chainA(s,a,o,c,K,v,dr,got){let sum=0;const pu=c.mg?0:lvA(a,'pu',[2,3,5,9,17]);for(let i=0;pu&&i<got&&o.hp>0;i++)sum+=dmgTo(s,o,a,pu,{t:'atk',mg:false,pierce:true},true,0,false)
 const q=c.sp?0:c.mg?has(a,'mc2')?.5:has(a,'mc1')?.3:0:has(a,'ch2')?.3:has(a,'ch1')?.15:0,hc=c.mg?Math.ceil((c.mp||0)/2):0;let n=0;for(let i=0;q&&i<got;i++)while(n<50&&o.hp>0&&a.mp>=hc&&Math.random()<q){a.mp-=hc;n++;sum+=dmgTo(s,o,a,v,K,true,dr,false)}
 if(n){const t=(c.mg?'連続魔法':'連撃')+'×'+n;ev(s,{to:'e',t,c:'s',by:a.id});if(a.use)a.use.r.push(t)}return sum}
/* 攻撃でないスペシャル（数字は本編と同じ。お金の結果はマルチにないので、大博打は「はずれ」と「もう1回」に替えた） */
function spUse(s,a,c,R){const t=c.t,e=s.e,say=(x,k)=>{ev(s,{to:a.id,t:x,c:k||'b'});R(x)}
 if(t=='spah'){a.ah={n:60,v:c.v,k:0};say('オートヒール','h')}
 else if(t=='spph'){a.phx={n:25,v:c.v};say('🔥 復活の準備','h')}
 else if(t=='spgr')R('回復 +'+healP(s,a,c.v,'',1))
 else if(t=='spas'){a.ass={n:5,x:c.x||1};say('🗡 暗殺の構え','s')}
 else if(t=='spmnt'){a.mnt=1;say('💪 マウント','s')}
 else if(t=='spdop'){a.dop={n:6};say('💊 物理×5','s')}
 else if(t=='spvrs'){a.vrs={v:c.v,x:c.x};say('🌹 連続攻撃','s')}
 else if(t=='spvsh'){a.b=c.v;say('盾 '+c.v)}
 else if(t=='spvhl'){a.vhl={n:11,v:c.v};say('💖 当てるたび回復','h')}
 else if(t=='spos'){a.ons=c.v+1;say('🎤 MP消費0','s')}
 else if(t=='spsis'){a.sis=c.v;say('🌟 次の物理×'+c.v,'s')}
 else if(t=='sptea'){a.tea={n:6,m:c.x};say('🍵 ×'+c.x,'s')}
 else if(t=='spwmo'){if(!a.wf)wolf(s,a,1);R('変身')}
 else if(t=='spwdp'){a.wdp=c.v;R('回復 +'+healP(s,a,Math.min(a.mx-a.hp,Math.round(a.mx*c.v/100))));say('💀 CT5秒以上→3秒','s')}
 else if(t=='spbg'){a.grail=1;ev(s,{to:'e',t:'🍷 次のカードを不発に',c:'s',by:a.id});R('不発の準備')}
 else if(t=='spice'){R(setCC(s,e,'frz',e.n,'e',a.id,c.fz)?'❄ '+c.fz+'秒':'防いだ')}
 else if(t=='spgmb'){for(let i=0;i<9;i++){const q=Math.random();if(q<.55){const d=q<.17?5:q<.2?5555:q<.5?55:555,d0=a.dmg;useCard(s,a,[e],{id:'a1',fid:'a1',n:'大博打',t:'atk',v:d,pv:d,mg:false,hits:1,nd:1},1,false);const w=a.dmg-d0;if(d>99)ev(s,{to:'e',t:d>999?'🎰 5555 大当たり！！':'🎰 超大当たり！',c:'s',by:a.id});R(w+'ダメージ');return}
   if(q<.6){say('はずれ…','n');return}if(q<.7){ev(s,{to:a.id,t:'🎰 もう1回！',c:'s'});continue}if(q<.85){R('回復 +'+healP(s,a,Math.min(a.mx-a.hp,q<.8?55:555)));return}
   if(q<.9){a.st.up={n:5,m:5};a.st.mg={n:5,m:5};say('🔥 攻撃力×5','s');return}if(q<.95){a.b+=55;say('盾 +55');return}setCC(s,a,'slp',a.n,a.id,'');R('💤 眠ってしまった');return}}}
/* ブラッド・グレイル：敵のカードを全員ぶん不発にして、種類ごとにノクティリアのものにする */
function eatG(s,a,c){a.grail=0;const e=s.e,t=c.t;if(e.st.dn&&--e.st.dn.n<=0)e.st.dn=null;const z=[a.hp,a.mp,a.b,e.hp],o={to:'e',t:'🍷 不発！',c:'s',by:a.id,vd:{c:c.r,v:isAtk(c)&&c.v?Math.round(atkV(e,c,c.v,0)*enr(e)):c.v,n:c.n,g:''}};ev(s,o);logS(s,`${a.n}が${c.n}を不発にした！`)
 if(t=='grv')absG(s,a,a.mx*(c.v||0)/100);else if(t=='heal')absG(s,a,c.v);else if(CCK[t]||t=='poison'||t=='atkdown')status(s,e,t,{...c,p:100},true,1,a)
 else if(t=='atkup'||t=='mgup')a.st[t=='atkup'?'up':'mg']={n:4,m:c.m||1.5};else if(t=='defup')a.st.def={n:3,v:Math.round((c.v||4)*2)};else if(t=='def'||t=='wall'){a.b+=Math.round(c.v*2);ev(s,{to:a.id,t:'盾 +'+Math.round(c.v*2),c:'b'})}
 else if(isAtk(c)){const w=dmgTo(s,e,a,Math.max(1,Math.round((c.v||5)*(c.hits||1))),{t:'atk',mg:c.mg},true,0,false);a.dmg+=w;absG(s,a,w)}
 if(c.mp>0){const m=Math.min(c.mp,a.mm-a.mp);if(m>0){a.mp+=m;ev(s,{to:a.id,t:'MP +'+m,c:'b'})}}
 /* 消したカードから得たもの（全員の画面に出す） */
 o.vd.g=[z[3]>e.hp&&`${z[3]-e.hp}ダメージ`,CCK[t]&&e.st[CCK[t]]&&`敵を${CCN[CCK[t]]}に`,t=='poison'&&e.st.psn&&'敵を毒に',t=='atkdown'&&e.st.dn&&'敵の攻撃力ダウン',t=='atkup'&&'物理アップ',t=='mgup'&&'魔力アップ',t=='defup'&&'防御アップ',a.b>z[2]&&'盾 +'+(a.b-z[2]),a.hp>z[0]&&'HP +'+(a.hp-z[0]),a.mp>z[1]&&'MP +'+(a.mp-z[1])].filter(Boolean).join('　')}
/* a＝使う側、T＝相手の一覧。pw＝威力の倍率 */
let S0=null
function useCard(s,a,T,c,pw,isE,shown){S0=s;s.src=isE?c.n:'';const nm=isE?s.e.n:a.n,t=c.t;logS(s,`${nm}の${c.n}！`);if(!shown)ev(s,{fx:c.id,by:isE?'e':a.id,to:SELF.includes(t)||SPSELF.includes(t)?[isE?'e':a.id]:isE?T.map(o=>o.id):['e'],all:isE&&(c.bsp||c.we)?1:0});s.fxd=shown?0:c.bsp||c.we?560:SELF.includes(t)||SPSELF.includes(t)?0:330;const tgE=!isE,R=t=>{if(!isE&&!c.nd)a.use.r.push(t)};if(!isE&&!c.nd)a.use={k:(a.use?a.use.k:0)+1,id:c.fid,v:c.v||t=='sbk'?Math.round(acV(a,c,pw)):0,r:[]}
 const wu=has(a,'wulr')?1:0,x3=isE&&a.n=='迷宮の主'?3:1
 if(t=='def'||t=='wall'){const g=Math.round(isE?c.v*pw:acV(a,c,pw))*x3;a.b=!isE&&a.ch=='val'?g:a.b+g;ev(s,{to:isE?'e':a.id,t:'盾 +'+g,c:'b'});R('盾 +'+g);if(t=='wall'){const d0=a.st.def;defUp(a,isE?4:Math.max(4,Math.round(Math.round(bv(c,pw))*.4)),1);if(a.st.def!==d0)a.st.def.n+=wu}}
 else if(t=='heal'){let v;if(isE){v=Math.min(a.mx-a.hp,Math.round(c.v*pw));a.hp+=v;if(v)ev(s,{to:'e',t:'+'+v,c:'h'})}else{const v0=acV(a,c,pw);v=healP(s,a,v0);/* 仲間も、そのカードの回復量の20%回復する */for(const o of live(s))if(o!==a)healP(s,o,Math.max(1,Math.round((c.id=='h5'?o.mx:v0)*BAL.share)));if(a.ch=='gard'){a.grg=3;ev(s,{to:a.id,t:'リジェネ',c:'h'})}}R('回復 +'+v);if(a.st.psn&&Math.random()<(isE?.1:.3)){a.st.psn=null;ev(s,{to:isE?'e':a.id,t:'毒解除',c:'s a-psn'});R('毒解除')}}
 else if(t=='atkup'||t=='mgup'){a.st[t=='atkup'?'up':'mg']={n:2+wu,m:c.m||1.5};ev(s,{to:isE?'e':a.id,t:t=='atkup'?'物理アップ':'魔力アップ',c:'b'});R(2+wu+'回')}
 else if(t=='defup'){defUp(a,Math.max(1,Math.round(bv(c,pw))));a.st.def.n+=wu;ev(s,{to:isE?'e':a.id,t:'防御アップ',c:'b'});R(3+wu+'回')}
 else if(t=='ctr'){a.st.ctr={n:3,m:Math.max(c.m||1,a.st.ctr?a.st.ctr.m:0),by:a.st.ctr?a.st.ctr.by:{}};ev(s,{to:isE?'e':a.id,t:'カウンター待機',c:'b'});R('待機')}
 /* グラビティ：最大HPの割合。盾・防御アップで防げず、盾も同じ割合で減る。眠っていると2倍（受ける側の固有能力は dmgTo） */
 else if(t=='grv'){T.forEach(o=>{const M=o.ch=='ast'?o.mm:o.ch=='priest'?Math.max(o.mx,o.hp):o.mx;let d=Math.max(1,c.we?Math.floor(M*c.v/100):Math.ceil(M*c.v/100));/* アステラ：最大MPで計算して、9割をMPで受ける */if(o.ch=='ast'){const m=Math.min(o.mp,Math.round(d*.9));o.mp-=m;d-=m;a.dl+=m;if(m)ev(s,{to:o.id,t:'MP −'+m,c:'b'})}dmgTo(s,o,a,d,{t:'grv',pierce:true,grv:1},false,0,false);if(!o.dead){o.b=Math.floor(o.b*(1-c.v/100));if(a.n=='堕天使長')traitCC(s,o)}});a.pct=c.pct;lordB(s)}
 else if(t=='sptf')tfGo(s,a,+c.id.slice(2))
 else if(SPS.includes(t))spUse(s,a,c,R)
 else if(CCK[t]||t=='poison'||t=='atkdown')T.forEach(o=>status(s,o,t,c,tgE,pw,a))
 else{const at=isE||c.nd?0:a.use.r.length;let tot=strike(c),n=0
  /* ヴァルキュリア：物理攻撃は50%で追撃。威力を半分にしながら最大12回 */
  if(!isE&&a.ch=='val'&&!c.mg&&!c.sp&&!c.nd){let x=c,pv=Math.round(c.v?bv(c,pw):5*pw);while(n<12&&s.e.hp>0&&!a.dead&&Math.random()<.5){pv=Math.max(1,Math.floor(pv/2));x={...c,pv,nd:1};n++;tot+=strike(x)}if(n)ev(s,{to:'e',t:'追加攻撃×'+n,c:'s',by:a.id})}
  if(!isE&&!c.nd)a.use.r.splice(at,0,tot?tot+'ダメージ':'0',...(n?['追加攻撃×'+n]:[]))}
 /* ヴァルキリーローズは、次に使ったカード1枚で終わる（自分にかけるスペシャルは除く） */
 if(!isE&&!c.nd&&a.vrs&&!['spvrs','spvsh','spvhl'].includes(t))a.vrs=0
 function strike(c){let all=0;const sp0=!isE&&c.sp;if(sp0&&t=='spss'){const q=Math.floor(a.hp/2);a.hp-=q;ev(s,{to:a.id,t:'HP −'+q,c:'d'})}if(t=='sbk'&&!isE){c={...c,sh:a.b};a.b=Math.round(a.b*SBK[Math.min(c.enh||0,3)])}const v0=c.cn?0:isE?(t=='sbk'?a.b/pw:c.v||5)*pw:acV(a,c,pw);if(t=='sbk'&&isE)a.b=0
  /* 攻撃の威力（本編と同じく、ばらつきなし）。カウンターは相手ごとにちがう */
  const VS=T.map(o=>Math.round(atkV(a,c,c.cn?c.cn(o):v0)*(isE?enr(a):1)));a.ab=0
  const k=c.mg?'mg':'up';if(a.st[k]&&--a.st[k].n<=0)a.st[k]=null
  T.forEach((o,i)=>{one(o,VS[i]);
   /* 棘・茨の指輪は、よけても返す */if(isE&&!c.mg&&!o.dead){const d=(has(o,'thorn')?10:0)+(has(o,'ibara')?30:0);if(d&&a.hp>0){o.dmg+=Math.min(d,a.hp);dmgRaw(s,a,d,true,o.id,'棘 ')}}})
  if(!isE){a.dgq=0;if(has(a,'fang'))healP(s,a,2)}
  if(isE)lordB(s)
  if(c.blk){a.b+=c.blk*x3;ev(s,{to:isE?'e':a.id,t:'盾 +'+c.blk*x3,c:'b'})}return all
  function one(o,v){const asB=isE&&s.e.hp>0&&o.ass,asR=d=>{if(!asB||o.dead||s.e.hp<=0||!(d>0))return;const w=dmgTo(s,s.e,o,Math.max(1,Math.round(d*asB.x*2)),{t:'atk',mg:false,pierce:true},true,0,false);o.dmg+=w;ev(s,{to:'e',t:'🗡 暗殺！',c:'cr',by:o.id});logS(s,`${o.n}の暗殺！`)}
   if(c.acc&&Math.random()*100>=c.acc){ev(s,{to:isE?o.id:'e',t:'MISS',by:isE?'':a.id});return}
   /* 回避は本編と同じ：ふつう5%・ゼヴ30%・ファリシオ0%、俊敏の指輪は別に10% */
   if(isE&&!held(o)&&(Math.random()<(o.ass?.5:o.ch=='rogue'?.3:o.ch=='far'?0:.05)||has(o,'dg5')&&Math.random()<.1)){logS(s,`${o.n}は攻撃を回避した！`);ev(s,{to:o.id,t:'回避！'});if(o.ch=='rogue'){o.dgq=1;if(o.cd>0){o.cd=Math.max(.001,o.cd-.3);ev(s,{to:o.id,t:'CT −0.3',c:'b'})}}asR(v*(c.hits||1)*2);return}
   const ig=has(a,'ign'),hf=!ig&&has(a,'hlf'),K=ig?{...c,pierce:true}:hf?{...c,hlf:1}:c,dl0=s.e.dl;let sum=0,got=0,raw=0,rs=0;const dr=!o.st.def||ig?0:Math.round(o.st.def.v*(hf?c.mg?0:.5:1));if(o.st.def&&--o.st.def.n<=0)o.st.def=null
   for(let i=0;i<(c.hits||1);i++){if(!isE&&o.hp<=0||isE&&o.dead)break;if(t=='multi'&&!has(a,'valr')&&Math.random()>=(MH[c.id]?.[i]??.8)){ev(s,{to:isE?o.id:'e',t:'MISS',by:isE?'':a.id});continue}got++
    const cr=crit(s,a,c,isE)||has(a,'crt')&&Math.random()<.1,co=has(a,'coin')&&Math.random()<.15?2:1,x2=t=='spfr2'&&o.st.slp?2:1;raw+=v*(cr?2:1);sum+=dmgTo(s,o,a,v*co*x2,K,tgE,dr*x2,cr)
    /* ヴァルキリーローズ：物理攻撃が当たるたび、外すまで追撃（盾は半分だけ） */
    if(!isE&&a.vrs&&!c.mg&&!c.sp&&!c.nd){const V=a.vrs,d=Math.max(0,v*co*(cr?2:1)-dr);let q=0;while(q<(t=='multi'?10:50)&&o.hp>0){let ok=0;for(let z=0;z<V.x&&!ok;z++)if(Math.random()*100<V.v)ok=1;if(!ok)break;q++;sum+=dmgTo(s,o,a,d,{t:'atk',mg:false,[hf?'hlf':'hlf2']:1},true,0,false)}rs+=q}}
   if(rs){ev(s,{to:'e',t:'🌹 追撃×'+rs,c:'s',by:a.id});a.use.r.push('追撃×'+rs)}
   if(isE){const tc=s.e.dl-dl0;/* マウント：受けたダメージ（盾で受けた分も）を5倍で返す */if(o.mnt&&!o.dead&&s.e.hp>0&&tc>0){const w=dmgTo(s,s.e,o,Math.max(1,Math.round(tc*5*(c.mg?.5:1))),{t:'atk',mg:false},true,0,false);o.dmg+=w;ev(s,{to:'e',t:'💪 反撃',c:'s',by:o.id});healP(s,o,Math.min(o.mx-o.hp,555))}asR(Math.max(raw,tc))}
   if(!isE&&got)sum+=chainA(s,a,o,c,K,v,dr,got)
   if(got&&isE&&c.loss&&!o.dead){o.lnx=Math.max(o.lnx||0,c.loss);ev(s,{to:o.id,t:'次の手札−'+o.lnx,c:'s'})}
   if(!isE){a.dmg+=sum;all+=sum;warB(s,a,c,v,sum);if(t=='spnd')absG(s,a,sum*(has(a,'nocr')?3:1));else if(!sp0||a.ch!='noct')absP(s,a,c,sum,a.ab)}else if(c.drain&&sum){const h=Math.min(a.mx-a.hp,Math.ceil(sum/(t=='drain'?4:2)));if(h>0){a.hp+=h;ev(s,{to:'e',t:'吸収 +'+h,c:'h'})}}
   let rc=0;const h2=!c.bsp&&SPH[c.id],x=h2&&CCK[h2[0]];if(x&&sum&&!(isE?o.dead:o.hp<=0)&&!o.st[x]&&Math.random()*100<(isE?ccQ(o,x,h2[1]+(STB[h2[0]]||0)):chE(a,x,h2[1]+(STB[h2[0]]||0)))){rc=1;const t=setCC(s,o,x,isE?o.n:s.e.n,isE?o.id:'e',isE?'':a.id);if(!isE)R(t||'防いだ')}
   if(c.st&&!(isE?o.dead:o.hp<=0)){const y=CCK[c.st],b=y&&o.st[y];status(s,o,c.st,c,tgE,pw,a);if(y&&!b&&o.st[y])rc=1}
   if(isE&&got&&!rc)traitCC(s,o)}}
 /* グラジエル：盾があるあいだ、カードを使うたび最大HPの2%回復 */
 if(!isE&&!c.nd&&a.ch=='gra'&&a.b>0&&s.e.hp>0&&a.hp>0)healP(s,a,Math.max(1,Math.round(a.mx*.02)),'',1)
 /* 攻撃ダウンは、どのカードでも2回行動すると切れる */
 if(a.st.dn&&--a.st.dn.n<=0)a.st.dn=null;s.fxd=0}
const cardP=(id,p,fm)=>{fm??=S0||S?pwI(id,(S0||S).floor):1;const c=mkM(id,p),x={id:c.id,fid:id,n:c.n,t:c.t,v:c.v||0,ct:c.t=='sptf'?0:c.ct||1.5,mp:c.mp||0,mg:!!c.mg,p:c.p||0,pw:c.pw||0,m:c.m||0,enh:c.enh||0,hits:c.t=='multi'?mhN(c):1,pierce:c.t=='pierce',drain:c.t=='drain',acc:0,st:'',c0:c.ct||1.5};if(c.bsp){x.bsp=true;x.hits=c.hits||1;x.acc=c.acc||0;x.pierce=!!c.pierce;x.drain=!!c.drain;x.st=c.st||'';const b=BSPC[+x.id.slice(3)]||{};if(b.fixed)x.v=b.v;if(b.pw)x.pw=Math.max(1,Math.round(b.pw*(c.fm?c.fm/(c.fm>=10?100:1):1)))}
 if(c.sp&&c.t!='sptf'){x.sp=1;x.hits=c.hits||1;x.pierce=!!c.pierce;x.st=c.st||'';x.p=c.p||0;x.blk=c.blk||0;x.chg=c.chg||0;x.x=c.x||0;x.fz=c.fz||0;x.wp=c.wp||0}
 if(p){x.mp=mpP(p,x,c,fm);if(fm!=1&&x.v&&!x.sp&&!x.bsp&&!c.fm){const[k,n]=String(id).split('+');x.vf=[fm,mk(k+'+'+(n||0)+'+'+fm*100).v]}if(x.id=='a17'){x.mp=Math.max(1,p.mp);x.v=2*x.mp}if(p.ch=='rogue'){if(x.t=='heal')x.mg=false;const d=x.t=='poison'?.1*Math.min(x.enh,3):!x.mg&&isAtk(x)?.1:0;if(d)x.ct=+Math.max(Math.min(.3,x.ct),x.ct-d).toFixed(2)}x.c0=x.ct;if(x.chg)x.ct=x.chg[0];else x.ct=acT(p,x);if(p.ons&&x.mp){x.mp=0;x.fr=1}}return x}
const pwI=(id,f)=>SPC[id]?1:+String(id).split('+')[2]>0?1:pwr(f)   // 変身中のボスのカードは、カードの倍率をもう持っている
/* 使ったあとの後始末：続くスペシャルの残り回数を1つ減らす（使った番は数えない） */
const tickS=(p,c)=>{for(const k of ['dop','vhl','tea'])if(p[k]&&--p[k].n<=0)p[k]=0;if(p.ons>0)p.ons--;if(p.sis&&isAtk(c)&&!c.mg)p.sis=0}
function fire(s,p,c,pw){if(p.st.par)misfire(s,p,c);else{useCard(s,p,[s.e],c,pw,false);tickS(p,c);graceT(p)}poisonT(s,p)}
function act(s,p,i,hs){if(s.phase!='battle'||s.e.w>0||p.dead||p.cd>0||p.cast||hs!==p.hs||stop(p))return;const id=p.hand[i];if(!id)return;S0=s;const c=cardP(id,p);if(c.mp>p.mp||lockS(p,c))return;p.fa=0;p.nsh=0
 /* 詠唱：MPを先に払い、詠唱が終わると自動で出る（威力は唱えはじめのMPで決まる） */
 if(c.chg){p.mp-=c.mp;p.hand=[];p.cast={c,pw:pwI(id,s.floor)};p.cd=p.cdm=c.chg[0];p.use={k:(p.use?p.use.k:0)+1,id,v:c.v?Math.round(acV(p,c,1)):0,r:['詠唱中…']};logS(s,`${p.n}は${c.n}の詠唱を始めた`);ev(s,{to:p.id,t:'⏳ 詠唱開始',c:'s'});return}
 p.mp-=c.mp;const mf=p.st.par;fire(s,p,c,pwI(id,s.floor));if(p.dead)return;after(p,c.ct,c);p.mq=c.mg?1:0;if(c.t=='sptf'&&!mf)p.cd=.05;else if(p.ch=='rogue'&&c.c0<=.9&&Math.random()<.2||has(p,'tstop')&&Math.random()<.05||has(p,'zev')&&c.c0<=.9&&Math.random()<.3){p.cd=.05;ev(s,{to:p.id,t:'CT 0！',c:'b'})}}
/* MPの戻り：本編と同じく、魔法やMPを使うカードの番は戻らない（エルフィンとイーヤは半分戻る、オンステージ中は戻る）。シャッフルは戻る。
   アステラは戻りが2倍（CT2秒以上の物理攻撃なら3倍） */
function after(p,ct,c){const x=p.ch=='ast',hf=c&&(c.mg||c.mp>0)&&(p.ch=='mage'||p.ch=='priest'),q=!c||!c.mg&&!(c.mp>0)||c.fr||x&&p.ons>0?1:hf?.5:0;if(q)p.mp=Math.min(p.mm,p.mp+Math.max(1,Math.round(p.mm*q*(BAL.mpBack*(x?2:1)+(has(p,'aster')?.05:0))*mpX(p)*(x&&c&&!c.mg&&isAtk(c)&&c.c0>=2?1.5:1))));p.hand=[];p.cd=p.cdm=Math.max(.05,ct)}
/* シャッフル：続けては使えない。麻痺のあいだも使えない（本編と同じ） */
const canSh=p=>!stop(p)&&!p.st.par&&!p.nsh
function shuffle(s,p,hs){if(s.phase!='battle'||s.e.w>0||p.dead||p.cd>0||p.cast||hs!==p.hs||!canSh(p))return;after(p,1);p.ns=p.nsh=1}
/* 使えるカードが1枚もなければ、自動でパス（3秒。本編の chkPass） */
function passP(s,p){if(p.dead||p.cast||!p.hand.length||s.e.hp<=0||p.hand.some(id=>{const c=cardP(id,p);return c.mp<=p.mp&&!lockS(p,c)}))return;logS(s,`${p.n}は使えるカードがない…行動をパス！（3秒）`);ev(s,{to:p.id,t:'PASS',c:'n'});after(p,3);p.nsh=0}
function bot(s,p,dt){if(p.cd>0||p.cast||p.dead||!p.hand.length||stop(p))return;p.th=(p.th==null?.5+Math.random():p.th)-dt;if(p.th>0)return;p.th=null;/* 麻痺のあいだは不発になるので、CTとMPの軽いカードから出す */if(p.st.par){const L=p.hand.map((id,i)=>[cardP(id,p),i]).filter(([c])=>c.mp<=p.mp&&!lockS(p,c)).sort(([a],[b])=>a.ct+a.mp/p.mm*8-b.ct-b.mp/p.mm*8);if(L.length)act(s,p,L[0][1],p.hs);return}if(BAL.ai&&window.AI&&AI.P)return botAI(s,p);const L=p.hand.map((id,i)=>[cardP(id,p),i]).filter(([c])=>c.mp<=p.mp&&!lockS(p,c));if(!L.length)return shuffle(s,p,p.hs)
 const Q=s.e.q[0].c,sc=c=>c.t=='sptf'?999:c.id=='a17'&&p.ch=='ast'?(acV(p,c,1)>=s.e.hp?99:-2):c.t=='heal'?(p.ch=='ast'?-1:p.hp<p.mx*(Q.t=='grv'?Math.min(1,Q.v/100+.2):.5)?99:-1):c.t=='def'||c.t=='wall'?(Q.t!='grv'&&s.e.q[0].all&&p.b<10?50:1):CCK[c.t]?(held(s.e)?0:8):c.v*c.hits/c.ct;L.sort((a,b)=>sc(b[0])-sc(a[0]));act(s,p,L[0][1],p.hs)}
/* ---- 自動の仲間の戦い方 ---- 本編の自動プレイ（index.html の scoreCard・battleCtx・redrawScore・quota）が学んだ考え方を、マルチの計算（acV・atkV・dmgTo）で使う。
   重みは本編と同じ AI.P と、41階からのキャラごとの AI.hero。本編とちがう所：敵のHPは全員で削る、足止め・攻撃ダウンは全員の得、カードを選ぶ時間（BTH）も時間に数える、スペシャルなし */
const BTH=1
const bP=(ch,f)=>({...AI.P,...(f>40&&AI.hero&&AI.hero[ch]||{})})
const hitX=(p,c)=>{let n=0;if(c.t=='multi'){for(let i=0;i<(c.hits||1);i++)n+=p&&has(p,'valr')?1:MH[c.id]?.[i]??.8;return n}return(c.hits||1)*(c.acc||100)/100}
const regB=p=>Math.max(1,p.mm*((BAL.mpBack*(p.ch=='ast'?2:1)+(has(p,'aster')?.05:0))+(has(p,'mr2')?.1:has(p,'mr1')?.05:0))*mpX(p))
const absB=(p,c,d,eat)=>{const nc=p.ch=='noct',R=has(p,'nocr')?nc?3:2:1;if(c.drain)return nc?(d+eat)*R:d/4*R;return nc&&!c.mg?d/4*R:0}
/* 敵のカード1枚で自分が受けるダメージの見積もり（full＝最悪の場合） */
function foeB(s,p,c,full,dr){const e=s.e;if(c.t=='grv'){const M=p.ch=='ast'?p.mm:p.ch=='priest'?Math.max(p.mx,p.hp):p.mx;return M*c.v/100}
 if(!isAtk(c))return 0;let v=(c.t=='sbk'?e.b:atkV(e,c,c.v||5))*enr(e),n=full?c.hits||1:hitX(null,c);if(p.ch=='val'&&c.mg)v*=.9;if(p.ch=='war'&&p.hp<=p.mx*.25)v*=.7;if(p.ch=='gori')v-=5;if(p.ch=='gra'&&c.pierce)v*=.7
 v=Math.max(0,v-(dr&&p.st.def?p.st.def.v:0));return v*n*(p.st.slp?2:1)*(full?1:(p.ch=='rogue'?.7:p.ch=='far'?1:.95)*1.08)}
/* デッキの強さ（1秒あたり）。cardRate と同じ見方で、CT に選ぶ時間を足す */
function rateB(p,id,f,P){const pw=pwI(id,Math.round(f/10)-1),c=cardP(id,p,pw),ct=Math.max(.6,c.ct)+BTH,ch=p.ch,t=c.t,k=String(id).split('+')[0],foe=8+.75*f;let v
 if(isAtk(c)&&t!='sptf'){const st0=p.st;p.st={};const d=acV(p,t=='sbk'?{...c,sh:p.mx*.2}:c,pw)*hitX(p,c)*(ch=='val'&&!c.mg?1.33:1);p.st=st0;v=(d+absB(p,c,d,0)*P.heal+(ch=='war'&&!c.mg?d*.2:0))/ct;if(ch=='ast'&&!c.mg&&c.c0>=2)v+=1.5;if(t=='multi'&&c.ct>=5)v*=P.slow}
 else if(t=='heal'){v=acV(p,c,pw)*P.heal/ct;if(ch=='gra')v*=.5;if(ch=='ast')v=.3;if(ch=='priest')v*=1.3}
 else if(t=='def'||t=='wall'){v=(acV(p,c,pw)*P.def+(t=='wall'?c.v*pw*.4*3*.55:0))/ct;if(ch=='gra')v*=1.8;if(ch=='val')v*=.4}
 else if(t=='defup')v=c.v*pw*3*.55/ct;else if(t=='ctr')v=3.2*(c.m||1);else if(t=='atkup'||t=='mgup')v=((c.m||1.5)-1)*2*topB(p,f,P)[t=='mgup'?'mg':'ph']*.75/ct
 else if(t=='atkdown')v=(1-(c.m||.6))*foe*.56/ct;else if(t=='sleep')v=.5;else if(CCK[t])v=Math.min(1,pCC(c,t,1)/100)*2*foe*.5/ct;else if(t=='poison')v=(c.pw||2)*4*(ch=='rogue'?2:.6)/ct;else v=2.5
 if(c.mp&&id!='a17'){const need=c.mp/regB(p);v*=ct/(ct+Math.max(0,need-1)*.5)}
 if(P.tune&&(k=='h2'||k=='h3')&&!['mage','priest'].includes(ch))v*=.6;else if(P.tune&&!(ch=='gra'&&t=='def'))v*=AI.tune&&AI.tune[k]||1
 return v}
/* デッキの攻撃のうち、強いほう半分の1枚あたりのダメージ */
let topM={k:''}
function topB(p,f){const D=p.tf?p.tf.d:deckOf(p),k=p.ch+f+p.ac+D+(p.tf?1:0);if(topM.k===k)return topM;const L={mg:[],ph:[]},st0=p.st,b0=p.b;p.st={};p.b=0;for(const id of D){const c=cardP(id,p);if(isAtk(c)&&c.t!='sptf'&&c.t!='sbk')L[c.mg?'mg':'ph'].push(acV(p,c,pwI(id,Math.round(f/10)-1))*hitX(p,c))}p.st=st0;p.b=b0
 const g=a=>{a.sort((x,y)=>y-x);const n=Math.ceil(a.length/2);return n?a.slice(0,n).reduce((x,y)=>x+y,0)/n*Math.min(1,a.length/4):0};return topM={k,mg:g(L.mg),ph:g(L.ph)}}
let decM={k:''}
function ctxB(s,p){const e=s.e,f=FL[s.floor],P=bP(p.ch,f),D=p.tf?p.tf.d:deckOf(p),k=p.ch+f+p.ac+D+p.mx,nL=Math.max(1,live(s).length)
 if(decM.k!==k){const C=D.map(id=>cardP(id,p));decM={k,rate:D.reduce((a,id)=>a+rateB(p,id,f,P),0)/D.length,turn:C.reduce((a,c)=>a+Math.max(.3,c.ct)+BTH,0)/C.length,mp:C.reduce((a,c)=>a+c.mp,0)/C.length,per:(L=>L.length?L.reduce((a,x)=>a+x,0)/L.length:0)(D.map((id,i)=>C[i].mp>0&&isAtk(C[i])&&C[i].id!='a17'?acV(p,C[i],pwI(id,s.floor))*hitX(p,C[i])/C[i].mp:0).filter(x=>x>0))}}
 let dm=0,ct=0,an=0,bl=0;for(const c of e.deck){const v=foeB(s,p,c);dm+=v;ct+=Math.max(.5,c.ct||1)*BAL.bossCT;if(isAtk(c)||c.t=='grv'){an++;bl+=c.pierce||c.t=='grv'?0:c.mg?.5:1}}
 const n=e.deck.length,av={act:dm/n,dps:dm/ct,hit:dm/Math.max(1,an),ct:ct/n},my=Math.max(.5,decM.rate),left=e.hp+e.b,ttk=left/(my*nL),hr=p.ch=='ast'?(p.hp+p.mp)/(p.mx+p.mm):p.ch=='war'?Math.min(1,p.hp/p.mx+.15):Math.min(1,p.hp/p.mx),cz=f>P.czf?(AI.ctn?AI.ctn(e.n):0)*P.cz:0
 const wD=cl(av.dps/my*1.2+.3,.4,3),wH=(1+2.2*(1-hr)**2+(p.hp/Math.max(.5,av.dps)<ttk?.6:0))*(1+cz*.35)
 let mpw=(p.ch=='ast'?wH*.9:(p.ch=='mage'||p.ch=='priest'?.12:p.mp<p.mm*.3?.8:.25)*Math.max(.1,1.2-p.mp/Math.max(1,p.mm)))
 if(P.mpv&&p.ch!='ast'){const T=ttk/decM.turn,sup=p.mp+T*regB(p)*.7,dem=T*decM.mp*1.5;if(dem>sup)mpw=Math.max(mpw,(1-sup/dem)*decM.per*wD*P.mpv)}
 return{P,av,my,ttk,nL,wD:wD*P.kD,wH:wH*P.kH,rate:my*wD*P.kD*P.rate,mpw,block:an?bl/an:1,fut:av.dps*ttk*.8,long:ttk>4||e.fi<(FR(e.n)||[]).length-1||cz>.5,f}}
/* 次に自分が動けるまで（T秒）に受けるダメージ */
function incB(s,p,X,T,sh,full){const e=s.e,h0=stop(e)?held(e):'',np=e.st.par?e.st.par.n:0;let t=Math.max(0,e.ed-e.et)+(h0?e.st[h0].t*(h0=='slp'?.4:1):0),d=0,i=0
 while(t<=T+1e-6&&i<8){const c=i<2?e.q[i]&&e.q[i].c:null,h=i<np?0:c?foeB(s,p,c,full,1):X.av.hit*(full?1.2:.85);let a=0;if(c){if(!c.pierce&&c.t!='grv')a=Math.min(sh,c.mg?h/2:h)}else a=Math.min(sh,h)*X.block;sh-=a;d+=h-a;t+=Math.max(.6,(i==0&&e.q[1]?e.q[1].c.ct||0:X.av.ct/BAL.bossCT)*BAL.bossCT);i++}
 if(p.st.psn)d+=p.st.psn.v;return d}
/* 状態異常が敵を止める秒数の見込み（麻痺は不発になる枚数ぶん）。解けた直後の耐性があるあいだは0 */
const ctlB=(e,k,X)=>e.gr&&e.gr[k]?0:k=='par'?BAL.par*X.av.ct:k=='frz'?BAL.frz:BAL.ctl*.4
function scB(s,p,c,pw,X){const e=s.e,P=X.P,ch=p.ch,t=c.t,hp=p.hp,mx=p.mx,eh=e.hp,T=c.chg?c.chg[0]+c.chg[1]:ch=='rogue'&&c.ct<=.9?c.ct*.8:c.ct,TT=T+BTH;let dealt=0,heal=0,sh=0,x=0
 if(t=='sptf')return 99999
 if(lockS(p,c))return-1e6
 if(SPS.includes(t)){const Q=e.q[0].c,tp=topB(p,X.f),av0=Math.min(eh,tp.ph),raw=isAtk(Q)?foeB(s,p,Q):0,soon=isAtk(Q)&&!held(e)&&e.ed-e.et<=5+BTH
  if(t=='spah')x=p.ah?-1e6:X.wH*mx*c.v/100*Math.min(40,X.ttk)*.35;else if(t=='spph')x=p.phx?-1e6:mx*c.v/100*X.wH*(hp<mx*.7?1:.4);else if(t=='spgr')heal=Math.min(c.v,Math.max(0,mx-hp))
  else if(t=='spas')x=p.ass?-1e6:soon?raw*3*(c.x||1)*X.wD:0;else if(t=='spmnt')x=soon?raw*5*X.wD+Math.min(raw,555)*X.wH:0;else if(t=='spdop')x=p.dop?-1e6:av0*4*3*X.wD;else if(t=='spgmb')x=Math.min(eh,190)*X.wD
  else if(t=='spvrs')x=p.vrs?-1e6:Math.min(eh,av0*Math.min(20,1/Math.pow(1-c.v/100,c.x)-1))*X.wD;else if(t=='spvsh')sh=c.v;else if(t=='spvhl')x=p.vhl?-1e6:mx*c.v/100*14*X.wH;else if(t=='spos')x=p.ons?-1e6:decM.mp*4*decM.per*X.wD*.6
  else if(t=='spsis')x=p.sis?-1e6:Math.min(eh,av0*(c.v-1))*.8*X.wD;else if(t=='sptea')x=p.tea?-1e6:av0*(c.x-1)*4*X.wD;else if(t=='spwmo')x=p.wf?-1e6:av0*1.5*4*X.wD+mx*.3*X.wH;else if(t=='spwdp')x=p.wdp?-1e6:mx*c.v/100*3*X.wH
  else if(t=='spbg')x=p.grail?-1e6:foeB(s,p,Q)*(X.nL*.7+1)*X.wH;else if(t=='spice')x=held(e)||e.gr&&e.gr.frz?-1e5:X.av.dps*c.fz*X.wH*X.nL}
 else if(isAtk(c)){let per=atkV(p,c,acV(p,c,pw));if(e.st.slp)per*=2;const g=e.st.def&&!has(p,'ign')?e.st.def.v*(has(p,'hlf')?c.mg?0:.5:1):0;per=Math.max(0,per-g);const n=hitX(p,c),all=per*n,cap=c.pierce||has(p,'ign')?0:c.mg&&ch!='val'?all/2:all,eat=Math.min(e.b,cap)
  let th=(all-eat)*(1+critP(s,p,c)/100+(has(p,'crt')?.1:0));if(ch=='val'&&!c.mg)th*=1.33;if(!c.mg)th+=lvA(p,'pu',[2,3,5,9,17])*n;const q=c.mg?has(p,'mc2')?.5:has(p,'mc1')?.3:0:has(p,'ch2')?.3:has(p,'ch1')?.15:0;if(q)th*=1/(1-q)
  dealt=Math.min(th,eh);x+=eat*X.wD*.8;if(g>0&&dealt<eh)x+=Math.min(g,topB(p,X.f).ph)*X.wD*.5
  const ab=absB(p,c,dealt,eat);if(ch=='noct'){const full=Math.max(0,mx-hp),room=Math.max(0,mx*2-hp);heal=Math.min(ab,full)+Math.max(0,Math.min(ab,room)-full)*.6;x+=Math.min(ab/4,p.mm-p.mp)*X.mpw}else heal=Math.min(ab,Math.max(0,mx-hp))
  if(t=='spnd')heal=Math.min(dealt,Math.max(0,mx*2-hp))*.8;if(t=='spss')heal-=Math.floor(hp/2);if(c.blk)sh+=c.blk
  if(ch=='war'&&!c.mg&&t!='sbk')sh+=per*.4;if(ch=='mage'&&c.mg){sh+=dealt/5;x+=.3*X.av.ct*X.rate*.5}if(t=='sbk')sh-=p.b*(1-SBK[Math.min(c.enh||0,3)])
  const h2=SPH[c.id];if(h2&&CCK[h2[0]]&&!held(e))x+=h2[1]/100*X.av.dps*ctlB(e,CCK[h2[0]],X)*X.wH*X.nL
  const up=p.st[c.mg?'mg':'up'];if(P.buf&&up&&up.m>1&&dealt<eh)x-=(up.m-1)*topB(p,X.f)[c.mg?'mg':'ph']*.5*X.wD}
 else if(t=='heal'){const v=acV(p,c,pw)*(ch=='gra'?.5:1)+(ch=='gard'?mx*.12:0),full=Math.max(0,mx-hp);heal=Math.min(v,full)+(v>full?(ch=='priest'?Math.min((v-full)/2,mx*2-Math.max(hp,mx)):(v-full)*0)*P.ovh:0);if(ch=='ast')heal=Math.min(heal,1);{const v=acV(p,c,pw)*BAL.share;for(const o of live(s))if(o!==p)x+=Math.min(v*(o.ch=='gra'?.5:1),Math.max(0,o.mx-o.hp))*X.wH}if(ch=='priest'&&v>full+1&&p.hand.some(id=>{const k=cardP(id,p);return k.mg&&isAtk(k)}))x+=X.my*1.5*X.wD;if(p.st.psn)x+=p.st.psn.v*2*.3*X.wH}
 else if(t=='def'||t=='wall'){sh=acV(p,c,pw);if(ch=='val')sh=Math.max(0,sh-p.b);if(t=='wall'&&!p.st.def)x+=Math.min(c.v*pw*.4,Math.max(1,X.av.hit))*3*X.wH;if(ch=='gra')x+=sh/GRA_EDGE*Math.min(12,Math.max(1,X.ttk/TT*.6))*X.wD+mx*.04*X.wH}
 else if(CCK[t]){if(!held(e))x=Math.min(1,(pCC(c,t,1)+(ch=='mage'?5:0))/100)*X.av.dps*ctlB(e,CCK[t],X)*X.wH*X.nL}
 else if(t=='poison')x=Math.min(eh,(ch=='rogue'?1:(c.p||60)/100)*Math.max(1,c.pw||1)*(ch=='rogue'?2:1)*Math.min(20,X.ttk/X.av.ct))*X.wD
 else if(t=='atkdown'){const k=e.q[0].c;if(!e.st.dn&&isAtk(k)&&!s.ps.some(q=>q.grail&&!q.dead))x=(1-(c.m||.6))*atkV(e,k,k.v||0)*(k.hits||1)*enr(e)*.9*X.wH*X.nL;else x=-1}
 else if(t=='defup'){if(!p.st.def)x=Math.min(c.v*pw,Math.max(1,X.av.hit))*3*X.wH}
 else if(t=='atkup'||t=='mgup'){if(!p.st[t=='mgup'?'mg':'up'])x=Math.min(((c.m||1.5)-1)*2*topB(p,X.f)[t=='mgup'?'mg':'ph']*.85,eh*.5)*X.wD}
 else if(t=='ctr'){if(!p.st.ctr)x=X.av.dps*3*3*.7*(c.m||1)*X.wD*(X.long?1:.2)}
 const cur=ch=='val'?0:p.b,val=ch=='val',s0=val?0:Math.max(0,cur+sh);let i0=incB(s,p,X,TT,val?sh+p.b:s0),iM=incB(s,p,X,TT,val?sh+p.b:s0,1)
 if(ch=='ast'){const m=p.mp-c.mp,q=has(p,'aster')?1:.9,F=y=>y*(1-q)+Math.max(0,y*q-m);i0=F(i0);iM=F(iM)}
 const kill=dealt>=eh,af=hp+heal-i0,aM=hp+heal-iM,eff=sh>0?Math.max(0,incB(s,p,X,TT,val?p.b:cur)-incB(s,p,X,TT,val?p.b+sh:cur+sh)):sh,lat=sh>0&&!val?Math.max(0,Math.min(sh-eff,X.fut-cur-eff))*X.block:0
 let v=dealt*X.wD+heal*X.wH+eff*X.wH+lat*X.wH*P.sh+x-c.mp*X.mpw-i0*X.wH*P.inc-T*X.rate
 if(ch=='ast'&&c.mp>0&&!kill){const rs=Math.min(p.mm*.45,Math.max(p.mm*.2,foeB(s,p,e.q[0].c)*.9));v-=Math.max(0,Math.min(c.mp,rs-p.mp+c.mp))*X.wH*2}
 const sv=val&&p.vsv<3||has(p,'soul')||p.tf
 if(kill)v+=1000-T*5;else if(af<=0)v-=sv?1200:5000;else if(aM<=0)v-=3000*(sv?.4:1);else if(af<mx*(ch=='war'?.12:.2))v-=(mx*(ch=='war'?.12:.2)-af)*X.wH*2
 if(val&&(t=='def'||t=='wall')){const q=e.q[0].c;if(!(isAtk(q)&&!q.pierce&&e.ed-e.et<=TT&&!held(e)))v-=300}
 if(c.id=='a17'&&ch=='ast'&&!kill)v=Math.min(v,-320)
 if(kill)return v
 /* グラビティ：盾で防げないので、耐えられるHPまで先に回復する。ワールドエンドの前はMPを残す */
 if(ch!='ast'){const G2=[e.q[0],e.q[1]].map(q=>q&&q.c).filter(q=>q&&q.t=='grv'),g=G2.length?Math.ceil(mx*Math.max(...G2.map(q=>q.v))/100):0,safe=Math.min(mx,g+mx*.2)
  if(g&&hp<safe&&t=='heal'&&heal>0)v+=P.ggv+Math.min(heal,safe-hp)*X.wH
  if(!g&&e.weC>=14&&c.mp>0&&hp>mx*.5&&p.mp-c.mp<p.mm*.4)v-=X.rate*2}
 if(ch=='gra'&&t=='heal'&&hp<mx*.6&&p.mp>p.mm*.6)v+=P.hlr
 return v}
function botAI(s,p){const X=ctxB(s,p);let b=-1,bs=-1e9;p.hand.forEach((id,i)=>{const c=cardP(id,p);if(c.mp>p.mp||lockS(p,c))return;const v=scB(s,p,c,pwI(id,s.floor),X);if(v>bs){bs=v;b=i}})
 /* 引き直し：デッキの全カードを今の場面で採点して、5枚引いたときの一番よい点の見込みと比べる */
 let rd=-1e9;if(canSh(p)&&(incB(s,p,X,1+BTH,p.ch=='val'?0:p.b,1)<p.hp||b<0)){const e=s.e,et=e.et,mp=p.mp,m=new Map(),cap=Math.max(0,bs)+X.rate*3;try{e.et=Math.min(e.ed,et+1+BTH);p.mp=Math.min(p.mm,mp+regB(p));const L=deckOf(p.tf?{deck:p.tf.d}:p).map(id=>{if(!m.has(id)){const c=cardP(id,p);m.set(id,c.mp>p.mp?-3*X.rate:Math.min(cap,scB(s,p,c,pwI(id,s.floor),X)))}return m.get(id)}).sort((x,y)=>y-x),n=L.length,k=Math.min(5,n);let l=1;rd=0;for(let i=0;i<n&&l>1e-6;i++){const q=l*Math.min(1,k/(n-i));rd+=q*L[i];l-=q}}finally{e.et=et;p.mp=mp}
  rd-=X.rate*(1+BTH)+incB(s,p,X,1+BTH,p.ch=='val'?0:p.b)*X.wH*X.P.inc}
 if(b<0||rd>bs+X.rate*.15)return shuffle(s,p,p.hs);act(s,p,b,p.hs)}
/* 倒したあと：役割ごとの目標枚数（quota）に近づくように入れ替え、伸びが大きく手放しにくいカードから強化する */
function quoB(p,f,P){const ch=p.ch,q={heal:P.qh,atkdown:P.qdn,buff:P.qb,def:P.qd};if(ch=='gori')return{def:8};if(ch=='ast'){q.heal=0;q.def=4}if(ch=='noct')q.heal=P.nch;if(ch=='gra')q.def=7
 if(f>30){if(ch=='ast'){q.def=10;q.buff=2;q.atkdown=2}if(ch=='gra'){q.atkdown=1;q.heal=5}if(ch=='val'){q.heal=4;q.buff=2}if(ch=='slime'){q.heal=8;q.atkdown=4;q.buff=0}}return q}
const maxE=id=>{let k=id;while(canE(k))k=up1(k);return k}
function botRwAI(s,p){const f=FL[nextF(s)]||100,P=bP(p.ch,f),q=quoB(p,f,P),D0=deckOf(p),K=new Map(),info=id=>{if(!K.has(id)){const c=cardP(id,p);K.set(id,{c,r:rateB(p,maxE(id),f,P)})}return K.get(id)}
 let ph=0,mg=0;D0.forEach(id=>{const c=info(id).c;if(isAtk(c))c.mg?mg++:ph++});const bt=mg>ph?'mgup':'atkup',role=c=>c.t=='heal'||c.t=='atkdown'?c.t:c.t=='def'||c.t=='wall'?'def':c.t==bt?'buff':''
 const worth=(id,D)=>{const{c,r}=info(id),g=role(c),I=D.map(info),avg=I.reduce((a,x)=>a+x.r,0)/I.length;if(g&&q[g]!=null){const S=I.filter(x=>role(x.c)==g),u=S.length?S.reduce((a,x)=>a+x.r,0)/S.length:r,bt2=S.length>=q[g]&&q[g]>0&&r>Math.min(...S.map(x=>x.r))*P.rep;return avg*(S.length<q[g]||bt2?P.qw:P.qu)*cl(r/Math.max(.01,u),.5,2)}
  return isAtk(c)?r*(I.filter(x=>isAtk(x.c)).length<5?1.3:1):r*(I.filter(x=>x.c.t==c.t).length>=2?.4:1)}
 const cur=D0.map((id,i)=>({id,i})),rw=p.rw.map((id,i)=>({id,i})),take=[],drop=[]
 for(let n=0;n<10&&rw.length;n++){const ids=cur.map(x=>x.id);let w=null,wv=1e9;cur.forEach((x,j)=>{if(x.nw)return;const v=worth(x.id,ids.filter((_,k)=>k!=j));if(v<wv){wv=v;w=j}});if(w==null)break;const rest=ids.filter((_,k)=>k!=w);let b=null,bv=-1;rw.forEach((x,j)=>{const v=worth(x.id,rest);if(v>bv){bv=v;b=j}});if(!(bv>wv*1.08))break;drop.push(cur[w].i);take.push(rw[b].i);cur.splice(w,1);cur.push({...rw.splice(b,1)[0],nw:1})}
 const enh=[];for(let n=0;n<BAL.enh;n++){const N=mkDeck(p,take,drop,enh);if(!N)break;const W=N.map((id,i)=>worth(id,N.filter((_,j)=>j!=i))),so=[...W].sort((a,b)=>a-b);let b=-1,bv=-1;N.forEach((id,i)=>{if(!canE(id))return;const c=info(id).c,pc=so.indexOf(W[i])/(N.length-1);let k=.35+pc*.9;if(['def','wall','heal'].includes(c.t)||CCK[c.t])k+=.25;if(c.t==bt)k=(k+.6)*1.8;const v=Math.max(.05,rateB(p,up1(id),f,P)-rateB(p,id,f,P))*k;if(v>bv){bv=v;b=i}});if(b<0)break;enh.push(b)}
 doneRw(s,p,{f:s.floor,sp:BSP[p.ch]||(SPOOL[p.ch]||[])[0],take,drop,enh,...botA(s,p,D0.map(g=>cardP(g)))})}
function decay(s,o,dt){for(const k in o.st){const x=o.st[k];if(x&&x.t!=null&&(x.t-=dt)<=0){o.st[k]=null;if(k in CCN)graceS(s,o,k)}}}
/* 形態変化：HPは本編のその形態の分×人数。状態・バフは消え、毒は半分だけ残る。盾は残る */
function formE(s){const e=s.e,F=FR(e.n),p=e.st.psn;e.chg=0;e.fi++;e.mx=Math.max(1,Math.round((BFX[e.n]?BFX[e.n][e.fi]:Math.round(bossTotHP(FL[e.i],0,1)*FHM(e.n,e.fi,F.length)))*BAL.bossHP(s.ps.filter(p=>!p.off).length,e.i)));e.hp=e.mx;e.mm=e.mp=Math.round(e.mp0*(1+.3*e.fi));e.st={};if(p&&Math.floor(p.v/2)>0){const v=Math.floor(p.v/2),by={};let l=v,w=p.v;for(const k in p.by){/* 持ち分は整数で分け、合計は v のまま */const x=w>0?Math.round(p.by[k]*l/w):0;w-=p.by[k];l-=x;if(x>0)by[k]=x}e.st.psn={v,by}}
 e.sl=e.ls||0;e.pct=0;e.q=[];next(s);e.ed+=1.5;logS(s,`${e.n}は${FN[e.fi]}へ変貌した！`)}
/* 敵の番のはじめ：ゴーレムは盾+1、炎竜はHP半分未満で一度だけ5回、最大HPの5%を回復 */
function turnE(s){const e=s.e;e.k++;if(e.n=='ゴーレム')e.b++;if(e.n=='炎竜'){if(!e.rg&&e.hp<e.mx/2){e.rg=1;e.rgn=5}if(e.rgn>0){e.rgn--;healE(s,e.mx*.05,'再生 ')}}}
/* 迷宮の主の最終形態だけ、長い変身（stage/lordform.js。合計5.8秒、2.9秒で替わる） */
const LF0=e=>e.i==9&&e.fi==1
function step(s,dt){if(s.phase!='battle')return;S0=s;const e=s.e;if(e.w>0){e.w=Math.max(0,e.w-dt);if(e.chg&&e.w<=(LF0(e)?2.9:1.15))formE(s);return}s.t+=dt
 for(const p of s.ps){if(p.dead||p.off)continue;decay(s,p,dt);if(!stop(p)&&p.cd>0){p.cd=Math.max(0,p.cd-dt);if(!p.cd&&p.cast){const q=p.cast;p.cast=0;S0=s;fire(s,p,q.c,q.pw);p.mq=1;after(p,Math.max(.05,q.c.chg[1]),q.c);if(e.hp<=0)break}else if(!p.cd){deal(p,s);/* シャッフルのあとは自分の番の始まりに数えない（本編と同じ） */if(p.ns)p.ns=0;else{turnP(s,p);ctrTurn(s,p,false)}passP(s,p);if(e.hp<=0)break}}if(p.ass&&(p.ass.n-=dt)<=0)p.ass=0;if(p.ah){p.ah.k+=dt;if(p.ah.k>=1){p.ah.k-=1;healP(s,p,Math.max(1,Math.round(p.mx*p.ah.v/100)))}if((p.ah.n-=dt)<=0)p.ah=0}if(p.ch=='far'&&!p.fen&&e.bt>=30){p.fen=1;ev(s,{to:p.id,t:'激昂！',c:'s'});logS(s,`${p.n}が激昂した！`)}if(p.fa>0&&p.hand.length&&(p.fa-=dt)<=0){const L=p.hand.map((id,i)=>i).filter(i=>{const c=cardP(p.hand[i],p);return c.mp<=p.mp&&!lockS(p,c)});if(L.length&&!stop(p)){logS(s,`${p.n}はうっかりカードを使った！`);act(s,p,pickR(L),p.hs)}}if(p.bot)bot(s,p,dt)}
 e.bt+=dt;if(!e.enr&&e.hp>0&&e.bt>=BAL.enrAt){e.enr=1;logS(s,`${e.n}は激昂した！`);ev(s,{to:'e',t:'激昂！ 攻撃が増していく',c:'en',en:1})}
 decay(s,e,dt)
 if(e.hp>0&&!stop(e)){
  e.et+=dt;if(e.et>=e.ed){const a=e.q[0],c=a.c;const par=e.st.par,WE=c.we&&!par&&!live(s).some(p=>p.grail);/* ワールドエンド：先に演出（星が砕けるまで3.6秒、みんな止まる）、そのあと効果 */if(WE&&!e.wq){e.wq=1;e.w=3.6;ev(s,{fx:c.id,by:'e',to:live(s).map(o=>o.id),all:1});return}e.wq=0;if(!par)ctrTurn(s,e,true);if(e.hp>0&&live(s).length){turnE(s);e.ls=c.n=='影縫い'?1:0;e.mp=Math.max(0,e.mp-(c.mp||0));{const g=live(s).find(p=>p.grail);if(par)misfire(s,e,c);else{if(g)eatG(s,g,c);else useCard(s,e,live(s),c,1,true,WE);graceT(e)}poisonT(s,e)}}for(const p of s.ps)if(p.tfl>0)p.tfl--;if(e.hp>0)next(s)}}
 if(e.hp<=0&&live(s).length&&FR(e.n)&&e.fi<FR(e.n).length-1){e.chg=1;e.w=LF0(e)?5.8:2.3;for(const k of ['frz','par'])if(e.st[k])graceS(s,e,k);e.st.frz=e.st.par=e.st.slp=null;ev(s,{to:'e',fm:1});return}
 if(e.hp<=0&&live(s).length){s.phase=s.floor>=FL.length-1?'win':'clear';s.ps.forEach(p=>{p.hand=[];p.ready=!!p.bot;winP(s,p)});logS(s,`${e.n}を倒した！`);if(s.phase=='clear')giveRw(s)}
 else if(!live(s).length){s.phase='over';s.ps.forEach(p=>{p.ready=!!p.bot});logS(s,'全滅した……')}}
const allReady=s=>s.ps.filter(p=>!p.off).every(p=>p.ready||p.host)
function hostMsg(m){const s=S,p=s.ps.find(x=>x.id==m.id);if(p){p.on=Date.now();if(p.off&&!p.gone&&m.k!='leave'&&m.k!='bye'){p.off=false;logS(s,`${p.n}が戻ってきた`);push()}}
 if(m.k=='bye'){if(p&&!p.off&&s.phase!='lobby'){p.off=true;logS(s,`${p.n}の接続が切れた`);push()}else if(p&&s.phase=='lobby'){s.ps=s.ps.filter(x=>x!==p);push()}return}
 if(m.k=='join'){if(!/^\w{1,24}$/.test(m.id))return;if(p){if(p.gone)return bus.send({k:'no',to:m.id,code:s.code,t:'この冒険からは抜けています'});p.off=false;return push()}if(s.phase!='lobby')return bus.send({k:'no',to:m.id,code:s.code,t:'もう冒険が始まっています'});if(s.ps.length>=BAL.max)return bus.send({k:'no',to:m.id,code:s.code,t:'部屋がいっぱいです'});s.ps.push(mkP(m));se('doorbell');return push()}
 if(!p)return
 if(m.k=='ready'){if(s.phase=='lobby')p.ready=!!m.v}
 else if(m.k=='rw')doneRw(s,p,m)
 else if(m.k=='ch'){if(s.phase=='lobby'&&CH[m.ch]){p.ch=m.ch;p.ready=false;if(Array.isArray(m.pl))p.pl=m.pl.slice(0,200);p.al=okAl(m.al)}}
 else if(m.k=='play')act(s,p,m.i,m.hs)
 else if(m.k=='shuf')shuffle(s,p,m.hs)
 else if(m.k=='leave'){if(s.phase=='lobby')s.ps=s.ps.filter(x=>x!==p);else{p.off=p.gone=true;p.dead=true;p.hand=[];logS(s,`${p.n}が抜けた`)}}
 else return
 push()}
const pub=()=>{const o={...S};if(o.e){o.e={...o.e,deck:0}}o.ps=S.ps.map(p=>({...p,pl:0,tf:p.tf&&{i:p.tf.i},al:p.al&&{...p.al,L:[]}}));return o}
function push(){sent=Date.now();bus.send({k:'s',code:S.code,s:pub()});draw()}

/* ---- 受け取り ---- */
function onMsg(m){if(!m||!m.k)return
 if(m.k=='find'){if(host&&S&&S.phase=='lobby')bus.send({k:'room',code:S.code,n:S.ps[0].n,c:S.ps.length})}
 else if(m.k=='room'){if(V=='top'){rooms[m.code]={...m,t:Date.now()};drawRooms()}}
 else if(host){if(S&&m.code==S.code)hostMsg(m)}
 else if(m.k=='wait'&&S&&m.code==S.code&&V=='room')lostR()
 else if(m.code&&S&&m.code==S.code||V=='join'&&m.code==want){
  if(m.k=='s'){if(!m.s.ps.some(p=>p.id==ME.id)){if(V=='room')top('部屋から外れました。もう一度入ってください');return}V='room';S=m.s;lastS=Date.now();joining=0;if(lostT){lostT=0;root().querySelector('.mlost')?.remove()}sv.put();draw()}
  else if(m.k=='no'&&m.to==ME.id){top(m.t)}
  else if(m.k=='end')top('部屋が閉じられました')}}
let want='',joining=0,lostT=0,lostN=0
function lostR(){if(host||V!='room'||!S)return;if(!lostT){lostT=Date.now();lostN=0;if(S.phase=='lobby')return top('部屋との接続が切れました');draw()}}
function retryR(now){const ov=root().querySelector('.mlost');if(!ov){const d=document.createElement('div');d.className='mlost';d.innerHTML=`<b>部屋につなぎ直しています<i class=mwait><i></i><i></i><i></i></i></b><p>部屋主が戻ると、続きから遊べます</p>${B1('部屋を出る','leave(1)')}`;root().appendChild(d)}
 if(now-lostT>180000){sv.del();return top('部屋につなぎ直せませんでした')}
 if(now<lostN||joining)return;lostN=now+4000;want=S.code;bus.send(joinM());joining=1;net.join(S.code,1).catch(()=>{}).then(()=>{joining=0;lostN=Date.now()+2500})}
const tell=o=>{o.id=ME.id;o.code=S?S.code:want;if(host)hostMsg(o);else bus.send(o)}
function loop(){const now=Date.now(),gap=now-lastTick,dt=Math.min(5,gap/1000);lastTick=now
 /* 画面を閉じていた・裏に回していたあいだは、相手の連絡を受け取れていないだけなので、切れたとみなさない */
 if(gap>3000){lastS=now;if(host&&S)for(const p of S.ps)p.on=now}
 if(V=='top'){if(now-sent>1000){sent=now;bus.send({k:'find'});for(const k in rooms)if(now-rooms[k].t>4000)delete rooms[k];drawRooms()}return}
 if(V=='join'){if(now-lastS>1200&&!joining){joining=1;const c=want;net.join(c).then(ok=>{if(!ok&&V=='join'&&want==c)top('部屋が見つかりませんでした')}).catch(()=>{if(V=='join'&&want==c)top('通信できませんでした')})}return}
 if(!S)return
 if(host){net.tick();const ph=S.phase;for(let r=dt;r>0;r-=.05)step(S,Math.min(.05,r));if(ph=='clear')clr(S,dt)
  for(const p of S.ps)if(!p.host&&!p.bot&&!p.off&&now-p.on>BAL.lost){if(S.phase=='lobby')S.ps=S.ps.filter(x=>x!==p);else{p.off=true;logS(S,`${p.n}の接続が切れた`)}}
  if(now-sent>=120||ph!=S.phase)push();else upd();if(S)sv.put(ph!=S.phase)}
 else{if(now-sent>2000){sent=now;tell({k:'ping'})}if(now-lastS>BAL.lost)lostR();if(!S)return;if(lostT)return retryR(now);upd()}}

/* ---- BGM ---- 準備と報酬は道の曲、戦闘はその階のボスの曲、倒したらファンファーレ（終わると道の曲）、負けたら結果の曲 */
const WD=()=>'woods'+['','2','3','4','5'][Math.floor(cl(S.floor,0,9)/2)]
function bgm(k){const next=k===0||!S||S.phase=='lobby'?null:k||(S.phase=='battle'?bkZ('boss'+(S.floor+1),S.e&&S.e.fi||0):S.phase=='over'?'result':S.pre?WD():null);if(k===undefined&&next===null&&S&&S.phase!='lobby')return;if((window.MLT_BGM||null)===next)return;window.MLT_BGM=next;window.MLT_NEXT=next=='victory'?S.phase=='win'?'none':WD():null;try{syncBGM()}catch(e){}}
/* ---- 画面 ---- */
const root=()=>{let o=document.getElementById('mlt');if(!o){o=document.createElement('div');o.id='mlt';o.setAttribute('translate','no');o.className='mfx';document.body.appendChild(o)}return o}
let sig=''
const MK={'close()':'✕','leave()':'↩','leave0()':'↩','make()':'⚑','code()':'➤','ready()':'✔','go()':'⚔','rS(1)':'➤','rS(-1)':'↩','rS(0)':'↩','rS(-2)':'↩','resume()':'⚔','leave(1)':'↩','rU()':'↶','rOk()':'✔','back()':'↩','bot()':'＋'}
const B1=(t,f,c)=>`<button type=button class="sbtn ${c||''}" data-sb="${c=='go'?'go':'back'}" style="--sb-mark:'${c=='go'&&/^rS/.test(f)?'➤':MK[f]||'◆'}'" onclick="MULTI.${f}"><span class=sb-icon></span><span class=sb-label>${t}</span></button>`
const WAIT='<p class=mwait>全員の準備を待っています<i></i><i></i><i></i></p>'
const gg=(k,c)=>`<div class="gg gg-${k} w ${c||''}"><div class=ggb><div class=ggt></div><div class=ggf></div><div class=ggg></div>${k=='hp'?'<i class="shtop msb" hidden></i>':''}</div><div class=ggr></div><div class=ggl></div></div>`
/* ゲージ：減り方は本編と同じ（当たった瞬間に砕けて散り、減った分が白く残ってから縮む）。steps＝この変化で受けた1発ごとのダメージと、当たる時刻 */
const setG=(b,v,m,sep,sh,st,side)=>{if(!b)return;const k=b.classList.contains('gg-mp')?'mp':'hp',paint=(v,sh)=>{const q=b.querySelector('.msb');if(q){q.hidden=!(sh>0);q.style.width=cl(sh/m*100,3,100)+"%"}b.style.setProperty('--p',cl(m?v/m*100:0,0,100)+'%');const l=b.lastElementChild,t=v+sep+m;if(l.textContent!==t)l.textContent=t};b.classList.toggle('gfx',!!(window.Stage&&Stage.enabled()))
 window.GaugeFX&&m>0?GaugeFX.drive(b.querySelector('.ggb'),{hp:v,max:m,guard:sh||0},{kind:k,side:side||'p',steps:st,host:root().querySelector('.mbt')||document.body,paint}):paint(v,sh||0)}
const stepsOf=()=>{const o={},t=window.Stage?Stage.now():0;for(const x of S.ev)if(x.i>seen){const d=/(\d+)$/.exec(x.t||'');const L=o[x.to]=o[x.to]||[];if((x.c=='d'||x.c=='p')&&d)L.push({loss:+d[1],at:t+(x.w||0)});else if(x.w&&x.c=='b'&&!L.length)L.push({loss:0,at:t+x.w})}return o}
/* ボスの顔が、カードや立ち絵に隠れないようにずらす（本編の faceFix と同じ計算） */
const fcC={};function bFit(o){const b=o.querySelector('.mboss'),I=b&&b.querySelector('img'),P=o.querySelector('.mstd');if(!I||!window.faceBest||!I.naturalWidth||P&&!P.naturalWidth||!o.querySelector('.mqc'))return;const k=[I.src,P?P.src:'',innerWidth,innerHeight,I.offsetWidth,I.offsetHeight,S.ps.length].join('|');if(b.__k===k)return;b.__k=k;
 const set=v=>{I.style.setProperty('--fx',v[0]+'px');I.style.setProperty('--fy',v[1]+'px')};if(!fcC[k]){set([0,0]);fcC[k]=window.faceBest(I,P,['.mbn','.mbig','.mlog','.mq','.mpl','.atg','.mcards','.mshw'].map(q=>'#mlt '+q))}set(fcC[k])}
const pips=(n,cur)=>`<div class=mpips>${FL.map((_,i)=>`<i class="${i<cur?'ok':i==cur?'now':''}"></i>`).join('')}</div>`
function top(t){const L=S&&!host?0:1;if(host&&S&&L)bus.send({k:'end',code:S.code});net.stop();V='top';S=null;host=false;sig='';lostT=0;rooms={};bgm();msg=t||'';sent=0
 root().innerHTML=`<div class="mw mtop"><img class=mbgi id=mltB src="images/bg/sel_${ME.ch}.jpg" alt=""><header><div class=mttl><small>協力ダンジョン　試作</small><h2>マルチダンジョン</h2><p>10階すべてがボス。仲間とHPを削りきれ。</p></div>${B1('閉じる','close()')}</header>${msg?`<p class=merr>${eh(msg)}</p>`:''}
 <div class=mcolr><section class=mp><h3>名前</h3><input id=mltN maxlength=12 value="${eh(ME.n)}" placeholder=プレイヤー oninput="MULTI.name(this.value)"></section>
 ${(v=>v?`<section class="mp mback"><h3>途中の冒険</h3><p>${v.f+1}階　${BOSS[v.f][0]}　<small>部屋 ${eh(v.code)}</small></p>${v.cl?'':(l=>`<p class=mcr>画面が途中で落ちたようです${l&&Math.abs(v.t-l.t)<6e4?`<small>記録：${l.f}階　${eh(l.n)}のあと　絵${l.k}枚</small>`:''}</p>`)(sv.last())}${B1('冒険に戻る','resume()','go')}</section>`:'')(sv.get())}<section class=mp><h3>部屋を立てる</h3>${B1('部屋を立てる','make()','go')}</section>
 <section class=mp><h3>部屋に入る</h3><div class=mcode><input id=mltC inputmode=numeric maxlength=4 placeholder=部屋番号>${B1('入る','code()')}</div><div id=mltR></div></section></div>
 <div class=mchs>${chs()}</div></div>`;drawRooms()}
const chs=()=>Object.keys(CH).filter(k=>CH[k].fc).map(k=>`<button type=button class="mch${ME.ch==k?' on':''}" onclick="MULTI.ch('${k}')" aria-label="${CH[k].n}"><img src="${fc(k)}" alt=""><small>${CH[k].n}</small></button>`).join('')
function drawRooms(){const o=document.getElementById('mltR');if(!o)return;const L=Object.values(rooms),h=L.length?L.map(r=>`<button type=button class="mroom" onclick="MULTI.join('${eh(r.code)}')"><b>${eh(r.n)}の部屋</b><span>${eh(r.code)}</span><em>${+r.c}/${BAL.max}人</em></button>`).join(''):'<p class=mdim>部屋主に部屋番号を聞いて入れてください</p>';if(o.__h!==h)o.innerHTML=o.__h=h}
const mine=()=>S.ps.find(p=>p.id==ME.id)
function lobbyH(){const me=mine()||{},n=S.ps.length
 return `<div class="mw mlob"><img class=mbgi src="images/bg/${BG[S.from||0]}.jpg" alt=""><header><div class=mroomno><small>部屋番号</small><b>${eh(S.code)}</b></div><p class=mnote>${host?net.st||'':'部屋主が出発するのを待っています'}</p>${B1('部屋を出る','leave()')}</header><div class=mslots>${Array.from({length:BAL.max},(_,i)=>{const p=S.ps[i];return p?`<div class="mslot${p.ready||p.host?' rd':''}${p.id==ME.id?' me':''}"><img src="images/bg/sel_${p.ch}.jpg" style="object-position:${SX[p.ch]||50}% 50%" alt=""><span class=mnum>${i+1}</span><div class=mcap><small>${CH[p.ch].n}</small><b>${eh(p.n)}</b><em>${p.host?'👑 部屋主':p.ready?'✔ 準備完了':'準備中…'}</em></div>${host&&p.bot?`<button type=button class=mx aria-label=外す onclick="MULTI.kick('${p.id}')">✕</button>`:''}</div>`:`<div class="mslot no"><i class=mgem></i><span>空き</span>${host?B1('練習用の仲間','bot()'):''}</div>`}).join('')}</div>
 <div class=mchs>${chs()}</div><footer>${host?`<label class=mfrom><span>始める階</span><select onchange="MULTI.from(this.value)">${FL.map((f,i)=>`<option value=${i} ${i==(S.from||0)?'selected':''}>${i+1}階　${BOSS[i][0]}</option>`).join('')}</select></label>${allReady(S)?B1('出発する','go()','go'):WAIT}`:B1(me.ready?'準備をやめる':'準備完了','ready()',me.ready?'':'go')}</footer></div>`}
const pan=p=>`<div class=mrow><div class="mpl${p.id==ME.id?' me':''}" data-p="${p.id}"><img class=mpb src="images/bg/sel_${p.ch}.jpg" style="object-position:${SX[p.ch]||50}% 25%" alt=""><div class=mf><img src="${fc(p.ch)}" alt=""><div class=mfs></div></div><div class=mi><b>${eh(p.n)}</b>${gg('hp')}${gg('mp')}<div class=mst><div class=msl></div><span class=mdg></span></div></div><strong class=mko>戦闘不能</strong></div><div class=muse></div><div class=mail></div></div>`
/* 自分は本編と同じ：左下に立ち絵と名前・HP・MP */
const panM=p=>`<div class="mrow mme"><img class=mstd alt=""><div class="mpl me" data-p="${p.id}"><div class=mf><img alt=""><div class=mfs></div></div><div class=mst><div class=msl></div><span class=mdg></span></div><b class=mnm>${eh(p.n)}<i>Lv${p.lv||1}</i></b>${gg('hp')}${gg('mp')}<strong class=mko>戦闘不能</strong></div><div class=muse></div><div class=mail></div></div>`
function battleH(){const b=BOSS[S.floor],ot=S.ps.filter(p=>p.id!=ME.id)
 return `<div class="mbt v2 o${ot.length}"><img class=mbgi src="images/bg/${BG[S.floor]}.jpg" alt=""><div class=mhead><div class=mbn><span>${S.floor+1}<small>階</small></span><b>${b[0]}</b>${pips(10,S.floor)}</div>${gg('hp','mbig')}<div class=mact><span class=menr hidden><img src="images/icons/enrage.png" alt=""><b>激昂</b><i></i></span><span class=mnx></span></div></div>
 <div class=mboss>${em(b[1])}<div class=mbp data-p=e><div class=mst></div></div></div><div class=mlog></div>${panM(mine()||S.ps[0])}<div class=mteam>${ot.map(pan).join('')}</div>
 <div class=mq></div><div class=atg><div class=tgl></div><span class=tgt>▲ 先に動く</span><div class="tm mtp"><span><img class=tmf alt=""></span><small></small></div><div class="tm mtg" hidden><span><img class=tmf alt=""></span><small></small></div><div class="tm e mte"><span>${emF(b[1])}</span><small></small></div><div class=mtd><b></b></div></div>
 <div class=mhand><div class=mcd><span></span></div><div class=mcards></div></div><div class=mshw></div><div class=mend></div></div>`}
let RW={}
const spList=p=>p.ch=='slime'?[spOf(S,p)]:SPOOL[p.ch]
const RWN=()=>[S.code,S.run,S.floor,S.pre].join(':')
/* 倒したあとの画面：上に全員の様子、中に報酬・デッキ、下にボタン */
const clrH=()=>`<div class=mrw><header><div>${S.pre?`<small class=mrk>${S.floor+1}階　${BOSS[S.floor][0]}に挑む前に</small><h2>出発の準備</h2>`:`<small class=mrk>${BOSS[S.floor][0]}を倒した</small><h2>${S.floor+1}階 クリア！</h2>`}</div><p class=mpw>デッキ全カードの威力　${S.pre?'':`<s>×${pwr(S.floor)}</s> → `}<b>×${pwr(nextF(S))}</b></p>${(p=>{const id=p&&!S.pre&&spOf(S,p),l=id?spL(S,p):0;return!id?'':p.ch=='slime'?`<p class=mpw>変身　<b>${eh(CARDS[id].n)}</b></p>`:p.ch=='gori'||l==spL({...S,phase:'battle'},p)?`<p class=mpw>${eh(SPC[id].n)}　<b>${l?'+'+l:''}</b></p>`:`<p class="mpw mup">${eh(SPC[id].n)}　<s>+${l-1}</s> → <b>+${l}</b></p>`})(mine())}<div class=mrs></div></header><div class=mrb></div><footer></footer></div>`
const rwC=(id,i,f,c,tag,off)=>{const m=mk(id,1),q=pwr(nextF(S));m.fm=m.v?q:0;return`<div class="mrc ${c}">${cardH(m,m.v?Math.round(m.v*q):m.v,off?'':`MULTI.${f}(${i})`)}${tag?`<em>${tag}</em>`:''}</div>`}
const byId=D=>D.map((id,i)=>[id,i]).sort((a,b)=>{const o=x=>Object.keys(CARDS).indexOf(enhB(x[0]));return o(a)-o(b)||a[1]-b[1]})
/* アクセサリーを選ぶ画面 */
const acT1=(id,c,oc,tag)=>{const A=ACC[id];return`<button type=button class="mac ${c}" ${oc?`onclick="MULTI.${oc}"`:'disabled'}><i>${A.e}</i><span><small>${KN[A.k]}</small><b>${eh(A.n)}</b><em>${eh(A.d)}</em></span>${tag?`<u>${tag}</u>`:''}</button>`}
function acD(me){const O=me.ax||[],A=RW.acc,one=(id,i)=>acT1(id,A.includes(i)?'on':'',`rA(${i})`,A.includes(i)?'選んだ':'')
 if(S.pre){const g=k=>O.map((id,i)=>[id,i]).filter(x=>ACC[x[0]].k==k),n=['r','n'].filter(k=>g(k).length&&!g(k).some(x=>A.includes(x[1])));return[['r','n'].map(k=>`<h3>${KN[k]}　<small>1つ選んで装備する</small></h3><div class="macs two">${g(k).map(x=>one(...x)).join('')}</div>`).join(''),`<p>${n.length?n.map(k=>KN[k]).join('と')+'を選んでください':'この2つを装備します'}</p>${B1('スペシャルに戻る','rS(-2)')}${n.length?'':B1('強化へ進む','rS(1)','go')}`]}
 const id=O[A[0]],ok=!id||RW.at>=0,L=[0,1,2,3].filter(i=>slotA(me,i%2?'n':'r').includes(i));return[`<h3>アクセサリー　<small>1つ選んで受け取る（受け取らなくてもよい）</small></h3><div class=macs>${O.map(one).join('')||'<p>受け取れるアクセサリーがありません</p>'}</div><h3>今の装備　<small>${id?'付ける場所を選べます。前の装備は外れます':''}</small></h3><div class="macs two">${L.map(i=>{const c=me.ac[i],t=id&&canA(me,id,i),on=id&&RW.at==i;return`<div class="macw"><h4>${SLN[i]}</h4>${on?acT1(id,'on',`rB(${i})`,c?eh(ACC[c].n)+' と交換':'ここに付ける'):c?acT1(c,id?t?'pick':'dim':'',t?`rB(${i})`:''):`<button type=button class="mac no ${t?'pick':id?'dim':''}" ${t?`onclick="MULTI.rB(${i})"`:'disabled'}><span><em>空き</em></span></button>`}</div>`}).join('')}</div>`,`<p>${!id?'アクセサリーは受け取りません':ok?'':'付ける場所を選んでください'}</p>${ok?B1('カード選びへ進む','rS(0)','go'):''}`]}
function rwDraw(top){const o=root(),bd=o.querySelector('.mrb'),me=mine();if(!bd||!me)return;if(RW.k!=RWN())RW={k:RWN(),step:S.pre?-2:-1,sp:S.pre?null:me.sp,acc:[],at:-1,take:[],drop:[],enh:[],rd:[]}
 put(o.querySelector('.mrs'),S.ps.map(p=>`<span class="${p.off?'off':p.ready?'ok':''}"><img src="${fc(p.ch,p.dead)}" alt=""><i><b>${eh(p.n)}</b><small>${S.pre?CH[p.ch].n:'⚔ '+p.dmg}${p.dead?'　次の階でHP半分で復活':''}</small></i><em>${p.off?p.gone?'退出':'通信切れ':p.ready?'✔ 準備完了':'選択中…'}</em></span>`).join(''))
 S.ps.forEach((p,i)=>{if(!p.ready||p.off||RW.rd.includes(p.id))return;RW.rd.push(p.id);o.querySelectorAll('.mrs span')[i]?.classList.add('nw');se('item')})
 const ft=o.querySelector('.mrw footer'),y=bd.scrollTop;if(me.ready||!me.rw){const all=S.ps.every(p=>p.off||p.ready);put(bd,`<div class=mrd><h3>${all?'全員 準備完了！':'準備完了'}</h3><p>${all?S.pre?`${S.floor+1}階の戦いが始まります`:`${S.floor+2}階へ進みます`:'仲間の準備を待っています'}</p></div>`);put(ft,B1('部屋を出る','leave()'));return}
 const T=RW.take,X=RW.drop,D0=deckOf(me),key=JSON.stringify([RW.k,RW.step,RW.sp,T,X,RW.enh,RW.acc,RW.at]);if(bd.__k===key&&!top)return;bd.__k=key;let h,f /* cardH は毎回ちがう番号（data-z）を付けるので、選んだ内容で比べる */
 if(RW.step==-2){const L=spList(me),sl=me.ch=='slime',D=l=>L.map((id,i)=>{const m=sl?mk(id,1):mkS(id,me,l);return`<div class="mrc msp ${RW.sp==id||sl?'on':''}">${cardH(m,m.v,sl?'':`MULTI.rP(${i})`)}${RW.sp==id||sl?'<em>選んだ</em>':''}<p><b>${eh(m.n)}</b>${spTx(id,me,l)}</p></div>`}).join('')
  h=`<h3>スペシャル　<small>${sl?'進むほど、強いボスに変身できるようになる':me.ch=='gori'?'1枚選ぶ（ゴライナウォのスペシャルは強化されない）':'1枚選ぶ。階を進むごとに +1 強化される（最大 +5）'}</small></h3><div class=msps>${D(spL(S,me))}</div>`;f=`<p>${RW.sp||sl?'このスペシャルで出発します':'スペシャルを選んでください'}</p>${RW.sp||sl?B1('アクセ選びへ進む','rS(-1)','go'):''}`}
 else if(RW.step<0)[h,f]=acD(me)
 else if(!RW.step){const n=T.length-X.length;h=`<h3>報酬　<small>受け取るカードを選ぶ（何枚でも、0枚でもよい）</small></h3><div class=mrg>${me.rw.map((id,i)=>rwC(id,i,'rT',T.includes(i)?'on':'',T.includes(i)?'受け取る':'')).join('')}</div><h3>今のデッキ　<small>${T.length?`受け取る枚数と同じだけ、いらないカードを選ぶ（${X.length} / ${T.length}）`:'受け取るカードを選ぶと、手放すカードを選べます'}</small></h3><div class=mrg>${byId(D0).map(([id,i])=>rwC(id,i,'rD',X.includes(i)?'bye':!T.length?'dim':'',X.includes(i)?'手放す':'',!n&&!X.includes(i))).join('')}</div>`
  f=`<p>${n?`あと${n}枚、手放すカードを選んでください`:T.length?`${T.length}枚を入れ替えます`:'カードは受け取りません'}</p>${B1('アクセに戻る','rS(-1)')}${n?'':B1('強化へ進む','rS(1)','go')}`}
 else{const D=mkDeck(me,T,X,RW.enh)||D0,n=BAL.enh-RW.enh.length,e=D.some(canE);h=`<h3>カード強化　<small>強化するカードを選ぶ（同じカードも★3まで続けて選べます）</small></h3><div class=mrg>${byId(D).map(([id,i])=>{const u=RW.enh.filter(x=>x==i).length;return rwC(id,i,'rE',canE(id)?u?'on':n?'':'dim':'dim'+(u?' on':''),canE(id)?u?'+'+u:'':u?`+${u} MAX`:'MAX',!n||!canE(id))}).join('')}</div>`
  f=`<p>${n&&e?`あと <b>${n}</b> 回 強化できます`:'強化が終わりました'}</p>${S.pre?B1('アクセに戻る','rS(-1)'):B1('カード選びに戻る','rS(0)')}${RW.enh.length?B1('1つ戻す','rU()'):''}${n&&e?'':B1('準備完了','rOk()','go')}`}
 try{hideCP()}catch(e){}put(bd,h);bd.scrollTop=top?0:y;put(ft,f)}
/* スペシャルの説明：本編のカードの説明と同じ文 */
function spTx(id,p,l){const g=G,b=B;try{const m=/^tf/.test(id)?mk(id,1):mkS(id,p,l);B=null;G={ch:p.ch,lv:p.lv||1,floor:FL[Math.min(spF(S),9)],hp:p.hp,mp:p.mp,gold:0,deck:[],acc:[],spl:{[id]:l},spe:id};const d=cdesc(m,m.v);return`<span>${(Array.isArray(d)?d:[d]).map(x=>String(x).replace(/<[^>]+>/g,'')).filter(x=>!/レベル参照|所持金/.test(x)).join('<br>')}</span>`}catch(e){return''}finally{G=g;B=b}}
/* 倒れた理由：本編の倒れた画面と同じ書き方 */
const killT=p=>p.gone?'退出':!p.dead?p.off?'通信切れ':'':p.kl?`<span>${eh(p.kl.e)}の</span><span>「${eh(p.kl.c)}」</span>${p.kl.cr?'<span><i>（クリティカル）</i></span>':''}<span><b>${p.kl.v}ダメージ</b>で倒れた</span>`:''
function endH(){if(S.phase=='clear')return clrH();const me=mine()||{},p=S.phase,L=[...S.ps].sort((a,b)=>b.dmg-a.dmg),t={clear:`${S.floor+1}階 クリア！`,win:'全10階 踏破！',over:'全滅……'}[p]
 return `<div class="mres r-${p}"><small class=mrk>${p=='over'?`${S.floor+1}階　${BOSS[S.floor][0]}に敗れた`:`${BOSS[S.floor][0]}を倒した`}</small><h2>${t}</h2>${pips(10,p=='over'?S.floor:S.floor+1)}<table>${L.map((x,i)=>`<tr class="${x.dead?'ko':''}"><td><img src="${fc(x.ch,x.dead)}" alt=""></td><td>${eh(x.n)}${i==0&&x.dmg?'<i class=mvp>MVP</i>':''}</td><td>${x.dead?'<b class=kot>戦闘不能</b>':'生存'}</td><td>与ダメージ <b>${x.dmg}</b></td>${L.some(q=>q.dead)?`<td class=mkl>${killT(x)}</td>`:''}</tr>`).join('')}</table>${host?B1('部屋に戻る','back()','go'):'<p>部屋主が部屋に戻るのを待っています</p>'}${B1('部屋を出る','leave()')}</div>`}
function draw(){if(!S||V!='room')return;const o=root(),lob=S.phase=='lobby'
 const s=lob?'L'+JSON.stringify([S.code,ME.ch,S.from,host,host&&net.st,S.ps.map(p=>[p.id,p.n,p.ch,p.ready])]):'B'+JSON.stringify([S.code,S.run,S.floor,S.pre,S.ps.map(p=>p.id)])
 if(s!=sig){const y=o.firstElementChild?.scrollTop||0,ob=sig[0];sig=s;o.innerHTML=lob?lobbyH():battleH();if(ob==s[0])o.firstElementChild.scrollTop=y;if(!lob){seen=S.evn;if(S.phase=='battle'&&S.e.w>BAL.intro-1.5&&!S.e.wq&&!S.e.chg)intro()}}
 if(!lob){bgm();if(downFx(o)){upd();pops();return}const e=o.querySelector('.mend'),q=S.phase=='battle'?'':S.phase=='clear'?S.phase:S.phase+JSON.stringify(S.ps.map(p=>[p.ready,p.off]));if(e.__q!==q){if(!e.__q&&q&&!S.pre)se(S.phase=='over'?'lose':'coin');e.__q=q;e.innerHTML=q?endH():''}if(q=='clear')rwDraw();upd();pops()}}
/* 倒した瞬間は、本編と同じ撃破の演出（燃えて砕ける）を全員の画面で流してから、報酬を出す */
let dn={k:'',on:0},lastB='';const bKey=()=>[S.code,S.run,S.floor].join(':')
function downFx(o){const k=bKey();if(S.phase=='battle'){lastB=k;return false}if(S.pre||S.phase=='over'||lastB!=k)return false;if(dn.k===k)return!!dn.on
 dn={k,on:1};bgm('none');const my=dn,done=()=>{if(!my.on)return;my.on=0;if(dn!==my||!S||V!='room')return;o.querySelector('.mboss')?.classList.add('gone');bgm('victory');draw()}
 const im=o.querySelector('.mboss>img'),ok=()=>dn===my&&V=='room'&&!!S;setTimeout(done,5200)
 setTimeout(()=>{if(!ok())return done();try{if(document.hidden||!window.DefeatFX||!DefeatFX.run(im,S.floor==9?3:2,done,ok))setTimeout(done,600)}catch(e){done()}},420);return true}
const setB=(b,v,m,t)=>{if(!b)return;b.firstElementChild.style.width=cl(m?v/m*100:0,0,100)+'%';if(t!=null&&b.lastElementChild.textContent!==t)b.lastElementChild.textContent=t}
/* 状態のアイコンと文字は本編と同じもの */
const IC={frz:'freeze',par:'paralysis',slp:'sleep',psn:'poison',up:'atkup',mg:'mgup',def:'defup',dn:'atkdown'},icon=k=>`<img src="images/icons/${IC[k]}.png" alt="">`,
 sec=(x,k)=>x.t>0?Math.ceil(x.t)+'s':x.n>0?x.n+(k=='par'?'枚':''):x.by?Math.round(x.v):'',ccTx=o=>{const k=held(o),n=k&&(k=='par'?o.st[k].n+'枚':Math.ceil(o.st[k].t)+'秒');return k?`<b class="cc a-${k}">${{frz:'❄ 凍っている…',par:'⚡ 痺れている…',slp:'💤 眠っている…'}[k]}（あと${n}）</b>`:''},
shT=o=>o.b>0?`<span class=msh>🛡 ${o.b}</span>`:'',tags=(o,x)=>Object.keys(IC).filter(k=>o.st[k]&&k!==x).map(k=>`<span class="mic a-${k}">${icon(k)}${sec(o.st[k],k)}</span>`).join('')+(o.st.ctr?'<span>🔁'+sec(o.st.ctr)+'</span>':'')+(o.lnx||o.loss?`<span>手札−${Math.max(o.lnx||0,o.loss||0)}</span>`:'')+(o.rgn>0?`<span class="mic"><img src="images/icons/regen.png" alt="">${o.rgn}</span>`:'')
/* 固有能力の今の様子（狼の残りターン・5ターン目・不屈の残り回数など） */
const chip=p=>{if(p.dead||S.phase!='battle')return'';const t={wulf:p.wf?'🐺変身中 '+(wfN(p)+1-p.wc):'🌙変身まで '+(6-Math.max(1,p.wc)),gori:p.gtn%5||!p.gtn?'×5まで'+(5-p.gtn%5):'今×5',val:p.vsv<3?'不屈'+(3-p.vsv):'',rogue:p.dgq?'会心30%':'',priest:p.ova?'魔法×2':'',far:p.fen?'激昂':'',slime:p.tf?'変身':''}[p.ch];const X=[p.ah&&'💚'+Math.ceil(p.ah.n)+'s',p.phx&&'🔥復活'+p.phx.n,p.ass&&'🗡'+Math.ceil(p.ass.n)+'s',p.mnt&&'💪反撃',p.dop&&'💊×5 '+p.dop.n,p.vrs&&'🌹連続',p.vhl&&'💖'+p.vhl.n,p.ons&&'🎤'+p.ons,p.sis&&'🌟×'+p.sis,p.tea&&'🍵'+p.tea.n,p.wdp&&'💀回復',p.grail&&'🍷',p.cast&&'⏳詠唱'].filter(Boolean);
 return(t?`<span class="mcp${p.wf?' wf':''}">${t}</span>`:'')+X.map(x=>`<span class="mcp sp">${x}</span>`).join('')+(p.grg>0?`<span class="mic"><img src="images/icons/regen.png" alt="">${p.grg}</span>`:'')}
const fcP=p=>{const low=p.hp<=p.mx*.25;if(p.tf){const n=BOSS[p.tf.i][1].slice(4);return'images/enemies/'+n+(n.includes('.')?'':'.png')}return p.ch=='wulf'&&p.wf?`images/chars/wulfiaw_${low?'fc2':'fc'}.png`:fc(p.ch,low)}
/* 立ち絵：本編と同じく、HPが少ないと傷ついた絵。ウルフィアは変身中、狼の姿 */
const stP=p=>{if(p.tf)return fcP(p);const st=CH[p.ch].st||fc(p.ch).slice(13,-4).replace(/_fc$/,'_st'),b=p.ch=='wulf'&&p.wf?'wulfiaw_st':st;return`images/chars/${p.hp<=p.mx*.25?b.replace(/_st$/,'_dmg'):b}.png`}
const put=(o,h)=>{if(o&&o.__h!==h)o.innerHTML=o.__h=h}
/* 状態異常と盾はダメージの左に並べる。ダメージは右端から動かさない。入らないときはすき間を詰め、それでも入らなければ左の一覧だけを縮める */
const fitS=(o,h)=>{const w=o.parentElement.clientWidth;if(o.__h===h&&o.__w===w)return;put(o,h);o.__w=w;o.style.fontSize='';o.classList.remove('sm');const no=()=>o.scrollWidth>o.clientWidth+1;if(!no())return;o.classList.add('sm');for(let k=.95;k>.4&&no();k-=.05)o.style.fontSize=k+'em'}
/* ATB（行動順）：本編と同じ杖。左が自分、右がボス。上にいるほうが先に動く。カードに乗せる・長押しで「使用後」の位置も出す */
let gh=null;const ATM=8,frzT=o=>['frz','par','slp'].reduce((a,k)=>Math.max(a,o.st[k]?o.st[k].t||0:0),0)
function atb(o,g){const a=o.querySelector('.atg');if(!a)return;const e=S.e,me=mine(),pos=t=>`calc(28px + (100% - 84px - var(--df))*${Math.min(t,ATM)/ATM})`,re=Math.max(0,e.ed-e.et-(stop(e)?0:g)),p=a.querySelector('.mtp'),q=a.querySelector('.mte'),G0=a.querySelector('.mtg'),d=a.querySelector('.mtd'),tx=(n,t)=>{if(n.textContent!==t)n.textContent=t}
 q.style.top=pos(re);tx(q.lastElementChild,re.toFixed(1)+'s');const off=!me||me.dead||S.phase!='battle';p.hidden=d.hidden=off;if(off){G0.hidden=true;return}
 const rd=!me.cd&&!!me.hand.length,rp=rd?0:Math.max(0,me.cd-(stop(me)?0:g)),src=fcP(me);for(const n of [p,G0]){const i=n.querySelector('img');if(i.getAttribute('src')!==src)i.setAttribute('src',src)}
 p.style.top=pos(rp);p.classList.toggle('rdy',rd&&!stop(me));tx(p.lastElementChild,rd?'READY':rp.toFixed(1)+'s')
 const c=gh&&rd&&gh.hs==me.hs&&me.hand[gh.i]?Math.max(.05,cardP(me.hand[gh.i],me).ct):null;G0.hidden=c==null;if(c!=null){G0.style.top=pos(c);tx(G0.lastElementChild,'使用後 '+c.toFixed(1)+'s')}
 const x=Math.round((re+frzT(e)-((c!=null?c:rp)+frzT(me)))*10)/10;d.className='mtd '+(x>0?'fast':x<0?'slow':'same');tx(d.firstElementChild,x?Math.abs(x).toFixed(1)+(x>0?'秒 早い':'秒 遅い'):'同時')}
{let lt=0;const at=t=>{const c=t&&t.closest&&t.closest('#mlt .mcards .mc'),me=S&&V=='room'&&mine();return c&&me?{i:[...c.parentElement.querySelectorAll('.mc')].indexOf(c),hs:me.hs}:null}
 document.addEventListener('pointerover',e=>{if(e.pointerType=='mouse')gh=at(e.target)});document.addEventListener('pointerout',e=>{if(e.pointerType=='mouse'&&!at(e.relatedTarget))gh=null})
 document.addEventListener('pointerdown',e=>{if(e.pointerType=='mouse')return;clearTimeout(lt);const x=at(e.target);if(x)lt=setTimeout(()=>{gh=x},400)});for(const t of ['pointerup','pointercancel'])document.addEventListener(t,e=>{if(e.pointerType!='mouse'){clearTimeout(lt);gh=null}})}
/* 手札に出す威力：装備・バフ・攻撃ダウンを入れた、実際に使われる数字 */
const showV=(p,c)=>{S0=S;const pw=pwI(c.fid,S.floor);return c.t=='sbk'||c.v&&(isAtk(c)||['def','wall','heal'].includes(c.t))?atkV(p,c,Math.round(acV(p,c,pw))):c.v?Math.round(c.v*pw):c.v}
/* 状態異常の色：本編と同じ。動けない状態を毒より優先。手札と敵のカードは、本編と同じく氷結・麻痺・睡眠のときだけ色を付ける */
const AIL=['frz','par','slp','psn'],ail=(d,k)=>{if(!d)return;for(const x of AIL)d.classList.toggle('a-'+x,x==k);d.classList.toggle('ail',!!k)},ailOf=o=>held(o)||(o.st.psn?'psn':'')
/* 治ったとき：本編と同じ大きい文字。自分は手札、敵は敵、仲間はその人の枠の上 */
const FREE={frz:['❄ 氷が解除された！','#8fe6ff'],par:['⚡ 麻痺が解除された！','#ffe14a'],slp:['💤 睡眠が解除された！','#d6a8ff']},was={};let wasF=''
function freed(id,k){const f=S.code+S.floor;if(f!=wasF){wasF=f;for(const x in was)delete was[x]}const w=was[id];was[id]=k;if(!w||k||S.phase!='battle'||id!='e'&&S.ps.find(p=>p.id==id)?.dead)return
 const o=root(),d=o.querySelector(id=='e'?'.mbp':id==ME.id?'.mcards':`.mpl[data-p="${id}"]`);if(!d)return;const R=d.getBoundingClientRect(),n=document.createElement('div');n.className='ccbig'+(id!='e'&&id!=ME.id?' mate':'');n.textContent=FREE[w][0];n.style.cssText=`left:${R.left+R.width/2}px;top:${R.top+R.height/2}px;color:${FREE[w][1]}`;o.querySelector('.mbt').appendChild(n);setTimeout(()=>n.remove(),1600)}
function upd(){if(!S||V!='room'||S.phase=='lobby')return;S0=S;const o=root(),e=S.e,g=host||S.phase!='battle'||S.e.w>0?0:Math.min(1,(Date.now()-lastS)/1000);if(!o.querySelector('.mbt'))return
 const hs=stepsOf();setG(o.querySelector('.mbig'),e.hp,e.mx,' / ',e.b,hs.e,'e');atb(o,g)
 {const F=FR(e.n),k=e.i+':'+e.fi,b=o.querySelector('.mboss');if(b.__f!==k){b.__f=k;/* 迷宮の主の最終形態の曲：第二形態のうちに読み、変わったら切り替える */if(S.phase=='battle'){bgm();if(e.i==9&&e.fi==1&&FA.boss10z)setTimeout(()=>{try{if(window.MLT_BGM=='boss10'){needB('boss10z');window.LordForm?.pre()}}catch(x){}},1500)}/* 絵の大きさと位置は本編の決まり（bossE・bossX・bossL と --sc） */b.style.setProperty('--sc',F?F[e.fi][1]:BOSS[e.i][2]||1);b.classList.toggle('bX',e.n!='ゴーレム'&&e.n!='オークキング');b.classList.toggle('bL',e.n=='迷宮の主');const u=F?'images/enemies/'+F[e.fi][0]:'';for(const i of o.querySelectorAll('.mboss>img,.mte img'))if(u&&!i.getAttribute('src').endsWith(u))i.setAttribute('src',u);const n=o.querySelector('.mbn b');n.innerHTML=eh(e.n)+(e.fi?`<small>${FN[e.fi]}</small>`:'')}}
 const n0=e.q[0],gr=S.phase=='battle'&&S.ps.find(p=>p.grail&&!p.dead&&!p.off),wh=x=>gr&&x===n0?'<em class=mvo>🍷 不発になる</em>':x.all?'<em>全員</em>':'<u>敵自身</u>'
 put(o.querySelector('.mnx'),S.phase!='battle'?'':held(e)?ccTx(e):`<small>敵の行動</small><b>${eh(n0.c.n)}</b><i>▶</i>${wh(n0)}`)
 const mq=o.querySelector('.mq'),eV=(c,i)=>isAtk(c)&&c.v?Math.round(atkV(e,c,c.v,i)*enr(e)):c.v,kq=S.phase=='battle'?e.q.map((x,i)=>x.k+':'+eV(x.c,i)).join()+(gr?'g':''):'';if(mq.__k!==kq){mq.__k=kq;mq.innerHTML=kq?e.q.map((x,i)=>`<div class="mqc q${i}${gr&&!i?' vo':''}"><small>${['今','次'][i]}</small>${cardH(x.c.r,eV(x.c,i),'')}<span>${wh(x)}</span></div>`).join(''):''}
 bFit(o);put(o.querySelector('.mboss .mst'),shT(e)+tags(e));{const b=o.querySelector('.mboss'),up=S.phase=='battle'&&e.hp>0;b.classList.toggle('dead',e.hp<=0&&S.phase!='battle');ail(b,up?ailOf(e):'');freed('e',up?held(e):'');{const n=o.querySelector('.menr'),x=up&&e.enr;if(n.hidden==!!x){n.hidden=!x;if(x&&e.bt<BAL.enrAt+3)try{seRoar()}catch(_){}}if(x)put(n.lastElementChild,'×'+enr(e).toFixed(2))}ail(mq,up?held(e):'')}
 for(const p of S.ps){const d=o.querySelector(`.mpl[data-p="${p.id}"]`);if(!d)continue;d.classList.toggle('ko',p.dead||p.off);ail(d,p.dead?'':ailOf(p));const mate=p.id!=ME.id,hk=mate&&!p.dead?held(p):'';{const k=mate||p.dead?'':ailOf(p);put(d.querySelector('.mfs'),k?icon(k)+`<b>${sec(p.st[k],k)}</b>`:'')}if(mate)put(d.parentElement.querySelector('.mail'),hk?`<b class="a-${hk}">${icon(hk)}<u>${{frz:'凍結',par:'麻痺',slp:'睡眠'}[hk]}</u><i>あと${hk=='par'?p.st[hk].n+'枚':Math.ceil(p.st[hk].t)+'秒'}</i></b>`:'');d.parentElement.classList.toggle('hld',!!hk);freed(p.id,p.dead?'':held(p));d.classList.toggle('tg',S.phase=='battle'&&!p.dead&&n0.all);setG(d.querySelector('.gg-hp'),p.hp,p.mx,'/',p.b,hs[p.id]);setG(d.querySelector('.gg-mp'),p.mp,p.mm,'/');put(d.querySelector('.mdg'),`⚔ ${p.dmg}`);fitS(d.querySelector('.msl'),chip(p)+tags(p,hk)+shT(p));{const u=p.use,m=d.nextElementSibling,k=u&&!p.dead&&p.id!=ME.id?u.k+u.r.join():'';if(m.__k!==k){m.__k=k;const c=k&&mkM(u.id,p);m.innerHTML=k?`<div class=muc>${cardH(c,u.v||c.v,'')}</div><p><b>${eh(c.n)}</b><span>${u.r.map(eh).join('　')}</span></p>`:''}}put(d.querySelector('.mko'),p.off?p.gone?'退出':'通信切れ':'戦闘不能');if(p.id==ME.id){const w=d.parentElement,m=w.querySelector('.mstd'),u=stP(p);if(m.getAttribute('src')!==u)m.setAttribute('src',u);w.classList.toggle('wolf',!!p.wf);w.classList.toggle('tf',!!p.tf);put(d.querySelector('.mnm i'),'Lv'+(p.lv||1))}else d.parentElement.classList.toggle('wolf',!!p.wf);const im=d.querySelector('.mf img'),u=fcP(p);if(im.getAttribute('src')!==u)im.setAttribute('src',u)}
 const lg=o.querySelector('.mlog'),k=S.log.length+S.log[S.log.length-1];if(lg.__k!==k){lg.__k=k;lg.innerHTML=S.log.slice(-6).map(x=>`<div>${eh(x)}</div>`).join('');lg.scrollTop=1e5}
 const me=mine();if(!me)return;ail(o.querySelector('.mhand'),me.dead?'':held(me));const hd=o.querySelector('.mcards'),h=me.dead?'K':me.hand.length?'H'+me.hs+':'+me.mp+held(me)+me.hand.map(x=>showV(me,cardP(x,me))):'W'
 if(hd.__k!==h){hd.__k=h;const m=pwr(S.floor);hd.innerHTML=me.dead?`<div class=mdown><b>戦闘不能</b><span>${S.phase=='battle'?'仲間の戦いを見守ろう':''}</span></div>`:me.hand.length?me.hand.map((id,i)=>{const q=cardP(id,me),c=Object.assign(mkM(id,me),{ct:q.ct,mp:q.mp}),lk=lockS(me,q),no=c.mp>me.mp||stop(me)||lk;return`<div class="mc${no?' off':''}">${cardH(c.v&&!c.sp?{...c,fm:pwI(id,S.floor)==1&&c.fm?c.fm:m}:c,showV(me,q),no?'':`MULTI.play(${i},${me.hs})`)}</div>`}).join(''):'<i class="mc wait"></i>'.repeat(5)}
 put(o.querySelector('.mshw'),me.dead?'':me.hand.length&&canSh(me)?`<button type=button class="mshuf" onclick="MULTI.shuf(${me.hs})">🔀 シャッフル <small>⏱1秒</small></button>`:'<button type=button class="mshuf" disabled>🔀 シャッフル <small>⏱1秒</small></button>')
 const w=o.querySelector('.mcd');o.querySelector('.mhand').classList.toggle('rdy',!me.dead&&!me.cd&&!stop(me)&&S.phase=='battle');w.classList.toggle('hide',me.dead);const cd=Math.max(0,me.cd-(stop(me)?0:g));const tx=S.e.w>0?(S.e.chg||S.e.fi?`${FN[S.e.fi+(S.e.chg?1:0)]}へ変貌中…`:S.e.wq?'ワールドエンド':'まもなく戦闘開始'):stop(me)||me.st.par&&!me.cd?ccTx(me):me.cast?`⏳ ${me.cast.c.n}　詠唱中… あと ${cd.toFixed(1)}秒`:me.cd>0?`あと ${cd.toFixed(1)}秒`:'カードを選べる';put(w.lastElementChild,tx)}
/* ---- 演出（本体の CardFX をそのまま使う。全員の画面で同じものが出る） ---- */
const fxL=()=>{const o=root();let l=o.querySelector('.mfxl');if(!l){l=document.createElement('div');l.className='mfxl';o.querySelector('.mbt').appendChild(l)}return l}
const rectOf=id=>{const o=root(),d=id=='e'?o.querySelector('.mboss>img')||o.querySelector('.mboss'):o.querySelector(`.mpl[data-p="${id}"]`);return d&&d.getBoundingClientRect()}
/* 形態変化の光（本編の nextForm と同じ見た目） */
function formFx(){const R=rectOf('e');if(!R||document.hidden)return;if(S&&LF0(S.e)&&window.LordForm?.on()){const c=S.code+S.floor;LordForm.run(R,root().querySelector('.mbt'),935,()=>S&&S.code+S.floor==c&&S.phase=='battle');return}const cx=R.left+R.width/2,cy=R.top+R.height/2,sz=Math.max(Math.min(R.width,R.height*1.2),R.height)*1.2,P=`left:${cx}px;top:${cy}px;`,w=document.createElement('div');w.className='formfx';w.style.zIndex=935
 w.innerHTML=`<div class=ffo style="${P}width:${sz}px;height:${sz}px"></div><div class=fff></div><div class=ffr style="${P}width:${sz*.5}px;height:${sz*.5}px"></div><div class=ffr style="${P}width:${sz*.5}px;height:${sz*.5}px;animation-delay:1.3s"></div>`+Array.from({length:30},(_,i)=>{const a=i/30*Math.PI*2+Math.random()*.3,d=sz*(.6+Math.random()*.9);return`<span class=ffp style="${P}--dx:${Math.cos(a)*d}px;--dy:${Math.sin(a)*d}px;animation-delay:${1.15+Math.random()*.15}s"></span>`}).join('')
 root().querySelector('.mbt').appendChild(w);se('heal');setTimeout(()=>se('appear'),1150);setTimeout(()=>w.remove(),2300)}
function fxPlay(x){sv.note(SPC[String(x.fx).split('+')[0]]?.n||CARDS[String(x.fx).split('+')[0]]?.n||x.fx);const C=window.CardFX,id=String(x.fx).split('+')[0].replace(/^grv\d$/,'grv'),E=x.by=='e',l=fxL(),mv=root().querySelector('.mboss>img'),W=innerWidth,H=innerHeight
 if(E&&mv&&!x.to.includes('e'))mv.animate([{translate:'0 0',scale:1},{translate:'0 -3%',scale:1.03,offset:.3},{translate:'0 7%',scale:x.all?1.2:1.12,offset:.5},{translate:'0 0',scale:1}],{duration:x.all?900:560,easing:'ease-in-out'})
 const a=E?null:root().querySelector(`.mpl[data-p="${x.by}"]`);if(a)a.animate([{boxShadow:'0 0 0 2px #ffe2a5,0 0 22px #ffc65a',filter:'brightness(1.5)'},{boxShadow:'0 0 0 0 #0000',filter:'none'}],{duration:600})
 if(id=='wend'&&window.WorldEnd&&WorldEnd.on()){const co=S.code+S.floor;return void WorldEnd.run({parent:root().querySelector('.mbt'),z:899,real:1,alive:()=>S&&V=='room'&&S.phase!='lobby'&&co==S.code+S.floor,go:h=>C.calamity('wend',l,{left:0,top:0,width:W,height:H},true,null,h)})}
 if(!C||!C.profiles[id]||document.hidden||window.Stage&&!Stage.enabled())return
 const own=E||x.by==ME.id,go=(T,w)=>{const n=l.childElementCount;if(!C.show(id,T,own,l,E))return;const cv=[...l.children].slice(n).find(c=>c.tagName=='CANVAS');if(cv&&w){const q=cv.height/cv.width,W=q==1?w*.8:w;cv.style.width=W+'px';cv.style.height=W*q+'px'}}
 try{if(x.all)return go({left:0,top:0,width:W,height:H})
  x.to.forEach(t=>{const R=rectOf(t);if(!R)return
   if(t=='e'){const k=E?-1:S.ps.findIndex(p=>p.id==x.by),h=Math.min(R.height,H*.55),dx=k<0?0:(k-(S.ps.length-1)/2)*R.width*.16;go({left:R.left+R.width*.15+dx,top:R.top+(R.height-h)/2,width:R.width*.7,height:h},Math.min(W*1.1,R.height*1.35))}
   else{const w=Math.max(R.width*1.15,150),h=Math.max(R.height,86);go({left:R.left+R.width/2-w/2,top:R.top+R.height/2-h/2,width:w,height:h},w)}})}catch(e){}}
/* ボスの登場：階とボス名 → カットイン → 戦闘開始 */
let inT=[];function intro(){inT.forEach(clearTimeout);const o=root(),l=document.createElement('div'),b=BOSS[S.floor],f=S.floor,ok=()=>l.isConnected&&S&&S.floor==f&&S.phase=='battle';l.className='mint';o.querySelector('.mbt').appendChild(l);se('appear')
 l.innerHTML=`<div class=mi1><span>${f+1}階</span><i class=mgem></i><b>${b[0]}</b></div>`
 inT=[setTimeout(()=>{if(!ok())return l.remove();se('cutin');l.innerHTML=`<div class=mi2><div class=mib></div><div class=mie>${em(b[1])}</div><p><small>BOSS</small><b>${b[0]}</b></p></div>`},1250),
  setTimeout(()=>{if(!ok())return l.remove();l.classList.add('go');l.innerHTML='<div id=fbn><b>ー 戦闘開始 ー</b></div>'},2600),setTimeout(()=>l.remove(),4150)]}
function pops(){for(const x of S.ev){if(x.i<=seen)continue;seen=x.i;if(x.wf)wfFx(x);if(x.fm){formFx();continue}if(x.fx){fxPlay(x);continue}if(x.vd){vdFx(x);continue}if(x.en){enFx();continue}if(x.w&&!document.hidden){const c=S.code+S.floor;setTimeout(()=>{if(S&&V=='room'&&S.phase!='lobby'&&c==S.code+S.floor)pop1([x])},x.w)}else pop1([x])}}
/* ウルフィアの変身：自分なら画面の真ん中に大きく、仲間ならその人の枠を光らせる */
function wfFx(x){const on=x.wf==1,o=root(),d=o.querySelector(`.mpl[data-p="${x.to}"]`);if(!d)return;const w=d.parentElement;w.classList.remove('wfon');void w.offsetWidth;w.classList.add('wfon');setTimeout(()=>w.classList.remove('wfon'),1300);if(x.to!=ME.id)return
 const n=document.createElement('div');n.className='mwf'+(on?'':' off');n.innerHTML=on?'<b>🌕 狼に変身！</b><span>攻撃 ×2</span>':'<b>変身が解けた</b><span>攻撃 ×0.8</span>';o.querySelector('.mbt').appendChild(n);if(on)try{SE.wulf?SE.wulf():seRoar()}catch(e){}setTimeout(()=>n.remove(),1700)}
/* 敵のカードが不発になった：消えたカードに「不発」の印を押して、全員の画面の真ん中に出す */
function vdFx(x){const o=root(),b=o.querySelector('.mbt'),p=S.ps.find(p=>p.id==x.by),v=x.vd;if(!b||!p)return;b.querySelectorAll('.mvd').forEach(n=>n.remove());const n=document.createElement('div');n.className='mvd';n.innerHTML=`<div class=mvc>${cardH(v.c,v.v,'')}<em>不発</em></div><div class=mvt><small>敵の</small><b>「${eh(v.n)}」</b><strong>不発！</strong><p><img src="${fc(p.ch)}" alt=""><span>${eh(p.n)}の</span><span>ブラッド・グレイル</span></p>${v.g?`<i>${v.g.split('　').map(t=>`<span>${eh(t)}</span>`).join('')}</i>`:''}</div>`;b.appendChild(n);se('cutin');setTimeout(()=>n.remove(),2700)}
/* 敵の激昂：不発と同じ帯で、全員の画面の真ん中に出す */
function enFx(){const o=root(),b=o.querySelector('.mbt');if(!b)return;b.querySelectorAll('.mvd').forEach(n=>n.remove());const n=document.createElement('div');n.className='mvd men';n.innerHTML=`<div class=mvc><img src="images/icons/enrage.png" alt=""></div><div class=mvt><b>${eh(S.e.n)}が</b><strong>激昂！</strong><p><span>これから10秒ごとに、</span><span>敵の攻撃力が2%ずつ</span><span>上がっていく</span></p></div>`;b.appendChild(n);setTimeout(()=>n.remove(),3000)}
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
#mlt .mi>.mst{flex-wrap:nowrap;align-items:center}#mlt .msl{flex:1 1 0;min-width:0;display:flex;gap:.25em;overflow:hidden}#mlt .msl>:first-child{margin-left:auto}#mlt .msl span,#mlt .mst .mdg{flex:none}#mlt .msl.sm{gap:.12em}#mlt .msl.sm span{padding:0 .25em 0 .05em;letter-spacing:-.03em;gap:0}#mlt .mko{display:none}#mlt .mpop[class*=a-]{color:rgb(var(--al))}#mlt .mpop.cr{color:#ff4a4a;font-size:1.5em;top:12%!important}#mlt .mboss .mpop.cr{font-size:2.6em}#mlt .mbn b small{margin-left:.5em;font-size:.6em;color:#ffb3a5}#mlt .mpop.en{color:#ff6a5a;font-size:2.4em!important}#mlt .cc{color:rgb(var(--al));font-weight:700;font-size:1.15em;text-shadow:0 0 4px #000,0 1px 3px #000}#mlt .cc.a-slp{color:#d6a8ff}#mlt .mst .mic{display:inline-flex;align-items:center;gap:.15em;padding:0 .5em 0 .15em;font-weight:700;color:#fff}#mlt .mic img{width:1.55em;height:1.55em;margin:-.1em 0;object-fit:contain}#mlt .mf{position:relative}#mlt .mfs:not(:empty){position:absolute;inset:0;display:grid;place-items:center;border-radius:50%;background:#04081480}#mlt .mf .mfs img{grid-area:1/1;object-fit:contain}#mlt .mfs b{grid-area:1/1;align-self:end;font-size:1.25em;line-height:1.05;color:#fff;-webkit-text-stroke:.24em #000;paint-order:stroke fill}#mlt .ccbig{z-index:940;max-width:none;white-space:nowrap}#mlt .ccbig.mate{font-size:1.25em}#mlt .menr{display:flex;align-items:center;gap:.3em;color:#fff;font-weight:700;text-shadow:0 0 4px #000,0 0 8px #a00,0 2px 3px #000;margin-right:.6em;animation:mlte .8s ease-in-out infinite alternate}#mlt .menr[hidden]{display:none}#mlt .menr img{height:2.4em;margin:-.3em -.2em -.3em 0}#mlt .menr b{font-size:1.15em;color:#ff8a78}@keyframes mlte{to{filter:brightness(1.35) drop-shadow(0 0 6px #ff3b2e)}}#mlt .a-frz{--al:143,224,255}#mlt .a-par{--al:255,208,0}#mlt .a-slp{--al:154,125,255}#mlt .a-psn{--al:190,80,245}#mlt .mpl.ail{border-color:rgb(var(--al));box-shadow:0 0 12px rgba(var(--al),.85)}#mlt .mpl.ail:not(.shk){animation:none}#mlt .mpl.ail::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:rgba(var(--al),.13);box-shadow:inset 0 0 0 2px rgb(var(--al)),inset 0 0 18px rgba(var(--al),.9);animation:mlta 1.1s ease-in-out infinite}@keyframes mlta{50%{opacity:.45}}#mlt :is(.mhand,.mq).ail .card2::after{content:"";position:absolute;inset:0;border-radius:6%;pointer-events:none;z-index:5;mix-blend-mode:screen;background:rgba(var(--al),.26);box-shadow:inset 0 0 0 2px rgba(var(--al),.7)}#mlt .mhand.ail .mc.off{filter:brightness(.72)}#mlt .mhand.ail .mc.wait{border-color:rgba(var(--al),.8);box-shadow:inset 0 0 14px rgba(var(--al),.45)}#mlt .mboss.ail .eimg{filter:drop-shadow(0 0 2px rgb(var(--al))) drop-shadow(0 0 9px rgb(var(--al)))}#mlt .mpl.ko{border-color:#7a2424;animation:none;box-shadow:none}#mlt .mpl.ko :is(.mf,.mi,.mpb){filter:grayscale(1) brightness(.4)}#mlt .mpl.ko .mko{display:grid;place-items:center;position:absolute;inset:0;color:#ffb3a5;font-size:1.5em;letter-spacing:.2em;text-shadow:0 0 6px #000,0 2px 3px #000;background:linear-gradient(90deg,transparent,#7a0f1ad9 25%,#7a0f1ad9 75%,transparent) center/100% 1.8em no-repeat}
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
#mlt .mrw{${PN0};border-width:2px;width:100%;height:100%;display:flex;flex-direction:column;text-align:left;animation:mltr .35s backwards;overflow:hidden}#mlt .mrw>header{display:flex;align-items:center;gap:.5em 1.4em;padding:.5em 1em;border-bottom:1px solid #caa36766;flex-wrap:wrap}#mlt .mrw h2{font-size:1.7em;white-space:nowrap}#mlt .mpw{white-space:nowrap;color:#e9d6a8}#mlt .mpw s{text-decoration:none;opacity:.75}#mlt .mpw b{color:#ffe07a;font-size:1.35em}#mlt .mrs{flex:1;display:flex;gap:.5em;justify-content:flex-end;flex-wrap:wrap}#mlt .mrs span{display:flex;align-items:center;gap:.4em;padding:.2em .6em .2em .25em;border:1px solid #6f7d99;border-radius:99px;background:#0a1220d9;white-space:nowrap}#mlt .mrs span.ok{border-color:#6fe0a0;background:#0d3a26e6;box-shadow:0 0 10px #53c98766}#mlt .mrs span.nw{animation:mltk .5s}@keyframes mltk{40%{scale:1.12}}#mlt .mrs span.off{opacity:.45}#mlt .mrs img{width:2.1em;height:2.1em;border-radius:50%;object-fit:cover}#mlt .mrs i{font-style:normal;display:flex;flex-direction:column;line-height:1.15}#mlt .mrs i b{max-width:8em;overflow:hidden;text-overflow:ellipsis}#mlt .mrs small{color:#c9d6ee;font-size:.72em}#mlt .mrs em{font-style:normal;font-size:.85em;color:#d5dced}#mlt .mrs .ok em{color:#a5ffc6;font-weight:700}#mlt .mrb{flex:1;min-height:0;overflow:auto;padding:.5em 1em;overscroll-behavior:contain}#mlt .mrb h3{color:#ffe2a5;margin:.4em 0}#mlt .mrb h3 small{color:#d5dced;font-weight:400}#mlt .mrg{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:.9em .6em;padding:.5em .3em .8em}#mlt .macs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:.7em;padding:.4em .2em .7em}#mlt .macs.two{grid-template-columns:1fr 1fr}#mlt .macw{display:flex;flex-direction:column;min-width:0}#mlt .macw h4{margin:0 0 .25em;font-size:.85em;color:#e9d6a8;font-weight:400}#mlt .mac{position:relative;flex:1;display:flex;flex-direction:column;align-items:center;gap:.35em;width:100%;min-width:0;min-height:0;margin:0;padding:.8em .7em;border:1px solid #caa36799;border-radius:10px;background:linear-gradient(#16233ce6,#0a1220f2);color:#eef2fb;text-align:center;font:inherit;box-shadow:none}#mlt .mac:disabled{opacity:1}#mlt .mac i{font-style:normal;line-height:0}#mlt .mac i img{width:3.2em;height:3.2em;object-fit:contain}#mlt .mac span{display:flex;flex-direction:column;gap:.15em;min-width:0}#mlt .mac small{color:#c9d6ee;font-size:.75em}#mlt .mac b{color:#ffe2a5;font-size:1.05em}#mlt .mac em{font-style:normal;font-size:.85em;line-height:1.4;color:#dfe6f5}#mlt :is(.mac b,.mac em){word-break:auto-phrase;text-wrap:pretty}#mlt .two .mac{flex-direction:row;text-align:left}#mlt .two .mac i img{width:2.6em;height:2.6em}#mlt .mac.on{border-color:#ffd970;box-shadow:0 0 0 2px #ffd970,0 0 14px #ffc24a88}#mlt .mac.pick{border-color:#8fd0ff;box-shadow:0 0 0 1px #8fd0ff}#mlt .mac.dim{filter:brightness(.55)}#mlt .mac.no{justify-content:center;border-style:dashed}#mlt .mac u{position:absolute;right:.5em;top:-.7em;text-decoration:none;font-size:.75em;padding:.1em .7em;border-radius:99px;background:#7a4a10;border:1px solid #ffd970;color:#fff;white-space:nowrap}#mlt .mrc{position:relative;transition:translate .12s}#mlt .mrc .card2{width:100%!important;margin:0!important}#mlt .mrc.dim{filter:brightness(.55)}#mlt .mrc.on::before,#mlt .mrc.bye::before{content:'';position:absolute;inset:-4px;border:3px solid #ffd76a;border-radius:8px;box-shadow:0 0 12px #ffc34d;pointer-events:none;z-index:2}#mlt .mrc.bye::before{border-color:#ff6a5a;box-shadow:0 0 12px #ff3b2e}#mlt .mrc.bye .card2{filter:brightness(.6)}#mlt .mrc em{position:absolute;left:50%;bottom:-.75em;translate:-50% 0;z-index:3;padding:.05em .6em;border-radius:99px;background:#8a5a12;border:1px solid #ffe2a5;color:#fff;font-style:normal;font-weight:700;font-size:.85em;white-space:nowrap;pointer-events:none}#mlt .mrc.bye em{background:#8f231a}#mlt .mrc.dim em{background:#39435a}#mlt .mrw>footer{display:flex;align-items:center;justify-content:center;gap:.6em 1em;padding:.5em 1em;border-top:1px solid #caa36766;flex-wrap:wrap;min-height:3.8em}#mlt .mrw footer p b{color:#ffe07a;font-size:1.4em}#mlt .mrd{height:100%;display:grid;place-content:center;justify-items:center;gap:.6em;text-align:center}#mlt .mrd h3{font-size:2em}@container (max-aspect-ratio:1/1){#mlt .mrg{grid-template-columns:repeat(5,minmax(0,1fr))}#mlt .macs{grid-template-columns:1fr;gap:.6em;font-size:1.3em}#mlt .macs.two .mac{padding:.5em .55em;gap:.5em}#mlt .macs .mac{flex-direction:row;text-align:left;padding:.55em .8em}#mlt .macs .mac i img{width:2.6em;height:2.6em}#mlt .mrs{display:grid;grid-template-columns:1fr 1fr;flex-basis:100%}#mlt .mrs em{margin-left:auto}#mlt .mrs i b{max-width:5em}}#mlt .mres table{border-collapse:collapse}#mlt .mres td{padding:.4em .8em;white-space:nowrap;text-align:left;border-top:1px solid #caa36744}#mlt .mres tr:last-child td{border-bottom:1px solid #caa36744}#mlt .mres td b{color:#ffe2a5;font-size:1.1em}#mlt .mres td img{width:2.8em;height:2.8em;object-fit:cover;border-radius:50%;border:1px solid #e7c992;display:block}#mlt .mres tr.ko{color:#b9a7a0}#mlt .mres .kot{color:#ff8a78!important;font-size:1em!important}#mlt .mvp{margin-left:.6em;padding:0 .5em;border:1px solid #ffe2a5;border-radius:4px;background:linear-gradient(100deg,#813b36,#b9673f);color:#fff4d6;font-size:.75em}#mlt .mres .sbtn{min-width:15em}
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
@container (max-aspect-ratio:1/1) and (min-aspect-ratio:2/3){#mlt .mqc.q0{width:9.5cqh}#mlt .mqc.q1{width:6.6cqh}#mlt .atg{height:calc(100% - 16cqh)!important}#mlt .mc{width:9.2cqh}#mlt .mcards{min-height:16.5cqh}#mlt .mlog div:not(:last-child){display:none}}
/* ==== v1044：本編と同じ並び（左下に自分の立ち絵とHP・MP、手札の上に仲間3人、右に敵のカード・行動順・シャッフル） ==== */
#mlt .v2 .mrow.mme{grid-area:m;position:relative;align-self:stretch;min-height:0;display:flex;flex-direction:column;justify-content:flex-end;pointer-events:none}
#mlt .v2 .mstd{position:absolute;left:0;right:0;bottom:0;margin:auto;height:96%;max-width:none;object-fit:contain;filter:drop-shadow(0 8px 14px #000b);transition:filter .3s}#mlt .v2 .mme.tf .mstd{height:62%;bottom:28%}
#mlt .v2 .mpl.me{position:relative;display:block;padding:.45em .7em .5em;border:0!important;border-radius:8px;background:linear-gradient(90deg,#060913e6,#060913b8 75%,#06091300);box-shadow:none;overflow:visible}#mlt .v2 .mpl.me .mf{position:static;width:0;height:0;border:0;overflow:visible;box-shadow:none;background:none}#mlt .v2 .mpl.me .mf>img{display:none}
#mlt .v2 .mpl.me .mfs{position:absolute;left:50%;bottom:calc(100% + 3em);transform:translateX(-50%);inset:auto auto calc(100% + 3em) 50%;background:none}#mlt .mail{position:absolute;left:0;right:0;bottom:calc(100% + .25em);display:flex;pointer-events:none;z-index:4}#mlt .mail:empty{display:none}#mlt .mail b{display:flex;flex:1;min-width:0;box-sizing:border-box;align-items:center;justify-content:center;gap:.3em;height:3.5em;padding:0 .3em;border-radius:.6em;background:linear-gradient(rgba(var(--al),.28),rgba(var(--al),.08)),#060b18f0;box-shadow:0 0 0 1px rgb(var(--al)),0 0 12px rgba(var(--al),.6);color:rgb(var(--al));font-weight:400;font-size:1.05em;line-height:1.05;white-space:nowrap;text-shadow:0 1px 3px #000,0 0 2px #000}#mlt .mail img{flex:none;width:2.7em;height:2.7em;object-fit:contain}#mlt .mail u{text-decoration:none;font-size:1.15em}#mlt .mail i{font-style:normal;color:#fff;font-size:1.3em}#mlt .v2 .mteam .hld .muse{display:none}
#mlt .v2 .mnm{display:flex;align-items:center;gap:.6em;color:#ffe7b0;font-size:1.05em;white-space:nowrap}#mlt .v2 .mnm i{font-size:.8em;padding:0 .6em;border:1px solid #caa367;border-radius:99px;background:#2a2008;color:#ffe07a}
#mlt .v2 .mpl.me .gg{width:100%;margin:.15em 0 1.25em;overflow:visible}#mlt .v2 .mpl.me .gg:last-of-type{margin-bottom:1em}#mlt .v2 .mpl.me .gg .ggl{inset:auto auto auto .2em;top:100%;font-size:1em;line-height:1.15;justify-content:flex-start}#mlt .v2 .mpl.me .gg-hp .ggl::before{content:'HP　'}#mlt .v2 .mpl.me .gg-mp .ggl::before{content:'MP　'}
#mlt .v2 .mpl.me .mst{position:static;height:0;min-height:0;font-size:.95em}#mlt .v2 .mpl.me .msl{position:absolute;left:0;right:0;bottom:100%;display:flex;flex-wrap:wrap;gap:.25em;padding:.2em .3em;overflow:visible;font-size:.95em!important}#mlt .v2 .mdg{position:absolute;top:.35em;right:.5em;z-index:2}#mlt .v2 .mteam .mdg{font-size:.68em;top:.5em;right:.6em}#mlt .v2 .mteam .mi>b{padding-right:3.6em}#mlt .v2 .mteam .msl{flex:1 1 100%}#mlt .v2 .mteam .msl span{padding:0 .2em;border-color:transparent;background:#0a1220b0}#mlt .v2 .mpl.me .msl>:first-child{margin-left:0}
#mlt .v2 .mpl.me.ail{box-shadow:0 0 16px var(--al),inset 0 0 0 2px var(--al)}#mlt .v2 .mpl.me .mko{position:absolute;inset:0;display:none}#mlt .v2 .mpl.me.ko .mko{display:grid;place-items:center}#mlt .v2 .mme:has(.ko) .mstd{filter:grayscale(1) brightness(.45)}
#mlt .v2 .mcp{white-space:nowrap}#mlt .v2 .mcp.sp{border-color:#ffd970;color:#ffe9a8}#mlt .v2 .mcp.wf{border-color:#ffb14a;background:#5a2a08;color:#ffe2a5;font-weight:700}
#mlt .v2 .mteam{grid-area:t;margin:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.45em;align-items:end}#mlt .v2.o0 .mteam{display:none}#mlt .v2.o1 .mteam,#mlt .v2.o2 .mteam{justify-content:center;grid-template-columns:repeat(var(--n,2),minmax(0,33%))}#mlt .v2.o1 .mteam{--n:1}
#mlt .v2 .mteam .mpl{padding:.3em .45em;gap:.4em}#mlt .v2 .mteam .mf{width:2.7em;height:2.7em}#mlt .v2 .mteam .mi{display:grid;grid-template-columns:minmax(0,1fr);gap:.05em}#mlt .v2 .mteam .mi>*{grid-area:auto;grid-column:1/-1!important}#mlt .v2 .mteam .mi>b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.88em}#mlt .v2 .mteam .mi>.mst{flex-wrap:nowrap;height:1.5em;min-height:0;order:9;overflow:hidden}
#mlt .v2 .muse{left:0;right:0;top:auto;bottom:calc(100% + .3em);transform:none;gap:.35em;align-items:flex-end;justify-content:center;white-space:normal}#mlt .v2 .muc{display:block;width:2.5em}#mlt .v2 .muse p{flex:0 1 auto;min-width:0;flex-direction:column;gap:0;font-size:.8em;line-height:1.25;padding:.15em .5em;border-left:2px solid #caa367}#mlt .v2 .muse b{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#mlt .v2 .muse p span{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;word-break:keep-all;overflow-wrap:anywhere}
#mlt .v2 .mrow.wolf .mpl:not(.me){border-color:#ffb14a;box-shadow:0 0 12px #ff9a2e99}#mlt .v2 .mme.wolf .mstd{filter:drop-shadow(0 0 14px #ff9a2ecc) drop-shadow(0 8px 14px #000b)}#mlt .v2 .wfon .mstd,#mlt .v2 .wfon .mpl:not(.me){animation:mlwf 1.2s}@keyframes mlwf{0%{filter:brightness(6) drop-shadow(0 0 30px #ffb14a)}40%{filter:brightness(2) drop-shadow(0 0 24px #ffb14a)}}
#mlt .mwf{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);z-index:940;display:flex;flex-direction:column;align-items:center;gap:.2em;padding:.6em 3.5em;white-space:nowrap;pointer-events:none;background:linear-gradient(90deg,transparent,#5a2408e6 25%,#5a2408e6 75%,transparent);animation:mlwp 1.7s both}#mlt .mwf b{font-size:2.6em;color:#ffdf9a;text-shadow:0 0 18px #ff8a1e,0 2px 4px #000}#mlt .mwf span{font-size:1.3em;color:#fff}#mlt .mwf.off{background:linear-gradient(90deg,transparent,#1b2740e6 25%,#1b2740e6 75%,transparent)}#mlt .mwf.off b{font-size:1.8em;color:#cfe0ff;text-shadow:0 2px 4px #000}@keyframes mlwp{0%{opacity:0;scale:1.5}14%{opacity:1;scale:1}80%{opacity:1}100%{opacity:0}}
#mlt .mboss.gone>img{visibility:hidden}#mlt .v2 .mshuf{display:block;width:100%;height:auto;min-height:3em;border-radius:9px;font-size:1.05em;color:#ffeec4;background:linear-gradient(160deg,#1b2a44,#0d1526);border:2px solid #e7c95a;box-shadow:0 0 12px #ffd24a55;padding:.3em .5em;margin:0;white-space:nowrap}#mlt .v2 .mshuf small{font-size:.8em}#mlt .v2 .mshuf:disabled{filter:brightness(.5);opacity:1}#mlt .v2 .mshw{grid-area:s;align-self:end}
#mlt .v2 .mcd{align-self:stretch;text-align:center;padding:.25em 0;background:linear-gradient(90deg,transparent,#060913cc 20%,#060913cc 80%,transparent)}#mlt .v2 .mcards{gap:.4em}
#mlt .mlost{position:absolute;inset:0;z-index:970;display:grid;place-content:center;justify-items:center;gap:.8em;text-align:center;background:#04070fd9}#mlt .mlost b{font-size:1.6em;color:#ffe2a5}#mlt .mres td.mkl{white-space:normal;max-width:19em;line-height:1.45;color:#ffd9cf}#mlt .mkl span{display:inline-block;white-space:nowrap}#mlt .mkl i{font-style:normal;color:#ff5a4a;font-weight:700}#mlt .mkl b{color:#ffb04a!important}@container (max-aspect-ratio:3/2){#mlt .mres td{padding:.4em .5em}#mlt .mres{padding:1.4em 1.2em}#mlt .mres td.mkl{max-width:14em}}@container (max-aspect-ratio:1/1){#mlt .mres table,#mlt .mres tbody{display:block;width:100%}#mlt .mres tr{display:grid;grid-template-columns:3.4em minmax(0,1fr) minmax(0,1.35fr);align-items:center;border-top:1px solid #caa36744;padding:.35em 0}#mlt .mres td{border:0!important;padding:.05em .3em!important;grid-column:2}#mlt .mres td:first-child{grid-column:1;grid-row:1/4}#mlt .mres td.mkl{max-width:none;grid-column:3;grid-row:1/4}}#mlt .mvd.men{border-color:#ff7a4a;background:linear-gradient(90deg,transparent,#4a0d05f2 14%,#4a0d05f2 86%,transparent);animation-duration:3s}#mlt .mvd.men .mvc img{width:100%;filter:drop-shadow(0 0 14px #ff3a1a)}#mlt .mvd.men strong{font-size:3em;color:#ff6a4a;text-shadow:0 0 18px #ff2a10,0 2px 4px #000}#mlt .v2 .menr{margin:0;padding:.05em .7em .05em .3em;border:1px solid #ff7a5a;border-radius:99px;background:linear-gradient(100deg,#7a1408,#3a0a08);box-shadow:0 0 12px #ff3a1a}#mlt .v2 .menr b{font-size:1.25em;color:#ffb09a}#mlt .v2 .menr i{font-size:1.35em;color:#ffe07a;font-style:normal}
#mlt .mboss{overflow:clip}#mlt .mvd{position:absolute;left:50%;top:36%;transform:translate(-50%,-50%);z-index:945;display:flex;align-items:center;gap:1.2em;max-width:96cqw;padding:.8em 2.2em;pointer-events:none;border-block:1px solid #ff6a8a99;background:linear-gradient(90deg,transparent,#2a0714f2 14%,#2a0714f2 86%,transparent);animation:mlvd 2.7s both}#mlt .mvc{position:relative;flex:none;width:min(7.4em,20cqw);animation:mlvc 2.7s both}#mlt .mvc .card2{width:100%;margin:0;filter:grayscale(.85) brightness(.62)}#mlt .mvc em{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%) rotate(-14deg);padding:.05em .35em;border:.12em solid #ff4a62;border-radius:.2em;background:#1a0309cc;color:#ff6a7c;font-style:normal;font-size:1.9em;line-height:1.2;white-space:nowrap;text-shadow:0 0 8px #000;animation:mlvs .45s .3s both}
#mlt .mvt{display:flex;flex-direction:column;gap:.15em;min-width:0;color:#fff;text-shadow:0 2px 3px #000}#mlt .mvt b{font-size:1.5em;color:#ffe2a5}#mlt .mvt strong{font-size:2.3em;line-height:1.15;color:#ff7a92;text-shadow:0 0 16px #ff2a55,0 2px 4px #000}#mlt .mvt p{display:flex;flex-wrap:wrap;align-items:center;gap:0 .15em}#mlt .mvt p img{width:1.9em;height:1.9em;object-fit:cover;border-radius:50%;border:1px solid #e7c992;margin-right:.35em}#mlt .mvt i{display:flex;flex-wrap:wrap;gap:0 .9em;font-style:normal;color:#9dffc4}#mlt .mvt span{white-space:nowrap}
#mlt .mvo{color:#ff9db0!important;font-weight:700;white-space:nowrap}#mlt .mqc.vo .card2{outline:2px solid #ff4a72;outline-offset:1px;box-shadow:0 0 14px #ff2a55;filter:saturate(.45) brightness(.8)}#mlt .mqc.vo::after{content:"🍷 不発";position:absolute;left:50%;top:40%;transform:translate(-50%,-50%) rotate(-12deg);padding:.05em .4em;border:1px solid #ff6a8a;border-radius:4px;background:#2a0714e6;color:#ffb3c2;font-weight:700;white-space:nowrap;pointer-events:none}#mlt .mqc.vo{position:relative}
@keyframes mlvd{0%{opacity:0}8%{opacity:1}86%{opacity:1}100%{opacity:0}}@keyframes mlvc{0%{scale:1.5}10%{scale:1}14%{translate:-5px 2px}18%{translate:5px -2px}22%{translate:0}}@keyframes mlvs{0%{opacity:0;scale:2.6}100%{opacity:1;scale:1}}@container (max-aspect-ratio:1/1){#mlt .mvd{padding:.8em 1em;gap:.9em;width:100cqw;justify-content:center}}/* ボスの絵：本編の .aenemy.bossE と同じ場所・同じ大きさ。文字の出る場所（.mbp）は、立ち絵とカードの間 */
#mlt .mbt.v2 .mboss{position:absolute;inset:0;grid-area:auto;place-self:stretch;width:auto;height:auto;margin:0;padding:0!important;display:block;z-index:-1;pointer-events:none}#mlt .mbt.v2 .mboss>img{--h:calc(clamp(150px,62cqh,520px)*var(--sc,1));position:absolute;left:50%;top:50%;margin:calc(var(--h)/-2) 0 0;height:var(--h);width:auto;max-width:64cqw;transform:translate(calc(-50% + var(--fx,0px)),var(--fy,0px));object-fit:contain;object-position:50% 50%}#mlt .mbt.v2 .mboss.bX>img{top:56%}#mlt .mbt.v2 .mboss.bL>img{--h:96cqh;top:50%;max-width:98cqw}
html.vport #mlt .mbt.v2 .mboss>img{width:150cqw;height:auto;max-width:none;top:auto;bottom:42%;margin:0}html.vport.vwide #mlt .mbt.v2 .mboss>img{width:120cqw}html.vport #mlt .mbt.v2 .mboss>img[src*=boss_lord1]{width:125cqw}html.vport #mlt .mbt.v2 .mboss>img[src*=boss_lord3]{width:250cqw}html.vport.vwide #mlt .mbt.v2 .mboss>img[src*=boss_lord1]{width:100cqw}html.vport.vwide #mlt .mbt.v2 .mboss>img[src*=boss_lord3]{width:200cqw}
#mlt .mbp{position:absolute;left:24cqw;right:20cqw;top:16cqh;height:42cqh}html.vport #mlt .mbp{left:4cqw;right:22cqw;top:12cqh;height:38cqh}#mlt .mbp .mst{left:0;right:0}#mlt .mcr{color:#ffd0c6}#mlt .mcr small{display:block;opacity:.85}#mlt .gg.gfx .ggf,#mlt .gg.gfx .ggg{transition:none}#mlt .mback{border-color:#ffd970!important;box-shadow:0 0 16px #ffc24a66}
#mlt .mrw>footer{display:grid;grid-template-columns:1fr auto 1fr;justify-items:center}#mlt .mrw>footer>p{grid-column:2;grid-row:1;text-align:center}#mlt .mrw>footer>.sbtn:not(.go){grid-row:1;grid-column:1;justify-self:start}#mlt .mrw>footer>.sbtn.go{grid-row:1;grid-column:3;justify-self:end}#mlt .mrw>footer>.sbtn[onclick*="rU()"]{grid-column:2;grid-row:2}
#mlt .msps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1.4em;max-width:62em;margin:auto;padding:.6em .4em 1em}#mlt .msp{display:grid;grid-template-columns:9em minmax(0,1fr);gap:.9em;align-items:start}#mlt .msp.on::before{right:auto;width:9.4em;bottom:auto;height:16.4em}#mlt .msp em{left:5.3em;bottom:auto;top:18.3em}#mlt .msp p{display:flex;flex-direction:column;gap:.4em;line-height:1.55}#mlt .msp p b{color:#ffe2a5;font-size:1.1em;word-break:auto-phrase}#mlt .msp p span{font-size:.92em;color:#e3e9f6;word-break:auto-phrase}#mlt .msps:has(>:only-child){grid-template-columns:minmax(0,28em)}#mlt .mup b{color:#ffd24d}
#mlt .mrc.dim.on::before{display:none}
@container (min-aspect-ratio:1/1){#mlt .mbt.v2{grid-template:auto minmax(0,1fr) auto auto auto/27cqw minmax(0,1fr) 20.5cqw;grid-template-areas:"l h q" "m b q" "m t a" "m c a" "m c s";gap:.35em .9em;padding-left:max(6px,env(safe-area-inset-left));padding-bottom:max(6px,env(safe-area-inset-bottom))}
#mlt .v2 .mhead{grid-area:h;width:100%}#mlt .v2 .mboss{grid-column:1/-1;grid-row:2/4;z-index:-1;padding:0 18cqw 0 22cqw;margin-bottom:-2cqh}#mlt .v2 .mlog{grid-area:l;position:static!important;display:block!important;width:auto!important;align-self:start;max-height:4.8em;font-size:.8em;white-space:normal!important}#mlt .v2 .mq{grid-area:q;display:flex;margin:0;align-self:start;justify-content:flex-end;align-items:flex-end}#mlt .v2 .mqc.q0{width:min(9.6cqw,21cqh)}#mlt .v2 .mqc.q1{width:min(7.4cqw,16cqh)}
#mlt .v2 .atg{grid-area:a;align-self:stretch;min-height:0}#mlt .v2 .mhand{grid-area:c}#mlt .v2 .mcards{height:min(30.5cqh,18cqw)}#mlt .v2 .mst{font-size:.85em}}
@container (min-aspect-ratio:1/1) and (max-aspect-ratio:3/2){#mlt .mbt.v2{grid-template-columns:24cqw minmax(0,1fr) 19cqw;gap:.35em .5em}#mlt .v2 .mteam{gap:.3em}#mlt .v2 .mteam .mpl{padding:.3em .3em;gap:.3em}#mlt .v2 .mteam .mf{width:2.1em;height:2.1em}}
@container (min-aspect-ratio:2/1){#mlt .mbt.v2{grid-template-columns:25cqw minmax(0,1fr) 20.5cqw}#mlt .v2 .mteam .mf{width:2.2em;height:2.2em}#mlt .v2 .mqc.q0{width:min(8.6cqw,17cqh)}#mlt .v2 .mqc.q1{width:min(6.6cqw,13cqh)}}
@container (max-aspect-ratio:1/1){#mlt .mbt.v2{grid-template:auto minmax(0,1fr) auto auto auto/minmax(0,46fr) minmax(0,54fr);grid-template-areas:"h h" "m a" "t t" "d s" "c c";gap:.4em .4em}
#mlt .v2 .mhand{display:contents}#mlt .v2 .mcd{grid-area:d;align-self:center;text-align:left;background:none;font-size:1.05em}#mlt .v2 .mcards{grid-area:c;height:auto}#mlt .v2 .mboss{grid-area:2/1/3/3;z-index:-1;align-self:start;height:62%;padding-right:12cqw}#mlt .v2 .mlog{grid-area:2/1/3/2;align-self:start;max-width:100%;max-height:3.2em;overflow:hidden;font-size:.75em}
#mlt .v2 .mrow.mme{height:74%;align-self:end}#mlt .v2 .mpl.me{margin-right:-.5em}
#mlt .v2 .mq{grid-area:a;justify-self:end;align-self:start;display:flex;flex-direction:column;align-items:center;width:auto;margin:0;gap:.25em;z-index:3}#mlt .v2 .mqc>span{display:none}#mlt .v2 .mqc.q0{width:min(17cqw,9cqh)}#mlt .v2 .mqc.q1{width:min(12cqw,6.4cqh)}#mlt .v2 .atg{grid-area:a;justify-self:end;align-self:end;width:26cqw!important;height:calc(100% - min(52cqw,27.6cqh) - 4em)!important;min-height:0}
#mlt .v2 .mteam{padding-top:min(15cqw,8.4cqh)}#mlt .v2 .mteam .mpl{padding:.3em}#mlt .v2 .mteam .mf{width:2.3em;height:2.3em}#mlt .v2 .muc{width:min(8cqw,4.4cqh)}#mlt .mail b{gap:.2em;height:3.3em}#mlt .mail img{width:2.1em;height:2.1em}#mlt .mail u{font-size:1em}#mlt .mail i{font-size:1.1em}#mlt .v2 .muse p{font-size:.72em}#mlt .v2 .mshuf{min-height:2.6em}
#mlt .msps{grid-template-columns:1fr;gap:1em}#mlt .mrw>footer{grid-template-columns:1fr 1fr}#mlt .mrw>footer>p{grid-column:1/-1;grid-row:1}#mlt .mrw>footer>.sbtn:not(.go){grid-row:2;grid-column:1}#mlt .mrw>footer>.sbtn.go{grid-row:2;grid-column:2}#mlt .mrw>footer>.sbtn[onclick*="rU()"]{grid-row:3;grid-column:1/-1}#mlt .mrw>footer .sbtn{min-width:0;width:100%;max-width:19em}}
@container (max-aspect-ratio:1/1) and (min-aspect-ratio:2/3){#mlt .v2 .mq{flex-direction:row!important;align-items:flex-end!important;gap:.5em!important}#mlt .v2 .atg{height:calc(100% - 16.5cqh - 3em)!important}#mlt .v2 .mboss{padding-right:20cqw!important}}
`
/* マルチだけ効果がちがうカードの説明（回復・攻撃ダウン） */
if(typeof cdesc=='function'){const f=cdesc;cdesc=function(c,v){const L=f.apply(this,arguments);if(!document.getElementById('mlt')||!Array.isArray(L)||!c||c.eC||c.bsp||c.bn)return L;if(c.t=='heal')return[...L,`仲間も このカードの${Math.round(BAL.share*100)}%回復する`];if(c.t=='sleep')return[...L.filter(x=>!/HP|行動|ダメージで|起き|目を覚|actions|wake/i.test(x)),`眠るのは${BAL.ctl}秒。攻撃を受けると起きる　受けるダメージ×2`];L.forEach((x,i)=>{if(c.t=='spice')L[i]=x.replace(/\d+(\.\d+)?(?=\s*(秒|s\b|초))/,n=>/CT/.test(x)?n:(c.fz||10)>=10?(c.fz||10)/2:c.fz);else if(c.t=='freeze')L[i]=/CT/.test(x)?x:x.replace(/\d+(?=\s*(秒|s\b|초))/,BAL.frz);else if(c.t=='para')L[i]=/CT/.test(x)?x:x.replace(/[23](?=\s*(回|枚|plays|次|번|회))/,BAL.par)});if(c.t=='atkdown')return L.map(x=>/行動|actions|回合|次|회/.test(x)&&/[×\-−]/.test(x)?`敵がいま出している1枚目のカードだけ、攻撃 ×${c.m}`:x);return L}}
const BN=['ミント','ソラ','ハル','リン','コト']
window.MULTI={BAL,_t:{poisonT,mkS,useCard,spL,spOf,lockS,wolf,BSP,after,pub,hostMsg,doneRw,shuffle,status,act,step,useCard,scB,ctxB,botAI,critP,pickE,clr,giveRw,botRw,pool,myPool,myAcc,giveAc,mkAc,canA,acV,acT,cardP,turnP,deal,statP,dmgTo,pwr,mkDeck,floorS,preS,newRoom,mkP,allReady,get S(){return S},FL},
 menu:()=>`<h3 class=k style="margin:4px 0">マルチダンジョン（試作）</h3><p>10階すべてボスの協力ダンジョンです。まだ遊ぶ人には出ません。部屋を立てた人が部屋番号を教えると、別のスマホやPCから入れます。</p><div class=dbgb><button onclick="MULTI.open()">⚔ マルチダンジョンを開く</button></div>`,
 open(){if(!document.getElementById('mltS')){const s=document.createElement('style');s.id='mltS';s.textContent=CSS;document.head.appendChild(s)}if(!('BroadcastChannel'in window))return toast('このブラウザでは使えません');bus.open(onMsg);clearInterval(IVL);lastTick=Date.now();IVL=setInterval(loop,50);top()},
 close(){top();clearInterval(IVL);bus.close();V='';bgm(0);document.getElementById('mlt')?.remove()},
 name(v){ME.n=v.slice(0,12);try{localStorage.setItem('mf-multi-name',ME.n)}catch(e){}},
 ch(k){ME.ch=k;se('click');if(V=='room'&&S){if(host){mine().ch=k;mine().pl=myPool(k);mine().al=myAcc(k);push()}else tell({k:'ch',ch:k,pl:myPool(k),al:myAcc(k)});draw()}else{document.querySelectorAll('#mlt .mch').forEach((b,i)=>b.classList.toggle('on',Object.keys(CH).filter(x=>CH[x].fc)[i]==k));const o=document.getElementById('mltB');if(o)o.src=`images/bg/sel_${k}.jpg`}},
 make(){S=newRoom();S.ps=[mkP({...ME,pl:myPool(ME.ch),al:myAcc(ME.ch)},true)];host=true;V='room';sig='';push();net.host()},
 code(){const c=(document.getElementById('mltC').value||'').trim();if(!/^\d{4}$/.test(c))return;this.join(c)},
 join(c){want=c;V='join';S=null;host=false;joining=0;lastS=Date.now();sig='';net.stop();root().innerHTML=`<div class="mw mjoin"><h2>部屋 ${eh(c)}</h2><p id=mltJ>部屋をさがしています…</p>${B1('やめる','leave0()')}</div>`;bus.send(joinM())},
 leave0(){top()},
 /* 冒険の途中は、もう一度押したときだけ出る（連打で抜けないように） */
 leave(f){if(!f&&S&&V=='room'&&S.phase!='lobby'&&!(Date.now()-lvT>450&&Date.now()-lvT<4000)){if(Date.now()-lvT>=4000){lvT=Date.now();const l=document.querySelector('#mlt .sbtn[onclick*="leave()"] .sb-label');if(l){l.textContent='本当に出る？';setTimeout(()=>{if(l.isConnected)l.textContent='部屋を出る'},4000)}}return}lvT=0;sv.del();if(host)return top();tell({k:'leave'});S=null;top()},
 /* 落ちた冒険に戻る */
 resume(){const v=sv.get();if(!v)return top('戻れる冒険がありません');ME.id=v.id;ME.ch=v.ch||ME.ch;lostT=0;sig='';
  if(v.h){S=v.s;host=true;V='room';const now=Date.now();for(const p of S.ps){p.on=now;if(!p.host&&!p.bot&&!p.gone)p.off=true}if(S.phase=='battle')S.e.w=Math.max(S.e.w,3);seen=S.evn;lastTick=now;logS(S,'冒険に戻ってきた');push();net.host()}
  else{want=v.code;V='join';S=null;host=false;joining=1;lastS=Date.now();net.stop();root().innerHTML=`<div class="mw mjoin"><h2>部屋 ${eh(v.code)}</h2><p id=mltJ>部屋に戻っています…</p>${B1('やめる','leave0()')}</div>`;bus.send(joinM());setTimeout(()=>{if(V=='join')net.join(v.code,1).then(ok=>{if(!ok&&V=='join')top('部屋が見つかりませんでした。部屋主が戻ってから、もう一度試してください')}).catch(()=>{if(V=='join')top('通信できませんでした')})},1200)}},
 ready(){tell({k:'ready',v:!mine().ready})},
 bot(){if(!host||S.ps.length>=BAL.max)return;const used=S.ps.map(p=>p.ch),L=Object.keys(CH).filter(k=>CH[k].fc&&!used.includes(k)),p=mkP({id:uid(),bot:1,n:BN.find(n=>!S.ps.some(q=>q.n==n)),ch:pickR(L)});p.ready=true;S.ps.push(p);push()},
 kick(id){S.ps=S.ps.filter(p=>p.id!=id);push()},from(v){S.from=+v;push()},
 go(){if(!host||!allReady(S))return;S.log=[];S.ps.forEach(p=>{p.dmg=0;p.use=null;p.dead=false;p.mx=1;p.deck=[...CH[p.ch].deck];p.rw=null;p.sp=0;p.ac=[null,null,null,null];if(p.bot){p.pl=myPool(p.ch);p.al=myAcc(p.ch)}});S.run=(S.run||0)+1;preS(S,S.from||0);S.ps.forEach(p=>p.hp=p.mx);se(S.pre?'click':'appear');push()},
 /* 報酬の画面。選んでいるあいだは自分の画面だけで持ち、「準備完了」でまとめて部屋主へ送る */
 rT(i){const L=RW.take,k=L.indexOf(i);if(k<0)L.push(i);else{L.splice(k,1);RW.drop.length=Math.min(RW.drop.length,L.length)}RW.enh=[];se('pick');rwDraw()},
 rD(i){const L=RW.drop,k=L.indexOf(i);if(k>=0)L.splice(k,1);else if(L.length<RW.take.length)L.push(i);else return;RW.enh=[];se('toss');rwDraw()},
 rE(i){const D=mkDeck(mine(),RW.take,RW.drop,RW.enh);if(RW.enh.length>=BAL.enh||!D||!canE(D[i]))return;RW.enh.push(i);se('lvup');rwDraw()},
 rU(){RW.enh.pop();se('click');rwDraw()},
 rA(i){const me=mine(),O=me.ax,k=RW.acc.indexOf(i);if(k>=0)RW.acc.splice(k,1);else RW.acc=S.pre?[...RW.acc.filter(x=>ACC[O[x]].k!=ACC[O[i]].k),i]:[i];RW.at=!S.pre&&RW.acc.length?autoA(me,O[i]):-1;se('pick');rwDraw()},
 rB(i){const me=mine(),id=me.ax[RW.acc[0]];if(!id||!canA(me,id,i))return;RW.at=i;se('item');rwDraw()},
 rS(n){const me=mine();if(!me||me.ready||n==0&&S.pre||n==-2&&!S.pre||n>=0&&(S.pre?['r','n'].some(k=>me.ax.some(x=>ACC[x].k==k)&&!RW.acc.some(i=>ACC[me.ax[i]].k==k)):RW.acc.length&&RW.at<0)||n>0&&RW.take.length!=RW.drop.length||n==-1&&S.pre&&me.ch!='slime'&&!RW.sp||Date.now()-stT<380)return;stT=Date.now();RW.step=n;rwDraw(1)},
 rP(i){RW.sp=spList(mine())[i];se('pick');rwDraw()},
 rOk(){if(Date.now()-stT<380)return;tell({k:'rw',f:S.floor,sp:RW.sp,take:RW.take,drop:RW.drop,enh:RW.enh,acc:RW.acc,at:RW.at});draw()},
 back(){if(!host)return;S.phase='lobby';S.ps=S.ps.filter(p=>!p.off);S.ps.forEach(p=>{p.ready=!!p.bot;p.dead=false});push()},
 play(i,hs){se('pick');tell({k:'play',i,hs})},shuf(hs){se('shuf');tell({k:'shuf',hs})}}
/* カードの説明は、マウスを自分で動かして乗せたときだけ開く。押したら閉じる。
   still＝押した場所か、止まっているマウスの下に新しいカードが出た場所。ここから6pxより動くまで開かない（指で押したあとは、本物のマウスが動くまで） */
let still=null,last=[-1,-1];const inM=e=>e.target.closest&&e.target.closest('#mlt'),far=e=>!still||!still[2]&&Math.hypot(e.clientX-still[0],e.clientY-still[1])>6
addEventListener('pointerdown',e=>{still=[e.clientX,e.clientY,e.pointerType!='mouse'];if(!still[2]&&inM(e)&&e.target.closest('.mcards'))hideCP()},true)
addEventListener('pointermove',e=>{if(e.pointerType!='mouse')return;last=[e.clientX,e.clientY];if(!still||!still[2]&&!far(e))return;still=null
 if(inM(e)&&!window.CPSRC)e.target.dispatchEvent(new PointerEvent('pointerover',{bubbles:true,pointerType:'mouse',clientX:e.clientX,clientY:e.clientY,detail:1}))},true)
addEventListener('pointerover',e=>{if(e.pointerType!='mouse'||!e.isTrusted||!inM(e))return;if(!still&&e.clientX==last[0]&&e.clientY==last[1])still=[...last,false];if(!far(e))e.stopPropagation()},true)
/* 画面を閉じた・落ちた・読み直した：冒険中なら、戻れるように残しておく */
addEventListener('pagehide',()=>{if(!S||V!='room')return;sv.put(1);if(host)bus.send({k:S.phase=='lobby'?'end':'wait',code:S.code});else bus.send({k:'bye',id:ME.id,code:S.code})})
/* 開き直したとき、10分以内の冒険があればマルチの入口を開いて「冒険に戻る」を出す */
if(!navigator.webdriver||window.__mltBack)addEventListener('load',()=>{const v=sv.get();if(!v||Date.now()-v.t>6e5)return;const t=setInterval(()=>{if(!document.querySelector('.ttl')||document.getElementById('mfFilm'))return;clearInterval(t);if(!document.getElementById('mlt'))MULTI.open()},300)})
})()
