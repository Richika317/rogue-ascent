/* v1024：資料一覧の追加
   - 画像を押すと大きく見られる（キャラの立ち絵・敵の絵・ギャラリー）
   - 「ギャラリー」タブ：立ち絵（表情・持っているスキン）、キャラ選択の絵、紹介ムービー、踏破の絵（そのキャラで踏破すると見られる） */
(function(){
const CHS=['war','mage','priest','rogue','val','gra','ast','gard','wulf','slime','gori','far','noct'];
const L=()=>{const l=document.documentElement.lang;return({
 ja:{gal:'🖼 ギャラリー',st:'立ち絵',sel:'キャラ選択の絵',pv:'紹介ムービー',res:'踏破の絵',lock:'このキャラで迷宮を踏破すると見られます',close:'✕ 閉じる',tap:'画像を押すと大きく表示',locked:'まだ仲間になっていません',form:'変身後',f1:'第一形態',f2:'第二形態',f3:'最終形態',fnote:'HPを0にすると次の形態に変わる'},
 en:{gal:'🖼 Gallery',st:'Portraits',sel:'Select art',pv:'Intro movie',res:'Clear art',lock:'Clear the labyrinth with this character to unlock',close:'✕ Close',tap:'Tap an image to enlarge',locked:'Not unlocked yet',form:'Transformed',f1:'First form',f2:'Second form',f3:'Final form',fnote:'Changes to the next form at 0 HP'},
 zh:{gal:'🖼 画廊',st:'立绘',sel:'角色选择图',pv:'介绍影片',res:'通关图',lock:'用此角色通关迷宫后解锁',close:'✕ 关闭',tap:'点击图片放大',locked:'尚未解锁',form:'变身后',f1:'第一形态',f2:'第二形态',f3:'最终形态',fnote:'HP降为0后变为下一形态'},
 ko:{gal:'🖼 갤러리',st:'일러스트',sel:'캐릭터 선택 그림',pv:'소개 영상',res:'클리어 그림',lock:'이 캐릭터로 미궁을 답파하면 열립니다',close:'✕ 닫기',tap:'그림을 누르면 크게 보기',locked:'아직 동료가 아닙니다',form:'변신 후',f1:'제1형태',f2:'제2형태',f3:'최종 형태',fnote:'HP가 0이 되면 다음 형태로 변합니다'}
})[l]||null};
const T=()=>L()||{gal:'🖼 Gallery',st:'Portraits',sel:'Select art',pv:'Intro movie',res:'Clear art',lock:'Clear the labyrinth with this character to unlock',close:'✕ Close',tap:'Tap an image to enlarge',locked:'Not unlocked yet',form:'Transformed',f1:'First form',f2:'Second form',f3:'Final form',fnote:'Changes to the next form at 0 HP'};

/* ===== 大きく見る ===== */
let prevMode=null;
function close(){const o=document.getElementById('mfView');if(!o)return;const v=o.querySelector('video');if(v){try{v.pause()}catch(e){}if(prevMode){try{setMode(prevMode)}catch(e){}prevMode=null}}o.remove()}
window.mfView=function(src,kind){close();const o=document.createElement('div');o.id='mfView';
 const box=document.createElement('div');box.className='mfvBox';
 if(kind==='video'){const v=document.createElement('video');v.src=src;v.controls=true;v.playsInline=true;v.autoplay=true;v.poster=src.replace(/\.mp4(\?.*)?$/,'.jpg$1');
  try{v.muted=typeof mute!=='undefined'&&mute;v.volume=Math.min(1,typeof VOL!=='undefined'?VOL.bgm:1)}catch(e){}
  try{prevMode=typeof mode!=='undefined'?mode:null;setMode('pv')}catch(e){prevMode=null}
  box.append(v)}
 else{const i=new Image();i.dataset.skn='1';i.src=src;i.alt='';box.append(i)}
 const x=document.createElement('button');x.type='button';x.className='mfvX';x.textContent=T().close;x.onclick=e=>{e.stopPropagation();close()};
 o.append(box,x);o.addEventListener('click',e=>{if(e.target===o||e.target===box)close()});
 document.body.append(o)};
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});

