/* v1024: フロアのカードを戦闘の手札と同じように裏（キャラの絵）から順に表へめくる。
   めくるたびに紙をめくる音（ユーザーが選んだ案B：se_shf の1回めくる所だけを切り出した se_flp、少しずつ高さを変える）。戦闘の手札でも同じ音を鳴らす（stage/hand.js） */
(()=>{
const RATE=[1.15,1.2,1.1,1.25,1.18];
SE.flip=i=>{try{if(SV.cds===0)return;
 smp('flp');const b=SMP.flp;if(!b||mute||VOL.se<=0)return;
 const a=ac();if(!a)return;const s=a.createBufferSource(),g=a.createGain();
 s.buffer=b;s.playbackRate.value=RATE[(i||0)%RATE.length];g.gain.value=VOL.se*SEM*.425;/* 半分に（ユーザーの指示） */
 s.connect(g);g.connect(seBus(a));s.start();
}catch(e){}};
/* 手札を押したとき＝めくる音のピッチを上げた音、捨てるカードを選んだとき＝下げた音（再生の速さ・長さは同じ、ユーザーの指示） */
try{FA.bhov='audio/se_bhov.js';FA.flp='audio/se_flp.js';FA.selu='audio/se_selu.js';FA.seld='audio/se_seld.js'}catch(e){}
const one=(k,vol)=>{try{smp(k);const b=SMP[k];if(!b||mute||VOL.se<=0)return;const a=ac();if(!a)return;const s=a.createBufferSource(),g=a.createGain();s.buffer=b;g.gain.value=VOL.se*SEM*vol;s.connect(g);g.connect(seBus(a));s.start()}catch(e){}};
SE.pick=()=>one('selu',.85);SE.toss=()=>one('seld',.85);
const warm=()=>{try{smp('bhov');smp('flp');smp('selu');smp('seld')}catch(e){}};document.addEventListener('pointerdown',warm,{once:true,capture:true});document.addEventListener('pointerover',warm,{once:true,capture:true});
/* カード（フロア・手札）にマウスを乗せたときの音はなし（ユーザーの指示、v1031） */
/* 普通のボタンにマウスを乗せたとき「チッ」（ユーザーの指示）。カードは上の「どっ」 */
SE.bhov=()=>SV.hvs===0||one('bhov',.9);
let bEl=null,bT=0;
document.addEventListener('pointerover',e=>{
 if(e.pointerType!=='mouse')return;
 const b=e.target.closest&&e.target.closest('button,[role=button],.sbtn');
 if(!b||b===bEl)return;bEl=b;
 if(b.disabled||b.matches('.fcard,.card2')||b.closest('.opts .fcard,.arena .hand .card2,#mfFilm,#mfPV,.handFlight'))return;
 const now=performance.now();if(now-bT<45)return;bT=now;SE.bhov();
},true);
document.addEventListener('pointerout',e=>{if(bEl&&!(e.relatedTarget&&bEl.contains(e.relatedTarget)))bEl=null},true);
const seen=new WeakSet();
function flip(){
 try{
  if(!window.Stage?.enabled()||window.__fsim||!G||!G.opts||seen.has(G.opts))return;
  seen.add(G.opts);
  const cards=[...document.querySelectorAll('.opts .fcard')];if(!cards.length)return;
  try{smp('flp')}catch(e){}
  const hero=CH[G.ch],src='images/chars/'+(hero.bu||hero.st)+'.png';
  const layer=document.createElement('div');layer.className='handFlight';layer.inert=true;
  /* 縦画面は横長の札なので上下に、横画面は左右に回す（ユーザーの指示） */const ax=document.documentElement.classList.contains('vport')?'rotateX':'rotateY';
  const lead=120,stagger=150,half=120;
  cards.forEach((card,i)=>{
   const r=card.getBoundingClientRect();if(!r.width)return;
   const turn=lead+i*stagger;
   card.animate([{transform:`perspective(900px) ${ax}(-90deg)`,opacity:0},{opacity:1,offset:.08},{transform:`perspective(900px) ${ax}(0deg)`,opacity:1}],{delay:turn+half,duration:half,easing:'ease-out',fill:'backwards'});
   const back=document.createElement('div');back.className='portraitBack'+(r.width>r.height*1.4?' wide':'');
   back.style.cssText='left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px';
   const pic=new Image();pic.src=src;pic.alt='';const nm=document.createElement('span');nm.textContent=Stage.t(hero.n);
   back.append(pic,nm);layer.append(back);
   back.animate([{transform:`perspective(900px) ${ax}(0deg)`},{transform:`perspective(900px) ${ax}(90deg)`,opacity:.8}],{delay:turn,duration:half,easing:'ease-in',fill:'both'}).onfinish=()=>{back.remove();if(!layer.childElementCount)layer.remove()};
   setTimeout(()=>{if(layer.isConnected||document.querySelector('.opts'))SE.flip(i)},turn);
  });
  if(layer.childElementCount)document.body.append(layer);
 }catch(e){}
}
const ready=()=>{const f=window.floor;if(typeof f!=='function'||f.__flip)return;const g=function(){const r=f.apply(this,arguments);flip();return r};g.__flip=1;window.floor=g;try{floor=g}catch(e){}};
document.readyState==='complete'?ready():window.addEventListener('load',ready);
})();
