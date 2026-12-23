/* v1024: 報酬の画面と祈りの演出（見た目と演出だけ。報酬の中身・抽選・押したときの処理は変えない）
   - 勝利・カード入手（#rw .rwwin）、ボス撃破のアクセ（accDrop）、宝箱（chWin）を金の枠に
   - 祈り：HP/MP回復はゲージが満ちる演出、お金は金貨が降って数字が増える演出、
     アクセサリーは宝箱が開く絵の代わりに光の柱と光の玉が降りてくる演出 */
(()=>{
const css=document.createElement('style');
css.textContent=`
:is(#rw .panel.win,#sw .panel.win,#app .panel.win:is(.eqwin,.dwin)){border:1px solid #caa367!important;border-image:none!important;border-radius:14px!important;
 background:radial-gradient(ellipse 70% 30% at 50% 0%,#caa36726,transparent 70%),linear-gradient(170deg,rgba(14,24,40,.96),rgba(7,11,20,.96))!important;
 box-shadow:0 10px 40px #000c,inset 0 0 0 2px #10121cc9,inset 0 0 0 3px #cba66b55!important;color:#f3ead6}
:is(#rw .panel.win,#sw .panel.win,#app .panel.win:is(.eqwin,.dwin))>h2.k,:is(#rw .panel.win,#sw .panel.win,#app .panel.win:is(.eqwin,.dwin)) h2.k{word-break:keep-all;display:flex;align-items:center;justify-content:center;gap:.6em;color:#ffe6a6!important;letter-spacing:.12em;text-shadow:0 2px 4px #000,0 0 14px #ffcf6a55;margin:.1em 0 .35em}
:is(#rw .panel.win,#sw .panel.win,#app .panel.win:is(.eqwin,.dwin)) h2.k::before,:is(#rw .panel.win,#sw .panel.win,#app .panel.win:is(.eqwin,.dwin)) h2.k::after{content:"";flex:0 100 5em;min-width:.8em;height:1px;background:linear-gradient(90deg,transparent,#caa367)}
:is(#rw .panel.win,#sw .panel.win,#app .panel.win:is(.eqwin,.dwin)) h2.k::after{background:linear-gradient(90deg,#caa367,transparent)}
:is(#rw .panel.win,#sw .panel.win,#app .panel.win:is(.eqwin,.dwin)) h2.k small{font-size:.6em;color:#e9d7ae;letter-spacing:.05em}
#rw .panel.win .panel{border:1px solid #9c7c4e!important;border-image:none!important;border-radius:12px!important;
 background:radial-gradient(ellipse 90% 40% at 50% 0%,#ffe4a01c,transparent 70%),linear-gradient(180deg,#16263c,#0c1626)!important;
 box-shadow:0 4px 12px #0009,inset 0 0 0 1px #10121c,inset 0 1px 0 #fff2c833!important;transition:translate .15s,box-shadow .15s}
#rw .panel.win .panel:hover{translate:0 -3px;box-shadow:0 8px 18px #000b,0 0 0 1px #e9c27c,0 0 18px #ffcf6a44,inset 0 0 0 1px #10121c!important}
#rw .panel.win .panel>div:first-child{width:1.7em;height:1.7em;display:grid;place-items:center;border-radius:50%;
 background:radial-gradient(circle at 50% 35%,#2c4566,#0d1828 70%);border:2px solid #d9b676;box-shadow:0 0 0 2px #10121c,0 0 16px #ffcf6a55,inset 0 0 10px #000a}
#rw .panel.win .panel>b{color:#ffe6a6;letter-spacing:.05em}
#rw .panel.win .panel>small:nth-of-type(1){color:#c9b48a!important}
#rw .panel.win .panel>small:last-of-type{color:#e8e0cc}
#rw .panel.win .panel>b,#rw .panel.win .panel>small,#rw .panel.win .panel>div:not(:first-child){word-break:auto-phrase;text-wrap:balance}
:is(#rw .panel.win,#sw .panel.win,#app .panel.win:is(.eqwin,.dwin)) button{border:1px solid #caa367!important;border-radius:8px!important;color:#fff0cb!important;font-weight:700;
 background:linear-gradient(180deg,#ffffff12 0%,transparent 49%,#00000019 50%,#00000026 100%),linear-gradient(100deg,#101b2a,#1b344c 50%,#101b2a)!important;
 box-shadow:0 3px 8px #000a,inset 0 0 0 2px #10121cc9,inset 0 1px 3px #fff2c8aa!important;text-shadow:0 1px 3px #000c}
:is(#rw .panel.win,#sw .panel.win,#app .panel.win:is(.eqwin,.dwin)) button.pri{background:linear-gradient(180deg,#ffffff1c 0%,transparent 49%,#00000022 50%,#00000030 100%),linear-gradient(100deg,#5a1414,#9a2a22 50%,#5a1414)!important;border-color:#f0c879!important}
:is(#rw .panel.win,#sw .panel.win,#app .panel.win:is(.eqwin,.dwin)) button:hover{filter:brightness(1.15)}
:is(#rw .panel.win,#sw .panel.win,#app .panel.win:is(.eqwin,.dwin)) button:active{filter:brightness(.9);translate:0 1px}
#rw .panel.win>div[style*="rgba(0,0,0,.25)"]{border:1px solid #6f5a3a;background:rgba(6,10,20,.55)!important}
/* 勝利・カード入手 */
#sw .panel.win{padding:16px 18px 18px!important;box-sizing:border-box}
#app .panel.win.eqwin{padding:12px 16px 14px!important;box-sizing:border-box}
#app .panel.win.eqwin button.pri{font-weight:700}
#app .panel.win.dwin>small{word-break:keep-all!important;overflow-wrap:anywhere}
html:not(.vport) #rw .panel.win.accwin{max-width:min(1060px,96%)!important}
html:not(.vport) #rw .accwin .panel{max-width:none!important}
html:not(.vport) #app .panel.win.eqwin{width:min(100%,900px)!important}
:is(#sw,.eqwin) button:disabled{opacity:.45;filter:grayscale(.6)}
#rw .rwwin>p:not(.rwmsg){margin:.2em auto .5em;max-width:560px;padding:.55em .8em;border:1px solid #6f5a3a;border-radius:10px;background:rgba(6,10,20,.55);box-shadow:inset 0 0 0 1px #10121c}
#rw .rwwin .rwmsg{color:#ffe2a5;letter-spacing:.04em;margin:.4em 0;word-break:keep-all;overflow-wrap:anywhere}
#rw .rwwin .rwmsg::before,#rw .rwwin .rwmsg::after{content:"◆";color:#caa367;font-size:.6em;margin:0 .7em;vertical-align:.2em}
#rw .rwwin .rwtop{position:relative;padding:6px 0 14px}
#rw .rwwin .rwtop::after{content:"";position:absolute;left:12%;right:12%;bottom:4px;height:10px;border-radius:50%;background:radial-gradient(ellipse,#ffcf6a66,transparent 70%);pointer-events:none}
#rw .rwwin .rwc{animation:mfRwIn .5s cubic-bezier(.2,.8,.2,1.2) backwards;filter:drop-shadow(0 6px 10px #000b)}
#rw .rwwin .rwc:nth-child(2){animation-delay:.08s}#rw .rwwin .rwc:nth-child(3){animation-delay:.16s}#rw .rwwin .rwc:nth-child(4){animation-delay:.24s}
#rw .rwwin .rwc:hover{filter:drop-shadow(0 0 12px #ffcf6a99) drop-shadow(0 6px 10px #000b)}
@keyframes mfRwIn{from{opacity:0;translate:0 18px;scale:.86}to{opacity:1;translate:0 0;scale:1}}
#rw .rwwin .rwdh{display:flex;align-items:center;gap:.6em;color:#ffe2a5!important;margin:.6em 0 .3em}
#rw .rwwin .rwdh::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,#caa367,transparent)}
#rw .rwwin .dg10{padding:6px;border:1px solid #3e3424;border-radius:10px;background:rgba(4,8,16,.45)}
/* 祈り：文字と次へ */
.mfPry>div:first-child{position:relative;z-index:2}
.mfPry>div>div:first-child{padding:.45em 1.2em;border-radius:14px;border:1px solid #caa36788;background:radial-gradient(ellipse at 50% 50%,rgba(8,14,26,.72),rgba(8,14,26,.35) 70%,transparent);
 font-weight:400!important;letter-spacing:.06em;color:#fff1c6!important}
.mfPry #pryb{border:1px solid #f0c879!important;border-radius:9px!important;color:#fff0cb!important;font-weight:700;background:linear-gradient(180deg,#ffffff1c 0%,transparent 49%,#00000022 50%,#00000030 100%),linear-gradient(100deg,#5a1414,#9a2a22 50%,#5a1414)!important;box-shadow:0 4px 12px #000b,inset 0 0 0 2px #10121cc9,inset 0 1px 3px #fff2c8aa!important}
button.sbtn.mfNext{width:auto!important;min-width:min(260px,70vw);font-size:clamp(15px,3.4vh,24px)!important;padding:.45em 1.6em .45em 1.2em!important}
/* 回復 */
.mfHeal{display:grid;gap:.5em;width:min(420px,80vw);font-size:clamp(13px,2.6vh,18px);animation:innin .8s ease-out .25s backwards}
.mfHeal .hr{display:grid;grid-template-columns:2.6em 1fr 6.5em;align-items:center;gap:.6em;color:#fff;text-shadow:0 1px 3px #000}
.mfHeal .hr b{font-weight:400;letter-spacing:.06em}
.mfHeal .hr span:last-child{text-align:right;font-variant-numeric:tabular-nums}
.mfHeal .bar{position:relative;height:14px;border-radius:8px;border:1px solid #caa367;background:#0b1320;overflow:hidden;box-shadow:inset 0 1px 3px #000}
.mfHeal .bar i{position:absolute;left:0;top:0;bottom:0;border-radius:8px;transition:width 1.3s cubic-bezier(.3,.7,.2,1)}
.mfHeal .hp i{background:linear-gradient(180deg,#ff9fb0,#e0405a 60%,#a82238)}
.mfHeal .mp i{background:linear-gradient(180deg,#9fd4ff,#3d8bff 60%,#1d4fb0)}
.mfHeal .bar i::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,#fff8 50%,transparent);background-size:40% 100%;background-repeat:no-repeat;animation:mfShine 1.4s ease-in-out .3s}
@keyframes mfShine{from{background-position:-60% 0}to{background-position:160% 0}}
.mfMotes{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:1}
.mfMotes i{position:absolute;bottom:-12px;width:var(--s);height:var(--s);border-radius:50%;background:radial-gradient(circle,#fff,var(--c) 45%,transparent 70%);opacity:0;animation:mfMote var(--d) ease-out var(--dl) forwards}
@keyframes mfMote{0%{opacity:0;translate:0 0}15%{opacity:1}100%{opacity:0;translate:var(--x) -78vh}}
.mfGlow{position:absolute;left:50%;top:50%;width:70vmin;height:70vmin;translate:-50% -50%;border-radius:50%;pointer-events:none;z-index:1;
 background:radial-gradient(circle,var(--g) 0%,transparent 65%);animation:mfGlow 1.6s ease-out forwards}
@keyframes mfGlow{0%{opacity:0;scale:.3}35%{opacity:1}100%{opacity:.35;scale:1.15}}
/* お金 */
.mfCoins{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:1}
.mfCoins i{position:absolute;top:-8vh;width:var(--s);height:var(--s);background:url(images/gold.png) center/contain no-repeat;filter:drop-shadow(0 2px 3px #000a);
 animation:mfCoin var(--d) cubic-bezier(.45,0,.75,1) var(--dl) forwards;opacity:0}
@keyframes mfCoin{0%{opacity:1;translate:0 0;rotate:0deg}85%{opacity:1}100%{opacity:0;translate:var(--x) 112vh;rotate:var(--r)}}
.mfGold{display:flex;flex-direction:column;align-items:center;gap:.2em;animation:innin .6s ease-out backwards}
.mfGold .gn{font-size:1.5em;color:#ffe08a;text-shadow:0 0 18px #ffb84a,0 2px 4px #000;font-variant-numeric:tabular-nums}
.mfGold .gn .gi{width:.9em!important;height:.9em!important;vertical-align:-.08em;margin-left:.1em}
.mfGold .gt{font-size:.5em;color:#e9d7ae}
/* 祈りのアクセサリー：宝箱の代わりに光の柱と玉 */
#rw.pryAcc #chbox{visibility:hidden}
#rw.pryAcc{background:radial-gradient(ellipse 60% 70% at 50% 75%,rgba(70,110,200,.35),rgba(5,8,14,.55) 70%)!important}
.pryBeam{position:absolute;left:50%;top:0;bottom:12%;width:min(26vw,220px);translate:-50% 0;pointer-events:none;
 background:linear-gradient(90deg,transparent,#bfe0ff55 30%,#fffbe8cc 50%,#bfe0ff55 70%,transparent);filter:blur(2px);transform-origin:top;animation:pryBeam 1.1s ease-out forwards}
@keyframes pryBeam{0%{scale:1 0;opacity:0}40%{scale:1 1;opacity:1}100%{opacity:.35}}
.pryOrb{position:absolute;left:50%;bottom:18%;width:min(22vh,180px);height:min(22vh,180px);translate:-50% 0;pointer-events:none;border-radius:50%;
 background:radial-gradient(circle,#fff 0 12%,#fff3c4 22%,#ffd36a88 40%,#7fb8ff44 60%,transparent 72%);animation:pryOrb 1.2s cubic-bezier(.2,.8,.2,1) forwards,pryPulse 2.4s ease-in-out 1.2s infinite}
.pryOrb::before,.pryOrb::after{content:"";position:absolute;inset:-18%;border-radius:50%;border:2px dashed #ffe6a688;animation:pryRing 9s linear infinite}
.pryOrb::after{inset:-34%;border:1px solid #bfe0ff66;border-style:dotted;animation-direction:reverse;animation-duration:14s}
@keyframes pryOrb{0%{opacity:0;translate:-50% -60vh;scale:.3}70%{opacity:1;translate:-50% 0;scale:1.08}100%{opacity:1;translate:-50% 0;scale:1}}
@keyframes pryPulse{0%,100%{filter:brightness(1)}50%{filter:brightness(1.25)}}
@keyframes pryRing{to{rotate:360deg}}
`;
document.head.append(css);

const motes=(o,n,colors,dur=2.6)=>{const m=document.createElement('div');m.className='mfMotes';
 for(let i=0;i<n;i++){const e=document.createElement('i'),s=4+Math.random()*9;
  e.style.cssText=`left:${5+Math.random()*90}%;--s:${s}px;--c:${colors[i%colors.length]};--d:${dur*.6+Math.random()*dur*.7}s;--dl:${Math.random()*1.1}s;--x:${(Math.random()-.5)*12}vw`;m.append(e)}
 o.append(m);return m};
const glow=(o,c)=>{const g=document.createElement('div');g.className='mfGlow';g.style.setProperty('--g',c);o.append(g)};
const count=(el,a,b,ms,fmt)=>{const t0=performance.now();const f=t=>{const k=el.__fin?1:Math.min(1,(t-t0)/ms),e=1-Math.pow(1-k,3);el.innerHTML=fmt(Math.round(a+(b-a)*e));if(k<1&&el.isConnected)requestAnimationFrame(f)};requestAnimationFrame(f)};
/* タップで演出を最後まで飛ばす（ユーザーの指示）：ゲージは満タン、数字は最後の値、金貨・光の粒は消す */
const skipOn=o=>{const sk=e=>{if(e.target.closest&&e.target.closest('button'))return;o.querySelectorAll('.mfHeal .bar i').forEach(i=>{i.style.transition='none';i.style.width='100%'});o.querySelectorAll('.mfHeal .n,.mfGold .gn').forEach(n=>n.__fin=1);o.querySelectorAll('.mfCoins,.mfMotes,.mfGlow').forEach(x=>x.remove());o.querySelectorAll('.mfHeal,.mfGold').forEach(x=>x.style.animation='none');o.removeEventListener('click',sk,true)};o.addEventListener('click',sk,true)};

function heal(o,hp0,mp0,mh,mm){
 const box=o.firstElementChild;if(!box)return;
 glow(o,'rgba(120,255,170,.32)');motes(o,34,['#9dffc4','#fff1a8','#8fd8ff']);
 const h=document.createElement('div');h.className='mfHeal';
 const row=(k,l,a,m)=>`<div class="hr ${k}"><b>${l}</b><span class="bar ${k}"><i style="width:${a/m*100}%"></i></span><span class=n>${a} / ${m}</span></div>`;
 h.innerHTML=row('hp','HP',hp0,mh)+row('mp','MP',mp0,mm);
 box.insertBefore(h,box.querySelector('#pryb'));
 setTimeout(()=>{h.querySelectorAll('.bar i').forEach(i=>i.style.width='100%');
  count(h.querySelector('.hp .n'),hp0,mh,1300,v=>v+' / '+mh);count(h.querySelector('.mp .n'),mp0,mm,1300,v=>v+' / '+mm)},450);
}
function gold(o,g,g0){
 const box=o.firstElementChild,t=box&&box.firstElementChild;if(!t)return;
 glow(o,'rgba(255,205,90,.35)');
 const c=document.createElement('div');c.className='mfCoins';
 for(let i=0;i<34;i++){const e=document.createElement('i'),s=16+Math.random()*20;
  e.style.cssText=`left:${3+Math.random()*94}%;--s:${s}px;--d:${1.1+Math.random()*1}s;--dl:${Math.random()*1}s;--x:${(Math.random()-.5)*10}vw;--r:${(Math.random()-.5)*900}deg`;c.append(e)}
 o.append(c);motes(o,14,['#ffe9a0','#fff']);
 t.innerHTML=`<div class=mfGold><span>お金を手に入れた！</span><span class=gn>+0<i class=gi></i></span><span class=gt>所持金 ${g0} → ${g0+g}</span></div>`;
 count(t.querySelector('.gn'),0,g,1100,v=>'+'+v+'<i class=gi></i>');
 try{[200,500,800].forEach(d=>setTimeout(()=>SE.coin&&SE.coin(),d))}catch(e){}
}
function wrapPray(){
 const o0=window.prayResult;if(typeof o0!=='function'||o0.__mf)return;
 const f=function(o,pre){
  let hp0=0,mp0=0,mh=0,mm=0,g0=0;try{hp0=G.hp;mp0=G.mp;mh=maxHP();mm=maxMP();g0=G.gold}catch(e){}
  const r=o0.apply(this,arguments);
  try{const t=pre&&pre.t;if(t==0||t==1||t==2)o.classList.add('mfPry');
   if(t==0)heal(o,hp0,mp0,mh,mm);else if(t==2)gold(o,G.gold-g0,g0);if(t==0||t==2)skipOn(o)}catch(e){}
  return r};
 f.__mf=1;window.prayResult=f;try{prayResult=f}catch(e){}
}
/* 長いアクセサリー名が札からはみ出さないように、入りきるまで字を小さくする（ボス撃破・宝箱・祈り） */
const fitNames=()=>{const go=()=>document.querySelectorAll('#rw .panel .panel>b').forEach(b=>{const w=b.parentElement.clientWidth,cs=getComputedStyle(b.parentElement),max=w-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
 b.style.setProperty('max-width','none');b.style.setProperty('width','max-content');b.style.setProperty('text-align','center');b.style.wordBreak='keep-all';if(document.documentElement.lang==='ja'&&!b.children.length&&!b.dataset.w){b.dataset.w=1;b.innerHTML=b.innerHTML.replace('の','の<wbr>')}b.style.removeProperty('font-size');if(b.dataset.fs)b.style.fontSize=b.dataset.fs;else b.dataset.fs=b.style.fontSize||getComputedStyle(b).fontSize;
 b.style.maxWidth=max+'px';let f=parseFloat(getComputedStyle(b).fontSize),n=0;while(max>20&&b.scrollWidth>max+.5&&f>9&&n++<20){f*=.95;b.style.setProperty('font-size',f+'px','important')}});go();document.fonts&&document.fonts.ready.then(go)};
function wrapAcc(){const o0=window.accDrop;if(typeof o0!=='function'||o0.__mf)return;const f=function(){const r=o0.apply(this,arguments);try{fitNames()}catch(e){}return r};f.__mf=1;window.accDrop=f;try{accDrop=f}catch(e){}}
function wrapChest(){
 const o0=window.chWin;if(typeof o0!=='function'||o0.__mf)return;
 const f=function(ids,ttl){const r=o0.apply(this,arguments);try{fitNames()}catch(e){}
  try{if(ttl&&/祈り|🙏/.test(ttl)){const ov=document.getElementById('rw');if(ov&&!ov.querySelector('.pryOrb')){ov.classList.add('pryAcc');
   const b=document.createElement('div');b.className='pryBeam';const orb=document.createElement('div');orb.className='pryOrb';ov.prepend(b,orb);motes(ov,22,['#fff1a8','#bfe0ff']);
   try{SE.heal&&SE.heal()}catch(e){}}}}catch(e){}
  return r};
 f.__mf=1;window.chWin=f;try{chWin=f}catch(e){}
}
/* 「次へ」ボタン（祈り・宿・カード入手のあと）を金の枠のボタンに（ユーザーの指示） */
const nextBtn=()=>{document.querySelectorAll('#pryb:not(.sbtn),#innb:not(.sbtn),button[onclick="rwFin()"]:not(.sbtn)').forEach(b=>{try{window.mfDress&&mfDress(b,'go','➤');b.classList.add('mfNext')}catch(e){}})};
/* v1034: 報酬と付け替えの窓は、スクロールしなくても一番下のボタンまで見えるように縮める */
const FIT='#rw .panel.win,#sw .panel.win,#app .panel.win.eqwin';
const fit1=p=>{const t=p.scrollTop;p.style.zoom='';for(let z=.96;z>=.6&&p.scrollHeight>p.clientHeight+1&&/auto|scroll/.test(getComputedStyle(p).overflowY);z-=.04)p.style.zoom=z.toFixed(2);p.scrollTop=t};
const fitAll=f=>document.querySelectorAll(FIT).forEach(p=>{if(p.__fit&&!f)return;p.__fit=1;fit1(p)});
addEventListener('resize',()=>setTimeout(()=>fitAll(1),350));document.fonts?.ready?.then(()=>fitAll(1));
const ready=()=>{wrapPray();wrapChest();wrapAcc();nextBtn();new MutationObserver(()=>{nextBtn();fitAll()}).observe(document.body,{childList:true,subtree:true})};
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',ready):ready();
})();
