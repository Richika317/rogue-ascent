/* 開発モード（?dev=1）だけの便利機能。ふだんの画面では何もしない。 */
(()=>{
if(!window.MF_DEV)return
const F={inv:0,one:0,mp:0}
const num=(id,a,b,d)=>{const v=Math.round(+(document.getElementById(id)||{}).value);return Number.isFinite(v)?Math.min(b,Math.max(a,v)):d}
const val=id=>(document.getElementById(id)||{}).value||''
const say=t=>{try{toast(t)}catch(e){}}
const opt=(L,f)=>L.map(x=>{const[v,n]=f(x);return `<option value="${v}">${n}</option>`}).join('')
const foes=()=>{const L=[];LOCS.forEach((l,i)=>l.en.forEach((e,j)=>L.push([`n:${i}:${j}`,`${l.n}　${e[0]}`])));MINI.forEach((m,i)=>L.push([`u:${i}`,`ユニーク　${m[0]}`]));BOSS.forEach((b,i)=>L.push([`b:${i}`,`${(i+1)*10}階ボス　${b[0]}`]));return L}
const allSeen=()=>{SV.seen=SV.seen||[];const add=n=>{n=String(n).replace(/【(ユニーク|中ボス|ボス)】/,'');if(!SV.seen.includes(n))SV.seen.push(n)};LOCS.forEach(l=>l.en.forEach(e=>add(e[0])));MINI.forEach(m=>add(m[0]));BOSS.forEach(b=>add(b[0]));SV.formS=Object.fromEntries(Object.entries(BF).map(([n,F])=>[n,F.length-1]))}
/* 称号：SV.dbgTtl の間はすべて開放済みとして扱う */
addEventListener('DOMContentLoaded',()=>{try{TTL.list().forEach(x=>{const o=x.ok;x.ok=t=>SV.dbgTtl?true:o(t)})}catch(e){}})
const T={
 seen(){allSeen();return'敵の図鑑を全部開放しました'},
 skins(){SV.sk=Object.keys(SKN);return'スキンを全部開放しました'},
 titles(){SV.dbgTtl=SV.dbgTtl?0:1;return SV.dbgTtl?'称号を全部開放しました（もう一度押すと元に戻ります）':'称号を元に戻しました'},
 clear1(){SV.clr=1;hstInit();const t=ST();t.cw=t.cw||{};Object.keys(CH).forEach(k=>{if(!t.cw[k])t.cw[k]=1});return'100階を踏破した状態にしました（ギャラリー・模擬戦闘・みんなの履歴も開きます）'},
 clear0(){SV.clr=0;ST().cw={};SV.hist=(SV.hist||[]).filter(x=>!historyWon(x));try{trSV().builds={}}catch(e){}return'まだ100階を踏破していない状態にしました'},
 every(){Object.keys(CH).forEach(x=>{if(!SV.ch.includes(x))SV.ch.push(x)});Object.keys(CARDS).forEach(x=>{if(!CARDS[x].nr&&!SV.cd.includes(x))SV.cd.push(x)});Object.keys(ACC).forEach(x=>{if(!SV.ac.includes(x))SV.ac.push(x)});SV.slr=SV.sln=1;T.seen();T.skins();T.clear1();SV.dbgTtl=1;SV.stones=Math.max(SV.stones,99999);SV.tutDone=1;return'全部まとめて開放しました'},
 tut(){SV.tutDone=0;return'チュートリアルをまだ遊んでいない状態にしました'}
}
const ready=()=>{if(!G||G.sim||window.TUT){say('冒険中に使ってください');return false}return true}
const leave=()=>{close();clearInterval(IV);if(B)B.over=1;B=null;document.querySelectorAll('#rw,#sw,.dlgA').forEach(e=>e.remove());G.lock=0;G.pn=null;G.ppz=null;G.stay=0;G.adv=0;G.bw=0}
const go=n=>{leave();G.floor=n;G.keep=0;setMode('field');floor()}
const R1={
 jump(){go(num('dxF',1,100,1))},
 full(){G.hp=maxHP();G.mp=maxMP();redraw();say('HP・MPを全回復')},
 low(){G.hp=1;redraw();say('HPを1に')},
 gold(){G.gold+=100000;redraw();say('+100000G')},
 lv(){G.lv=num('dxL',1,200,G.lv);G.exp=0;G.hp=maxHP();G.mp=maxMP();redraw();say('Lv'+G.lv)},
 win(){if(!B||B.over||!B.e)return say('戦闘中に使ってください');close();clearInterval(IV);B.over=1;B.e.hp=0;win()},
 lose(){if(!B||B.over||!B.e)return say('戦闘中に使ってください');close();clearInterval(IV);B.over=1;G.hp=0;G.kill={e:B.e.n,em:B.e.e,c:'デバッグ',cd:null};playerDown()},
 foe1(){if(!B||B.over||!B.e)return say('戦闘中に使ってください');B.e.hp=1;close();say('敵のHPを1に')},
 room(k){leave();setMode('field');if(k=='i')G.hp=Math.min(G.hp,Math.ceil(maxHP()/2));G.opts=[{k,loc:LOCS[0]},{k:'x',loc:LOCS[0]},{k:'c',loc:LOCS[0]}];G.keep=1;floor();setTimeout(()=>choose(0),900)},
 foe(){const[t,a,b]=val('dxE').split(':');leave()
  if(t=='b'){G.floor=(+a+1)*10;G.keep=0;G.opts=null;floor();return setTimeout(()=>{const i=(G.opts||[]).findIndex(x=>x.k=='b');i<0?fight(1):choose(i)},900)}
  if(t=='u'){const m=MINI[+a],bak=[...MINI];if(G.floor%10==0)G.floor--;G.loc=LOCS.find(l=>l.n==m[3])||LOCS[0];MINI.splice(0,MINI.length,m);try{fight(0,true)}finally{MINI.splice(0,MINI.length,...bak)}return}
  if(G.floor%10==0)G.floor--;const l=LOCS[+a];G.loc={...l,en:[l.en[+b]]};fight(0,false)},
 card(){const k=val('dxC'),e=num('dxCe',0,3,0);if(!CARDS[k])return;if(G.deck.length>=20)G.deck.shift();G.deck.push(e?k+'+'+e:k);redraw();say(CARDS[k].n+' をデッキに入れました')},
 acc(){const k=val('dxA');if(!ACC[k])return;close();equip(k,()=>{redraw()})},
 sp(){const k=val('dxS'),e=num('dxSe',0,5,0);if(!k)return;G.spl[k]=e;G.spe=k;redraw();say((SPC[k]||CARDS[k]||{n:k}).n+' を装備しました')}
}
const redraw=()=>{try{persist()}catch(e){}try{if(B&&!B.over&&B.e)bt();else if(mode=='field'&&G.opts){G.keep=1;floor()}}catch(e){}}
const close=()=>document.getElementById('dbx')?.remove()
const row=(h,x)=>`<div class=dxr><b>${h}</b><div>${x}</div></div>`
const bn=(k,n,a)=>`<button type=button onclick="DBX.run('${k}'${a?`,'${a}'`:''})">${n}</button>`
const tg=(k,n)=>`<button type=button class="${F[k]?'on':''}" onclick="DBX.flag('${k}')">${n}：${F[k]?'オン':'オフ'}</button>`
const open=()=>{close();const o=document.createElement('div');o.id='dbx'
 const y=window.__dxy||0
 o.innerHTML=`<div class="panel win dxp"><div class=dxh><h2 class=k>🛠 冒険中のデバッグ</h2><button type=button class=pri onclick="DBX.close()">閉じる</button></div>${
  row('戦闘',tg('inv','無敵')+tg('one','敵のHPを常に1')+tg('mp','MP減らない')+bn('foe1','敵のHPを1に')+bn('win','すぐ勝つ')+bn('lose','すぐ負ける'))}${
  row('階',`<input id=dxF type=number min=1 max=100 value=${G.floor}> 階へ ${bn('jump','移動')}`)}${
  row('入る',bn('room','宿','i')+bn('room','祈り','p')+bn('room','宝箱','c')+bn('room','ショップ','s'))}${
  row('敵',`<select id=dxE>${opt(foes(),x=>x)}</select>${bn('foe','戦う')}`)}${
  row('自分',bn('full','全回復')+bn('low','HPを1に')+bn('gold','+100000G')+`<span>Lv <input id=dxL type=number min=1 max=200 value=${G.lv}></span>`+bn('lv','変える'))}${
  row('カード',`<select id=dxC>${opt(Object.keys(CARDS).filter(k=>!CARDS[k].sp&&!CARDS[k].bsp),k=>[k,CARDS[k].n])}</select><select id=dxCe>${opt([0,1,2,3],n=>[n,'強化'+n])}</select>${bn('card','入れる')}`)}${
  row('アクセ',`<select id=dxA>${opt(Object.keys(ACC),k=>[k,ACC[k].n])}</select>${bn('acc','付ける')}`)}${
  row('必殺技',`<select id=dxS>${opt(SPOOL[G.ch]||[],k=>[k,(SPC[k]||CARDS[k]||{n:k}).n])}</select><select id=dxSe>${opt([0,1,2,3,4,5],n=>[n,'強化'+n])}</select>${bn('sp','装備')}`)}</div>`
 document.body.appendChild(o);const p=o.firstElementChild;p.scrollTop=y;p.addEventListener('scroll',()=>window.__dxy=p.scrollTop)
 o.addEventListener('click',e=>{if(e.target===o)close()})}
window.DBX={F,open,close,
 mode(){SV.dbgOn=SV.dbgOn?0:1;save();const y=document.querySelector('.dbg')?.scrollTop||0;dbg();const d=document.querySelector('.dbg');if(d)d.scrollTop=y},
 sw(){return `<button type=button class="dbgSw${SV.dbgOn?' on':''}" aria-pressed=${!!SV.dbgOn} onclick="DBX.mode()">🛠 デバッグモード：${SV.dbgOn?'オン':'オフ'}</button><small>オンにすると、冒険中に 🛠 のボタンが出ます</small>`},
 run(k,a){if(ready())R1[k](a)},
 flag(k){F[k]=F[k]?0:1;open()},
 title(k){const m=T[k]();save();DBG.msg=m;const y=document.querySelector('.dbg')?.scrollTop||0;dbg();const d=document.querySelector('.dbg');if(d)d.scrollTop=y},
 menu(){const b=(k,n)=>`<button onclick="DBX.title('${k}')">${n}</button>`
  return `<h3 class=k style="margin:4px 0">まとめて</h3><div class=dbgb>${b('every','🌟 ぜんぶ開放')}</div>
  <h3 class=k style="margin:10px 0 4px">ひとつずつ</h3><div class=dbgb>${b('seen','📖 敵の図鑑を全開放')}${b('skins','👗 スキンを全開放')}${b('titles','🏅 称号を全開放'+(SV.dbgTtl?'（オン）':''))}${b('clear1','👑 100階を踏破した状態に')}${b('clear0','↩ 踏破していない状態に')}${b('tut','📖 チュートリアルを未プレイに')}</div>
  <div style="color:var(--am);min-height:1.4em;margin-top:4px">${DBG.msg}</div>
  <h3 class=k style="margin:10px 0 4px">AIお任せ</h3><div class=dbgb><button onclick="aiSel()">🤖 AIお任せで冒険する</button><button onclick="simSetup()">⚡ 高速シミュレーション</button></div>
  <p><small>デバッグモードをオンにすると、冒険中に左の 🛠 から、階の移動・無敵・好きな敵と戦う・カードやアクセの追加などができます</small></p>`}}
{const _s=soulSave;soulSave=function(){if(SV.dbgOn&&F.inv&&G&&!window.TUT){G.hp=maxHP();return true}return _s.apply(this,arguments)}}
setInterval(()=>{try{
 const on=!!SV.dbgOn&&!!G&&!G.sim&&!window.TUT&&mode!='title'&&!window.AI?.on
 let b=document.getElementById('dbxb')
 if(on&&!b){b=document.createElement('button');b.id='dbxb';b.type='button';b.textContent='🛠';b.setAttribute('aria-label','デバッグ');b.onclick=open;document.body.appendChild(b)}
 if(!on){b?.remove();close();if(!SV.dbgOn)F.inv=F.one=F.mp=0;return}
 if(F.mp)G.mp=maxMP()
 if(B&&!B.over&&B.e){if(F.inv&&G.hp>0)G.hp=maxHP();if(F.one&&B.e.hp>1)B.e.hp=1}
}catch(e){}},120)
const css=document.createElement('style');css.textContent=`
.dbgSwR{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;margin:6px 0 0}.dbgSw{padding:8px 16px}.dbgSw.on{background:#7a2430!important;border-color:#ffd37a!important;color:#fff!important}
#dbxb{position:fixed;left:4px;top:42%;z-index:60;width:34px;height:34px;padding:0;border-radius:50%;opacity:.75;font-size:16px}
#dbx{position:fixed;inset:0;z-index:61;display:flex;align-items:center;justify-content:center;background:rgba(5,8,14,.7);padding:12px}
#dbx .dxp{width:min(720px,100%);max-height:100%;overflow:auto;box-sizing:border-box}
#dbx .dxh{display:flex;align-items:center;gap:8px}#dbx .dxh h2{margin:0;flex:1}
#dbx .dxr{display:grid;grid-template-columns:4.5em minmax(0,1fr);gap:8px;align-items:center;margin-top:10px;text-align:left}
#dbx .dxr>div{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
#dbx input,#dbx select{padding:6px;max-width:100%;min-width:0}#dbx input{width:5em}
#dbx .dxr button{padding:5px 12px;white-space:nowrap}#dbx button.on{background:#7a2430}`
document.head.appendChild(css)
})()
