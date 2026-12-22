/* ===== キャラ紹介ムービー（v1020） =====
   キャラ選択で「キャラ紹介へ」を押すと、そのキャラの10秒の紹介ムービーを流す。
   最後のコマで止まり、右下の「冒険する」でフロア選択へ。2回タップでスキップ（最後のコマへ）。 */
(()=>{
const PV={war:1,mage:1,priest:1,rogue:1,val:1,gra:1,ast:1,gard:1,wulf:1,slime:1,gori:1,far:1,noct:1};
const V='?v=1020',VV=k=>k==='war'?'?v=1024':V;
const L=()=>{const l=document.documentElement.lang;return{ja:['冒険する','2回タップでスキップ','戻る'],zh:['开始冒险','连点2次跳过','返回'],ko:['모험하기','두 번 탭하여 건너뛰기','돌아가기']}[l]||['Adventure','Tap twice to skip','Back']};
window.charPVHas=k=>!!PV[k];
/* ムービー中はBGMの簡易音も止める（TR に無いモードだと音のループが止まってしまう） */
try{if(typeof TR!=='undefined'&&!TR.pv)TR.pv={p:[0],ms:400,ty:'sine',v:0,d:.1}}catch(e){}
window.charPV=function(k,done){
 const prev=typeof mode!=='undefined'?mode:null;
 try{setMode('pv')}catch(e){}
 const lb=L();
 const panel=document.createElement('div');panel.id='mfPV';
 const clip=document.createElement('video');
 clip.playsInline=true;clip.preload='auto';clip.poster='';clip.src='stage/pv/'+k+'.mp4'+VV(k);
 const muted0=typeof mute!=='undefined'&&mute;
 clip.muted=muted0;try{clip.volume=Math.min(1,typeof VOL!=='undefined'?VOL.bgm:1)}catch(e){}
 const tip=document.createElement('span');tip.className='pvTip';tip.textContent=lb[1];
 const go=document.createElement('button');go.className='pvGo';go.textContent='⚔ '+lb[0];go.hidden=true;
 const back=document.createElement('button');back.className='pvBack';back.textContent='↩ '+lb[2];back.hidden=true;
 const last=new Image();last.className='pvLast';last.alt='';last.hidden=true;last.src='stage/pv/'+k+'.jpg'+VV(k);
 /* 名前の上に小さく「ー職業ー」（ユーザーの指示、v1024）。ムービーで名前が出る8.4秒あたりから */
 const cl=document.createElement('span');cl.className='pvCl';
 try{const t=CH[k]&&CH[k].cl||'';cl.textContent=t?'ー'+(window.Stage?.t?.(t)||t)+'ー':''}catch(e){}
 const place=()=>{const W=panel.clientWidth,H=panel.clientHeight,vw=Math.min(W,H*16/9),vh=vw*9/16,top=(H-vh)/2;
  cl.style.left=W/2+'px';cl.style.top=(top+vh*.745)+'px';cl.style.fontSize=Math.max(10,vh*.034)+'px'};
 const showCl=()=>{if(cl.textContent&&!cl.classList.contains('on')){place();cl.classList.add('on')}};
 clip.addEventListener('timeupdate',()=>{if(clip.currentTime>=8.4)showCl()});
 window.addEventListener('resize',place);
 panel.append(clip,last,cl,tip,go,back);document.body.append(panel);
 /* 画面の外（ゲームの枠の外）もムービーの絵をぼかして埋める（ユーザーの指示、v1024） */
 const H0=document.documentElement;H0.style.setProperty('--pvbg','url("stage/pv/'+k+'.jpg'+VV(k)+'")');H0.classList.add('pvOn');
 const unbg=()=>{if(!document.getElementById('mfPV')||document.getElementById('mfPV')===panel)H0.classList.remove('pvOn')};
 let finished=false,closed=false,taps=[];
 const atEnd=()=>{
  if(finished)return;finished=true;
  /* 途中で飛ばしたときは最後のコマの画像を重ねる（動画のシークに頼らない） */
  try{clip.pause();if(!(clip.ended||isFinite(clip.duration)&&clip.currentTime>=clip.duration-.1))last.hidden=false}catch(e){last.hidden=false}
  tip.hidden=true;go.hidden=false;back.hidden=false;showCl();requestAnimationFrame(()=>{go.classList.add('on');back.classList.add('on')});
 };
 const close=()=>{
  if(closed)return;closed=true;
  try{clip.pause()}catch(e){}
  try{window.Stage?.save('seen-'+k,'1')}catch(e){}
  try{window.tapGuard?.(500)}catch(e){}
  if(typeof done==='function')done();
  setTimeout(()=>{unbg();panel.remove()},700);
 };
 clip.addEventListener('ended',atEnd);
 clip.addEventListener('error',atEnd);
 go.onclick=ev=>{ev.stopPropagation();close()};
 /* 戻る：冒険を始めずにキャラ選択へ（ユーザーの指示、v1024） */
 back.onclick=ev=>{ev.stopPropagation();if(closed)return;closed=true;try{clip.pause()}catch(e){}
  try{window.Stage?.save('seen-'+k,'1')}catch(e){}try{window.tapGuard?.(500)}catch(e){}
  try{if(prev)setMode(prev)}catch(e){}try{S.step=1;selR()}catch(e){}
  panel.style.transition='opacity .25s';panel.style.opacity='0';setTimeout(()=>{unbg();panel.remove()},260)};
 panel.onclick=()=>{
  if(finished)return;
  if(clip.muted&&!muted0){clip.muted=false;clip.play().catch(()=>{})}
  const now=performance.now();taps.push(now);
  if(taps.length>=2&&now-taps[taps.length-2]<=600)atEnd();
 };
 clip.play().catch(()=>{clip.muted=true;clip.play().catch(atEnd)});
 /* 読み込めないときは止まらないように、最大16秒で最後の画面へ */
 setTimeout(()=>{if(!finished&&!closed)atEnd()},16000);
};
const css=document.createElement('style');
css.textContent=`#mfPV{position:fixed;inset:0;z-index:9500;background:#000;display:flex;align-items:center;justify-content:center;cursor:pointer;-webkit-user-select:none;user-select:none}
#mfPV video,#mfPV .pvLast{width:100%;height:100%;object-fit:contain;background:#000;pointer-events:none}
#mfPV .pvLast{position:absolute;inset:0}
html.pvOn{background:#000!important}
html.pvOn::before{content:"";position:fixed;inset:-60px;background:var(--pvbg) center/cover no-repeat;filter:blur(22px) brightness(.5) saturate(1.1);pointer-events:none;z-index:-1}
#mfPV .pvCl{position:absolute;transform:translate(-50%,-100%);font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;font-weight:700;letter-spacing:.18em;color:#fff4d6;white-space:nowrap;text-shadow:0 1px 3px #000,0 0 8px #000,0 0 12px rgba(233,191,117,.55);opacity:0;transition:opacity .6s;pointer-events:none}
#mfPV .pvCl.on{opacity:1}
#mfPV .pvTip{position:absolute;right:max(14px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));color:#fff;font-size:12px;opacity:.75;background:rgba(0,0,0,.45);padding:4px 10px;border-radius:12px;white-space:nowrap}
#mfPV .pvGo{position:absolute;right:max(18px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));font-size:clamp(16px,2.6vw,24px);font-weight:900;padding:.6em 1.4em;border-radius:12px;border:2px solid #f3c96a;background:linear-gradient(#b8322d,#7a1515);color:#fff3d6;box-shadow:0 0 0 2px rgba(0,0,0,.4),0 6px 20px rgba(0,0,0,.6),0 0 18px rgba(255,200,90,.45);letter-spacing:.08em;white-space:nowrap;opacity:0;transform:translateY(10px);transition:opacity .35s,transform .35s;cursor:pointer}
#mfPV .pvGo.on,#mfPV .pvBack.on{opacity:1;transform:none}
#mfPV .pvBack{position:absolute;left:max(18px,env(safe-area-inset-left));bottom:max(18px,env(safe-area-inset-bottom));font-size:clamp(14px,2.2vw,20px);font-weight:900;padding:.6em 1.3em;border-radius:12px;border:2px solid #caa367;background:linear-gradient(#1b344c,#101b2a);color:#fff0cb;box-shadow:0 0 0 2px rgba(0,0,0,.4),0 6px 20px rgba(0,0,0,.6);letter-spacing:.08em;white-space:nowrap;opacity:0;transform:translateY(10px);transition:opacity .35s,transform .35s;cursor:pointer}
#mfPV .pvBack:active{transform:scale(.96)}
#mfPV .pvGo:active{transform:scale(.96)}`;
document.head.append(css);
})();
