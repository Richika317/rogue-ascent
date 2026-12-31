/* 称号：プレイ記録の条件を満たすと開放。プレイ記録の画面で選ぶと、みんなの履歴で名前の右に出る。
   開放は記録（ST()）からその場で判定するので、開放済みの一覧は保存しない。選んだ称号は ST().ttl（共有するプレイ記録に入る）。 */
(function(){
 const N=v=>+v||0,sum=o=>Object.values(o||{}).reduce((a,b)=>a+N(b),0)
 const st=()=>{try{hstInit()}catch(e){}return ST()}
 const H=3600
 const M=60,cl=t=>sum(t.cw),bs=t=>N(t.best),fast=m=>t=>bs(t)>0&&bs(t)<=m*M
 const pk=(t,k)=>N((t.fc||{})[k])
 // [id, 格(1銅〜10オリハルコン), 名前, 条件, 判定]
 const T10=(t,n)=>Object.keys(CH).filter(k=>N((t.cw||{})[k])>=n).length>=10;/* 好きな10人のキャラで踏破（v993 で「12人全員」から変更） */
 const _chU=()=>typeof SV=='undefined'?0:Object.keys(CH).filter(k=>!CH[k].c||(SV.ch||[]).includes(k)).length;
const FIX=[
  ['clr1',2,'はじめての踏破','100階を1回踏破する',t=>cl(t)>=1],
  ['clr5',3,'踏破の心得','100階を5回踏破する',t=>cl(t)>=5],
  ['clr10',4,'踏破の常連','100階を10回踏破する',t=>cl(t)>=10],
  ['clr30',7,'迷宮の覇者','100階を30回踏破する',t=>cl(t)>=30],
  ['clr50',8,'迷宮の支配者','100階を50回踏破する',t=>cl(t)>=50],
  ['clr100',10,'ローグアセント','100階を100回踏破する',t=>cl(t)>=100],
  ['allch',8,'万の運命を越えし者','10人のキャラで100階を踏破する',t=>T10(t,1)],
  ['allch5',10,'メニーフェイツ','10人のキャラで100階を5回ずつ踏破する',t=>T10(t,5)],
  ['spd90',3,'駆け足の踏破者','1時間30分以内に踏破する',fast(90)],
  ['spd60',5,'疾風の踏破者','1時間以内に踏破する',fast(60)],
  ['spd40',7,'迅雷の踏破者','55分以内に踏破する',fast(55)],
  ['spd30',9,'神速の踏破者','50分以内に踏破する',fast(50)],
  ['spd25',10,'タイムリーヴァー','45分以内に踏破する',fast(45)],
  ['dmg500',1,'強打','1回の攻撃で500ダメージを与える',t=>N(t.md)>=500],
  ['dmg1k',3,'一撃必殺','1回の攻撃で1000ダメージを与える',t=>N(t.md)>=1000],
  ['dmg5k',5,'破壊の化身','1回の攻撃で5000ダメージを与える',t=>N(t.md)>=5000],
  ['dmg10k',7,'万撃','1回の攻撃で10000ダメージを与える',t=>N(t.md)>=10000],
  ['dmg30k',8,'天地崩壊','1回の攻撃で30000ダメージを与える',t=>N(t.md)>=30000],
  ['enr2',3,'激昂を越えて','激昂の倍率×2以上の敵に勝つ',t=>N(t.enx)>=2],
  ['enr3',5,'怒りを鎮める者','激昂の倍率×3以上の敵に勝つ',t=>N(t.enx)>=3],
  ['enr5',8,'激昂の征服者','激昂の倍率×5以上の敵に勝つ',t=>N(t.enx)>=5],
  ['enr10',10,'エンレイジド','激昂の倍率×10以上の敵に勝つ',t=>N(t.enx)>=10],
  ['boss10',2,'ボス討伐隊','ボスを合計10回倒す',t=>sum(t.bk)>=10],
  ['boss50',4,'ボスハンター','ボスを合計50回倒す',t=>sum(t.bk)>=50],
  ['boss200',6,'王殺し','ボスを合計200回倒す',t=>sum(t.bk)>=200],
  ['allboss',5,'十王を討つ者','10体すべてのボスを倒す',t=>Object.keys(BHP).every(n=>N((t.bk||{})[n])>=1)],
  ['enemybook',7,'万魔を識る者','敵一覧図鑑をすべて埋める',t=>LOCS.every(l=>l.en.every(e=>seenE(e[0]))&&MINI.filter(e=>e[3]===l.n).every(e=>seenE(e[0])))&&BOSS.every(e=>seenE(e[0]))],
  ['uniq1',1,'ユニークとの遭遇','ユニークを1回倒す',t=>N(t.mk)>=1],
  ['uniq10',3,'ユニーク狩り','ユニークを合計10回倒す',t=>N(t.mk)>=10],
  ['uniq50',5,'異形の天敵','ユニークを合計50回倒す',t=>N(t.mk)>=50],
  ['kill100',1,'駆け出しの戦士','戦闘に合計100回勝つ',t=>N(t.kc)>=100],
  ['kill1k',3,'百戦錬磨','戦闘に合計1000回勝つ',t=>N(t.kc)>=1000],
  ['kill5k',6,'千軍万馬','戦闘に合計5000回勝つ',t=>N(t.kc)>=5000],
  ['run10',1,'旅立ち','冒険を10回終える',t=>sum(t.cr)>=10],
  ['run50',2,'冒険者','冒険を50回終える',t=>sum(t.cr)>=50],
  ['run100',4,'不屈の冒険者','冒険を100回終える',t=>sum(t.cr)>=100],
  ['run300',6,'終わらない旅','冒険を300回終える',t=>sum(t.cr)>=300],
  ['pt1',1,'迷宮の新顔','合計1時間遊ぶ',t=>N(t.pt)>=H],
  ['pt10',2,'冒険好き','合計10時間遊ぶ',t=>N(t.pt)>=10*H],
  ['pt50',5,'迷宮の住人','合計50時間遊ぶ',t=>N(t.pt)>=50*H],
  ['pt100',7,'迷宮に生きる者','合計100時間遊ぶ',t=>N(t.pt)>=100*H],
  ['inn50',1,'宿の常連','宿に50回泊まる',t=>pk(t,'i')>=50],
  ['pray50',1,'祈りの人','50回祈る',t=>pk(t,'p')>=50],
  ['chest50',1,'宝箱ハンター','宝箱を50回開ける',t=>pk(t,'c')>=50],
  ['oops10',1,'まぬけ','手札をうっかり合計10枚使う',t=>N(t.oops)>=10],
  ['luck',7,'幸運','連撃・連続魔法の指輪の追撃を10回連続で出す',t=>!!(t.ach||{}).luck],
  ['dodge3',3,'見切り','敵の攻撃を3回連続で回避する',t=>!!(t.ach||{}).dodge3],
  ['para3',2,'足がしびれて…','1回の戦闘で3回麻痺する',t=>!!(t.ach||{}).para3],
  ['slp3',2,'あと5分だけ…','1回の戦闘で3回眠る',t=>!!(t.ach||{}).slp3],
  ['frz3',2,'冷え冷えで草','1回の戦闘で3回氷結する',t=>!!(t.ach||{}).frz3],
  ['daikyo',5,'大凶','HPが満タンの状態から、敵のクリティカル1発で倒れる',t=>!!(t.ach||{}).daikyo],
  ['lv99',10,'カンスト','レベル50になる',t=>N(t.mlv)>=50],
  ['meiwaku',1,'迷惑客','ショップで何も買わずに次の階へ進む',t=>!!(t.ach||{}).meiwaku],
  ['hit100',7,'百裂','1回の攻撃で100ヒット以上（指輪の追撃も含む）',t=>!!(t.ach||{}).hit100],
  ['tut',1,'旅の始まり','チュートリアルをクリアする',t=>!!(typeof SV!='undefined'&&SV.tutDone)],
  ['chu5',2,'頼れる仲間たち','キャラを5人開放する（最初の2人を含む）',t=>_chU()>=5],
  ['chu10',3,'大所帯','キャラを10人開放する（最初の2人を含む）',t=>_chU()>=10],
  ['vill',1,'村人','1階で負ける',t=>!!(t.ach||{}).vill],
  ['lordl',4,'登頂失敗','迷宮の主に負ける',t=>!!(t.ach||{}).lordl],
  ['uqlose',1,'想定外','ユニークに負ける',t=>!!(t.ach||{}).uqlose],
  ['mobl',1,'慢心','ボスでもユニークでもない敵に負ける',t=>!!(t.ach||{}).mobl],
  ['slgol',2,'僕悪いスライムじゃないよ','スライムでゴーレムに負ける',t=>!!(t.ach||{}).slgol],
  ['gold10k',4,'大富豪','所持金10000G以上で冒険を終える',t=>N(t.mg)>=10000],
  ['boss500',8,'覇王討伐者','ボスを合計500回倒す',t=>sum(t.bk)>=500],
  ['uniq100',8,'異形の覇者','ユニークを合計100回倒す',t=>N(t.mk)>=100],
  ['kill10k',8,'万夫不当','戦闘に合計10000回勝つ',t=>N(t.kc)>=10000],
  ['run500',8,'永遠の旅人','冒険を500回終える',t=>sum(t.cr)>=500],
  ['pt200',8,'迷宮と共に在る者','合計200時間遊ぶ',t=>N(t.pt)>=200*H],
  ['gold30k',8,'黄金郷の主','所持金100000G以上で冒険を終える',t=>N(t.mg)>=100000],
  ['allboss10',8,'十王の天敵','10体すべてのボスを10回ずつ倒す',t=>Object.keys(BHP).every(n=>N((t.bk||{})[n])>=10)],
  ['allch3',9,'十の運命を継ぐ者','10人のキャラで100階を3回ずつ踏破する',t=>T10(t,3)],
  ['dmg50k',9,'星砕き','1回の攻撃で50000ダメージを与える',t=>N(t.md)>=50000],
  ['enr7',9,'狂乱を制す者','激昂の倍率×7以上の敵に勝つ',t=>N(t.enx)>=7]
 ]
 // キャラごと（使い手・達人・極み）とボスごと（討伐・天敵）
 // [名前の後ろ, 踏破回数, 格, id の番号]（v982 で達人 5→3回、マスター 20→10回にしたが、付けている人のために id は ch5_・ch20_ のまま。英雄は v982 で追加。v1038 で英雄 5→4回、マスター 10→5回、ユーザーの指示）
 const CHT=[['の使い手',1,2,1],['の達人',3,4,5],['の英雄',4,5,'h5'],['マスター',5,6,20]]
 // マスター（5回踏破）の称号はキャラの特徴に合わせた名前（ユーザーの指示）
 // 使い手（1回）・達人（3回）・英雄（4回）もキャラに合わせた名前（ユーザーの指示）。並びは格の低い順
 const CHN={war:['若き剣士','緋の剣客','紅蓮の剣豪'],mage:['見習い魔導士','星読みの魔術師','星環の賢者'],priest:['祈りの見習い','癒しの巫女','光環の大司祭'],rogue:['影の新入り','疾風の盗賊','毒刃の暗殺者'],val:['連撃の乙女','戦場の舞姫','天翔ける戦姫'],gra:['盾の見習い騎士','鉄壁の騎士','白銀の守護騎士'],ast:['星降る少女','蒼星の術士','魔障の星姫'],gard:['忠実なる執事','老練の剣士','刃を秘めし家令'],wulf:['気丈なお嬢様','月夜の令嬢','狂月の獣姫'],slime:['ぷるぷるの新入り','なりきり名人','百変化の魔物'],gori:['五の心得','五撃の豪傑','五天の剛拳'],far:['バシア','ロード','エドワード'],noct:['気まぐれな吸血姫','紅き牙の姫君','夜を統べる血の姫']}
 const MST={war:'紅刃を極めし剣聖',mage:'星を統べる大魔導師',priest:'慈光を纏いし聖女',rogue:'疾影を駆ける暗殺者',val:'不滅なる天の戦乙女',gra:'何者も通さぬ聖盾',ast:'蒼き魔力の守護星',gard:'銀刃を振るう執事長',wulf:'月に狂いし銀狼姫',slime:'千の姿を持つ覇者',gori:'ごりなお',far:'NOGET',noct:'真紅の杯を掲げる夜の女王'}
 const gen=()=>{const L=[]
  Object.keys(CH).filter(k=>CH[k]&&CH[k].n).forEach(k=>CHT.forEach(([s,n,r,q])=>L.push({id:'ch'+q+'_'+k,r,n:(q==20?MST[k]:(CHN[k]||[])[[1,5,'h5'].indexOf(q)])||CH[k].n+s,d:`${CH[k].n}で100階を${n}回踏破する`,ok:t=>N((t.cw||{})[k])>=n})))
  Object.keys(BHP).forEach((b,i)=>{const r=i<3?1:i<6?2:i<9?3:4
   L.push({id:'bk1_'+i,r,n:b+'討伐',d:`${b}を倒す`,ok:t=>N((t.bk||{})[b])>=1})
   L.push({id:'bk10_'+i,r:r+3,n:b=='迷宮の主'?'ラスボス':b+'の天敵',d:`${b}を10回倒す`,ok:t=>N((t.bk||{})[b])>=10})})
  // ボスに負けると開放（ユーザーの指示。迷宮の主は FIX の「登頂失敗」）
  const BL={'ゴーレム':'ぺしゃんこ','オークキング':'今日のごちそう','炎竜':'丸焦げ','骸骨王':'骨抜き','闇の騎士':'敗北者','氷の女王':'氷漬け','雷獣':'電気ショック','堕天使長':'爆睡','魔王の影':'ノーガード'}
  Object.keys(BHP).forEach((b,i)=>{if(BL[b])L.push({id:'bl_'+i,r:i<3?1:i<6?2:3,n:BL[b],d:`${b}に負ける`,ok:t=>!!((t.ach||{}).bl||{})[b]})})
  return L}
 let LC=null
 const list=()=>LC||(LC=FIX.map(([id,r,n,d,ok])=>({id,r,n,d,ok})).concat(gen()))
 // 新しく数える記録：戦闘の勝利数、勝ったときの激昂の倍率の最大、冒険を終えたときの所持金の最大
 try{const _w=win;win=function(){try{if(B&&B.e&&!B.wcnt&&G&&!G.sim&&!window.TUT){const t=ST();t.kc=N(t.kc)+1;const m=typeof enrMul=='function'?enrMul():1;if(m>N(t.enx))t.enx=+m.toFixed(2)}}catch(e){}const r=_w.apply(this,arguments);try{if(G&&!G.sim&&!window.TUT){const t=ST();if(N(G.lv)>N(t.mlv))t.mlv=N(G.lv)}}catch(e){}return r}}catch(e){}
 // 1回の行動ごとの記録：連続回避・1戦闘の状態異常の回数・大凶（v982 から数える）
 try{const _a=act;act=function(c,P){
  let pre=null;try{if(B&&B.S&&G&&!G.sim&&!window.TUT&&!P){const p=B.S.p||{};pre={hp:G.hp,full:G.hp>=maxHP(),pa:p.para>0,fz:p.frz>0,sl:!!p.slp};B.ecr=0}}catch(e){}
  const r=_a.apply(this,arguments)
  try{if(pre){const t=ST(),a=t.ach=t.ach||{},p=B.S.p||{},cc=B.__cc=B.__cc||{pa:0,fz:0,sl:0}
   if(c&&ATK.includes(c.t)){B.__dst=B.evd?(B.__dst||0)+1:0;if(B.__dst>=3)a.dodge3=1}
   if(!pre.pa&&p.para>0&&++cc.pa>=3)a.para3=1
   if(!pre.fz&&p.frz>0&&++cc.fz>=3)a.frz3=1
   if(!pre.sl&&p.slp&&++cc.sl>=3)a.slp3=1
   if(pre.full&&B.ecr&&G.hp<=0)a.daikyo=1}}catch(e){}
  return r}}catch(e){}
 // 百裂：プレイヤーの1回の行動（指輪の追撃も含む）で敵に100回以上ヒット（v982 から）
 try{const _h=hit;hit=function(toE){try{if(toE&&B&&B.__hc!=null)B.__hc++}catch(e){}return _h.apply(this,arguments)}}catch(e){}
 try{const _a2=act;act=function(c,P){const on=P&&B&&G&&!G.sim&&!window.TUT;if(on)B.__hc=0;try{return _a2.apply(this,arguments)}finally{try{if(on){if(B.__hc>=100){const t=ST();(t.ach=t.ach||{}).hit100=1}B.__hc=null}}catch(e){}}}}catch(e){}
 try{const _r=recStat;recStat=function(win){try{if(G&&!G.sim&&!window.TUT){const t=ST();if(N(G.gold)>N(t.mg))t.mg=N(G.gold);if(!win&&N(G.floor)<=1){t.ach=t.ach||{};t.ach.vill=1}if(!win&&G.ch=='slime'&&B&&B.e&&(B.e.bn||B.e.n)=='ゴーレム'){t.ach=t.ach||{};t.ach.slgol=1}if(!win&&B&&B.e&&(B.e.bn||B.e.n)=='迷宮の主'){t.ach=t.ach||{};t.ach.lordl=1}if(!win&&B&&B.e&&!B.e.boss){t.ach=t.ach||{};if(B.e.mini)t.ach.uqlose=1;else t.ach.mobl=1}if(!win&&B&&B.e&&BHP[B.e.bn||B.e.n]){t.ach=t.ach||{};const bl=t.ach.bl=t.ach.bl||{};bl[B.e.bn||B.e.n]=1}}}catch(e){}return _r.apply(this,arguments)}}catch(e){}
 // ショップ：買ったかどうか（カード・回復・アクセサリー）と、買わずに出たか
 try{const _y=yes;yes=function(){const g0=G&&G.gold;const r=_y.apply(this,arguments);try{if(G&&G.shop&&N(G.gold)<N(g0))G.shop.__bought=1}catch(e){}return r}}catch(e){}
 // 迷惑客：その階のショップで何も買わずに次の階へ進んだら（入り直しても、買わなければ開放）
 try{const _l=leaveShop;leaveShop=function(){try{if(G&&G.shop&&!G.shop.bye&&!G.sim&&!window.TUT)G.__mw=G.shop.__bought?0:N(G.floor)}catch(e){}return _l.apply(this,arguments)}}catch(e){}
 try{const _f=floor;floor=function(){try{if(G&&G.__mw&&N(G.floor)>G.__mw){if(!(G.shop&&G.shop.__bought)&&!G.sim&&!window.TUT){const t=ST();t.ach=t.ach||{};t.ach.meiwaku=1}G.__mw=0}}catch(e){}return _f.apply(this,arguments)}}catch(e){}
 const wb=s=>document.documentElement.lang!=='ja'?eh(window.Stage?.label(s)||s):eh(s).replace(/(の|で|を|に|以内に)(?=[^<])/g,'$1<wbr>')
 const byId=id=>list().find(x=>x.id==id)
 const name=id=>{const x=id&&byId(String(id));return x?x.n:''}
 const RK=['','bronze','silver','gold','jade','sapphire','ruby','amethyst','platinum','diamond','orichalcum'],RN=['','銅','銀','金','翡翠','サファイア','ルビー','アメジスト','プラチナ','ダイヤ','オリハルコン']
 const rk=id=>{const x=id&&byId(String(id));return x?RK[x.r]||'bronze':''}
 const cur=()=>{const t=st(),x=byId(t.ttl);if(!x)return'';try{return x.ok(t)?x.id:''}catch(e){return''}}
 window.TTL={list,name,cur,rk}
 window.ttlTag=id=>{const n=name(id);return n?` <small class="ttlTag t-${rk(id)}" data-t="${eh(String(id))}" translate=no>${eh(window.Stage?.t(n)||n)}</small>`:''}
 window.ttlSet=id=>{const t=st();t.ttl=id||'';try{save()}catch(e){}try{onPlayer()}catch(e){}const o=document.getElementById('stv');if(o)statView()}
 let VF='all'
 window.ttlView=v=>{VF=v;statView()}
 window.ttlSec=()=>{const t=st(),L=list(),c=cur(),open=L.filter(x=>{try{return x.ok(t)}catch(e){return 0}}),vis=x=>VF=='all'||(VF=='open')==open.includes(x)
  // 言葉の途中で折り返さない：区切りの位置だけで折り返す
  const btn=x=>{const ok=open.includes(x),on=x.id==c
   return `<button class="ttlB t-${RK[x.r]}${on?' on':''}${ok?'':' lock'}" ${ok?`onclick="ttlSet('${x.id}')"`:'aria-disabled=true'}><b>${ok?'':'🔒 '}${wb(x.n)}</b><small>${wb(x.d)}</small></button>`}
  return `<div class="panel ttlP" style="text-align:left;margin:6px 0"><h3 class=k style="margin:0 0 4px">🏅 称号 <small>（${open.length}/${L.length} 開放）</small></h3><div style="margin-bottom:6px">いまの称号：${c?ttlTag(c):'<b>なし</b>'}${c?` <button onclick="ttlSet('')">外す</button>`:''}<br><small style="color:var(--mu)">選んだ称号は、みんなの履歴で名前の右に表示されます</small></div><div class=ttlF>${[['all','すべて'],['open','開放済み'],['lock','未開放']].map(([k,n])=>`<button class="${VF==k?'on':''}" onclick="ttlView('${k}')">${n}</button>`).join('')}</div>${RK.slice(1).map((k,i)=>{const g=L.filter(x=>x.r==i+1);if(!g.length)return'';const n=g.filter(x=>open.includes(x)).length,v=g.filter(vis);return`<div class=ttlH><span class="ttlTag t-${k}">${RN[i+1]}</span> <small>${n}/${g.length}</small></div>${v.length?`<div class=ttlG>${v.map(btn).join('')}</div>`:''}`}).join('')}</div>`}
 // みんなの履歴：名前の右に称号（その人のプレイ記録に入っている称号。自分の分は今の称号）
 const _on=onlName
 onlName=function(r){let id=''
  try{id=(ON.suid&&r.uid==ON.suid)?cur():((ON.pstat||{})[r.uid]||{}).ttl}catch(e){}
  const h=_on.apply(this,arguments)
  if(!id)return h
  const i=h.indexOf('</span>')
  return i<0?h+ttlTag(id):h.slice(0,i+7)+ttlTag(id)+h.slice(i+7)}
 // プレイ記録：画面の横幅いっぱいに、欄を並べて表示。自分の記録では称号の欄を先頭に
 const _sv=statView
 statView=function(src,nm){
  // 描き直しても、見ていた位置（スクロール）を保つ（称号を付けたときに上へ戻らないように）
  const o0=document.getElementById('stv'),p0=o0&&o0.querySelector('.panel.win'),sc=p0?p0.scrollTop:0
  _sv.apply(this,arguments)
  const o=document.getElementById('stv'),p=o&&o.querySelector('.panel.win');if(!p)return
  if(sc)requestAnimationFrame(()=>{p.scrollTop=sc})
  p.classList.add('stvWide')
  const secs=[...p.children].filter(e=>e.classList&&e.classList.contains('panel'))
  if(secs.length){const g=document.createElement('div');g.className='stvGrid';secs[0].before(g);secs.forEach(e=>g.appendChild(e))
   if(!src){const w=document.createElement('div');w.innerHTML=ttlSec();p.insertBefore(w.firstChild,g)}}
  if(sc)p.scrollTop=sc}

 // 称号の詳細：みんなの履歴の小さな称号にマウスを乗せる（スマホは長押し）と、カードと同じように詳細を出す（プレイ記録の一覧は条件が書いてあるので出さない）
 const tipHide=()=>{const d=document.getElementById('ttip');if(d)d.remove()}
 const tipShow=(el,x,y)=>{const x0=byId(el.dataset.t);if(!x0)return;tipHide();let ok=0;try{ok=!!x0.ok(st())}catch(e){}
  const mine=!!el.closest('#stv'),d=document.createElement('div');d.id='ttip'
  d.innerHTML=`<div class="ttlTag t-${RK[x0.r]}" style="margin:0;font-size:15px;padding:3px 10px">${eh(x0.n)}</div><div class=ttipR>${RN[x0.r]}のプレート</div><div class=ttipC>条件：${wb(x0.d)}</div>${mine?`<div class=ttipS style="color:${ok?'#7dffb0':'#ff9b9b'}">${ok?'✓ 開放済み':'🔒 未開放'}</div>`:''}`
  document.body.appendChild(d);const r=d.getBoundingClientRect(),W=innerWidth,H=innerHeight
  let l=x+14,t=y+14;if(l+r.width>W-6)l=Math.max(6,x-r.width-14);if(t+r.height>H-6)t=Math.max(6,y-r.height-14);d.style.left=l+'px';d.style.top=t+'px'}
 document.addEventListener('mouseover',e=>{const el=e.target.closest&&e.target.closest('[data-t].ttlTag');if(el&&!el.closest('#ttip,#stv'))tipShow(el,e.clientX,e.clientY);else if(!el)tipHide()},true)
 document.addEventListener('mousemove',e=>{const d=document.getElementById('ttip');if(!d)return;const el=e.target.closest&&e.target.closest('[data-t].ttlTag');if(!el||el.closest('#stv'))return tipHide();const r=d.getBoundingClientRect();let l=e.clientX+14,t=e.clientY+14;if(l+r.width>innerWidth-6)l=Math.max(6,e.clientX-r.width-14);if(t+r.height>innerHeight-6)t=Math.max(6,e.clientY-r.height-14);d.style.left=l+'px';d.style.top=t+'px'},true)
 let lp=0;document.addEventListener('touchstart',e=>{const el=e.target.closest&&e.target.closest('[data-t].ttlTag');clearTimeout(lp);if(!el||el.closest('#stv'))return tipHide();const p=e.touches[0];lp=setTimeout(()=>tipShow(el,p.clientX,p.clientY-60),420)},{passive:true,capture:true})
 document.addEventListener('touchend',()=>{clearTimeout(lp)},{passive:true,capture:true})
 document.addEventListener('touchmove',()=>{clearTimeout(lp)},{passive:true,capture:true})
 const css=document.createElement('style')
 css.textContent=`#stv{padding:6px!important}
#stv .panel.win.stvWide{max-width:none!important;width:100%;height:100%;box-sizing:border-box}
#stv .stvGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:0 8px;align-items:start}
#stv .stvGrid>.panel{margin:4px 0!important}
.ttlH{margin:10px 0 4px;font-weight:700}.ttlH .ttlTag{margin-left:0;font-size:13px}
.ttlG{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(30%,170px),1fr));gap:5px}
.ttlF{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0}.ttlF button.on{outline:2px solid #ffd84a}
.ttlB{font-size:13px!important;width:auto!important;min-width:0!important;margin:0!important;word-break:keep-all;overflow-wrap:normal;display:flex;flex-direction:column;align-items:flex-start;text-align:left;gap:2px;padding:6px 8px;min-height:0;line-height:1.25}
.ttlB small{color:var(--mu);font-size:11px;font-weight:400}
.ttlB{position:relative;overflow:hidden;border-radius:9px!important;border:1px solid var(--tb,#888)!important;background:var(--tg)!important;color:var(--tc)!important;box-shadow:var(--tx,none),inset 0 1px 0 rgba(255,255,255,.35)!important}
.ttlB small{color:var(--tc)!important;opacity:.78}
.ttlB.on{outline:3px solid #fff;outline-offset:1px}
.ttlB b,.ttlB small,.ttlTag{-webkit-text-stroke:0!important;text-shadow:none!important;paint-order:normal!important}
.ttlB.on::after{content:'装備中';position:absolute;right:4px;bottom:3px;font-size:10px;font-weight:900;padding:0 4px;border-radius:4px;background:rgba(0,0,0,.55);color:#fff}
.ttlB.lock{filter:grayscale(.85) brightness(.55);opacity:.75}
#ttip{word-break:keep-all;position:fixed;z-index:100000;pointer-events:none;max-width:260px;padding:10px 12px;border-radius:10px;background:rgba(12,18,28,.96);border:1px solid #c9a35a;box-shadow:0 6px 18px rgba(0,0,0,.6);color:#fff;font-size:13px;line-height:1.5}
#ttip .ttipR{margin-top:6px;color:#ffd84a;font-weight:700;font-size:12px}#ttip .ttipC{margin-top:2px}#ttip .ttipS{margin-top:4px;font-weight:700}
.ttlTag{display:inline-block;vertical-align:middle;margin-left:4px;padding:1px 7px;border-radius:6px;font-size:11px;font-weight:900;line-height:1.5;white-space:nowrap;border:1px solid var(--tb);background:var(--tg);color:var(--tc);box-shadow:var(--tx,none),inset 0 1px 0 rgba(255,255,255,.35);position:relative;overflow:hidden;}
.t-bronze{--tb:#d79a66;--tc:#fff2e4;--tg:linear-gradient(135deg,#6e3f1f,#b8794a 45%,#7a4724)}
.t-silver{--tb:#c9d0d8;--tc:#1d232b;--tg:linear-gradient(135deg,#737b86,#c9d0d8 45%,#858e99)}
.t-gold{--tb:#fff1a8;--tc:#3a2600;--tg:linear-gradient(135deg,#a8780e,#ffe27a 45%,#c9950f);--tx:0 0 6px rgba(255,210,80,.55)}
.t-jade{--tb:#9ff0c4;--tc:#fff;--tg:linear-gradient(135deg,#0f5a3a,#3fbf82 45%,#167048);--tx:0 0 7px rgba(80,220,150,.6)}
.t-sapphire{--tb:#9fd0ff;--tc:#fff;--tg:linear-gradient(135deg,#0b2f78,#3d8cff 45%,#123f9a);--tx:0 0 8px rgba(70,150,255,.7)}
.t-ruby{--tb:#ffb3c0;--tc:#fff;--tg:linear-gradient(135deg,#6e0a1e,#ff3d5e 45%,#8f1029);--tx:0 0 9px rgba(255,60,95,.75);animation:ttlPulse 2.4s ease-in-out infinite}
.t-orichalcum{--tb:#fff2b0;--tc:#3a1a00;--tg:linear-gradient(120deg,#ffcf4a,#ff8a3d 15%,#ff5fa2 30%,#b77bff 45%,#5fd4ff 60%,#7dffb0 75%,#ffe36b 90%,#ffcf4a);--tx:0 0 10px rgba(255,200,90,.95),0 0 22px rgba(255,120,200,.6),0 0 34px rgba(120,200,255,.45);background-size:400% 100%!important;animation:ttlIri 3s linear infinite,ttlPulse 1.6s ease-in-out infinite;font-weight:900}
.t-orichalcum::after{content:'✦';position:absolute;right:3px;top:0;font-size:10px;color:#fff;text-shadow:0 0 6px #fff;animation:ttlTw 1.2s ease-in-out infinite;pointer-events:none}
.ttlB.on.t-orichalcum::after{content:'装備中';font-size:10px;top:auto;text-shadow:none;animation:none}
.t-amethyst{--tb:#e2c4ff;--tc:#fff;--tg:linear-gradient(135deg,#3f1670,#a56bf5 45%,#5a2399);--tx:0 0 8px rgba(176,110,255,.7)}
.t-platinum{--tb:#fff;--tc:#13314a;--tg:linear-gradient(135deg,#bfe3ff,#ffffff 38%,#e3f3ff 55%,#a9d4f5);--tx:0 0 0 1px #7fc4f2,0 0 12px rgba(150,215,255,.95)}
.t-diamond{--tb:#fff;--tc:#0f1e33;--tg:linear-gradient(120deg,#9ff3ff,#ffffff 20%,#ffc6f3 40%,#c7d5ff 60%,#fff7c2 80%,#9ff3ff);--tx:0 0 12px rgba(160,240,255,.9),0 0 22px rgba(255,170,240,.5);background-size:300% 100%!important;animation:ttlIri 4s linear infinite}
.t-platinum::before,.t-diamond::before,.t-orichalcum::before{content:'';position:absolute;top:0;bottom:0;left:-60%;width:40%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.85),transparent);transform:skewX(-20deg);animation:ttlShine 2.6s ease-in-out infinite;pointer-events:none}
.t-diamond::before{animation-duration:1.8s}
.ttlB.lock::before,.ttlB.lock::after{display:none}.ttlB.lock{animation:none}
@keyframes ttlPulse{50%{filter:brightness(1.18)}}
@keyframes ttlTw{50%{opacity:.2;transform:scale(.6)}}
@keyframes ttlShine{0%{left:-60%}60%,100%{left:130%}}
@keyframes ttlIri{to{background-position:300% 0}}`
 document.head.appendChild(css)
})();
