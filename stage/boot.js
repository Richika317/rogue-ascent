// Start in parallel with asset loading. The title waits for the movie or a skip.
window.playOpening=function(preview=false){
 const args=new URLSearchParams(location.search)
 if(!preview&&(!window.Stage||Stage.classic||args.has('effects')||args.has('nointro')||window.__fsim||
    (!args.has('opening')&&(matchMedia('(prefers-reduced-motion: reduce)').matches||navigator.connection?.saveData))))return Promise.resolve()
 return new Promise(resolve=>{
  const panel=document.createElement('div'),clip=document.createElement('video')
  panel.id='mfFilm'
  const lang=document.documentElement.lang
  const tip=document.createElement('span')
  tip.textContent=({ja:'3回タップでスキップ',zh:'连点3次跳过',ko:'세 번 탭하여 건너뛰기'})[lang]||'Tap 3 times to skip'
  const speaker=document.createElement('button')
  speaker.setAttribute('aria-label','Sound')
  clip.src='stage/opening.mp4?v=986';clip.playsInline=true;clip.muted=!preview||mute
  clip.volume=Math.min(1,typeof VOL!=='undefined'?VOL.bgm:.5)
  panel.append(clip,speaker,tip);document.body.append(panel)
  // Follow the subject of each shot when cropping a wide master for phones.
  // Blend into the full logo framing over the last title shot.
  const shots=[[0,50,50],[3.91,74,74],[4.337,26,26],[4.763,74,74],[5.189,26,26],[5.615,74,74],[6.04,26,26],[6.466,74,74],[6.893,26,26],[7.319,74,74],[7.745,26,26],[8.171,74,74],[8.597,26,26],[9.023,25,45],[10.3,35,45],[10.941,35,55],[11.579,38,38],[12.219,42,42],[12.857,50,50],[15.412,27,27],[16.052,73,73],[16.691,27,27],[17.329,73,73],[17.969,33,33],[18.269,35,45],[18.608,67,67],[18.908,35,45],[19.247,33,33],[19.547,35,45],[19.886,67,67],[20.186,35,45],[20.525,33,33],[20.825,35,45],[21.164,67,67],[21.464,35,45],[21.803,33,33],[22.103,35,45],[22.442,67,67],[22.742,35,45],[23.081,50,50]]
  const focus=()=>{
   if(!panel.isConnected||ended)return
   const t=clip.currentTime
   let i=0
   while(shots[i+1]?.[0]<=t)i++
   const [start,a,b]=shots[i]||shots[0]
   const u=Math.min(1,(t-start)/((shots[i+1]?.[0]||30)-start))
   const width=panel.clientWidth,height=panel.clientHeight
   const crop=width/height<16/9
   const scale=crop&&t<25.637?1.092:1
   clip.style.transform='scale('+scale+')'
   clip.style.objectPosition=(crop?a+(b-a)*u*u*(3-2*u):50)+'% 50%'
   panel.classList.toggle('logoFrame',t>=25.637)
   if(!clip.paused)frame=requestAnimationFrame(focus)
  }
  let frame
  clip.addEventListener('playing',()=>{cancelAnimationFrame(frame);focus()})
  const taps=[]
  let ended=false
  const stop=()=>{
   if(ended)return
   ended=true;clearTimeout(deadline);clip.pause();clip.removeAttribute('src');clip.load()
   panel.remove();resolve()
  }
  const deadline=setTimeout(stop,44000)
  clip.onerror=stop
 if(preview){
  const back=document.createElement('button')
  back.className='previewBack';back.textContent=Stage.t('戻る')
  back.onclick=ev=>{ev.stopPropagation();stop()}
  panel.append(back)
 }
 clip.onended=()=>{
  if(preview)return stop()
  if(ended)return
  ended=true
  clearTimeout(deadline)
  speaker.remove();tip.remove()
  panel.dataset.landed='1'
  // Keep the actual final frame until the title is laid out behind it.
  resolve()
  setTimeout(()=>panel.remove(),6500)
 }
  const icon=()=>speaker.textContent=clip.muted?'🔇':'🔊'
  icon()
  speaker.onclick=ev=>{ev.stopPropagation();clip.muted=!clip.muted;icon();clip.play().catch(stop)}
  panel.onclick=()=>{
   const now=performance.now();taps.push(now)
   if(taps.length>=3&&now-taps[taps.length-3]<=1000){stop();window.tapGuard?.(700)}
  }
  clip.play().catch(()=>{if(!ended){clip.muted=true;icon();clip.play().catch(stop)}})
 })
}
function landLogo(title,logo,panel){
 const hide=logo.style.visibility
 logo.style.visibility='hidden'
 const release=()=>{panel.remove();logo.style.visibility=hide}
 const fallback=setTimeout(release,2400)
 const clone=logo.cloneNode()
 clone.className='landingLogo'
 clone.alt=''
 clone.style.cssText='position:absolute;visibility:hidden'
 panel.appendChild(clone)
 Promise.all([clone.decode(),logo.decode()]).then(()=>requestAnimationFrame(()=>{
  if(!logo.isConnected||!panel.isConnected)return release()
  // Match the 960x540 movie's contained frame, including portrait letterboxing.
  const k=Math.min(panel.clientWidth/960,panel.clientHeight/540)
  const ratio=clone.naturalWidth/clone.naturalHeight
  const h=Math.min(345,854/ratio)*k
  const center=panel.clientHeight/2-11*k
  Object.assign(clone.style,{visibility:'visible',left:'50%',top:center+'px',width:h*ratio+'px',height:h+'px',maxWidth:'none',translate:'-50% -50%'})
  const box=logo.getBoundingClientRect()
  const dx=box.left+box.width/2-panel.clientWidth/2,dy=box.top+box.height/2-center
  const scale=Math.min(box.width/ratio,box.height)/h
  panel.style.background='transparent'
  panel.querySelector('video').animate([{opacity:1},{opacity:0}],{duration:260,fill:'forwards'})
  const menu=title.querySelector('.panel')
  menu?.animate([{opacity:0,translate:'0 24px'},{opacity:1,translate:'0 0'}],{duration:560,delay:420,fill:'backwards',easing:'ease-out'})
  const travel=clone.animate([{transform:'none'},{transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')'}],{delay:200,duration:730,fill:'forwards',easing:'cubic-bezier(.24,.73,.21,1)'})
  travel.onfinish=()=>{clearTimeout(fallback);release()}
  const width=innerWidth,height=innerHeight
  const resized=()=>{if(innerWidth!==width||innerHeight!==height)release()}
  window.addEventListener('resize',resized)
  setTimeout(()=>window.removeEventListener('resize',resized),1100)
 })).catch(release)
}
window.titleGlow=function(){
 const panel=document.querySelector('#mfFilm[data-landed]')
 if(!window.Stage?.enabled()){panel?.remove();return}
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
  if(panel)landLogo(title,logo,panel)
  const shine=document.createElement('span');shine.className='mfShine';logo.after(shine)
  function align(){
   if(!logo.isConnected)return
   shine.style.cssText='width:'+logo.offsetWidth+'px;height:'+logo.offsetHeight+'px;left:'+logo.offsetLeft+'px;top:'+logo.offsetTop+'px'
  }
  const ro=new ResizeObserver(()=>{if(!logo.isConnected)return ro.disconnect();align()})
  ro.observe(logo);align()
 }
}
