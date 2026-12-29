/* 迷宮の主の「ワールドエンド」の前後（本編とマルチで共用）。映像は stage/cards.js の calamity（星が砕ける映像）のまま
   BGMが沈んで止まり、鈍い音とともに画面が闇に落ちる（LEAD）→ 映像と効果音 → 砕ける瞬間に重い爆発音 → 終わったらBGMが戻る */
window.WorldEnd=(()=>{
 const LEAD=1500
 const on=()=>{try{return !window.__fsim&&!document.hidden&&!!window.Stage?.enabled()&&!location.search.includes('oldfx')}catch(e){return false}}
 /* 効果音の共通の通り道（seBus）は大きい音を強く押さえるので、ここだけ別の通り道にして爆発を一番大きくする */
 const bus=a=>{if(a._we)return a._we;const l=a.createDynamicsCompressor();l.threshold.value=-5;l.knee.value=4;l.ratio.value=12;l.attack.value=.003;l.release.value=.18;const m=a.createGain();m.gain.value=1.6;l.connect(m);m.connect(a.destination);return a._we=l}
 /* 合成音。スマホの小さなスピーカーでも聞こえるように、低い音に倍音を混ぜる */
 const noise=a=>{if(a._wn)return a._wn;const b=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return a._wn=b}
 const syn={
  /* ぶーん：沈みこんで、うなりながら少しずつ大きくなる */
  drone(a,out,v,len){const t=a.currentTime,m=a.createGain(),f=a.createBiquadFilter(),os=[],lfo=a.createOscillator(),lg=a.createGain();f.type='lowpass';f.Q.value=2.5;f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(420,t+1.3);f.frequency.exponentialRampToValueAtTime(1300,t+len)
   m.gain.setValueAtTime(.0001,t);m.gain.exponentialRampToValueAtTime(.34*v,t+.12);m.gain.exponentialRampToValueAtTime(.2*v,t+1.4);m.gain.linearRampToValueAtTime(.36*v,t+len)
   for(const [ty,hz,g] of [['sawtooth',55,.5],['sawtooth',55.7,.5],['sawtooth',110.6,.28],['sine',41,.3],['triangle',220.6,.3]]){const o=a.createOscillator(),q=a.createGain();o.type=ty;o.frequency.setValueAtTime(hz*1.7,t);o.frequency.exponentialRampToValueAtTime(hz,t+.75);q.gain.value=g;o.connect(q);q.connect(f);os.push(o)}
   lfo.frequency.setValueAtTime(3,t);lfo.frequency.linearRampToValueAtTime(9,t+len);lg.gain.value=.07*v;lfo.connect(lg);lg.connect(m.gain);os.push(lfo);f.connect(m);m.connect(out);os.forEach(o=>{o.start(t);o.stop(t+len+.6)})
   return()=>{try{const n=a.currentTime;m.gain.cancelScheduledValues(n);m.gain.setTargetAtTime(0,n,.025);lg.gain.setTargetAtTime(0,n,.02)}catch(e){}}},
  /* 大爆発：腹に来る落ちる低音と、長い轟き */
  boom(a,out,v){const t=a.currentTime,c=new Float32Array(257);for(let i=0;i<257;i++)c[i]=Math.tanh((i/128-1)*3);const ws=a.createWaveShaper(),g=a.createGain(),o=a.createOscillator();ws.curve=c;o.frequency.setValueAtTime(170,t);o.frequency.exponentialRampToValueAtTime(30,t+1.5);g.gain.setValueAtTime(.95*v,t);g.gain.exponentialRampToValueAtTime(.001,t+2.4);o.connect(ws);ws.connect(g);g.connect(out);o.start(t);o.stop(t+2.5)
   const w=a.createBufferSource(),f=a.createBiquadFilter(),q=a.createGain();w.buffer=noise(a);w.loop=true;f.type='lowpass';f.frequency.setValueAtTime(7000,t);f.frequency.exponentialRampToValueAtTime(140,t+2.6);q.gain.setValueAtTime(.8*v,t);q.gain.exponentialRampToValueAtTime(.001,t+3);w.connect(f);f.connect(q);q.connect(out);w.start(t);w.stop(t+3.1)}}
 const play=(k,...x)=>{try{if(mute||VOL.se<=0)return;const a=ac();if(!a)return;return syn[k](a,bus(a),VOL.se,...x)}catch(e){}}
 /* BGMを沈めて止める。返り値を呼ぶと元の音量・速さに戻る（途中で曲が替わっていたら何もしない） */
 const duck=()=>{let s=null,g=null,done=0;try{s=FS;g=FGN;if(s&&g&&AC){const t=AC.currentTime;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,.32);s.playbackRate.cancelScheduledValues(t);s.playbackRate.setValueAtTime(1,t);s.playbackRate.linearRampToValueAtTime(.45,t+1.1)}}catch(e){}
  return()=>{if(done)return;done=1;try{if(!s||FS!==s||!AC)return;const t=AC.currentTime;s.playbackRate.cancelScheduledValues(t);s.playbackRate.setValueAtTime(1,t);g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.45*VOL.bgm*(BGG[FK]||1),t+1.4)}catch(e){}}}
 /* o＝{parent,z,alive,go(hooks):映像を始める}。hooks.hit＝砕ける瞬間、hooks.end＝映像の終わり（途中でやめたときも必ず呼ばれる） */
 function run(o){
  document.querySelectorAll('.wendfx').forEach(e=>e.remove())
  const w=document.createElement('div'),back=duck();w.className='wendfx';w.style.zIndex=o.z||899;(o.parent||document.body).appendChild(w)
  let stop=play('drone',5),hit=0,end=0
  const h={hit(){if(hit)return;hit=1;stop?.();stop=null;w.remove();if(!o.alive||o.alive())play('boom')},end(){if(end)return;end=1;stop?.();stop=null;w.remove();back()}}
  const lead=window.Stage?.span&&!o.real?Stage.span(LEAD,600):LEAD
  w.animate([{opacity:0},{opacity:1}],{duration:lead*.85,fill:'both',easing:'ease-in'})
  const t0=performance.now(),k=setInterval(()=>{if(o.alive&&!o.alive()){clearInterval(k);return h.end()}if(performance.now()-t0<lead)return;clearInterval(k);try{o.go(h)}catch(e){console.error('worldend',e);h.hit();h.end()}},30)
  return w}
 const css=document.createElement('style');css.textContent='.wendfx{position:fixed;inset:0;background:radial-gradient(circle,#0a0318,#020006 70%);pointer-events:auto;touch-action:none}';document.head.appendChild(css)
 return{LEAD,on,run,syn,bus,duck}
})()