/* 押した画像を大きく：資料一覧のキャラの立ち絵、敵の絵 */
document.addEventListener('click',e=>{
 const img=e.target.closest&&e.target.closest('.mfLibrary .selart img, .mfEnemyList .elFigB[data-view], .mfGal [data-view]');
 if(!img)return;
 if(img.dataset&&img.dataset.view){e.preventDefault();e.stopPropagation();mfView(img.dataset.view,img.dataset.kind);return}
 e.preventDefault();e.stopPropagation();mfView(img.currentSrc||img.src)},true);

/* ===== ギャラリー ===== */
const own=k=>(typeof SV!=='undefined')&&SV.ch&&SV.ch.includes(k);
const cleared=k=>{try{return((ST().cw||{})[k]||0)>0}catch(e){return false}};
const pre=k=>String(CH[k]&&CH[k].st||'').replace(/_st$/,'');
function arts(k){const p=pre(k),out=[];if(!p)return out;
 ['st','lg','an','dmg'].forEach(f=>out.push(`images/chars/${p}_${f}.png`));
 if(k==='wulf')['st','lg','an','dmg'].forEach(f=>out.push(`images/chars/wulfiaw_${f}.png`));
 try{Object.keys(SKN).filter(s=>SKN[s].ch===k&&skOwn(s)).forEach(s=>{if(k==='slime'||k==='gori'||k==='far'){out.push(skImg(s,'st'))}else['st','lg','an','dmg'].forEach(f=>out.push(skImg(s,f)));if(k==='wulf'&&SKN[s].p==='s')['st','lg','an','dmg'].forEach(f=>out.push(`images/chars/wulfiaw_s_${f}.png`))})}catch(e){}
 return out}
let GK=null;
function galBody(){const t=T(),ks=CHS.filter(k=>CH[k]);if(!GK||!own(GK))GK=ks.find(own)||'war';const k=GK;
 const list=ks.map(x=>own(x)?`<button class="${x==k?'on ':''}chbtn" onclick="mfGalPick('${x}')"><span class=chi>${cp(x,'fc','ci')}</span><span class=chn><b>${CH[x].n}</b><small>${CH[x].cl||''}</small></span></button>`:`<button class="chbtn mfLk" disabled><span class=chi><span class=ci style="display:flex;align-items:center;justify-content:center;background:#0f1722">🔒</span></span><span class=chn><b>？？？</b></span></button>`).join('');
 const im=(src,cls)=>`<button type=button class="mfgT ${cls||''}" data-view="${src}"><img data-skn=1 src="${src}" alt="" loading=lazy draggable=false></button>`;
 const cl=cleared(k);
 const sec=(h,inner)=>`<section class="panel mfgS"><h3 class=k>${h}</h3>${inner}</section>`;
 return`<div class="mfGal"><div class="chlist mfgL">${list}</div><div class=mfgR>
 <div class=mfgHd><b>${CH[k].n}</b><small>${t.tap}</small></div>
 ${sec(t.st,`<div class="mfgGrid mfgSt">${arts(k).map(s=>im(s,'st')).join('')}</div>`)}
 ${sec(t.sel,`<div class="mfgGrid mfgWide">${im(`images/bg/sel_${k}.jpg?v=1021`,'wide')}</div>`)}
 ${sec(t.pv,`<div class="mfgGrid mfgWide"><button type=button class="mfgT wide mfgPv" data-view="stage/pv/${k}.mp4?v=${k==='war'?1024:1020}" data-kind=video><img src="stage/pv/${k}.jpg?v=${k==='war'?1024:1020}" alt="" loading=lazy draggable=false><span class=mfgPlay>▶</span></button></div>`)}
 ${sec(t.res,cl?`<div class="mfgGrid mfgWide">${im(`images/bg/res_${k}.jpg${k==='gra'?'?v=1022':'?v=1021'}`,'wide')}</div>`:`<div class=mfgLock>🔒 ${t.lock}</div>`)}
 </div></div>`}
