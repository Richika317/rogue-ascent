/* ===== 新キャラ：ノクティリア（吸血鬼）と、v993 で足した指輪・専用カード ===== */
(()=>{
/* ---------- ノクティリア本体 ---------- */
HPM.noct=4;MPB.noct=60;MPG.noct=6;
CH.noct={n:'ノクティリア',cl:'吸血鬼',hp:40,deck:dk({a7:7,d1:3,h2:3,a11:3,a16:4}),d:'吸血型 HP40 MP60（レベルアップでHP+4・MP+6）',c:4,st:'noct_st',bu:'noct_bu',fc:'noct_fc',fch:'noct_fc2'};
ABL.noct='吸血のカードの効果が4倍になる　吸血のカードは盾で削った分も吸収し、CTが0.8秒短くなる　物理攻撃はすべて与えたダメージの4分の1を吸収する　吸収してあふれた分はオーバーヒールになる（上限は最大HPと同じ量）　吸収したHPの4分の1のMPも回復する　魔法攻撃の威力が1.2倍になる　ボス・ユニークとの戦いでは氷結のカードの成功率が1.5倍になる　レベルアップでHP+4・MP+6';
CH.noct.d+='　固有：'+ABL.noct;
CHCAT.noct='モンスター';CHGR.noct='普通';CHDF.noct=3;
/* v998: keep character order consistent in all listings. */
for(const k of orderNoct(Object.keys(CH))){const c=CH[k];delete CH[k];CH[k]=c}
CHP.noct={pers:'気分屋の吸血鬼　一人称は「わらわ」で、「わらわは○○を欲しておる」「くるしゅうない」と古風に話す',kind:'美味しい血を求めて旅をしている吸血鬼　吸血と回復の力が強く、あふれた血はオーバーヒールとして蓄える　スペシャルはノクト・ドレイン・スカーレット・スパイラル・ブラッド・グレイルの3種類'};
BSAY.noct={start:['わらわは美味しい血を欲しておる','ふむ、そなたの血はどんな味かのう','くるしゅうない、かかってまいれ'],boss:['大物じゃな…さぞ濃い血であろう','わらわの食事の邪魔をするでない','よかろう、相手をしてやるぞ'],hurt:['むっ…無礼者め','わらわに傷をつけるとは…','痛いではないか！'],pinch:['血が…足りぬ…','わらわはまだ…満たされておらぬ…','こ、ここで倒れるわけには…']};
PLN.noct={idle:['血の味がする品はないのかえ','ふむ、どれも気分ではないのう','わらわの目にかなう品はどれじゃ','店主、退屈じゃぞ'],buy:['これをもらおう','くるしゅうない、包むがよい','気に入ったぞ'],bye:['また来てやるぞ','気が向いたら寄ってやろう'],poor:['む…金が足りぬとは','わらわを待たせるでない…金が要るのう'],rich:['金ならあるぞ、好きに並べるがよい','くるしゅうない、全部見せよ']};
/* ボスとの会話（10階〜100階の順に、ノクティリア→ボス→ノクティリア） */
BLC.noct=[["石の塊か…血が一滴も流れておらぬではないか","侵入者…検知。体温、異常ニ低イ","無礼な石ころめ。砕いて椅子にでもしてくれようぞ"],["ふむ、脂っこそうな血じゃのう…気が進まぬ","ガハハ！ちっこい嬢ちゃんが、オレ様を食う気か！","くるしゅうない。味見くらいはしてやろうぞ"],["竜の血…！わらわは、それを欲しておったのじゃ","夜の眷属よ、我が炎で朝日を見せてやろう","熱い血ほど美味と聞く。冷める前にいただくぞ"],["骨だけとは…わらわに、何を飲めと言うのじゃ","カタカタ…同じ不死者よ、我が軍に加わらぬか","断る。食卓に骨しか出ぬ城など、ごめんじゃ"],["よい鎧じゃ。中身も、さぞ上等な血であろうな","…その牙。夜の血族か。ならば加減はせぬ","くるしゅうない。全力の血ほど、よく巡るものじゃ"],["凍った血は、舌ざわりが悪くて好かぬのう","あら、冷たい肌。あなた、わたくしの氷に似合うわ","わらわを飾ろうなど百年早い。そなたこそ溶かしてやろうぞ"],["ええい、吠えるでない。耳に障るわ","グルル…！血の匂い…貴様、何人喰った！","覚えておらぬ。そなたの分は、覚えておいてやろうぞ"],["天使の血とは珍しい。堕ちた味も、また一興じゃ","穢れた夜の者が、天に牙を剥くか","天から落ちてきたのは、そなたの方であろう？"],["闇ならば、わらわの庭じゃ。どくがよい","その渇き…永遠に満たされぬ絶望をくれてやろう","渇くからこそ、次の一杯が美味いのじゃ。知らぬのか？"],["ようやく最奥か。待ちくたびれて、喉がからからじゃ","よくぞ来た、夜を統べる姫よ。何を望む","決まっておろう。わらわは…そなたの血を欲しておる！"]];
DLN.noct=['わらわが…ここで…','もっと…血が…欲しかった…','つまらぬ…幕引きじゃ…'];
PARSAY.noct={s:['か、体が…しびれて動かぬ…'],e:['ふう、ようやく動けるわ']};
FRZSAY.noct={s:['さ、寒い…わらわを凍らせるとは…'],e:['ふん、溶けたぞ']};
SHH.noct={phys:['牙を立てるのに良さそうじゃ','くるしゅうない、もらっておこう'],magic:['魔法も悪くないのう','わらわの手にかかれば造作もない'],heal:['血の巡りが良くなりそうじゃ','血の巡りを整えるぞ'],status:['凍らせて、ゆっくりいただくとしよう','ふむ、面白い術じゃ'],support:['あると便利じゃな','気分次第で使ってやろう'],ring:['美しい指輪じゃ','わらわに似合うかのう'],neck:['首元は大事じゃからのう','血の色の宝石はないのかえ'],enh:['もっと強くするのじゃ','くるしゅうない、鍛えるがよい'],rest:['少し休むとしよう','夜はまだ長いぞ']};
CI.noct={bg:'town',f:[[.5,.12],[.3,.3],[.6,.5]],jo:'noct_lg',an:'noct_an',o:'50% 12%',a:'<span style="white-space:nowrap">わらわはノクティリア</span>　<span style="white-space:nowrap">美味しい血を欲しておる</span>',b:'くるしゅうない、かかってまいれ！'};
CAMS.noct=[[0,[.5,.12],2.4,0,'s',0,0],[400,[.5,.12],2.3,2200,'io',0,0],[2700,[.3,.3],2.5,1700,'io',0,0],[4400,[.6,.5],2.4,1000,'io',0,0],[5000,[.5,.5],1.3,600,'io',0,0]];CSE.noct=[[2700,'whiff']];

/* ---------- スペシャル ---------- */
const NSP={sp_y1:{n:'ノクト・ドレイン',t:'spnd',v:0,tier:99,e:'🩸'},sp_y2:{n:'スカーレット・スパイラル',t:'spss',v:0,tier:99,e:'🌀'},sp_y3:{n:'ブラッド・グレイル',t:'spbg',v:0,tier:99,e:'🍷'}};
Object.assign(SPC,NSP);Object.assign(CARDS,NSP);
Object.assign(CT,{sp_y1:5,sp_y2:3,sp_y3:10});
Object.assign(FR,{spnd:'attack',spss:'attack',spbg:'magbar',bdef:'defence',fmoon:'magup',lupx:'atkup',bmaj:'freeze'});
Object.assign(TL,{spnd:'吸収',spss:'攻撃',spbg:'不発',bdef:'防御',fmoon:'使用不可',lupx:'変身延長',bmaj:'氷結'});
Object.assign(CATN,{'ノクト・ドレイン':'吸収','スカーレット・スパイラル':'攻撃','ブラッド・グレイル':'不発'});
SPOOL.noct=['sp_y1','sp_y2','sp_y3'];SPOOL.noct.forEach(k=>SPW.add(k));/* 専用の絵 images/cards/spw4_y1〜3（ユーザー提供、v1033） */
SE.spnd=SE.spss=SE.spbg=SE.bdef=SE.lupx=SE.bmaj=()=>{try{SE.spimp()}catch(e){}};

/* ---------- 専用カード（ショップで50階から・デッキに1枚・最大強化で変化） ---------- */
Object.assign(CARDS,{
 bt1:{n:'未熟な執事',t:'def',v:1,tier:1,e:'🫖',c:3,only:'gard',minF:50},bt2:{n:'コンプリート・バトラー',t:'bdef',v:100,tier:3,e:'🎩',nr:1},
 lm1:{n:'恐怖の月',t:'fmoon',v:0,tier:1,e:'🌑',c:3,only:'wulf',minF:50},lm2:{n:'ルプス・エクステンド',t:'lupx',v:2,tier:3,e:'🌕',nr:1},
 bi1:{n:'かみつく',t:'atk',v:1,tier:1,e:'🦷',c:3,only:'noct',minF:50},bi2:{n:'マジェスティ・ドレイン',t:'bmaj',v:0,tier:3,e:'🩸',nr:1}});
Object.assign(CT,{bt1:10,bt2:5,lm1:1,lm2:3,bi1:10,bi2:2});
['bt1','bt2','lm1','lm2','bi1','bi2'].forEach(k=>EXCL.add(k));Object.assign(EVO,{bt1:'bt2',lm1:'lm2',bi1:'bi2'});

/* ---------- 指輪 ---------- */
Object.assign(ACC,{
 nocr:{n:'ノクティリアリング',e:RI_,k:'r',d:'吸収（吸血のカード・攻撃の吸収）で回復する量が2倍になる（ノクティリアが付けると3倍）',c:5},
 mirr:{n:'ミレイリング',e:RI_,k:'r',d:'ショップの品物がセール（半額）になる確率が3倍になる',c:4},
 wulr:{n:'ウルフィアリング',e:RI_,k:'r',d:'自分にかけるバフ（攻撃アップ・魔力アップ・防御アップ・回避・マジックバリア）が1ターン長く続く　ウルフィアが付けると、変身しているターンが2ターン増える',c:5}});

/* ---------- 吸収とオーバーヒール ---------- */
const NC=()=>!!(G&&G.ch=='noct');
const absRing=()=>A('nocr')?(NC()?3:2):1;
/* プレイヤーが吸収で a 回復。ノクティリアはあふれた分がオーバーヒール（最大HPの2倍まで）、吸収した4分の1のMPも回復 */
function absGive(a,mp){
 a=Math.max(0,Math.round(a));if(!a)return'';
 if(!NC()){hl(true,a);return`（吸収${a}）`}
 const g=Math.max(0,Math.min(a,capHP()-G.hp));if(g>0){G.hp+=g;popN('p',''+g,'#4fe08a',g)}if(G.hp>maxHP()&&B)B.ovq=1;
 let m=0;if(mp!==0){m=Math.max(0,Math.min(Math.floor(a/4),maxMP()-G.mp));if(m>0){G.mp+=m;setTimeout(()=>{try{popN('p','MP+'+m,'#6fb4ff',0,1)}catch(e){}},200)}}
 return`（吸収${a}${G.hp>maxHP()?'・オーバーヒール'+(G.hp-maxHP()):''}${m?'・MP+'+m:''}）`}
window.absGive=absGive;
window.absorbFx=function(P,c,t,div,shield=0){
 if(P&&NC()&&div&&(c.t=='drain'||c.drain))t+=Math.max(0,shield);
 let phys=0;if(P&&NC()&&!div&&!c.mg&&!SPC[String(c.id||'').split('+')[0]]&&ATK.includes(c.t)&&c.t!='spice'){div=4;phys=1}
 if(!div||!(t>0))return'';
 let a=Math.ceil(t/div);
 if(!P){hl(false,a);return'（吸収）'}
 if(NC()&&!phys)a*=4;/* 吸血カードだけ4倍、物理攻撃の吸収は1/4のまま */
 return absGive(a*absRing())};

/* 吸血CT-0.8秒／ブラッド・グレイル強化でCT-1秒ずつ */
const nocCT=(c,p)=>{if(!c||c.chg)return p;let q=p;if(NC()&&(c.t=='drain'||c.drain))q-=.8;if(String(c.id||'').split('+')[0]=='sp_y3')q-=spLv('sp_y3');return q<p?Math.max(Math.min(CT_MIN,c.ct||0),+q.toFixed(2)):p};
{const _ec=effCT;effCT=function(c){return nocCT(c,_ec.apply(this,arguments))}}

/* ボス戦では氷結のカードの成功率が1.5倍 */
{const _u=unresistedChance;unresistedChance=function(c,P){if(P&&NC()&&c&&c.t=='freeze'&&typeof B!='undefined'&&B&&B.e&&(B.e.boss||B.e.mini))return Math.min(100,Math.max(0,statusChance(c,P)*1.5));return _u.apply(this,arguments)}}

/* ---------- 使えないカード・変身中だけのカード ---------- */
const lmLock=c=>{const id=String(c&&c.id||'').split('+')[0];return id=='lm1'||(id=='lm2'&&!(typeof wfOn=='function'&&wfOn()))};
{const _fl=fLock;fLock=function(c){return _fl.apply(this,arguments)||lmLock(c)}}
{const _dH=dealHand;dealHand=function(){const h=_dH.apply(this,arguments);try{if(G&&h&&h.length&&!(typeof wfOn=='function'&&wfOn())){const pool=G.deck.filter(x=>String(x).split('+')[0]!='lm2');for(let j=0;j<h.length;j++)if(String(h[j]).split('+')[0]=='lm2'&&pool.length)h[j]=pool[Math.floor(Math.random()*pool.length)]}}catch(e){}return h}}
{const _tp=tap;tap=function(i){
 if(B&&B.hand&&!B.over&&!B.lock&&!B.anim){const id=String(B.hand[i]).split('+')[0];if(id=='lm1'){toast('このカードは使えない！',1);try{SE.whiff&&SE.whiff()}catch(e){}return}if(id=='lm2'&&lmLock({id})){toast('変身中しか使えない！',1);try{SE.whiff&&SE.whiff()}catch(e){}return}}
 const h0=B&&B.hand,c=h0?mk(h0[i]):null;const r=_tp.apply(this,arguments);
 try{if(c&&B&&h0&&B.hand==null&&B.pd>0)B.pd=nocCT(c,B.pd)}catch(e){}return r}}

/* ---------- カードの効果 ---------- */
const NPLAY={
 spnd(c){const l=Math.min(5,spLv('sp_y1')),pc=[50,60,70,80,90,100][l],t=hit(true,Math.round(maxHP()*pc/100),0,0);return`${t}ダメージ`+absGive(t*absRing())},
 spss(c){const l=Math.min(5,spLv('sp_y2')),x=[2,2.2,2.4,2.6,2.8,3][l],cost=Math.floor(G.hp/2);/* オーバーヒール込みの現在HP */G.hp-=cost;if(cost>0)popN('p','-'+cost,'#ff6a8a',0,1);const t=cost>0?hit(true,Math.round(cost*x),0,0):0;return`HPを${cost}消費して${t}ダメージ`},
 spbg(c){B.grail=1;setTimeout(()=>{try{popN('e','🍷 次のカードを不発に','#ff6a8a',0,1)}catch(e){}},200);return'相手が次に使うカードを不発にする'},
 bdef(c){B.pB=(B.pB||0)+100;B.eB=(B.eB||0)+100;return'自分と相手に盾+100'},
 lupx(c){if(!(typeof wfOn=='function'&&wfOn()))return'変身していないので効果がなかった';B.wext=(B.wext||0)+2;setTimeout(()=>{try{popN('p','🌕 変身+2ターン','#ffd27a',0,1)}catch(e){}},200);return'変身しているターンが2ターン伸びた'},
 fmoon(c){return'何も起こらなかった'},
 bmaj(c){const e=B.S.e,was=e.frz>0;let r='';
  if(Math.random()<.5){r=applyControl(e,'freeze',10,B.e.n+'を凍らせた！',()=>{})||'凍らせた！'}else r='凍らせられなかった';
  if(was){const d=Math.max(1,Math.round(B.e.hp*.05));damageEnemy(d);try{popN('e',''+d,'#ff4a6a',d)}catch(e){}r+=`　HPを${d}奪った`+absGive(d*absRing())}
  return r}};
{const _pl=play;play=function(c,P){if(P&&B&&G&&!c.nodec&&NPLAY[c.t])return NPLAY[c.t](c);return _pl.apply(this,arguments)}}

/* ブラッド・グレイル：相手の次のカードを不発にして、種類に応じて自分のものにする */
const DEB=['poison','para','freeze','sleep','atkdown','defdown'],BUF=['atkup','mgup','defup','evade','mbar','ctr','wall','def'];
function grailEat(c,_a){
 let r='';try{popN('e','不発！','#ff6a8a',0,1)}catch(e){}
 if(c.t=='grv'){const h=Math.max(1,Math.round(maxHP()*(c.v||0)/100)),g=Math.max(0,Math.min(h,capHP()-G.hp));G.hp+=g;if(g>0)popN('p',''+g,'#4fe08a',g);if(G.hp>maxHP())B.ovq=1;r=`HPを${g}回復`}
 else if(c.mp>0){const m=Math.max(0,Math.min(c.mp,maxMP()-G.mp));G.mp+=m;r=`MPを${m}回復`}
 else if(ATK.includes(c.t)||c.t=='bsp'){const t=hit(true,Math.round((c.v||0)*(c.hits||1)),0,0);r=`${t}ダメージ`+absGive(t*absRing())}
 else if(c.t=='heal'){hl(true,c.v||0);r=`HPを${c.v||0}回復`}
 else if(DEB.includes(c.t)){const e=B.S.e,p0=e.poison||0;try{_a({...c,p:100,nb:0},1)}catch(x){}
  if(c.t=='poison'&&e.poison>p0)e.poison=p0+(e.poison-p0)*2;['para','frz'].forEach(k=>{if(typeof e[k]=='number'&&e[k]>0)e[k]*=2});if(typeof e.slp=='number'&&e.slp>0)e.slp*=2;['atkdown','defdown'].forEach(k=>{if(e[k]&&e[k].n)e[k].n*=2});r=`相手に「${c.n}」を2倍の長さでかけた`}
 else if(BUF.includes(c.t)){const me=B.S.p;if(c.t=='def'||c.t=='wall'){B.pB=(B.pB||0)+(c.v||0)*2;r=`盾+${(c.v||0)*2}`}else{try{_a({...c},1)}catch(x){}['atkup','mgup','defup','evade'].forEach(k=>{if(c.t==k&&me[k]&&me[k].n)me[k].n*=2});if(c.t=='mbar'&&B.mbar)B.mbar*=2;r=`「${c.n}」を2倍の長さで自分にかけた`}}
 return`${B.e.n}の「${c.n}」→ ブラッド・グレイルで不発！`+(r?'　'+r:'')}
{const _a=act;act=function(c,P){
 if(!P&&B&&B.grail&&G&&!B.over){B.grail=0;return grailEat(c,_a)}
 /* ウルフィアリング：自分にかけたバフが1ターン長く続く */
 const me=P&&B&&B.S&&B.S.p,snap=me&&A('wulr')?{atkup:me.atkup,mgup:me.mgup,defup:me.defup,evade:me.evade,mbar:B.mbar||0}:null;
 const r=_a.apply(this,arguments);
 try{if(snap){['atkup','mgup','defup','evade'].forEach(k=>{if(me[k]&&me[k]!==snap[k]&&me[k].n<50)me[k].n+=1});if((B.mbar||0)>snap.mbar)B.mbar+=1}}catch(e){}
 return r}}

/* ミレイリング：セールの確率3倍（5%→15%） */
{const _sr=saleRoll;saleRoll=function(sh){if(!(G&&A('mirr')))return _sr.apply(this,arguments);try{(sh.cards||[]).concat(sh.accs||[]).forEach(x=>{if(!x.sale&&Math.random()<.15){x.sale=1;x.p=Math.max(1,Math.round(x.p/2))}})}catch(e){}return sh}}

/* 戦闘が終わったら不発の予約を消す */
{const _ww=win;win=function(){try{if(B)B.grail=0}catch(e){}return _ww.apply(this,arguments)}}

/* ---------- 説明文 ---------- */
const lvTx=(id,a)=>a[Math.min(5,spLv(id))];
const NDESC={
 spnd:c=>[`自分の最大HPの${lvTx('sp_y1',[50,60,70,80,90,100])}%を威力にして攻撃し、与えたダメージ分のHPを吸収する（あふれた分はオーバーヒール）　CT5秒　強化するたび最大HPの60・70・80・90・100%になる`],
 spss:c=>[`今のHP（オーバーヒールを含む）の半分を消費し、消費した分の${lvTx('sp_y2',[2,2.2,2.4,2.6,2.8,3])}倍のダメージを与える　CT3秒　強化するたび2.2・2.4・2.6・2.8・3倍になる`],
 spbg:c=>[`相手が次に使うカードを必ず不発にする　MPを使うカードならその分MPを回復／物理攻撃ならその威力のダメージを与えて吸収／回復ならその分HPを回復／デバフなら2倍の長さで相手にかける／バフなら2倍の長さで自分にかける／グラビティならその%分HPを回復（あふれた分はオーバーヒール）　CT${10-Math.min(5,spLv('sp_y3'))}秒　強化するたびCTが9・8・7・6・5秒になる`],
 bdef:c=>['自分と相手に盾を100ずつ張る　CT5秒　ガルドの専用カード（未熟な執事を最大まで強化すると変化）'],
 fmoon:c=>['使えないカード（手札に来ても暗いまま）　ウルフィアの専用カード　最大まで強化するとルプス・エクステンドに変化する'],
 lupx:c=>['変身しているときだけ使える（変身していないときは手札に出ない）　変身しているターンが2ターン伸びる　CT3秒　ウルフィアの専用カード'],
 bmaj:c=>['50%で相手を凍らせる　相手が凍っているときに使うと、もう一度50%で凍らせたうえ、相手の今のHPの5%を減らして吸収する（あふれた分はオーバーヒール）　CT2秒　ノクティリアの専用カード（かみつくを最大まで強化すると変化）']};
const OTX={bt1:'ガルドの専用カード　最大まで強化するとコンプリート・バトラー（自分と相手に盾100）に変化する',bi1:'ノクティリアの専用カード　最大まで強化するとマジェスティ・ドレインに変化する'};
{const _cd=cdesc0;cdesc0=function(c,v){const f=c&&NDESC[c.t];if(f)return(SPC[String(c.id||'').split('+')[0]]?['スペシャル：デッキに1枠だけ入る特別なカード']:[]).concat(f(c));const r=_cd.apply(this,arguments);try{const o=c&&OTX[String(c.id||'').split('+')[0]];if(o&&Array.isArray(r))r.push(o)}catch(e){}return r}}
})();
