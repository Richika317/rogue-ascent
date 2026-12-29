/* 迷宮の主の「ワールドエンド」の前後（本編とマルチで共用）。映像は stage/cards.js の calamity（星が砕ける映像）のまま
   BGMが沈んで止まり、地鳴りとともに画面が闇に落ちる（LEAD）→ 映像、地鳴りが大きくなる → 砕ける瞬間に大爆発 → 終わったらBGMが戻る */
window.WorldEnd=(()=>{
 const LEAD=1500
 const on=()=>{try{return !window.__fsim&&!document.hidden&&!!window.Stage?.enabled()&&!location.search.includes('oldfx')}catch(e){return false}}
 /* 効果音の共通の通り道（seBus）は大きい音を強く押さえるので、ここだけ別の通り道にして爆発を一番大きくする */
 const bus=a=>{if(a._we)return a._we;const l=a.createDynamicsCompressor();l.threshold.value=-5;l.knee.value=4;l.ratio.value=12;l.attack.value=.003;l.release.value=.18;const m=a.createGain();m.gain.value=1.6;l.connect(m);m.connect(a.destination);return a._we=l}
 /* 音は、ユーザーが選んだ爆発の録音3つを tools/vfx/wend_mix.py で重ねたもの。wrum＝地鳴り（3.6秒かけて大きくなる）、wbom＝星が砕ける爆発 */
 const pre=()=>{try{if(!mute){smp('wrum');smp('wbom')}}catch(e){}}
 const play=(k,v)=>{let s=null,g=null,off=0,a=null;const go=()=>{try{if(off||mute||VOL.se<=0||!SMP[k])return;a=ac();s=a.createBufferSource();g=a.createGain();s.buffer=SMP[k];g.gain.value=VOL.se*v;s.connect(g);g.connect(bus(a));s.start()}catch(e){}}
  try{if(SMP[k])go();else if(!mute)Promise.resolve(smp(k)).then(go)}catch(e){}
  return()=>{off=1;try{g?.gain.setTargetAtTime(0,a.currentTime,.05);s?.stop(a.currentTime+.4)}catch(e){}}}
 /* BGMを沈めて止める。返り値を呼ぶと元の音量・速さに戻る（途中で曲が替わっていたら何もしない） */
 const duck=()=>{let s=null,g=null,done=0;try{s=FS;g=FGN;if(s&&g&&AC){const t=AC.currentTime;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.32);s.playbackRate.cancelScheduledValues(t);s.playbackRate.setValueAtTime(1,t);s.playbackRate.linearRampToValueAtTime(.45,t+1.1)}}catch(e){}
  return()=>{if(done)return;done=1;try{if(!s||FS!==s||!AC)return;const t=AC.currentTime;s.playbackRate.cancelScheduledValues(t);s.playbackRate.setValueAtTime(1,t);g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.45*VOL.bgm*(BGG[FK]||1),t+1.4)}catch(e){}}}
 /* o＝{parent,z,alive,go(hooks):映像を始める}。hooks.hit＝砕ける瞬間、hooks.end＝映像の終わり（途中でやめたときも必ず呼ばれる） */
 function run(o){
  document.querySelectorAll('.wendfx').forEach(e=>e.remove())
  const w=document.createElement('div'),back=duck();w.className='wendfx';w.style.zIndex=o.z||899;(o.parent||document.body).appendChild(w)
  let stop=play('wrum',.72),hit=0,end=0
  const h={hit(){if(hit)return;hit=1;stop?.();stop=null;w.remove();if(!o.alive||o.alive())play('wbom',1)},end(){if(end)return;end=1;stop?.();stop=null;w.remove();back()}}
  const lead=window.Stage?.span&&!o.real?Stage.span(LEAD,600):LEAD
  w.animate([{opacity:0},{opacity:1}],{duration:lead*.85,fill:'both',easing:'ease-in'})
  /* 戦闘の倍速に合わせた時計で待つ（マルチは等倍）。ふつうの時計だと、span で伸びた分だけ倍速ほど長くなる */
  const clock=()=>window.Stage?.now&&!o.real?Stage.now():performance.now(),t0=clock(),k=setInterval(()=>{if(o.alive&&!o.alive()){clearInterval(k);return h.end()}if(clock()-t0<lead)return;clearInterval(k);try{o.go(h)}catch(e){console.error('worldend',e);h.hit();h.end()}},30)
  return w}
 const css=document.createElement('style');css.textContent='.wendfx{position:fixed;inset:0;background:radial-gradient(circle,#0a0318,#020006 70%);pointer-events:auto;touch-action:none}';document.head.appendChild(css)
 return{LEAD,on,pre,run,bus,duck}
})()