window.mfGalPick=k=>{GK=k;const sc=document.querySelector('.mfgR')?.scrollTop||0,ls=document.querySelector('.mfgL')?.scrollTop||0;lib('gal');const r=document.querySelector('.mfgR');if(r)r.scrollTop=0;const l=document.querySelector('.mfgL');if(l)l.scrollTop=ls};

function hook(){const f=window.lib;if(typeof f!=='function'||f.__mfg)return;
 const g=function(t){
  if(t==='gal'||(!t&&LB.tab==='gal')){LB.tab='ch';f.call(this,'ch');LB.tab='gal';
   const app=document.querySelector('.mfLibrary');if(app){const body=app.children[1];if(body){const d=document.createElement('div');d.innerHTML=galBody();body.replaceWith(d.firstElementChild)}}
   decorate();return}
  const r=f.apply(this,arguments);decorate();return r};
 g.__mfg=1;window.lib=g;try{lib=g}catch(e){}
 const e0=window.enemyList;if(typeof e0==='function'&&!e0.__mfg){const ge=function(){const r=e0.apply(this,arguments);try{markBig()}catch(e){}return r};ge.__mfg=1;window.enemyList=ge;try{enemyList=ge}catch(e){}}
}
function markBig(){const cols=document.querySelector('#app .cols');if(!cols)return;cols.classList.add('mfEnemyList');
 cols.querySelectorAll(':scope>.panel').forEach(p=>p.classList.add('mfPanel'));
 const scr=cols.parentElement;const tabs=scr.querySelector('.elTabs');tabs&&tabs.classList.add('mfTabs');
 const hd=scr.firstElementChild;if(scr.classList.contains('mfLibrary'))decorate();else if(hd){hd.classList.add('mfLibHead');const b=[...hd.querySelectorAll('button')].pop();b&&window.mfDress&&mfDress(b,'back')}
 const pan=cols.querySelectorAll(':scope>.panel')[1];if(!pan||pan.querySelector('.elFig'))return;
 const sel=[...cols.querySelectorAll('.elr')].find(r=>/22324b/.test(r.getAttribute('style')||''))||cols.querySelector('.elr');
 const im=sel&&sel.querySelector('img.eli');if(!im)return;
 const seen=!/brightness\(0\)/.test(im.closest('.elw')?.getAttribute('style')||'');
 const nm=sel.querySelector('b')?.textContent||'';
 pan.classList.toggle('elHide',!seen);if(!seen)pan.querySelectorAll('.card2').forEach(c=>{c.removeAttribute('onclick');c.removeAttribute('tabindex');c.removeAttribute('data-z');c.removeAttribute('title');c.setAttribute('aria-hidden','true');c.replaceChildren()});
 const f=document.createElement('div');f.className='elFig'+(seen?'':' unseen');
 f.innerHTML=`<button type=button ${seen?`data-view="${im.getAttribute('src')}"`:'disabled'} class=elFigB><img src="${im.getAttribute('src')}" alt="" draggable=false></button><span class=elFigN>${seen?nm:'？？？'}</span>`;
 pan.prepend(f);if(seen)forms(f,sel)}
