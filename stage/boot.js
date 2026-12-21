// Start in parallel with asset loading. The title waits for the movie or a skip.
window.playOpening=function(preview=false){
 const args=new URLSearchParams(location.search)
 // Normal launches play by default. Only the dedicated preference or explicit debug/skip flags bypass it;
 // manually requested previews remain available even when startup playback is off.
 if(!preview&&(window.Stage?.openingEnabled?.()===false||args.has('classic')||args.has('effects')||args.has('nointro')||window.__fsim))return Promise.resolve()
 return new Promise(resolve=>{
  const panel=document.createElement('div'),clip=document.createElement('video')
  panel.id='mfFilm';panel.classList.add('openingFit')
  const lang=document.documentElement.lang
  const tip=document.createElement('span')
  tip.textContent=({ja:'2回タップでスキップ',zh:'连点2次跳过',ko:'두 번 탭하여 건너뛰기'})[lang]||'Tap twice to skip'
  const speaker=document.createElement('button')
  speaker.setAttribute('aria-label','Sound')
  clip.playsInline=true;clip.preload='auto';clip.muted=!!mute;clip.defaultMuted=clip.muted/* v1020: 音は最初からオン（自動再生で音が拒否されたら無音で流し、最初のタップで音を出す） */
  const retry=document.createElement('button')
  retry.className='openingRetry';retry.hidden=true
  const retryLabels={ja:['▶ オープニングを再生','映像を再生できません — タイトルへ'],zh:['▶ 播放开场','无法播放影片 — 返回标题'],ko:['▶ 오프닝 재생','영상을 재생할 수 없습니다 — 타이틀로']}
  const labels=retryLabels[lang]||['▶ Play opening','Unable to play the movie — Go to title']
  let mediaFailed=false
  function promptRetry(failed=false){if(ended)return;mediaFailed=failed;retry.textContent=labels[failed?1:0];retry.hidden=false}
  retry.onclick=ev=>{ev.stopPropagation();if(mediaFailed)return stop();resumeVideo()}
  clip.volume=Math.min(1,typeof VOL!=='undefined'?VOL.bgm:.5)
  panel.append(clip,speaker,tip,retry);document.body.append(panel)
  // Two separately composed masters. Resizing or rotating preserves playback time.
  let portrait=panel.clientHeight>panel.clientWidth,frame,sourceGeneration=0,pendingSeek=null
  function assignSource(){
   panel.dataset.orientation=portrait?'portrait':'landscape'
   clip.src='stage/'+(portrait?'opening-portrait.mp4':'opening.mp4')+'?v=1006'
   sourceGeneration++
  }
  assignSource()
  const focus=()=>{
   if(!panel.isConnected||ended)return
   panel.classList.toggle('logoFrame',clip.currentTime>=25.637)
   if(!clip.paused)frame=requestAnimationFrame(focus)
  }
  const resumeVideo=()=>{
   const gen=sourceGeneration
   clip.play().catch(()=>{
    if(ended||gen!==sourceGeneration)return
    clip.muted=true;icon();clip.play().catch(()=>{if(!ended&&gen===sourceGeneration)promptRetry(!!clip.error)})
   })
  }
  const orient=()=>{
   if(ended||!panel.isConnected)return
   const next=panel.clientHeight>panel.clientWidth
   if(next===portrait)return
   pendingSeek=pendingSeek??clip.currentTime
   clip.pause();portrait=next;assignSource();clip.load()
  }
  clip.addEventListener('loadedmetadata',()=>{
   if(ended||pendingSeek===null)return
   const at=pendingSeek;pendingSeek=null
   clip.currentTime=Math.min(at,Math.max(0,clip.duration-.1))
   resumeVideo()
  })
  clip.addEventListener('playing',()=>{retry.hidden=true;mediaFailed=false;clearTimeout(deadline);deadline=setTimeout(stop,44000);cancelAnimationFrame(frame);focus()})
  clip.addEventListener('timeupdate',()=>panel.classList.toggle('logoFrame',clip.currentTime>=25.637))
  window.addEventListener('resize',orient)
  const teardown=()=>{window.removeEventListener('resize',orient);cancelAnimationFrame(frame)}
  const taps=[]
  let ended=false
  const stop=()=>{
   if(ended)return
   ended=true;teardown();clearTimeout(deadline);clip.pause();clip.removeAttribute('src');clip.load()
   panel.remove();resolve()
  }
  let deadline=setTimeout(stop,44000)
  clip.onerror=()=>promptRetry(true)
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
  teardown();clearTimeout(deadline)
  speaker.remove();tip.remove();retry.remove()
  panel.dataset.landed='1'
  // Keep the actual final frame until the title is laid out behind it.
  resolve()
  setTimeout(()=>panel.remove(),6500)
 }
  const icon=()=>speaker.textContent=clip.muted?'🔇':'🔊'
  icon()
  let userMuted=!!mute
  speaker.onclick=ev=>{ev.stopPropagation();clip.muted=!clip.muted;userMuted=clip.muted;icon();resumeVideo()}
  panel.onclick=()=>{
   if(clip.muted&&!userMuted){clip.muted=false;icon();resumeVideo()}
   const now=performance.now();taps.push(now)
   if(taps.length>=2&&now-taps[taps.length-2]<=600){stop();window.tapGuard?.(700)}
  }
  resumeVideo()
 })
}
function landLogo(title,logo,panel){
 const art=logo.closest('.tlogoFrame')||logo
 const hide=art.style.visibility
 art.style.visibility='hidden'
 const release=()=>{panel.remove();art.style.visibility=hide}
 const fallback=setTimeout(release,2400)
 const clone=logo.cloneNode()
 clone.className='landingLogo'
 clone.alt=''
 clone.style.cssText='position:absolute;visibility:hidden'
 panel.appendChild(clone)
 Promise.all([clone.decode(),logo.decode()]).then(()=>requestAnimationFrame(()=>{
  if(!logo.isConnected||!panel.isConnected)return release()
  // Match the contained frame and exact final logo position of the selected master.
  const vertical=panel.dataset.orientation==='portrait'
  const k=Math.min(panel.clientWidth/(vertical?540:960),panel.clientHeight/(vertical?960:540))
  const ratio=clone.naturalWidth/clone.naturalHeight
  const h=(vertical?500/ratio:Math.min(345,854/ratio))*k
  const center=panel.clientHeight/2-(vertical?10:11)*k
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
