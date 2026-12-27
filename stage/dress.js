/* v1024：画面ごとの見た目（金の枠・宝石の飾り）。位置や大きさは変えず、見た目だけを整える。 */
(function(){
const GOLD='#caa367';
const CORNER=`linear-gradient(135deg,#fff1bc 0 2px,transparent 2px) left 4px top 4px/8px 8px no-repeat,linear-gradient(225deg,#fff1bc 0 2px,transparent 2px) right 4px top 4px/8px 8px no-repeat,linear-gradient(45deg,#b98749 0 2px,transparent 2px) left 4px bottom 4px/8px 8px no-repeat,linear-gradient(315deg,#b98749 0 2px,transparent 2px) right 4px bottom 4px/8px 8px no-repeat`;
const NAVY=`linear-gradient(180deg,#ffffff12 0%,transparent 49%,#00000019 50%,#00000026 100%),linear-gradient(100deg,#101b2a,#1b344c 50%,#101b2a)`;

/* ボタンをタイトルと同じ金の枠の作りに（キャラ選択の戻る・キャラ紹介へと同じ .sbtn） */
const dress=window.mfDress=(b,kind,mark)=>{if(!b||b.classList.contains('sbtn'))return b;const raw=b.textContent.trim(),txt=raw.replace(/^[^\p{L}\p{N}]+/u,'')||raw;
 b.parentElement&&b.parentElement.classList.add('mfx');b.classList.add('sbtn');b.dataset.sb=kind||'back';if(mark)b.style.setProperty('--sb-mark',JSON.stringify(mark));
 b.innerHTML='<span class=sb-icon></span><span class=sb-label></span>';b.querySelector('.sb-label').textContent=txt;return b};
const wrap=(name,after,before)=>{const f=window[name];if(typeof f!=='function'||f.__mfd)return false;const g=function(){let pre;try{pre=before&&before.apply(this,arguments)}catch(e){}const r=f.apply(this,arguments);try{after.apply(this,[...arguments,pre])}catch(e){}return r};g.__mfd=1;window[name]=g;try{eval(name+'=g')}catch(e){}return true};
/* ほかの stage/*.js の包みより外側で動くよう、すべての defer の後（DOMContentLoaded）に包む */
const ready=fn=>document.readyState==='complete'?fn():document.addEventListener('DOMContentLoaded',fn);
ready(()=>{

 /* みんなの履歴 */
 const onlDress=()=>{const b=document.getElementById('onlb');if(!b)return;const app=b.parentElement;app.classList.add('onlApp');
  const head=app.querySelector(':scope>div:first-child');if(head&&!head.classList.contains('onlHead')){head.classList.add('onlHead');head.querySelectorAll('button').forEach(x=>/戻る|Back|返回|돌아/.test(x.textContent)?dress(x,'back'):dress(x,'nav','✦'))}
  ['onlc','onlb'].forEach(id=>document.getElementById(id)?.classList.add('mfPanel'));
  const tabs=b.querySelector(':scope>div:has(>button)');tabs&&tabs.classList.add('mfTabs','onlTabs');
  b.querySelectorAll('.onll .row').forEach(r=>{r.classList.add('onlRowX');const f=r.firstElementChild;if(f&&f.tagName==='B'&&/^\d+$/.test(f.textContent.trim())){const n=+f.textContent.trim();f.className='onlRk'+(n<=3?' rk'+n:'')}
   const st=r.querySelector(':scope>b:not(.onlRk)');if(st)st.classList.add(/CLEAR/.test(st.textContent)?'onlClr':'onlFl');
   const lk=r.querySelector(':scope>button');lk&&lk.classList.add('onlLk')})};
 wrap('onlScr',onlDress);wrap('onlRender',onlDress);

 /* 負けたときのリザルト・記録の詳細（自分の履歴・みんなの履歴） */
 const CHS=['war','mage','priest','rogue','val','gra','ast','gard','wulf','slime','gori','far','noct'];
 const resDress=(ch,kind)=>{const cols=document.querySelector('#app>.cols');if(!cols)return;cols.classList.add('mfRes');cols.dataset.res=kind;
  cols.querySelectorAll('.panel').forEach(e=>e.classList.add('mfPanel'));
  const h=cols.querySelector('h2.k');h&&h.classList.add('mfResH');
  cols.querySelectorAll('button').forEach(b=>{if(b.closest('.grid')||b.classList.contains('sbtn'))return;const t=b.textContent,oc=b.getAttribute('onclick')||'';
   if((/showTitle/.test(oc)||/^(戻る|Back|返回|돌아가기)$/.test(t.trim()))&&b.classList.contains('pri'))dress(b,/showTitle/.test(oc)?'go':'back',/showTitle/.test(oc)?'⌂':null);
   else if(/rcmSave/.test(oc))dress(b,'post');
   else if(/rpPick/.test(oc))dress(b,'go','▶');
   else if(/画像|📷/.test(t))dress(b,'nav','✦');
   else if(!b.closest('summary'))b.classList.add('mfPill')});
  if(CHS.includes(ch)){document.body.dataset.bg='mfres';document.body.style.setProperty('--mfresbg',`url(images/bg/sel_${ch}.jpg?v=1021)`);try{AR_BG()}catch(e){}}};
 wrap('lose',()=>resDress(typeof G!=='undefined'&&G?G.ch:'','lose'));
 wrap('histDtX',x=>resDress(x&&x.ch,x&&x.win?'win':'lose'));

 /* プレイ記録：上に「記録」「称号」の切り替え。描き直しても選んだほうと位置を保つ */
 wrap('statView',()=>{const w=document.querySelector('#stv .panel.win')||document.querySelector('.panel.win.stvWide');if(!w)return;
  w.classList.add('stvX');dress(w.querySelector('.stvBk button'),'back');
  w.querySelectorAll(':scope>.panel,:scope .panel').forEach(e=>e.classList.add('mfPanel'));
  w.querySelectorAll('.stvGrid>.panel>div').forEach(r=>r.classList.add('stvRow'));
  const tp=w.querySelector(':scope>.ttlP');if(!tp)return;
  tp.querySelector(':scope>h3+div')?.classList.add('ttlNow');tp.querySelector('.ttlF')?.classList.add('mfTabs');
  const kids=[...w.children].filter(e=>!e.classList.contains('stvBk')&&e.tagName!=='H2'&&e!==w.children[2]&&e!==tp);
  kids.forEach(e=>e.classList.add('stvRec'));
  const tb=document.createElement('div');tb.className='mfTabs stvTabs';
  const set=t=>{window.__stvTab=t;w.dataset.tab=t;tb.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.t===t))};
  (({en:[['rec','📊 Records'],['ttl','🏅 Titles']],zh:[['rec','📊 记录'],['ttl','🏅 称号']],ko:[['rec','📊 기록'],['ttl','🏅 칭호']]})[document.documentElement.lang]||[['rec','📊 記録'],['ttl','🏅 称号']]).forEach(([t,l])=>{const b=document.createElement('button');b.type='button';b.dataset.t=t;b.textContent=l;b.onclick=()=>{const y=w.scrollTop;set(t);w.scrollTop=t===w.__lt?y:0;w.__lt=t};tb.append(b)});
  tp.before(tb);set(window.__stvTab||'rec');w.__lt=window.__stvTab||'rec';window.Stage?.translate?.(tb);
  const pre=arguments[arguments.length-1];if(pre&&pre.y)w.scrollTop=pre.y},()=>{const o=document.querySelector('#stv .stvX');return o?{y:o.scrollTop}:null});

 /* 設定：上の「戦闘・操作・画面・音声・その他」をタブにして、選んだ欄だけを出す */
 const setTab=()=>{const o=document.getElementById('st');if(!o)return;const nav=o.querySelector(':scope>nav'),secs=[...o.querySelectorAll(':scope>section')];if(!nav||!secs.length)return;
  o.classList.add('mfSet');nav.classList.add('mfTabs','stTabs');secs.forEach(x=>x.classList.add('mfSec'));
  const bs=[...nav.querySelectorAll('button')];let i=Math.min(window.__setTab||0,secs.length-1);
  const show=k=>{window.__setTab=k;secs.forEach((x,j)=>x.classList.toggle('mfOff',j!==k));bs.forEach((b,j)=>b.classList.toggle('on',j===k))};
  bs.forEach((b,j)=>b.onclick=()=>{show(j);o.scrollTop=0});show(i);
  const x=o.querySelector('.stTop>button');x&&x.classList.add('stX')};
 wrap('settings',(a,pre)=>{setTab();const o=document.getElementById('st');if(o&&pre&&pre.y)o.scrollTop=pre.y},()=>{const o=document.getElementById('st');return o?{y:o.scrollTop}:null});
 /* ステータス確認 */
 wrap('menu',()=>{const o=document.getElementById('mn');if(!o)return;o.classList.add('mfMenu2')});
 /* 冒険の履歴・保存した履歴・模擬戦闘 */
 ['histScr','savedScr','simScr'].forEach(n=>wrap(n,()=>{const a=document.getElementById('app'),h=a&&a.querySelector(':scope>div:first-child');if(!h||!h.querySelector('h2'))return;h.classList.add('mfHstHead');
  const b=h.querySelector('button:last-of-type');b&&dress(b,'back');a.querySelectorAll('.panel').forEach(e=>e.classList.add('mfPanel','mfHst'))}));
 /* 模擬戦闘：ボスを選ぶ画面・結果 */
 wrap('simEnd',w=>{const t=document.querySelector('#app>.ttl');if(!t||t.querySelector('.mfSimE'))return;const ch=typeof G!=='undefined'&&G&&G.ch,c=document.createElement('div');c.className='mfSimE '+(w?'simOk':'simNg');c.append(...t.childNodes);t.append(c);t.classList.add('mfSimT');
  c.querySelectorAll('br').forEach(e=>{if(!e.closest('p'))e.remove()});c.querySelectorAll('button').forEach(b=>dress(b,b.classList.contains('pri')?'go':/showTitle/.test(b.getAttribute('onclick')||'')?'nav':'back',b.classList.contains('pri')?'⚔':/showTitle/.test(b.getAttribute('onclick')||'')?'⌂':null));
  if(CHS.includes(ch)){document.body.dataset.bg='mfres';document.body.style.setProperty('--mfresbg',`url(images/bg/${w?'res':'sel'}_${ch}.jpg?v=${w&&ch==='gra'?1022:1021})`);try{AR_BG()}catch(e){}}});
 /* 長い名前は切らずに、枠に入る大きさまで縮める */
 const fit=q=>{const go=()=>document.querySelectorAll(q).forEach(e=>{e.style.removeProperty('font-size');let f=parseFloat(getComputedStyle(e).fontSize),n=0;while(e.clientWidth&&e.scrollWidth>e.clientWidth+.5&&f>7&&n++<24){f*=.95;e.style.setProperty('font-size',f+'px','important')}});go();document.fonts&&document.fonts.ready.then(go);setTimeout(go,300)};
 wrap('selR',()=>fit('.cols.csel .chbtn .chn b,.cols.csel .chbtn .chn small'));wrap('lib',()=>fit('.mfLibrary .chbtn .chn b,.mfLibrary .chbtn .chn small'));wrap('menu',()=>fit('#mn .mni .mi1>.k:first-child>b'));wrap('stoneShop',()=>fit('#ssc[data-tab=cd] .sst>b'));
 /* 石ショップ：買う・切り替えるたびに画面を作り直さず、変わった札だけ入れ替える（上に戻る動きとブレをなくす。ユーザーの指示） */
 if(typeof stoneShop==='function'){const f=window.stoneShop;const g=function(){const cur=document.getElementById('ssc'),u=ui;let html=null;
   try{window.__ssUI=h=>{html=h};f.apply(this,arguments)}finally{window.__ssUI=null}
   if(html==null)return;const tp=document.createElement('template');tp.innerHTML=html;const nx=tp.content.querySelector('#ssc'),raw=nx?[...nx.children].map(e=>e.outerHTML):[];
   if(cur&&nx&&cur.__raw&&cur.__tab===STAB&&cur.__raw.length===raw.length&&cur.children.length===raw.length){
    const nk=[...nx.children],ok=[...cur.children];const nz=x=>x.replace(/data-z="?\d+"?/g,'');nk.forEach((n,i)=>{if(nz(cur.__raw[i])===nz(raw[i])){/* 描き直すたびに変わる番号（拡大表示用）だけ写す */const a=ok[i].querySelectorAll('[data-z]'),b=n.querySelectorAll('[data-z]');if(a.length===b.length){b.forEach((x,j)=>a[j].setAttribute('data-z',x.getAttribute('data-z')));return}}n.querySelectorAll('img').forEach(m=>{m.decoding='sync'});const d=document.importNode(n,true);ok[i].replaceWith(d);try{window.Stage?.translate?.(d)}catch(e){}});
    const c=cur.parentElement.querySelector('.ssGem b');if(c)c.textContent=SV.stones;cur.__raw=raw;try{newBadges()}catch(e){}
   }else{u(html);const c=document.getElementById('ssc');if(c){c.__raw=raw;c.__tab=STAB;try{newBadges()}catch(e){}}}};
  window.stoneShop=g;try{stoneShop=g}catch(e){}}
 /* 奇跡の石ショップ */
 wrap('stoneShop',()=>{const sc=document.getElementById('ssc');if(!sc)return;const app=sc.parentElement,head=app.querySelector(':scope>div:first-child');
  app.classList.add('ssApp');if(head){head.classList.add('ssHead');dress(head.querySelector('button'),'back')}
  app.querySelector('.sstabs')?.classList.add('mfTabs');
  sc.dataset.tab=(typeof STAB!=='undefined'&&STAB)||'ch';
  sc.querySelectorAll('button:has(img.gem)').forEach(b=>b.classList.add('mfPrice'));
  /* 石の数の札 */
  const h=head&&head.querySelector('h2'),gm=h&&h.querySelector(':scope>img.gem');
  if(gm&&!h.querySelector('.ssGem')){const w=document.createElement('span');w.className='ssGem';while(gm.nextSibling&&gm.nextSibling.nodeType===3){const t=gm.nextSibling;const b=document.createElement('b');b.textContent=t.textContent.trim();t.remove();w.append(b)}gm.before(w);w.prepend(gm)}
  /* 未解放だけ目立たせるボタン：絵文字をやめて切り替えの形に */
  const sb=document.getElementById('ssub');if(sb){sb.textContent=sb.textContent.replace(/^[^\p{L}]+/u,'');sb.classList.add('mfSw')}
  /* 見出しの「3/7」にゲージ */
  sc.querySelectorAll('.ssgh small').forEach(x=>{const m=x.textContent.match(/^(\d+)\/(\d+)$/);if(!m)return;if(x.nextElementSibling?.classList.contains('ssGa'))return;const g=document.createElement('i');g.className='ssGa';g.style.setProperty('--p',(m[1]/m[2]*100)+'%');if(m[1]===m[2])x.parentElement.classList.add('ssAll');x.after(g)});
  sc.querySelectorAll('.sskin .sst>small').forEach(x=>{const m=x.textContent.replace('もう1つ付け','もう1つ　付け').split('　');if(m.length===2)x.innerHTML=m.map(t=>'<span style="display:inline-block">'+t+'</span>').join(/付け/.test(m[1])?'':'　')});
  /* 解放済みの印、出現のオン・オフ */
  sc.querySelectorAll('.panel.ssown small').forEach(x=>{if(x.style.whiteSpace==='nowrap')x.classList.add('ssDone')});
  sc.querySelectorAll('button[onclick^="togO("]').forEach(b=>{b.classList.add('mfSw');b.classList.toggle('on',/ON\s*$/.test(b.textContent))});
  document.body.dataset.bg='mfss';try{AR_BG()}catch(e){}});
 /* スキンの大きい絵・着替えの画面 */
 ['skDetail','skView','skLib'].forEach(n=>wrap(n,()=>{const o=document.getElementById('skv');if(!o)return;o.classList.add('mfSkv');const bs=o.querySelectorAll('.skvp>button');dress(bs[bs.length-1],'back')}));
});