/* v1044：ボスの形態変化。形態のボタンを押すと、光って絵が入れ替わり、その形態のHPとMPが出る。まだ見ていない形態は黒い影（倒したことがあるボスは全部見られる） */
let FMS={n:'',k:0};
function forms(f,sel){if(typeof EL==='undefined'||EL.t!==7)return;const i=Math.round(EL.f/10)-1,n=BOSS[i]&&BOSS[i][0],F=BF[n];if(!F||F.length<2)return;
 const t=T(),mx=(ST().bk||{})[n]>0||SV.clr>0||(SV.hist||[]).some(x=>historyFloor(x)>(i+1)*10)?9:(SV.formS||{})[n]||0,s0=eSt(0,(i+1)*10,0,1,n),
  hp=k=>k?BFX[n]?BFX[n][k]:Math.round(bossTotHP((i+1)*10,0,1)*FHM(n,k,F.length)):bossTotHP((i+1)*10,0,1),src=k=>'images/enemies/'+F[k][0],nm=[t.f1,t.f2,t.f3];
 if(FMS.n!==n)FMS={n,k:0};if(FMS.k>mx)FMS.k=0;
 const d=document.createElement('div');d.className='elForms';d.innerHTML=`<p class=elFst></p><div class=elFb>${F.map((x,k)=>`<button type=button data-k="${k}" ${k<=mx?'':'disabled'}><span><img src="${src(k)}" alt="" draggable=false></span><b>${k<=mx?nm[k]:'？？？'}</b></button>`).join('<i>▶</i>')}</div><small>${t.fnote}</small>`;f.append(d);
 const im=f.querySelector('.elFigB img'),bt=f.querySelector('.elFigB');
 const set=k=>{FMS.k=k;im.src=src(k);bt.dataset.view=src(k);d.querySelector('.elFst').innerHTML=`<b>${nm[k]}</b><span>HP ${hp(k)}</span><span>MP ${Math.round(s0.mp*(1+.3*k))}</span>`;d.querySelectorAll('button').forEach(b=>{const o=+b.dataset.k===k;b.classList.toggle('on',o);b.setAttribute('aria-pressed',String(o))})};
 set(FMS.k);
 d.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const k=+b.dataset.k;if(k===FMS.k)return;const up=k>FMS.k,pre=new Image();pre.src=src(k);FMS.k=k;try{up?SE.appear():SE.click()}catch(x){}
  bt.classList.remove('elGo');void bt.offsetWidth;bt.classList.add('elGo');const go=()=>{if(FMS.k===k&&FMS.n===n&&im.isConnected)set(k)};setTimeout(()=>{(pre.decode?pre.decode():Promise.resolve()).then(go,go)},260);setTimeout(()=>bt.classList.remove('elGo'),800)}}
