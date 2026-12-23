/* ===== キャラ選択・踏破リザルトの背景（v1021） =====
   キャラ選択：立ち絵をやめ、選んだキャラの背景絵を全面に。左にキャラの縦スクロール、右に性能、右下に決定ボタン。
   踏破リザルト：キャラごとの絵を全面に、右半分に結果。 */
(()=>{
const V='?v=1021';const V2=ch=>ch==='gra'?'?v=1022':V;
const SEL={war:1,mage:1,priest:1,rogue:1,val:1,gra:1,ast:1,gard:1,wulf:1,slime:1,gori:1,far:1,noct:1};
const setBg=(name,url)=>{
 try{
  const b=document.body;b.style.setProperty(name,url?`url("${url}")`:'none');
  if(typeof AR_BG==='function')AR_BG();
 }catch(e){}
};
/* 背景を先に読んでおく（切り替えたときに暗くならないように） */
const pre={};const load=src=>{if(!pre[src]){const i=new Image();i.src=src;pre[src]=i}};

/* 下の「戻る」「キャラ紹介へ」を右の性能の枠と同じ横幅にそろえる（横画面） */
function alignNav(){
 try{
  const cols=document.querySelector('#app .cols.csel'),nav=cols&&cols.nextElementSibling,panel=cols&&cols.querySelector(':scope>.panel');
  if(!nav||!panel||!nav.classList.contains('selnav'))return;
  nav.style.paddingLeft=nav.style.paddingRight='';
  if(document.documentElement.classList.contains('vport'))return;
  const n=nav.getBoundingClientRect(),p=panel.getBoundingClientRect(),k=n.width/(nav.offsetWidth||n.width)||1;
  nav.style.paddingLeft=Math.max(0,(p.left-n.left)/k)+'px';
  nav.style.paddingRight=Math.max(0,(n.right-p.right)/k)+'px';
 }catch(e){}
}
addEventListener('resize',()=>setTimeout(()=>{alignNav();zoomClr()},60));
/* 縦画面のゴライナウォの踏破画面は顔の大写し（鼻が画面の真ん中） */
try{new MutationObserver(()=>zoomClr()).observe(document.body,{attributes:true,attributeFilter:['data-bg']})}catch(e){}
const ZOOM={gori:{z:1.9,x:.2524,y:.3846}};
function zoomClr(){
 try{
  const b=document.body,z=ZOOM[b.dataset.clrch];
  b.style.backgroundSize=b.style.backgroundPosition='';
  if(b.dataset.bg!=='clrart'||!z||!document.documentElement.classList.contains('vport'))return;
  const W=innerWidth,H=innerHeight,h=H*z.z,w=h*1664/936;
  b.style.backgroundSize=w+'px '+h+'px';
  b.style.backgroundPosition=(W/2-z.x*w)+'px '+(H/2-z.y*h)+'px';
 }catch(e){}
}
/* 下の「戻る」「キャラ紹介へ」をタイトルと同じ金の枠・宝石のボタンに（押したときの処理は変えない） */
function dressNav(cols){
 try{
  const nav=cols.nextElementSibling;if(!nav||!nav.classList.contains('selnav'))return;
  nav.classList.add('sbNav');
  nav.querySelectorAll('button').forEach(b=>{
   if(b.classList.contains('sbtn'))return;
   const txt=b.textContent.trim();b.classList.add('sbtn');
   b.dataset.sb=b.classList.contains('pri')?'go':'back';
   b.innerHTML='<span class=sb-icon></span><span class=sb-label></span>';
   b.querySelector('.sb-label').textContent=txt;
  });
 }catch(e){}
}
/* 縦画面：右の性能の枠は最初は下半分。上のボタンで上まで伸ばす／戻す（キャラを替えても状態は保つ） */
let panelFull=false,panelHide=false;
function addFold(cols){
 try{
  const panel=cols.querySelector(':scope>.panel');if(!panel)return;
  cols.classList.toggle('pfull',panelFull);cols.classList.toggle('phide',panelHide);
  if(cols.querySelector('.pfold'))return;
  const b=document.createElement('button');b.type='button';b.className='pfold';
  const lab=()=>{const l=document.documentElement.lang;const t={ja:['▲ 広げる','▼ 縮める'],zh:['▲ 展开','▼ 收起'],ko:['▲ 펼치기','▼ 접기']}[l]||['▲ Expand','▼ Collapse'];b.textContent=panelFull?t[1]:t[0]};
  lab();
  b.onclick=e=>{e.stopPropagation();panelFull=!panelFull;cols.classList.toggle('pfull',panelFull);lab()};
  cols.append(b);
  /* 横画面：右の性能の枠を右へたたむ／開く（キャラを替えても状態は保つ） */
  const h=document.createElement('button');h.type='button';h.className='phbtn';
  const hl=()=>{const l=document.documentElement.lang;const t={ja:['たたむ','ひらく'],zh:['收起','展开'],ko:['접기','펼치기']}[l]||['Hide','Show'];h.innerHTML=`<i>${panelHide?'◀':'▶'}</i><span>${panelHide?t[1]:t[0]}</span>`;h.setAttribute('aria-expanded',String(!panelHide))};
  hl();h.onclick=e=>{e.stopPropagation();panelHide=!panelHide;cols.classList.toggle('phide',panelHide);hl()};
  cols.append(h);
 }catch(e){}
}
if(typeof selR==='function'){
 const orig=selR;
 selR=function(){
  const r=orig.apply(this,arguments);
  try{document.body.style.backgroundSize=document.body.style.backgroundPosition=''}catch(e){}
  try{
   if(S.step!=2){
    const cols=document.querySelector('#app .cols[data-bg=guild]');
    if(cols&&cols.querySelector('.selart')){
     cols.classList.add('csel');document.body.dataset.bg='csel';document.body.dataset.selch=S.ch;
     const k=SEL[S.ch]?S.ch:null;
     setBg('--selbg',k?'images/bg/sel_'+k+'.jpg'+V:'');
     /* 近くのキャラの背景を先に読む */
     const ks=[...cols.querySelectorAll('.chbtn')].map(b=>(b.getAttribute('onclick')||'').match(/S\.ch='(\w+)'/)?.[1]).filter(Boolean);
     const i=ks.indexOf(S.ch);[ks[i-1],ks[i+1]].forEach(x=>{if(SEL[x])load('images/bg/sel_'+x+'.jpg'+V)});
     dressNav(cols);
     alignNav();
     addFold(cols);
     /* 選んでいるキャラが見えるようにスクロール（一覧の位置は保つ） */
     setTimeout(()=>{const on=cols.querySelector('.chbtn.on'),list=cols.querySelector('.chlist');
     if(on&&list&&list.isConnected){const sc=list.getBoundingClientRect().height/list.offsetHeight||1,a=(on.getBoundingClientRect().top-list.getBoundingClientRect().top)/sc+list.scrollTop,bt=a+on.offsetHeight;
      if(a<list.scrollTop||bt>list.scrollTop+list.clientHeight)list.scrollTop=Math.max(0,a-8)}},0);
    }
   }
  }catch(e){}
  return r;
 };
}

if(typeof clear==='function'){
 const orig=clear;
 clear=function(){
  const ch=typeof G!=='undefined'&&G?G.ch:null;
  const r=orig.apply(this,arguments);
  if(SEL[ch]){
   load('images/bg/res_'+ch+'.jpg'+V2(ch));
   /* 画面の切り替えが後から来ることがあるので、結果の画面が出るまで少し待つ */
   let n=0;const tryArt=()=>{
    try{
     const t=document.querySelector('#app .ttl');
     if(t&&/CLEAR/.test(t.querySelector('h1')?.textContent||'')){
      t.classList.add('clrArt');dressClr(t);document.body.dataset.bg='clrart';document.body.dataset.clrch=ch;
      setBg('--clrbg','images/bg/res_'+ch+'.jpg'+V2(ch));zoomClr();return;
     }
    }catch(e){}
    if(++n<40)setTimeout(tryArt,50);
   };tryArt();
  }
  return r;
 };
}


/* v1024：踏破画面の結果を金の枠の札にまとめ、ボタンもタイトルと同じ作りに */
function dressClr(t){
 if(t.querySelector('.clrCard'))return;
 const card=document.createElement('div');card.className='clrCard';
 const h=t.querySelector('h1');
 const ps=[...t.children].filter(e=>e.tagName==='P');
 const gems=ps.filter(p=>p.querySelector('img.gem'));
 const sub=ps.find(p=>!p.querySelector('img.gem'));
 if(h){h.classList.add('clrH');card.append(h)}
 if(sub){sub.classList.add('clrSub');card.append(sub)}
 if(gems.length){const g=document.createElement('div');g.className='clrGems';gems.forEach(p=>g.append(p));card.append(g)}
 const nw=t.querySelector('.clrNew');if(nw)card.append(nw);
 const rc=t.querySelector('.rcmclr');if(rc)card.append(rc);
 t.prepend(card);
 const dress=(b,k)=>{if(!b||b.classList.contains('sbtn'))return;const txt=b.textContent.trim().replace(/^[^\p{L}\p{N}]+/u,'')||b.textContent.trim();
  b.classList.add('sbtn');b.dataset.sb=k;b.innerHTML='<span class=sb-icon></span><span class=sb-label></span>';b.querySelector('.sb-label').textContent=txt};
 dress(t.querySelector('.rcmr button'),'post');
 [...t.querySelectorAll(':scope>button')].forEach(b=>dress(b,b.classList.contains('rshare')?'post':'go'));
}
const css=document.createElement('style');
css.textContent=`
body[data-bg="csel"]{background:linear-gradient(rgba(6,8,16,.12),rgba(6,8,16,.3)),var(--selbg,none) center top/cover no-repeat fixed,#0d1320}
body[data-bg="csel"] h2{text-shadow:0 2px 10px #000,0 0 16px #000a}
.cols.csel{grid-template-columns:clamp(170px,calc(20*var(--vw)),240px) minmax(0,1fr) minmax(0,min(40%,490px))!important}
.cols.csel>.selart{visibility:hidden;border:0!important;background:none!important}
.cols.csel>.selart img{display:none}
html body #app .cols.csel>div:first-child{background:rgba(10,16,30,.55);border:1px solid rgba(255,220,160,.3);border-radius:14px;padding:6px 6px 0;backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}
.cols.csel .chlist{overflow-y:auto!important;overscroll-behavior:contain;scroll-snap-type:y proximity;-webkit-overflow-scrolling:touch}
.cols.csel .chbtn{scroll-snap-align:start;background:rgba(18,26,44,.6)!important}
.cols.csel .chbtn.on{background:linear-gradient(110deg,rgba(98,46,48,.85),rgba(23,33,54,.75))!important}
html body #app .cols.csel>.panel{border-style:solid!important;border-color:transparent!important;border-width:15px!important;padding:4px 6px!important;overflow-x:hidden!important;box-sizing:border-box;border-image:url(images/ui/win_teal.png) 56/16px stretch!important;background:rgba(12,24,34,.58)!important;background-clip:padding-box!important;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}
html:not(.vport) body .cols.csel+.selnav{display:grid!important;grid-template-columns:1fr 1fr!important;gap:8px!important;box-sizing:border-box}
html:not(.vport) body .cols.csel+.selnav>span{display:none!important}
html:not(.vport) body .cols.csel+.selnav button{width:100%!important;margin:0!important;box-sizing:border-box}
.cols.csel+.selnav button:not(.pri){background:rgba(18,26,44,.8)!important}
html.vport body #app .cols.csel{grid-template-columns:clamp(74px,calc(21*var(--vw)),110px) minmax(0,1fr)!important;grid-template-rows:minmax(0,1fr)!important;column-gap:calc(1.5*var(--vw))!important;padding:calc(1*var(--vh)) calc(1.5*var(--vw)) 0!important}
html.vport body #app .cols.csel>div:first-child{grid-column:1!important;grid-row:1!important;min-height:0}
html.vport body #app .cols.csel>.panel{grid-column:2!important;grid-row:1!important;border-radius:12px!important}
html.vport body #app .cols.csel .grid{grid-template-columns:repeat(4,1fr)!important}
html.vport .cols.csel>.selart{display:none!important}
html.vport .cols.csel>div:first-child{padding:4px 3px 0;border-radius:12px}
html.vport .cols.csel>div:first-child>h2{font-size:clamp(11px,calc(3*var(--vw)),15px)!important;margin:2px 0 4px!important;text-align:center}
html.vport .cols.csel .chlist{flex-direction:column!important;flex-wrap:nowrap!important;overflow-x:hidden!important;overflow-y:auto!important;gap:5px!important;scroll-snap-type:y proximity!important}
html.vport .cols.csel .chbtn{flex:0 0 auto!important;width:100%!important;height:auto!important;flex-direction:column!important;padding:4px 2px!important;gap:2px!important}
html.vport .cols.csel .chbtn .chi .ci,html.vport .cols.csel .chbtn .chi .cem{height:calc(13*var(--vw))!important;width:calc(13*var(--vw))!important;max-height:64px;max-width:64px}
html.vport .cols.csel .chbtn .chn{align-items:center;width:100%}
html.vport .cols.csel .chbtn .chn b{font-size:clamp(9px,calc(2.5*var(--vw)),13px)!important;max-width:100%;white-space:nowrap;overflow:hidden}
html.vport .cols.csel .chbtn .chn small{display:none!important}
html.vport .cols.csel .chcat{writing-mode:horizontal-tb!important;border-top:none!important;border-left:3px solid #ffcf6b!important;min-width:0!important;margin:4px 0 0!important;padding:2px 4px!important;font-size:clamp(9px,calc(2.4*var(--vw)),12px)!important}
html.vport body #app .cols.csel{position:relative}
html.vport body #app .cols.csel>.panel{align-self:end;height:50%;min-height:0;transition:height .25s ease}
html.vport body #app .cols.csel.pfull>.panel{height:calc(100% - 34px)}
html.vport body #app .cols.csel>.pfold{position:absolute;right:calc(1.5*var(--vw));bottom:calc(50% + 2px);z-index:5;grid-column:2;min-height:0!important;padding:5px 14px!important;font-size:clamp(12px,calc(3.2*var(--vw)),16px)!important;font-weight:800;border-radius:10px 10px 0 0!important;border:1px solid #e8c27a!important;background:rgba(20,30,48,.85)!important;color:#ffe2a0!important;transition:bottom .25s ease}
html.vport body #app .cols.csel.pfull>.pfold{bottom:calc(100% - 34px + 2px)}
html:not(.vport) body #app .cols.csel>.pfold{display:none}
html.vport body #app .cols.csel>.phbtn{display:none}
html:not(.vport) body #app .cols.csel{position:relative}
html:not(.vport) body #app .cols.csel>.panel{transition:opacity .22s ease,translate .22s ease,visibility 0s}
html:not(.vport) body #app .cols.csel.phide>.panel{opacity:0;visibility:hidden;translate:30px 0;transition:opacity .22s ease,translate .22s ease,visibility 0s .22s}
html:not(.vport) body #app .cols.csel>.phbtn{position:absolute;grid-column:3;right:100%;top:50%;translate:0 -50%;z-index:5;display:flex;flex-direction:column;align-items:center;gap:4px;box-sizing:border-box;min-width:0!important;min-height:0!important;width:30px!important;margin:0!important;padding:12px 0!important;border:1px solid #caa367!important;border-right:0!important;border-radius:9px 0 0 9px!important;color:#ffe2a0!important;font-size:14px!important;line-height:1.1;background:linear-gradient(90deg,#1b344c,#101b2a)!important;box-shadow:-2px 0 6px #0008,inset 0 1px 3px #fff2c88a!important;transition:right .22s ease}
html:not(.vport) body #app .cols.csel.phide>.phbtn{right:0}
.cols.csel>.phbtn i{font-style:normal;font-size:11px}.cols.csel>.phbtn span{writing-mode:vertical-rl;letter-spacing:.12em;white-space:nowrap}
.cols.csel .selbtns{flex-direction:row!important;align-items:center;flex-wrap:nowrap}
.cols.csel .selbtns .selpas{width:auto!important}
html.vport body[data-bg="csel"][data-selch="gard"]{background-position:26% top}
:is(.selnav.sbNav,.ttl.clrArt,.mfx) button.sbtn{
 --sb-mid:#1b344c;--sb-low:#101b2a;--sb-edge:#caa367;--sb-stone:#77afd4;--sb-mark:"↩";
 position:relative;isolation:isolate;display:inline-grid!important;grid-template-columns:30px minmax(0,1fr) 12px;align-items:center;gap:8px;
 box-sizing:border-box;padding:6px 12px!important;color:#fff0cb!important;font-weight:700!important;letter-spacing:.06em;line-height:1.2;
 border:1px solid var(--sb-edge)!important;border-radius:7px!important;
 background:linear-gradient(180deg,#ffffff12 0%,transparent 49%,#00000019 50%,#00000026 100%),linear-gradient(100deg,var(--sb-low),var(--sb-mid) 50%,var(--sb-low))!important;
 box-shadow:0 3px 8px #000a,inset 0 0 0 2px #10121cc9,inset 0 1px 3px #fff2c8,inset 0 -3px 7px #0009!important;
 text-shadow:0 1px 3px #000c;transition:filter .15s,box-shadow .15s;font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif}
:is(.selnav.sbNav,.ttl.clrArt,.mfx) button.sbtn::before{content:"";position:absolute;z-index:-1;inset:4px;pointer-events:none;border:1px solid #cba66b62;border-radius:4px;
 background:linear-gradient(135deg,#fff1bc 0 2px,transparent 2px) left top/9px 9px no-repeat,linear-gradient(225deg,#fff1bc 0 2px,transparent 2px) right top/9px 9px no-repeat,
 linear-gradient(45deg,#b98749 0 2px,transparent 2px) left bottom/9px 9px no-repeat,linear-gradient(315deg,#b98749 0 2px,transparent 2px) right bottom/9px 9px no-repeat}
:is(.selnav.sbNav,.ttl.clrArt,.mfx) button.sbtn::after{content:"";width:7px;height:7px;justify-self:center;transform:rotate(45deg);border:1px solid #f6d79d;
 background:linear-gradient(135deg,#fdf4ce,var(--sb-stone) 53%,#533a29);box-shadow:0 0 5px #f9d99850;pointer-events:none}
:is(.selnav.sbNav,.ttl.clrArt,.mfx) .sb-icon{display:grid;place-items:center;justify-self:center;width:28px;height:28px;box-sizing:border-box;border:1px solid #e7c992;border-radius:50%;color:#ffe2a5;
 background:radial-gradient(ellipse at 43% 24%,#ffffff21,transparent 55%),linear-gradient(160deg,#122137,#090f1b);box-shadow:0 1px 4px #000b,inset 0 0 0 2px #0006,inset 0 0 7px var(--sb-stone);pointer-events:none}
:is(.selnav.sbNav,.ttl.clrArt,.mfx) .sb-icon::before{content:var(--sb-mark);font-family:"Noto Sans Symbols 2","Segoe UI Symbol",serif;font-size:17px;line-height:1;text-shadow:0 1px 2px #000,0 0 5px #f5c8656b}
:is(.selnav.sbNav,.ttl.clrArt,.mfx) .sb-label{display:block;min-width:0;text-align:center;white-space:nowrap;pointer-events:none}
:is(.selnav.sbNav,.ttl.clrArt,.mfx) button.sbtn[data-sb=go]{--sb-mark:"➤";--sb-mid:#813b36;--sb-low:#391c26;--sb-edge:#e4b974;--sb-stone:#df7f55;border-width:2px!important;
 box-shadow:0 4px 12px #0009,inset 0 0 0 2px #20151ac2,inset 0 1px 4px #ffe9b9,0 0 12px #e9bf7540!important}
:is(.selnav.sbNav,.ttl.clrArt,.mfx) button.sbtn:not(:disabled):hover{filter:brightness(1.18)}
:is(.selnav.sbNav,.ttl.clrArt,.mfx) button.sbtn:active{filter:brightness(.92);transform:translateY(1px)}
/* 縦画面：スキン・パッシブのボタンは名前の行の右上に置き、下の成長・難しさの行と重ならないように */
html.vport body #app .cols.csel .selnm{position:relative}
html.vport body #app .cols.csel .selnm .selbtns{position:absolute;top:0;right:0}
html.vport body #app .cols.csel .selnm>span:first-child{width:100%}
#skv .skopts button.on{position:relative;border-color:#ffe08a!important;box-shadow:0 0 0 2px #ffe08a,0 0 12px 4px rgba(255,214,110,.85),inset 0 0 10px rgba(255,214,110,.35)!important;animation:skGlow 1.6s ease-in-out infinite}
@keyframes skGlow{0%,100%{box-shadow:0 0 0 2px #ffe08a,0 0 10px 3px rgba(255,214,110,.6),inset 0 0 8px rgba(255,214,110,.25)}50%{box-shadow:0 0 0 2px #fff2bf,0 0 20px 7px rgba(255,214,110,.95),inset 0 0 12px rgba(255,214,110,.4)}}
body[data-bg="clrart"]{background:var(--clrbg,none) left top/cover no-repeat fixed,#0d1320}
.ttl.clrArt{box-sizing:border-box;position:fixed!important;top:0;right:0;bottom:0;left:auto;width:50%!important;max-width:none!important;margin:0!important;overflow:auto;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:16px 18px;background:linear-gradient(90deg,rgba(10,16,30,0),rgba(10,16,30,.55) 14%,rgba(10,16,30,.7))}
.ttl.clrArt h1{color:#ffd46a;text-shadow:0 2px 12px #000,0 0 24px rgba(255,200,90,.55)}
.ttl.clrArt p{text-shadow:0 1px 6px #000}
.ttl.clrArt .rcmclr,.ttl.clrArt>button{width:min(100%,420px)!important;max-width:100%}
html.vport body[data-bg="clrart"]{background-position:22% center}
/* 縦画面はキャラの顔が真ん中に来るように（キャラごと） */
html.vport body[data-bg="clrart"][data-clrch="far"]{background-position:12% center}
html.vport body[data-bg="clrart"][data-clrch="noct"]{background-position:12% center}
html.vport body[data-bg="clrart"][data-clrch="gra"]{background-position:25% center}
html.vport .ttl.clrArt{left:0;width:100%!important;margin:0!important;justify-content:flex-end;padding-bottom:max(18px,env(safe-area-inset-bottom));background:linear-gradient(180deg,rgba(10,16,30,0) 30%,rgba(10,16,30,.6) 55%,rgba(10,16,30,.82))}
/* v1023：左のキャラ一覧とスキン・パッシブのボタンも、タイトルと同じ金の枠・宝石の飾りに */
html body #app .cols.csel>div:first-child{position:relative;border:1px solid #caa367!important;border-radius:10px!important;
 background:linear-gradient(180deg,#ffffff0d,transparent 30%),linear-gradient(160deg,rgba(16,27,42,.72),rgba(8,12,22,.7))!important;
 box-shadow:0 4px 14px #0009,inset 0 0 0 2px #10121cc9,inset 0 0 0 3px #cba66b55,inset 0 1px 3px #fff2c855!important}
html body #app .cols.csel>div:first-child::before{content:"";position:absolute;inset:5px;pointer-events:none;border-radius:6px;
 background:linear-gradient(135deg,#fff1bc 0 2px,transparent 2px) left top/10px 10px no-repeat,linear-gradient(225deg,#fff1bc 0 2px,transparent 2px) right top/10px 10px no-repeat,
 linear-gradient(45deg,#b98749 0 2px,transparent 2px) left bottom/10px 10px no-repeat,linear-gradient(315deg,#b98749 0 2px,transparent 2px) right bottom/10px 10px no-repeat}
html body #app .cols.csel>div:first-child>h2{font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;color:#ffe2a5!important;letter-spacing:.08em}
.cols.csel .chbtn{position:relative;border:1px solid #9c7c4e!important;border-radius:7px!important;
 background:linear-gradient(180deg,#ffffff10 0%,transparent 49%,#00000019 50%,#00000026 100%),linear-gradient(100deg,#101b2a,#1b344c 50%,#101b2a)!important;
 box-shadow:0 2px 6px #0008,inset 0 0 0 1px #10121cc9,inset 0 1px 2px #fff2c855!important;color:#fff0cb!important}
.cols.csel .chbtn .chi .ci,.cols.csel .chbtn .chi .cem{box-sizing:border-box;border:2px solid #d9b676;box-shadow:0 0 0 1px #10121c,0 1px 4px #000b}
.cols.csel>div:first-child>h2{white-space:nowrap}html.vport .cols.csel>div:first-child>h2{font-size:clamp(8px,calc(2.3*var(--vw)),13px)!important;letter-spacing:0!important}
.cols.csel .chbtn .chn{min-width:0;flex:1}.cols.csel .chbtn .chn b{display:block;overflow:hidden;white-space:nowrap;max-width:100%;text-overflow:clip!important}
.cols.csel .chbtn .chn b{font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;text-shadow:0 1px 3px #000c}
.cols.csel .chbtn:not(.on):hover{filter:brightness(1.15)}
.cols.csel .chbtn.on{border:2px solid #f0cf86!important;
 background:linear-gradient(180deg,#ffffff14 0%,transparent 49%,#00000019 50%,#00000026 100%),linear-gradient(100deg,#391c26,#813b36 50%,#391c26)!important;
 box-shadow:0 0 12px #e9bf7566,inset 0 0 0 1px #20151ac2,inset 0 1px 4px #ffe9b9!important}
.cols.csel .chbtn.on .chi .ci,.cols.csel .chbtn.on .chi .cem{border-color:#fff0bf;box-shadow:0 0 0 1px #10121c,0 0 8px #ffd98a}
html:not(.vport) .cols.csel .chbtn.on{padding-right:16px!important}
.cols.csel .chbtn.on::after{content:"";position:absolute;right:7px;top:50%;width:7px;height:7px;margin-top:-4px;transform:rotate(45deg);border:1px solid #f6d79d;
 background:linear-gradient(135deg,#fdf4ce,#df7f55 53%,#533a29);box-shadow:0 0 6px #f9d998aa;pointer-events:none}
html.vport .cols.csel .chbtn.on::after{right:auto;left:50%;top:3px;margin:0 0 0 -4px}
.cols.csel .chcat{font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;color:#ffe2a5!important;border-color:#caa367!important;
 background:linear-gradient(90deg,#caa36740,transparent)!important;text-shadow:0 1px 3px #000c}
.cols.csel .selbtns .selpas,#mn.mfMenu2 button[onclick="pasView()"]{position:relative;border:1px solid #caa367!important;border-radius:6px!important;color:#fff0cb!important;font-weight:700;letter-spacing:.04em;
 padding:4px 12px 4px 18px!important;font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;
 background:linear-gradient(180deg,#ffffff12 0%,transparent 49%,#00000019 50%,#00000026 100%),linear-gradient(100deg,#101b2a,#1b344c 50%,#101b2a)!important;
 box-shadow:0 2px 6px #000a,inset 0 0 0 1px #10121cc9,inset 0 1px 3px #fff2c8aa!important;text-shadow:0 1px 3px #000c}
#mn.mfMenu2 button[onclick="pasView()"]{font-size:13px!important;padding:4px 12px 4px 18px!important}
.cols.csel .selbtns .selpas::before,#mn.mfMenu2 button[onclick="pasView()"]::before{content:"";position:absolute;left:6px;top:50%;width:5px;height:5px;margin-top:-3px;transform:rotate(45deg);border:1px solid #f6d79d;
 background:linear-gradient(135deg,#fdf4ce,#77afd4 53%,#533a29);pointer-events:none}
.cols.csel .selbtns .selpas[onclick^="skView"]::before{background:linear-gradient(135deg,#fdf4ce,#c58ad8 53%,#533a29)}
.cols.csel .selbtns .selpas:hover,#mn.mfMenu2 button[onclick="pasView()"]:hover{filter:brightness(1.18)}
.cols.csel .selbtns .selpas:active,#mn.mfMenu2 button[onclick="pasView()"]:active{filter:brightness(.92);transform:translateY(1px)}
html.vport body #app .cols.csel>.pfold{border:1px solid #caa367!important;font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;
 background:linear-gradient(180deg,#ffffff12,transparent 49%,#00000026),linear-gradient(100deg,#101b2a,#1b344c 50%,#101b2a)!important;box-shadow:0 -2px 6px #0008,inset 0 1px 3px #fff2c88a!important}
/* 4:3・5:4 など横幅の少ない横画面：右の枠を少し広げ、スキン・パッシブは名前の下の行へ */
@media (max-aspect-ratio:3/2){
 html:not(.vport) body #app .cols.csel{grid-template-columns:clamp(170px,calc(25*var(--vw)),250px) minmax(0,1fr) minmax(0,min(48%,520px))!important}
 html:not(.vport) body #app .cols.csel .selnm{flex-wrap:wrap}
 html:not(.vport) body #app .cols.csel .selnm .selbtns{margin-left:0}
 html:not(.vport) body :is(.selnav.sbNav,.ttl.clrArt,.mfx) button.sbtn{grid-template-columns:26px minmax(0,1fr) 9px;gap:4px;padding:6px 8px!important;letter-spacing:.02em}
}
/* v1024 踏破画面 */
html:not(.vport) .ttl.clrArt{background:radial-gradient(ellipse 60% 45% at 55% 50%,#caa36722,transparent 70%),linear-gradient(90deg,rgba(8,12,24,0),rgba(8,12,24,.6) 16%,rgba(8,12,24,.86))!important}
.ttl.clrArt .clrCard{position:relative;box-sizing:border-box;width:min(100%,460px);padding:18px 18px 14px;display:flex;flex-direction:column;align-items:center;gap:6px;
 border:1px solid #caa367;border-radius:10px;background:linear-gradient(180deg,#ffffff0d,transparent 30%),linear-gradient(160deg,rgba(16,27,42,.82),rgba(8,12,22,.82));
 box-shadow:0 6px 18px #000a,inset 0 0 0 2px #10121cc9,inset 0 0 0 3px #cba66b55,inset 0 1px 3px #fff2c855;backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}
.ttl.clrArt .clrCard::before{content:"";position:absolute;inset:6px;pointer-events:none;border-radius:6px;
 background:linear-gradient(135deg,#fff1bc 0 2px,transparent 2px) left top/12px 12px no-repeat,linear-gradient(225deg,#fff1bc 0 2px,transparent 2px) right top/12px 12px no-repeat,
 linear-gradient(45deg,#b98749 0 2px,transparent 2px) left bottom/12px 12px no-repeat,linear-gradient(315deg,#b98749 0 2px,transparent 2px) right bottom/12px 12px no-repeat}
.ttl.clrArt .clrH{margin:0!important;font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;letter-spacing:.12em;line-height:1.1;
 background:linear-gradient(180deg,#fff6d2,#ffd46a 45%,#c9902f 80%,#ffe9a8);-webkit-background-clip:text;background-clip:text;color:transparent!important;
 filter:drop-shadow(0 2px 6px #000) drop-shadow(0 0 14px #ffc85a80);text-shadow:none!important;display:flex;align-items:center;gap:12px}
.ttl.clrArt .clrH::before,.ttl.clrArt .clrH::after{content:"";width:clamp(24px,8vw,64px);height:1px;background:linear-gradient(90deg,transparent,#e8c27a);-webkit-text-fill-color:initial}
.ttl.clrArt .clrH::after{background:linear-gradient(270deg,transparent,#e8c27a)}
.ttl.clrArt .clrSub{margin:0!important;font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;color:#fff0cb;letter-spacing:.1em}
.ttl.clrArt .clrGems{display:flex;flex-direction:column;gap:2px;width:100%;margin:4px 0;padding:6px 10px;box-sizing:border-box;border-top:1px solid #caa36766;border-bottom:1px solid #caa36766;
 background:linear-gradient(90deg,transparent,#caa3671f,transparent)}
.ttl.clrArt .clrGems p{margin:0!important;color:#fff0cb;white-space:nowrap}
html body #app .ttl.clrArt .rcm.rcmclr{width:100%!important;margin:4px 0 0!important;padding:0!important;border:0!important;border-image:none!important;background:none!important;box-shadow:none!important}
.ttl.clrArt .rcmr input{border:1px solid #9c7c4e!important;background:rgba(6,10,20,.75)!important;color:#fff0cb}
.ttl.clrArt #rcms{word-break:keep-all;overflow-wrap:anywhere;text-align:center;color:#c9b996!important}
.ttl.clrArt>button.sbtn.sbtn[data-sb]{width:min(100%,460px)!important;flex:none!important;margin-top:8px}
:is(.selnav.sbNav,.ttl.clrArt,.mfx) button.sbtn[data-sb=post]{--sb-mark:"✦";width:100%!important;flex:1 1 100%!important;--sb-stone:#d8b36a;min-height:40px}
.ttl.clrArt button.sbtn[data-sb=go]{--sb-mark:"⌂"}
html body .ttl.clrArt .clrNew{margin:2px 0;color:#ffe2a0;font-size:14px;line-height:1.6;word-break:keep-all;word-break:auto-phrase}
html.vport .ttl.clrArt .clrCard{padding:12px 12px 10px}
html:not(.vport) .ttl.clrArt>.clrCard,html:not(.vport) .ttl.clrArt>button.sbtn{align-self:flex-end;margin-right:max(0px,calc((100% - 460px)*.22))!important}

`;
document.head.append(css);
})();