const css=document.createElement('style');
css.textContent=`
/* タイトルの左上・右上のボタンとチュートリアル */
html body .ttl .svbtn,html body .ttl>button[onclick^="tutStart"]{
 border:1px solid ${GOLD}!important;border-radius:7px!important;color:#fff0cb!important;opacity:1!important;
 background:${CORNER},${NAVY}!important;
 box-shadow:0 3px 8px #000a,inset 0 0 0 2px #10121cc9,inset 0 1px 3px #fff2c8aa,inset 0 -3px 7px #0009!important;
 text-shadow:0 1px 3px #000c;font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;letter-spacing:.04em;font-weight:700}
html body .ttl .svbtn:hover,html body .ttl>button[onclick^="tutStart"]:hover{filter:brightness(1.18)}
html body .ttl .svbtn:active,html body .ttl>button[onclick^="tutStart"]:active{filter:brightness(.92)}
html body .ttl .svbtn[onclick^="saveIO"]{background:${CORNER},linear-gradient(180deg,#ffffff12 0%,transparent 49%,#00000019 50%,#00000026 100%),linear-gradient(100deg,#13281f,#21473a 50%,#13281f)!important}
html body .ttl>button[onclick^="tutStart"] small{color:#ffd98a!important}
html body .ttl .stonebtn{border:2px solid ${GOLD}!important;box-shadow:0 0 0 2px #10121cc9,0 0 0 3px #cba66b77,0 4px 14px #000b,0 0 16px #6cc8ff40,inset 0 1px 4px #fff2c8aa!important}

/* 開放していないものは真っ暗に（ユーザーの指示） */
html body .chbtn.mfLk,html body .panel.mfLk{opacity:1!important;filter:none!important;background:#000!important;border-color:#2a2419!important;box-shadow:none!important;color:#6d675a!important}
.chbtn.mfLk .ci{background:#000!important;border-color:#2a2419!important;box-shadow:none!important;filter:grayscale(1) brightness(.55)}
html body .stvX .ttlB.lock{background:#000!important}
.mfEnemyList .elFig.unseen{background:#000!important}
.mfEnemyList .elr .elw[style*="brightness(0)"]{background:#000;border-radius:6px}
.mfgLock{background:#000!important}
/* チュートリアル */
#tutm .tutbox{border:1px solid ${GOLD}!important;border-radius:12px!important;padding:16px 20px!important;color:#f3ead6!important;
 background:radial-gradient(ellipse 70% 40% at 50% 0%,#caa36726,transparent 70%),linear-gradient(170deg,rgba(14,24,40,.98),rgba(7,11,20,.98))!important;box-shadow:0 10px 40px #000c,inset 0 0 0 2px #10121cc9,inset 0 0 0 3px #cba66b55!important}
#tutm .tutbox h3{color:#ffe2a5!important;letter-spacing:.06em;border-bottom:1px solid #caa36788;padding:0 3em 6px 0;margin-bottom:8px!important}
#tutm .tutbox p{word-break:auto-phrase;margin:6px 0!important}#tutm .tutbox b{color:#ffe9b8}
.tutn{color:#e9d7ae;opacity:.85!important;font-size:12px!important}
.tutft{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:14px}
.tutq{border:0!important;background:none!important;box-shadow:none!important;color:#a99f88!important;font-size:12px!important;text-decoration:underline;text-underline-offset:3px;padding:6px 2px!important;min-height:0!important;white-space:nowrap}
#tutn{border:1px solid #f0c879!important;border-radius:8px!important;color:#fff0cb!important;font-weight:700;min-width:8em;padding:8px 18px!important;
 background:linear-gradient(180deg,#ffffff1c 0%,transparent 49%,#00000022 50%,#00000030 100%),linear-gradient(100deg,#5a1414,#9a2a22 50%,#5a1414)!important;box-shadow:0 3px 8px #000a,inset 0 0 0 2px #10121cc9,inset 0 1px 3px #fff2c8aa!important}
#tutt{border:1px solid ${GOLD}!important;border-radius:9px!important;background:${CORNER},linear-gradient(160deg,rgba(18,30,48,.97),rgba(9,14,26,.97))!important;color:#f3ead6!important;word-break:auto-phrase}
#tutt .tuth{display:block}#tutt .tuth b{color:#ffe2a5}#tutt .tutq{pointer-events:auto;display:block;font-size:11px!important;padding:3px 0 0!important}
body:has(#tutm) #tutx,body:has(#tutt) #tutx{display:none!important}
/* 模擬戦闘のボス選び・結果 */
.mfSimT{display:flex!important;align-items:center;justify-content:center;min-height:calc(92*var(--vh))}
.mfSimE{width:min(92%,460px);padding:20px 24px;border:1px solid ${GOLD};border-radius:14px;text-align:center;background:radial-gradient(ellipse 80% 40% at 50% 0%,#caa36730,transparent 70%),linear-gradient(170deg,rgba(14,24,40,.93),rgba(7,11,20,.94));box-shadow:0 10px 40px #000c,inset 0 0 0 2px #10121cc9,inset 0 0 0 3px #cba66b55}
.mfSimE h2.k{color:#ffe6a6!important;letter-spacing:.08em;margin:.1em 0 .5em;padding-bottom:.4em;border-bottom:1px solid #caa36788;word-break:keep-all}
.mfSimE.simNg h2.k{color:#ff9d86!important}.mfSimE p{word-break:keep-all;margin:.5em 0}
.mfSimE button.sbtn{display:grid!important;width:100%!important;margin:8px 0 0!important;min-height:42px}
html.vport #skv.mfSkv .skopts{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))}html.vport #skv.mfSkv .skvp{width:92%;max-height:94%!important;overflow:auto}html.vport #skv.mfSkv .skopts button{min-width:0;width:100%}
/* スキン選び：服が分かる大きな上半身 */
#skv.mfSkv .skopts{gap:12px}#skv.mfSkv .skopts button{padding:8px!important;gap:6px;font-size:14px}
#skv.mfSkv .skopts button img{width:clamp(120px,calc(24*var(--vh)),190px)!important;height:auto!important;aspect-ratio:640/572;object-fit:cover!important;object-position:50% 0!important;border-radius:8px!important;background:radial-gradient(circle at 50% 35%,#2f587a,#0b1424 78%)}
html.vport #skv.mfSkv .skopts button img{width:100%!important}
#ssc .sskin .skimg[onclick] img[src*="_bu"]{object-position:50% 0!important}
/* 履歴・模擬戦闘 */
.mfHstHead h2{color:#ffe2a5!important;letter-spacing:.08em;text-shadow:0 2px 8px #000}
.mfHstHead button.sbtn{min-width:7.5em}
.mfHst .row{border-bottom:1px solid #6f5a3a88}
.mfHst .row button.pri{color:#fff0cb!important;background:linear-gradient(180deg,#ffffff1c 0%,transparent 49%,#00000022 50%,#00000030 100%),linear-gradient(100deg,#5a1414,#9a2a22 50%,#5a1414)!important;text-shadow:0 1px 3px #000c}
.mfHst .row button{border:1px solid #caa367!important;border-radius:7px!important}
.stvX>.stvRec:last-child{margin-top:14px}
#mn .mni .mi1>.k:first-child>b{display:inline-block;white-space:nowrap;max-width:100%}
.mfLibrary .chbtn .chn{min-width:0;overflow:hidden}.mfLibrary .chbtn .chn b{white-space:nowrap;max-width:100%;overflow:hidden}
#ssc .sst>small,#ssc .sschar .sspas li,.mfLibrary .panel small,.mfLibrary .panel div{word-break:auto-phrase}
@container stage (max-aspect-ratio:3/2){html:not(.vport) .ttl[data-bg=title] h1{padding-top:calc(7.5*var(--vh))!important}}
/* 奇跡の石ショップ */
.ssApp .ssHead h2{font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;color:#ffe2a5!important;letter-spacing:.08em;text-shadow:0 2px 8px #000}
.ssApp .ssHead button.sbtn{min-width:8.5em}
.mfTabs>button{border:1px solid #9c7c4e!important;border-radius:7px 7px 3px 3px!important;color:#e9dcc0!important;font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;font-weight:700;letter-spacing:.04em;
 background:${NAVY}!important;box-shadow:0 2px 5px #0008,inset 0 1px 2px #fff2c855!important}
.mfTabs>button.on{border-color:#f0cf86!important;color:#fff4d6!important;background:linear-gradient(180deg,#ffffff14 0%,transparent 49%,#00000019 50%,#00000026 100%),linear-gradient(100deg,#391c26,#813b36 50%,#391c26)!important;box-shadow:0 0 10px #e9bf7566,inset 0 1px 3px #ffe9b9!important}
html body #app #ssc .panel{border:1px solid #9c7c4e!important;border-image:none!important;border-radius:9px!important;
 background:${CORNER},linear-gradient(160deg,rgba(18,30,48,.92),rgba(9,14,26,.92))!important;box-shadow:0 3px 8px #0009,inset 0 0 0 1px #10121cc9,inset 0 1px 2px #fff2c844!important}
html body #app #ssc .panel.ssown{border-color:#5f8a6a!important}
#ssc .ssgh{border-left:0!important;padding:4px 12px!important;font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;color:#ffe2a5;letter-spacing:.06em;
 background:linear-gradient(90deg,#caa36740,#caa36712 60%,transparent)!important;border-bottom:1px solid #caa36788;border-radius:4px 4px 0 0}
#ssc .ssgh::before{content:"";width:7px;height:7px;transform:rotate(45deg);border:1px solid #f6d79d;background:linear-gradient(135deg,#fdf4ce,#df7f55 53%,#533a29);align-self:center;flex:none}
#ssc button.mfPrice{border:1px solid ${GOLD}!important;border-radius:999px!important;color:#fff0cb!important;font-weight:800;padding:5px 12px!important;white-space:nowrap;
 background:linear-gradient(180deg,#ffffff18,transparent 50%,#00000022),linear-gradient(100deg,#2a2210,#5a4618 50%,#2a2210)!important;box-shadow:0 2px 5px #000a,inset 0 1px 2px #fff2c8aa!important}
#ssc button.mfPrice:disabled{filter:grayscale(.7) brightness(.7)}
#ssc button.mfPrice:not(:disabled):hover{filter:brightness(1.2)}
#ssc .sst>b{word-break:keep-all;overflow-wrap:anywhere}
html:not(.vport) #ssc[data-tab=ac]{grid-template-columns:repeat(auto-fill,minmax(330px,1fr))!important}
html:not(.vport) body #app #ssc[data-tab=sp]{grid-template-columns:repeat(auto-fill,minmax(350px,1fr))!important}
html:not(.vport) #ssc .sskin .skimg{width:80px;height:80px}
html:not(.vport) #ssc .sskin .sst>small{font-size:13px}
html:not(.vport) #ssc .sskin .ssDone{padding:3px 8px!important;font-size:12px!important}
#ssc .sst>small{word-break:keep-all;overflow-wrap:anywhere}
html.vport #ssc[data-tab=ac]{grid-template-columns:1fr!important}
#ssc[data-tab=ac] .panel{align-items:center!important}

body[data-bg=mfss]{background:linear-gradient(rgba(6,12,26,.62),rgba(5,8,18,.82)),url(images/bg/pray.jpg?v=1033) center/cover no-repeat fixed!important}
.ssApp .ssHead{padding:2px 0 6px;border-bottom:1px solid #caa36766}
.ssApp .ssHead h2{display:flex;align-items:center;flex-wrap:wrap;gap:4px 14px;margin:0;min-width:0;word-break:keep-all}
.ssGem{display:inline-flex;align-items:center;gap:6px;padding:2px 16px 2px 10px;border:1px solid ${GOLD};border-radius:999px;font-size:.9em;color:#e8f7ff;letter-spacing:.04em;
 background:linear-gradient(180deg,#ffffff18,transparent 50%,#00000022),linear-gradient(100deg,#0d2440,#1c5076 50%,#0d2440);box-shadow:0 0 14px #58b8ff55,inset 0 1px 3px #d8f2ff88}
.ssGem b{font-weight:800}
.ssApp .sstabs{padding:3px 2px;align-items:center}
.ssApp .sstabs>button:not(.mfSw){position:relative;padding:7px 16px!important}
.ssApp .sstabs>button.on:not(.mfSw)::after{content:"";position:absolute;left:50%;bottom:-4px;width:7px;height:7px;transform:translateX(-50%) rotate(45deg);border:1px solid #f6d79d;background:linear-gradient(135deg,#fdf4ce,#df7f55 53%,#533a29)}
/* 切り替え（つまみが左右に動く） */
.ssApp button.mfSw,html body #app #ssc button.mfSw{display:inline-flex;align-items:center;justify-content:center;gap:7px;border:1px solid #7e6c4e!important;border-radius:999px!important;padding:4px 12px 4px 8px!important;color:#c3bba8!important;font-weight:700;white-space:nowrap;
 background:linear-gradient(100deg,#141a26,#1f2836 50%,#141a26)!important;box-shadow:0 2px 5px #0008,inset 0 1px 2px #fff2c833!important}
.ssApp button.mfSw::before{content:"";flex:none;width:28px;height:15px;border-radius:9px;border:1px solid #6d6557;background:radial-gradient(circle at 7px 50%,#a9a08e 0 5px,transparent 5.6px),#0a0e16;transition:background-position .15s}
.ssApp button.mfSw.on,html body #app #ssc button.mfSw.on{border-color:${GOLD}!important;color:#fff0cb!important}
.ssApp button.mfSw.on::before{border-color:#7fce9c;background:radial-gradient(circle at calc(100% - 7px) 50%,#fff3cf 0 5px,transparent 5.6px),linear-gradient(90deg,#1c5a3c,#37a06b)}
/* 見出しのゲージ */
#ssc .ssgh{align-items:center!important}#ssc .ssgh small{color:#d9c79f}
.ssGa{flex:none;width:clamp(60px,18%,170px);height:6px;border-radius:4px;border:1px solid #8d744b;background:linear-gradient(90deg,#e0a653,#ffe9ae) left/var(--p) 100% no-repeat,#070b13}
#ssc .ssAll .ssGa{background:linear-gradient(90deg,#3aa06c,#b9f3cc);box-shadow:0 0 8px #6fe0a066}
/* 品物の札 */
html body #app #ssc .panel{transition:border-color .15s,box-shadow .15s}
@media(hover:hover){html body #app #ssc .panel:hover{border-color:#f0cf86!important;box-shadow:0 3px 10px #000a,0 0 12px #e9bf7540,inset 0 0 0 1px #10121cc9,inset 0 1px 2px #fff2c866!important}}
html body #app #ssc .panel.ssown{background:${CORNER},linear-gradient(160deg,rgba(16,40,38,.92),rgba(8,17,24,.92))!important}
.ssDone{display:inline-flex;align-items:center;gap:6px;color:#bdf0cd!important;font-weight:700;font-size:13px!important;padding:3px 10px!important;border:1px solid #5f8a6a;border-radius:999px;background:#0e2a20cc}
.ssDone::before{content:"";width:9px;height:5px;margin-top:-3px;border-left:2px solid #8be8ac;border-bottom:2px solid #8be8ac;transform:rotate(-45deg)}
#ssc .ssacb,#ssc .sskin .skimg{border:1px solid ${GOLD}!important;box-shadow:0 0 0 2px #10121c,0 0 0 3px #cba66b55,inset 0 0 12px #6cc8ff30;background:radial-gradient(circle at 50% 40%,#2f587a,#0b1424 75%)!important}
#ssc .sskin .skimg[onclick]:hover{filter:brightness(1.12)}
#ssc .sst>b{color:#ffeccb}#ssc .sst>small{color:#c9d5e4}
#ssc .sschar .ssnm{color:#ffe2a5;text-shadow:0 1px 4px #000}
#ssc .sschar .ssi img{border:1px solid ${GOLD};border-radius:8px;box-shadow:0 0 0 2px #10121c,0 0 0 3px #cba66b66,0 4px 10px #000a}
#ssc .sschar .sscl{gap:6px}
#ssc .sschar .ssbg{border-color:#8d744b}
#ssc .sschar .sspt{display:flex;align-items:center;gap:8px;color:#ffe2a5}
#ssc .sschar .sspt::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,#caa36799,transparent)}
#ssc .sschar .sspas{list-style:none;padding-left:0}
#ssc .sschar .sspas li{position:relative;padding-left:1.1em;word-break:keep-all;overflow-wrap:anywhere}
#ssc .sschar .sspas li::before{content:"";position:absolute;left:.2em;top:.55em;width:5px;height:5px;transform:rotate(45deg);background:#e0b264}
#ssc{container-type:inline-size}
@container (min-width:608px){
html.vport #ssc[data-tab=cd] .panel{flex-wrap:wrap;justify-content:flex-end}
html.vport #ssc[data-tab=cd] .panel>span:first-child{flex:1 1 100%!important}
html.vport #ssc[data-tab=cd] .panel>span:nth-child(2){flex-direction:row!important;flex-wrap:wrap;justify-content:flex-end}
}
html.vport #ssc[data-tab=cd] .sst{min-width:0!important}
html.vport .ssApp .ssHead h2{font-size:clamp(15px,4.6cqw,24px)}
/* スキンの大きい絵・着替え */
#skv.mfSkv{background:rgba(4,7,15,.8)}
#skv.mfSkv .skvp{border:2px solid ${GOLD}!important;border-image:none!important;border-radius:10px!important;background:${CORNER},linear-gradient(160deg,rgba(20,38,62,.97),rgba(8,13,26,.98))!important;box-shadow:0 0 0 2px #10121c,0 0 0 3px #cba66b66,0 12px 34px #000c,inset 0 0 40px #4aa0e022!important}
#skv.mfSkv .skvp>b.k{color:#ffe2a5!important;letter-spacing:.06em;text-shadow:0 2px 6px #000}
#skv.mfSkv .skbig{border:1px solid #9c7c4e;border-radius:8px;background:radial-gradient(circle at 50% 40%,#2c5578,#0a1322 78%)}
#skv.mfSkv .skopts button{border:1px solid #9c7c4e!important;border-radius:8px!important;color:#f3e6c8!important;background:${NAVY}!important}
#skv.mfSkv .skopts button.on{border-color:#ffe09a!important;box-shadow:0 0 12px #ffd36b99!important}
#skv.mfSkv .skvp>button.sbtn{width:auto!important;min-width:10em}

/* みんなの履歴 */
.onlApp .onlHead h2{font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;color:#ffe2a5!important;letter-spacing:.08em;text-shadow:0 2px 8px #000}
.onlApp .onlHead button.sbtn{min-width:7.5em}
html body .mfPanel:not(.win):not(.mfz1):not(.mfz2):not(.mfz3):not(.mfz4){border:1px solid ${GOLD}!important;border-image:none!important;border-radius:10px!important;
 background:${CORNER},linear-gradient(160deg,rgba(16,27,42,.9),rgba(8,12,22,.9))!important;box-shadow:0 5px 14px #000a,inset 0 0 0 2px #10121cc9,inset 0 0 0 3px #cba66b44,inset 0 1px 3px #fff2c844!important}
.mfPanel input,.mfPanel select{border:1px solid #9c7c4e!important;background:rgba(6,10,20,.8)!important;color:#fff0cb!important;border-radius:6px}
.onlTabs>button.on{color:#fff4d6!important}
.onlTabs>button .newTag{color:#ffd84a}
.onll .onlRowX{position:relative;margin:0 0 6px!important;padding:6px 10px!important;border:1px solid #6f5a3a!important;border-radius:8px;
 background:linear-gradient(100deg,rgba(18,30,48,.85),rgba(12,20,34,.85))!important;box-shadow:0 2px 6px #0008,inset 0 1px 2px #fff2c822;transition:filter .15s,border-color .15s}
.onll .onlRowX:hover{filter:brightness(1.15);border-color:${GOLD}!important}
.onll .onlRowX .ci2{border:2px solid #d9b676;border-radius:50%;box-sizing:border-box;box-shadow:0 0 0 1px #10121c}
.onll .onlRowX b{font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif}
.onlRk{display:grid;place-items:center;flex:none;width:1.9em!important;height:1.9em;border-radius:50%;border:1px solid #6f5a3a;color:#cdbf9f!important;background:#0c1422;font-size:14px}
.onlRk.rk1{border:2px solid #ffe08a;color:#3a2600!important;background:radial-gradient(circle at 35% 30%,#fff6cf,#f0c24a 55%,#a6761d)}
.onlRk.rk2{border:2px solid #e8eef6;color:#1c2530!important;background:radial-gradient(circle at 35% 30%,#ffffff,#c4ced9 55%,#7d8896)}
.onlRk.rk3{border:2px solid #f0b98a;color:#2a1405!important;background:radial-gradient(circle at 35% 30%,#ffe2c8,#c87b3e 55%,#7d4519)}
.onlClr{padding:3px 10px;border-radius:999px;border:1px solid #f0cf86;color:#fff4d6!important;background:linear-gradient(100deg,#391c26,#813b36 50%,#391c26);box-shadow:0 0 8px #e9bf7555;font-size:13px}
.onlFl{color:#ffd98a!important}
.onlRowX .rcml+br{display:none}
.onll button.onlLk{border:1px solid #9c7c4e!important;border-radius:999px!important;background:rgba(6,10,20,.7)!important;color:#ffd0e0!important;padding:4px 12px!important}

/* リザルト・記録の詳細 */
body[data-bg="mfres"]{background:linear-gradient(rgba(6,9,18,.78),rgba(6,9,18,.86)),var(--mfresbg,none) center top/cover no-repeat fixed,#0d1320!important}
.mfRes .mfResH{font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;letter-spacing:.1em;
 background:linear-gradient(180deg,#fff6d2,#ffd46a 45%,#c9902f 80%,#ffe9a8);-webkit-background-clip:text;background-clip:text;color:transparent!important;filter:drop-shadow(0 2px 4px #000)}
.mfRes[data-res=lose] .mfResH{background:linear-gradient(180deg,#ffe0d8,#e08a7a 50%,#9c3c34);-webkit-background-clip:text;background-clip:text}
.mfRes h3.k,.mfRes summary{font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;color:#ffe2a5!important;letter-spacing:.05em}
.mfRes .ci2{border:2px solid #d9b676;border-radius:50%;box-sizing:border-box;box-shadow:0 0 0 1px #10121c,0 1px 4px #000b}
.mfRes .gearInfo{border:1px solid #6f5a3a!important;background:rgba(6,10,20,.6)!important}
.mfRes .rcmr input{border:1px solid #9c7c4e!important;background:rgba(6,10,20,.75)!important;color:#fff0cb}
.mfRes #rcms{word-break:keep-all;overflow-wrap:anywhere}
.mfRes button.mfPill{border:1px solid #9c7c4e!important;border-radius:999px!important;background:rgba(6,10,20,.7)!important;color:#fff0cb!important;padding:5px 14px!important}
.mfRes button.sbtn{min-height:40px}

/* プレイ記録 */
#stv .panel.win.stvX{border:1px solid #caa367!important;border-image:none!important;border-radius:12px!important;background:radial-gradient(ellipse 70% 40% at 50% 0%,#caa36722,transparent 70%),linear-gradient(170deg,rgba(14,24,40,.97),rgba(7,11,20,.97))!important;box-shadow:inset 0 0 0 2px #10121cc9,inset 0 0 0 3px #cba66b55!important}
.stvX h2.k{font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;color:#ffe2a5!important;letter-spacing:.08em;text-shadow:0 2px 8px #000}
.stvX .stvTabs{display:flex;justify-content:center;gap:8px;margin:6px 0 8px;grid-column:1/-1}
.stvX .stvTabs>button{min-width:8em;font-size:15px;padding:6px 18px!important}
.stvX[data-tab=rec] .ttlP{display:none!important}
.stvX[data-tab=ttl] .stvRec{display:none!important}
.stvX .mfPanel h3.k{font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;color:#ffe2a5!important}
.stvX .stvBk button.sbtn{min-width:7em}
html body .stvX .stvGrid{display:block!important;columns:4 250px;column-gap:10px}
html body .stvX .stvGrid>.panel{break-inside:avoid;display:block!important;margin:0 0 10px!important;width:auto!important}
html.vport body .stvX .stvGrid{columns:2 150px}
html body .stvX .mfPanel:not(.win):not(.mfz1):not(.mfz2):not(.mfz3):not(.mfz4){border:1px solid #caa367!important;border-image:none!important;border-radius:10px!important;background:linear-gradient(160deg,rgba(16,27,42,.92),rgba(8,12,22,.92))!important;box-shadow:0 4px 12px #0009,inset 0 0 0 2px #10121cc9,inset 0 0 0 3px #cba66b44!important}


/* プレイ記録の中 */
.stvX .mfPanel h3.k{display:flex;align-items:center;gap:8px;padding-bottom:5px;margin-bottom:6px!important;border-bottom:1px solid #caa36766;letter-spacing:.06em}
.stvX .mfPanel h3.k::before{content:"";flex:none;width:7px;height:7px;transform:rotate(45deg);border:1px solid #f6d79d;background:linear-gradient(135deg,#fdf4ce,#df7f55 53%,#533a29)}
.stvX .stvRow{border-top:1px solid #caa3672a!important;padding:4px 6px!important;border-radius:4px}
.stvX .stvRow:nth-child(even){background:rgba(202,163,103,.06)}
.stvX .stvRow:first-of-type{border-top:0!important}
.stvX .stvRow>b{font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;color:#ffe2a5;white-space:nowrap}
.stvX .stvRow>span{color:#e9dcc0}
html body #stv.stv .stvGrid>.panel,html body #stv .stvGrid>.panel{margin:0 0 10px!important}
:lang(ja) :is(#stv .stvGrid>.panel>small,#nmd small){word-break:keep-all;overflow-wrap:anywhere}
.stvX .stvRow>b small{font-size:11px;letter-spacing:-.02em}
.stvX .stvRow{flex-wrap:wrap;gap:0 3px!important}
.stvX .stvRow>span,.stvX .stvRow>b{white-space:nowrap}
.stvX .stvRow>b{margin-left:auto}
.stvX .ttlNow{display:flex;flex-direction:column;align-items:center;gap:2px;margin:4px auto 10px!important;padding:10px 16px;max-width:520px;text-align:center;border:1px solid #caa367;border-radius:10px;
 background:radial-gradient(ellipse 80% 70% at 50% 0%,#caa36730,transparent 70%),linear-gradient(170deg,rgba(26,30,44,.95),rgba(10,14,24,.95));box-shadow:inset 0 0 0 2px #10121cc9,inset 0 0 0 3px #cba66b44,0 3px 10px #0009}
.stvX .ttlNow>b{font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;font-size:20px;letter-spacing:.1em;color:#ffe2a5;text-shadow:0 0 10px #e9bf7566}
.stvX .ttlNow>br{display:none}
.stvX .ttlNow button{border:1px solid #9c7c4e!important;border-radius:999px!important;background:rgba(6,10,20,.7)!important;color:#fff0cb!important;padding:3px 14px!important;min-height:0!important;margin:4px 0!important}
.stvX .ttlF{justify-content:center;margin:4px 0 8px}
.stvX .ttlH{display:flex;align-items:center;gap:8px;margin:12px 0 6px!important}
.stvX .ttlH::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,#caa36788,transparent)}
.stvX .ttlB.lock{filter:none!important;opacity:1!important;background:linear-gradient(160deg,#121c2c,#0a101c)!important;color:#8f8a7c!important;box-shadow:inset 3px 0 0 var(--tb,#888),0 2px 5px #0007!important;border-color:#3a3528!important}
.stvX .ttlB.lock small{color:#77705f!important;opacity:1}
.stvX .ttlB.on{outline:2px solid #ffe08a!important;outline-offset:1px;box-shadow:0 0 14px 3px #ffd86e99,var(--tx,none)!important}

/* フロア（道を選ぶ画面）とHUD */
html body .hud{border:1px solid ${GOLD}!important;border-image:none!important;border-radius:12px!important;
 background:radial-gradient(ellipse 60% 120% at 0% 0%,#caa36722,transparent 60%),linear-gradient(170deg,rgba(18,30,48,.9),rgba(8,12,22,.9))!important;
 box-shadow:0 4px 14px #000a,inset 0 0 0 2px #10121cc9,inset 0 0 0 3px #cba66b44,inset 0 1px 3px #fff2c844!important}
html body .row.fbar button{border:1px solid ${GOLD}!important;border-radius:7px!important;color:#fff0cb!important;background:${CORNER},${NAVY}!important;
 box-shadow:0 3px 8px #000a,inset 0 0 0 2px #10121cc9,inset 0 1px 3px #fff2c8aa,inset 0 -3px 7px #0009!important;text-shadow:0 1px 3px #000c;font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;font-weight:700;letter-spacing:.04em}
html body .row.fbar button:hover{filter:brightness(1.18)}
html body .row.fbar h2.k{font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;letter-spacing:.12em;color:#ffe2a5!important;text-shadow:0 2px 8px #000,0 0 14px #e9bf7555;display:flex;align-items:center;gap:10px;white-space:nowrap}
html body .row.fbar h2.k::before,html body .row.fbar h2.k::after{content:"";width:clamp(14px,4vw,48px);height:1px;background:linear-gradient(90deg,transparent,#e8c27a)}
html body .row.fbar h2.k::after{background:linear-gradient(270deg,transparent,#e8c27a)}
/* 選ぼうとしているものをほんの少し大きく（ユーザーの指示）：戦闘の手札・ショップ・フロアのカード */
.arena .hand .card2,.shopwrap .shi .card2,.shopwrap .enhb .enhimg,.shopwrap .shacc .opt,.opts .fcard{transition:scale .12s ease}
@media (hover:hover){
 .arena .hand .card2:not(.nomp):hover{scale:1.07;z-index:4}
 .shopwrap .shi .card2:hover,.shopwrap .enhb:hover .enhimg{scale:1.06}
 .shopwrap .shacc .opt:not(:disabled):hover{scale:1.03}
 html.vport .opts .fcard:hover{scale:1.03}
}
.arena .hand .card2:not(.nomp):active,.shopwrap .shi .card2:active,.shopwrap .enhb:active .enhimg{scale:1.06}
.shopwrap .shacc .opt:not(:disabled):active,html.vport .opts .fcard:active{scale:1.03}

/* 設定 */
#st.mfSet{background:radial-gradient(ellipse 70% 40% at 50% 0%,#caa36722,transparent 70%),linear-gradient(170deg,rgba(14,24,40,.98),rgba(7,11,20,.98))!important}
#st.mfSet .stTop h2{font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;color:#ffe2a5!important;letter-spacing:.08em;text-shadow:0 2px 8px #000}
#st.mfSet .stTabs{position:sticky;top:0;z-index:3;display:flex;flex-wrap:wrap;justify-content:center;gap:6px;padding:6px 0;background:linear-gradient(rgba(10,16,28,.96),rgba(10,16,28,.85))}
#st.mfSet .stTabs>button{flex:1 1 0;min-width:4.5em;max-width:9em;padding:6px 10px!important;font-size:15px}
#st.mfSet .mfSec{border:1px solid ${GOLD}!important;border-radius:10px!important;background:${CORNER},linear-gradient(160deg,rgba(18,30,48,.92),rgba(9,14,26,.92))!important;box-shadow:0 4px 12px #0009,inset 0 0 0 2px #10121cc9,inset 0 0 0 3px #cba66b44!important;padding:10px 14px!important}
#st.mfSet .mfSec.mfOff{display:none!important}
#st.mfSet .mfSec>h3{display:flex;align-items:center;gap:8px;margin:0 0 8px!important;padding-bottom:5px;border-bottom:1px solid #caa36766;font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;color:#ffe2a5!important;letter-spacing:.06em}
#st.mfSet .mfSec>h3::before{content:"";flex:none;width:7px;height:7px;transform:rotate(45deg);border:1px solid #f6d79d;background:linear-gradient(135deg,#fdf4ce,#df7f55 53%,#533a29)}
#st.mfSet .mfSec button:not(.stX){border:1px solid #9c7c4e!important;border-radius:7px!important;color:#fff0cb!important;background:${NAVY}!important;box-shadow:0 2px 5px #0008,inset 0 1px 2px #fff2c855!important}
#st.mfSet .mfSec button:not(.stX):hover{filter:brightness(1.15)}
#st.mfSet .mfSec label,#st.mfSet .mfSec .mfMenu{border-color:#6f5a3a!important}
#st.mfSet .mfSec select,#st.mfSet .mfSec input[type=text]{border:1px solid #9c7c4e!important;background:rgba(6,10,20,.8)!important;color:#fff0cb!important;border-radius:6px}
#st.mfSet .mfSec input[type=checkbox],#st.mfSet .mfSec input[type=range]{accent-color:#e0b85f}
#st.mfSet .stcl{border:2px solid #e4b974!important;border-radius:9px!important;color:#fff4d6!important;background:linear-gradient(180deg,#ffffff14 0%,transparent 49%,#00000019 50%,#00000026 100%),linear-gradient(100deg,#391c26,#813b36 50%,#391c26)!important;box-shadow:0 4px 12px #0009,inset 0 1px 4px #ffe9b9!important;font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif}
#st.mfSet .stX{border:1px solid ${GOLD}!important;border-radius:999px!important;background:${NAVY}!important;color:#fff0cb!important}
/* ステータス確認 */
html body #mn.mfMenu2 .panel.mni,html body #mn.mfMenu2 .invb{border:1px solid ${GOLD}!important;border-image:none!important;border-radius:10px!important;background:${CORNER},linear-gradient(160deg,rgba(18,30,48,.93),rgba(9,14,26,.93))!important;box-shadow:0 5px 14px #000a,inset 0 0 0 2px #10121cc9,inset 0 0 0 3px #cba66b44!important}
html body #mn.mfMenu2 .invb .invp{border:1px solid #6f5a3a!important;border-image:none!important;border-radius:8px!important;background:rgba(6,10,20,.55)!important;box-shadow:none!important}
#mn.mfMenu2 .mni b{font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif}
#mn.mfMenu2 .mntop button,#mn.mfMenu2 .mni button,#mn.mfMenu2 [data-rt]{border:1px solid ${GOLD}!important;border-radius:7px!important;color:#fff0cb!important;background:${CORNER},${NAVY}!important;box-shadow:0 3px 8px #000a,inset 0 0 0 2px #10121cc9,inset 0 1px 3px #fff2c8aa!important;text-shadow:0 1px 3px #000c;font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;font-weight:700}
#mn.mfMenu2 [data-rt].on{border-color:#f0cf86!important;background:linear-gradient(100deg,#391c26,#813b36 50%,#391c26)!important}
#mn.mfMenu2 button.mclose,#mn.mfMenu2 button.pri{border:2px solid #e4b974!important;border-radius:9px!important;color:#fff4d6!important;background:linear-gradient(180deg,#ffffff14 0%,transparent 49%,#00000019 50%,#00000026 100%),linear-gradient(100deg,#391c26,#813b36 50%,#391c26)!important;box-shadow:0 4px 12px #0009,inset 0 0 0 2px #20151ac2,inset 0 1px 4px #ffe9b9,0 0 12px #e9bf7540!important;font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;text-shadow:0 1px 3px #000c}
#mn.mfMenu2 button:hover{filter:brightness(1.15)}
/* 敵一覧の左の一覧 */
.mfEnemyList .elr{border-radius:7px;border:1px solid transparent;margin:1px 0;transition:background .12s}
.mfEnemyList .elr:hover{background:rgba(202,163,103,.1)!important}
.mfEnemyList .elr[style*="22324b"]{background:linear-gradient(100deg,rgba(57,28,38,.9),rgba(129,59,54,.75) 50%,rgba(57,28,38,.9))!important;border-color:#e4b974}
.mfEnemyList .elr b{font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif}
.mfEnemyList .elr>b{color:#ffe2a5;font-size:.92em;white-space:nowrap}
#app>.mfTabs>button{padding:3px 10px!important}
`;
document.head.append(css);
})();
