/* ===== キャラ紹介ムービー（v1020） =====
   キャラ選択で「キャラ紹介へ」を押すと、そのキャラの10秒の紹介ムービーを流す。
   最後のコマで止まり、右下の「冒険する」でフロア選択へ。2回タップでスキップ（最後のコマへ）。 */
(()=>{
const PV={war:1,mage:1,priest:1,rogue:1,val:1,gra:1,ast:1,gard:1,wulf:1,slime:1,gori:1,far:1,noct:1};
const V='?v=1020';
const L=()=>{const l=document.documentElement.lang;return{ja:['冒険する','2回タップでスキップ'],zh:['开始冒险','连点2次跳过'],ko:['모험하기','두 번 탭하여 건너뛰기']}[l]||['Adventure','Tap twice to skip']};
window.charPVHas=k=>!!PV[k];
/* ムービー中はBGMの簡易音も止める（TR に無いモードだと音のループが止まってしまう） */
try{if(typeof TR!=='undefined'&&!TR.pv)TR.pv={p:[0],ms:400,ty:'sine',v:0,d:.1}}catch(e){}
window.charPV=function(k,done){
 const prev=typeof mode!=='undefined'?mode:null;
 try{setMode('pv')}catch(e){}
 const lb=L();
 const panel=document.createElement('div');panel.id='mfPV';
 const clip=document.createElement('video');
 clip.playsInline=true;clip.preload='auto';clip.poster='';clip.src='stage/pv/'+k+'.mp4'+V;
 const muted0=typeof mute!=='undefined'&&mute;
 clip.muted=muted0;try{clip.volume=Math.min(1,typeof VOL!=='undefined'?VOL.bgm:1)}catch(e){}
 const tip=document.createElement('span');tip.className='pvTip';tip.textContent=lb[1];
 const go=document.createElement('button');go.className='pvGo';go.textContent='⚔ '+lb[0];go.hidden=true;
 const last=new Image();last.className='pvLast';last.alt='';last.hidden=true;last.src='stage/pv/'+k+'.jpg'+V;
 panel.append(clip,last,tip,go);document.body.append(panel);
 let finished=false,closed=false,taps=[];
 const atEnd=()=>{
  if(finished)return;finished=true;
  /* 途中で飛ばしたときは最後のコマの画像を重ねる（動画のシークに頼らない） */
  try{clip.pause();if(!(clip.ended||isFinite(clip.duration)&&clip.currentTime>=clip.duration-.1))last.hidden=false}catch(e){last.hidden=false}
  tip.hidden=true;go.hidden=false;requestAnimationFrame(()=>go.classList.add('on'));
 };
 const close=()=>{
  if(closed)return;closed=true;
  try{clip.pause()}catch(e){}
  try{window.Stage?.save('seen-'+k,'1')}catch(e){}
  try{window.tapGuard?.(500)}catch(e){}
  if(typeof done==='function')done();
  setTimeout(()=>panel.remove(),700);
 };
 clip.addEventListener('ended',atEnd);
 clip.addEventListener('error',atEnd);
 go.onclick=ev=>{ev.stopPropagation();close()};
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
#mfPV .pvTip{position:absolute;right:max(14px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));color:#fff;font-size:12px;opacity:.75;background:rgba(0,0,0,.45);padding:4px 10px;border-radius:12px;white-space:nowrap}
#mfPV .pvGo{position:absolute;right:max(18px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));font-size:clamp(16px,2.6vw,24px);font-weight:900;padding:.6em 1.4em;border-radius:12px;border:2px solid #f3c96a;background:linear-gradient(#b8322d,#7a1515);color:#fff3d6;box-shadow:0 0 0 2px rgba(0,0,0,.4),0 6px 20px rgba(0,0,0,.6),0 0 18px rgba(255,200,90,.45);letter-spacing:.08em;white-space:nowrap;opacity:0;transform:translateY(10px);transition:opacity .35s,transform .35s;cursor:pointer}
#mfPV .pvGo.on{opacity:1;transform:none}
#mfPV .pvGo:active{transform:scale(.96)}`;
document.head.append(css);
})();
