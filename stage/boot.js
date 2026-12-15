// Start in parallel with asset loading. The title waits for the movie or a skip.
window.playOpening=function(){
 const args=new URLSearchParams(location.search)
 if(!window.Stage||Stage.classic||args.has('effects')||args.has('nointro')||window.__fsim||
    (!args.has('opening')&&(matchMedia('(prefers-reduced-motion: reduce)').matches||navigator.connection?.saveData)))return Promise.resolve()
 return new Promise(resolve=>{
  const panel=document.createElement('div'),clip=document.createElement('video')
  panel.id='mfFilm'
  const lang=document.documentElement.lang
  const tip=document.createElement('span')
  tip.textContent=({ja:'3回タップでスキップ',zh:'连点3次跳过',ko:'세 번 탭하여 건너뛰기'})[lang]||'Tap 3 times to skip'
  const speaker=document.createElement('button')
  speaker.setAttribute('aria-label','Sound')
  clip.src='stage/opening.mp4?v=929';clip.playsInline=true;clip.muted=true
  clip.volume=Math.min(1,typeof VOL!=='undefined'?VOL.bgm:.5)
  panel.append(clip,speaker,tip);document.body.append(panel)
  const taps=[]
  let ended=false
  const stop=()=>{
   if(ended)return
   ended=true;clearTimeout(deadline);clip.pause();clip.removeAttribute('src');clip.load()
   panel.remove();resolve()
  }
  const deadline=setTimeout(stop,44000)
  clip.onended=clip.onerror=stop
  const icon=()=>speaker.textContent=clip.muted?'🔇':'🔊'
  icon()
  speaker.onclick=ev=>{ev.stopPropagation();clip.muted=!clip.muted;icon();clip.play().catch(stop)}
  panel.onclick=()=>{
   const now=performance.now();taps.push(now)
   if(taps.length>=3&&now-taps[taps.length-3]<=1000)stop()
  }
  clip.play().catch(()=>{if(!ended){clip.muted=true;icon();clip.play().catch(stop)}})
 })
}
window.titleGlow=function(){
 if(!window.Stage?.enabled())return
 const title=document.querySelector('.ttl[data-bg=title]')
 if(!title||title.querySelector('.mfDust'))return
 const dust=document.createElement('div');dust.className='mfDust';dust.setAttribute('aria-hidden','true')
 for(let i=0;i<(Stage.lite?13:31);i++){
  const p=document.createElement('i')
  p.style.cssText='left:'+(i*37%100)+'%;animation-delay:-'+(i*7.57%16)+'s;animation-duration:'+(9+i%8)+'s;width:'+(2+i%4)+'px'
  dust.append(p)
 }
 title.prepend(dust)
 const logo=title.querySelector('.tlogo')
 if(logo){
  const shine=document.createElement('span');shine.className='mfShine';logo.after(shine)
  function align(){
   if(!logo.isConnected)return
   shine.style.cssText='width:'+logo.offsetWidth+'px;height:'+logo.offsetHeight+'px;left:'+logo.offsetLeft+'px;top:'+logo.offsetTop+'px'
  }
  const ro=new ResizeObserver(()=>{if(!logo.isConnected)return ro.disconnect();align()})
  ro.observe(logo);align()
 }
}