function decorate(){const app=document.querySelector('.mfLibrary');if(!app)return;const hd=app.firstElementChild;if(!hd)return;
 if(!hd.querySelector('.mfGalTab')){const btns=[...hd.querySelectorAll('button')];const en=btns.find(b=>/lib\('en'\)/.test(b.getAttribute('onclick')||''));
  const b=document.createElement('button');b.className='mfGalTab'+(LB.tab==='gal'?' on pri':'');b.style.cssText='padding:4px 10px;min-height:32px';b.innerHTML=T().gal;b.onclick=()=>lib('gal');
  if(en)en.after(b);else hd.append(b);
  if(LB.tab==='gal')btns.forEach(x=>{if(/lib\('/.test(x.getAttribute('onclick')||''))x.classList.remove('on','pri')})}
 app.querySelectorAll('.selart img').forEach(i=>{i.style.cursor='zoom-in'});
 hd.classList.add('mfTabs','mfLibHead');const back=[...hd.querySelectorAll('button')].find(b=>/showTitle/.test(b.getAttribute('onclick')||''));if(back&&window.mfDress)mfDress(back,'back');
 app.querySelectorAll('.panel').forEach(p=>p.classList.add('mfPanel'))}
document.readyState==='complete'?hook():document.addEventListener('DOMContentLoaded',hook);

const css=document.createElement('style');css.textContent=`
.mfEnemyScr{display:flex;flex-direction:column;height:100%;gap:8px;min-height:0}.mfEnemyScr>.cols{flex:1;min-height:0}.mfEnemyScr .elFl{display:inline-flex;align-items:center;gap:6px;white-space:nowrap;margin-left:8px}
#mfView{position:fixed;inset:0;z-index:9000;background:rgba(4,6,12,.92);display:flex;align-items:center;justify-content:center;padding:max(12px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom));box-sizing:border-box;cursor:zoom-out;animation:mfvIn .18s ease}
@keyframes mfvIn{from{opacity:0}to{opacity:1}}
#mfView .mfvBox{width:100%;height:100%;display:flex;align-items:center;justify-content:center}
#mfView img,#mfView video{max-width:100%;max-height:100%;object-fit:contain;border-radius:6px;box-shadow:0 0 0 1px #caa36788,0 10px 40px #000;cursor:default;background:#000}
#mfView img{background:none;width:100%;height:100%;box-shadow:none;border-radius:0;filter:drop-shadow(0 10px 30px #000)}
#mfView .mfvX{position:absolute;top:max(10px,env(safe-area-inset-top));right:max(10px,env(safe-area-inset-right));z-index:2;border:1px solid #caa367;border-radius:999px;padding:6px 14px;color:#fff0cb;background:rgba(16,27,42,.92);font-weight:700;cursor:pointer}
.mfGal{flex:1;min-height:0;display:grid;grid-template-columns:clamp(170px,calc(22*var(--vw)),240px) minmax(0,1fr);gap:10px}
.mfGal .mfgL{display:flex;flex-direction:column;gap:8px;overflow-y:auto;min-height:0;padding:2px 4px 6px 2px}
.mfGal .mfgR{overflow-y:auto;min-height:0;display:flex;flex-direction:column;gap:8px;padding-right:2px}
.mfgHd{display:flex;align-items:baseline;gap:10px;padding:2px 4px}
.mfgHd b{font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;font-size:20px;color:#ffe2a5;letter-spacing:.06em}
.mfgHd small{color:#c9b996}
.mfgS{margin:0!important}
.mfgS h3.k{margin:0 0 6px;font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;color:#ffe2a5!important}
.mfgGrid{display:grid;gap:8px}
.mfgSt{grid-template-columns:repeat(auto-fill,minmax(110px,1fr))}
.mfgWide{grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))}
.mfgT{position:relative;display:block;padding:0!important;margin:0!important;min-height:0!important;border:1px solid #6f5a3a!important;border-radius:8px!important;overflow:hidden;cursor:zoom-in;background:radial-gradient(circle at 50% 35%,#2a3b56,#0b111d 75%)!important;box-shadow:0 2px 6px #0008!important}
.mfgT:hover{border-color:#caa367!important;filter:brightness(1.1)}
.mfgT img{display:block;width:100%;pointer-events:none}
.mfgT.st img{height:clamp(150px,calc(34*var(--vh)),240px);object-fit:contain;object-position:50% 100%}
.mfgT.wide img{aspect-ratio:16/9;object-fit:cover;object-position:50% 20%}
.mfgPlay{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:54px;height:54px;border-radius:50%;display:grid;place-items:center;font-size:22px;color:#fff4d6;background:rgba(60,24,30,.8);border:2px solid #f0cf86;box-shadow:0 0 14px #e9bf7588;pointer-events:none}
.mfgLock{padding:14px;text-align:center;color:#c9b996;border:1px dashed #6f5a3a;border-radius:8px}
html.vport .mfGal{grid-template-columns:clamp(70px,calc(20*var(--vw)),100px) minmax(0,1fr)}
html.vport .mfGal .mfgL .chbtn{flex-direction:column!important;padding:4px 2px!important;gap:2px!important;height:auto!important}
html.vport .mfGal .mfgL .chbtn .chn small{display:none}
html.vport .mfGal .mfgL .chbtn .chn b{font-size:11px!important;text-align:center}
html.vport .mfGal .mfgL .chbtn .chi .ci{width:calc(12*var(--vw))!important;height:calc(12*var(--vw))!important;max-width:56px;max-height:56px}
html.vport .mfgSt{grid-template-columns:repeat(auto-fill,minmax(80px,1fr))}
.mfLibHead h2.k{font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;color:#ffe2a5!important;letter-spacing:.06em}
.mfLibHead>button:not(.sbtn){border-radius:7px 7px 3px 3px!important}
.mfLibHead>button.on{color:#fff4d6!important}
.mfLibrary .chbtn,.mfGal .chbtn{border:1px solid #9c7c4e!important;border-radius:7px!important;background:linear-gradient(180deg,#ffffff10 0%,transparent 49%,#00000019 50%,#00000026 100%),linear-gradient(100deg,#101b2a,#1b344c 50%,#101b2a)!important;color:#fff0cb!important}
.mfLibrary .chbtn.on,.mfGal .chbtn.on{border:2px solid #f0cf86!important;background:linear-gradient(180deg,#ffffff14 0%,transparent 49%,#00000019 50%,#00000026 100%),linear-gradient(100deg,#391c26,#813b36 50%,#391c26)!important;box-shadow:0 0 12px #e9bf7566!important}
.mfLibrary .chbtn .ci{border:2px solid #d9b676;box-sizing:border-box}
.mfEnemyList .elFig{position:relative;display:flex;flex-direction:column;align-items:center;margin:0 0 8px;padding:8px;border:1px solid #6f5a3a;border-radius:8px;background:radial-gradient(ellipse at 50% 60%,#2a3b56,#0b111d 75%)}
.mfEnemyList .elFigB{display:block;padding:0!important;margin:0!important;border:0!important;background:none!important;box-shadow:none!important;min-height:0!important;cursor:zoom-in}
.mfEnemyList .elFigB img{display:block;height:clamp(110px,calc(30*var(--vh)),240px);max-width:100%;object-fit:contain;filter:drop-shadow(0 6px 10px #000c)}
.mfEnemyList .elFig.unseen img{filter:brightness(0)}
/* まだ会っていない敵は、使うカードも真っ黒で中身を見せない（ユーザーの指示） */
.mfEnemyList .elHide .card2{background:#000!important;border:1px solid #2a2419!important;border-radius:6px;box-shadow:none!important;filter:none!important;pointer-events:none}
.mfEnemyList .elFigN{margin-top:4px;font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;color:#ffe2a5;font-weight:700;letter-spacing:.06em}
.mfEnemyList .elFig:not(.unseen)::after{content:"🔍";position:absolute;right:8px;top:6px;font-size:14px;opacity:.75;pointer-events:none}
.mfEnemyList .elForms{width:100%;display:flex;flex-direction:column;align-items:center;gap:6px;margin-top:4px}.mfEnemyList .elForms small{color:#cdbf9c;word-break:auto-phrase;text-align:center}
.mfEnemyList .elFst{margin:0;display:flex;flex-wrap:wrap;justify-content:center;gap:2px 14px;white-space:nowrap}.mfEnemyList .elFst b{color:#ffe2a5}
.mfEnemyList .elFb{display:flex;align-items:center;justify-content:center;gap:6px;width:100%}.mfEnemyList .elFb>i{font-style:normal;color:#caa367;flex:none}
.mfEnemyList .elFb button{flex:0 1 110px;min-width:0;margin:0!important;padding:4px!important;min-height:0!important;display:flex;flex-direction:column;align-items:center;gap:2px;border:1px solid #6f5a3a!important;border-radius:8px;background:#0a1220!important;color:#e9dcc0;box-shadow:none}.mfEnemyList .elFb button b{font-size:12px;white-space:nowrap}
.mfEnemyList .elFb button span{display:block;width:100%;height:44px}.mfEnemyList .elFb button img{width:100%;height:100%;object-fit:contain}.mfEnemyList .elFb button.on{border-color:#ffd970!important;box-shadow:0 0 0 1px #ffd970,0 0 10px #ffc24a77;color:#ffe2a5}.mfEnemyList .elFb button:disabled{opacity:1;background:#000!important}.mfEnemyList .elFb button:disabled img{filter:brightness(0)}
.mfEnemyList .elGo img{animation:elGo .8s ease-in-out}@keyframes elGo{0%{scale:1}35%{filter:brightness(8) drop-shadow(0 0 24px #ffb14a);scale:1.12}55%{filter:brightness(5) drop-shadow(0 0 30px #ffb14a);scale:1.08}100%{scale:1}}
html.vport .mfEnemyList .elFigB img{height:clamp(80px,calc(16*var(--vh)),160px)}
`;document.head.append(css);
})();
